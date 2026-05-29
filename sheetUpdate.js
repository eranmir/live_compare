const Imap = require('imap');
const { simpleParser } = require('mailparser');
const https = require('https');
const agent = new https.Agent({keepAlive: false});
const timeoutMs = 30000;
const fs = require("fs");
const { google } = require("googleapis");
const imap = new Imap({
    user: 'liveeventhospo@gmail.com',
    password: 'oueumhflxwagkwjw',
    host: 'imap.gmail.com',
    port: 993,
    tls: true,
    tlsOptions: {
        rejectUnauthorized: false,
    },
});

const TARGET_SENDER = 'sales@livefootballtickets.com';
const TARGET_SENDER2 = 'sales@fanatix.com';
const KEYWORD = 'confirmation!';
const results = [];
const XLSX = require('xlsx');
const axios = require("axios");
const {liveHeaders} = require("./consts");

async function login() {
    const payload = JSON.stringify([
        {
            email: "liveeventhospo@gmail.com",
            password: "Harrykane123"
        }
    ]);

    const resp = await axios.post(
        "https://www.liveticketgroup.com/login",
        payload,
        {
            headers: liveHeaders,
            httpsAgent: agent,
            timeout: timeoutMs,
            validateStatus: () => true
        }
    );

    const cookies = resp.headers["set-cookie"]
        ?.map(c => c.split(";")[0])
        .join("; ");

    //console.log("LOGIN COOKIES:", cookies);

    return cookies;
}

const spreadsheetId = "1HMx_BfcFHwmdrrKtfF69_sL2KgBSML88r7ZF8lL_V3s";
const auth = new google.auth.GoogleAuth({
    credentials: JSON.parse(
        fs.readFileSync("sweep-8619b-d74952130c8d.json")
    ),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});

const sheets = google.sheets({ version: "v4", auth });

const sheetName = "liveRaw";
async function readSheet() {
    const res = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range: `${sheetName}!A1:Z5000`, // adjust range if needed
    });

    return res.data.values || [];
}

async function addBuyerInfoToOrders(results, axiosInstance) {
    // Map each order to a promise that fetches buyer info
    const enrichedOrders = await Promise.all(
        results.map(async (order) => {
            try {
                const buyer = await getOrder(axiosInstance, Number(order.orderId));
                return {
                    ...order,
                    buyerFullName: buyer.fullName || '',
                    buyerPhone: buyer.phone || '',
                };
            } catch (err) {
                console.error(`Error fetching buyer for order ${order.orderId}:`, err);
                // Return order anyway, with empty buyer fields
                return {
                    ...order,
                    buyerFullName: '',
                    buyerPhone: '',
                };
            }
        })
    );

    return enrichedOrders;
}

async function getOrder(axiosInstance, id) {
    try {
        const res = await axiosInstance.get(
            `https://www.liveticketgroup.com/orders/${id}`,
            {
                headers: {
                    "accept": "text/html",
                    "referer": "https://www.liveticketgroup.com/orders"
                }
            }
        );

        const html = res.data;

        // 👉 isolate buyer section
        const buyerStart = html.indexOf('buyer');
        if (buyerStart === -1) return null;

        const buyerSlice = html.substring(buyerStart, buyerStart + 2000); // enough length

        // helper to extract value after key
        function extract(key) {
            const keyIndex = buyerSlice.indexOf(`"${key}`);
            if (keyIndex === -1) return null;

            const start = keyIndex + key.length + 6;
            const end = buyerSlice.indexOf(',', start);

            return buyerSlice.substring(start, end - 2);
        }

        const fullName = extract("fullName");
        const phone = extract("mobile");

        return {
            fullName,
            phone,
        };

    } catch (err) {
        console.error(
            `❌ Failed to fetch order ${id}:`,
            err.response?.status,
            err.response?.data || err.message
        );
        return null;
    }
}

async function appendRows(rows) {
    if (!rows.length) return;

    await sheets.spreadsheets.values.append({
        spreadsheetId,
        range: `${sheetName}!A:K`,
        valueInputOption: "USER_ENTERED",
        insertDataOption: "INSERT_ROWS",
        requestBody: {
            values: rows,
        },
    });
}

async function getExistingOrderIds() {
    const rows = await readSheet();
    return new Set(rows.slice(1).map(r => r[0]));
}

function mapToRow(order) {
    return [
        order.orderId,
        order.matchName,
        order.orderDate,
        order.eventDate,
        order.section,
        order.seating,
        order.quantity,
        order.pricePerTicket,
        true,
        order.buyerFullName || "",
        order.buyerPhone || "",
    ];
}

function exportToExcel(data) {
    const worksheet = XLSX.utils.json_to_sheet(data);

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sales');

    XLSX.writeFile(workbook, 'sales.xlsx');
}

function parseEmail(text) {
    // Remove carriage returns
    const rawText = text.replace(/\r/g, '');

    const getMatch = (sourceText, regex) => {
        const match = sourceText.match(regex);
        return match ? match[1].trim() : null;
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return null;
        const match = dateStr.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
        if (!match) return null;
        const [_, day, monthName, year] = match;
        const months = {
            January: "1", February: "2", March: "3", April: "4",
            May: "5", June: "6", July: "7", August: "8",
            September: "9", October: "10", November: "11", December: "12"
        };
        return `${day}/${months[monthName]}/${year}`;
    };

    // --- Order ID ---
    const orderId = getMatch(rawText, /Order Number:(\d+)/);

    // --- Split text around event to avoid overlapping matches ---
    const [orderSection, eventSectionRaw] = rawText.split(/Event details Event:/i);

    // --- Order Date from the part before Event ---
    const rawOrderDate = getMatch(orderSection, /Purchase Date:\s*([A-Za-z]+,\s*\d{1,2}\s+[A-Za-z]+\s+\d{4})/);
    const orderDate = formatDate(rawOrderDate);

    // --- Event Section ---
    const eventSection = eventSectionRaw ? eventSectionRaw.replace(/\n+/g, ' ') : '';

    // --- Match Name ---
    const fullMatch = getMatch(eventSection, /^(.+?)\s*Date:/);
    const matchName = fullMatch
        ? fullMatch.split(':').slice(1).join(':').trim()  // remove league
        : null;

    // --- Event Date ---
    const rawEventDate = getMatch(eventSection, /Date:\s*([A-Za-z]+,\s*\d{1,2}\s+[A-Za-z]+\s+\d{4})/);
    const eventDate = formatDate(rawEventDate);

    // --- Section + Seating ---
    const sectionRaw = getMatch(eventSection, /Section:\s*(.+?)\s*Row:/);
    const section = sectionRaw ? sectionRaw.replace(/\s+/g, ' ').trim() : null;

    const seatingRaw = getMatch(eventSection, /Seating Arrangements:\s*(.+?)\s*(Restrictions:|Notes:)/);
    const seating = seatingRaw ? seatingRaw.trim() : null;

    // --- Price + Quantity ---
    const priceRaw = getMatch(eventSection, /£\s*([\d.]+)/);
    const quantityRaw = getMatch(eventSection, /£\s*[\d.]+\s*(\d+)/);
    const isActive = true;

    return {
        orderId,
        matchName,
        orderDate,
        eventDate,
        section,
        seating,
        quantity: quantityRaw ? Number(quantityRaw) : null,
        pricePerTicket: priceRaw ? Number(priceRaw) : null,
        isActive
    };
}

function openInbox(cb) {
    imap.openBox('INBOX', true, cb); // read-only
}

imap.once('ready', () => {
    openInbox((err, box) => {
        if (err) throw err;

        const total = box.messages.total;

        if (total === 0) {
            console.log('No emails found.');
            imap.end();
            return;
        }

// ✅ last 60 emails
        const start = total > 100 ? total - 99 : 1;
        const range = `${start}:${total}`;

        console.log(`Fetching last 100 emails: ${range}...`);

        const fetch = imap.seq.fetch(range, { bodies: '' });

        fetch.on('message', (msg, seqno) => {
            msg.on('body', (stream) => {
                simpleParser(stream, (err, parsed) => {
                    if (err) {
                        console.error('Parser error:', err);
                        return;
                    }

                    const from = parsed.from?.text?.toLowerCase() || '';
                    const subject = parsed.subject?.toLowerCase() || '';

                    // Filter by sender & keyword
                    if (
                        (from.includes(TARGET_SENDER.toLowerCase()) || from.includes(TARGET_SENDER2.toLowerCase())) &&
                        subject.includes(KEYWORD.toLowerCase())
                    ) {
                        const text = parsed.text || parsed.html || '';

                        const data = parseEmail(text);
                        if (data && data.orderId) {
                            results.push(data);
                        }
                        /*
                        console.log('--- MATCHED EMAIL ---');
                        console.log('Subject:', parsed.subject);
                        console.log('Text:', text);
                        console.log('----------------------');
                        */
                    }
                });
            });
        });

        fetch.once('error', (err) => {
            console.error('Fetch error:', err);
        });

        fetch.once('end', async () => {
            console.log(`Done fetching ${results.length} matched emails.`);

// get existing orders FIRST
            const existingIds = await getExistingOrderIds();

// filter only new orders BEFORE enrichment
            const newOrders = results.filter(order =>
                order.orderId && !existingIds.has(order.orderId)
            );

            console.log(`🆕 New orders to process: ${newOrders.length}`);

            if (newOrders.length === 0) {
                console.log("Nothing new to add.");
                imap.end();
                return;
            }

// login only if needed
            const cookieHeader = await login();
            const axiosInstance = axios.create({
                headers: { ...liveHeaders, Cookie: cookieHeader },
                httpsAgent: agent,
                timeout: timeoutMs,
            });

// ✅ enrich ONLY new ones
            const enrichedResults = await addBuyerInfoToOrders(newOrders, axiosInstance);

// map rows
            const rowsToInsert = enrichedResults.map(mapToRow);

            try {
                await appendRows(rowsToInsert);
                console.log(`✅ Added ${rowsToInsert.length} new orders`);
            } catch (err) {
                console.error("❌ Append error:", err.message);
            }

            imap.end();
           /* console.log(`Done fetching ${results.length} matched emails.`);
            const cookieHeader = await login();
            const axiosInstance = axios.create({
                headers: { ...liveHeaders, Cookie: cookieHeader },
                httpsAgent: agent,            // ensure keepAlive: true when you create it
                timeout: timeoutMs,
            });
            const enrichedResults = await addBuyerInfoToOrders(results, axiosInstance);
            exportToExcel(enrichedResults);
            imap.end();*/
        });
    });
});

imap.once('error', (err) => {
    console.error('IMAP error:', err);
});

imap.once('end', () => {
    console.log('Connection ended');
});

imap.connect();