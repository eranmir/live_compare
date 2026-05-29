const axios = require("axios");
const {Telegraf} = require("telegraf");
const fs = require("fs");
const path = require('path');
const https = require('https');
const crypto = require('crypto');
const cheerio = require("cheerio");
const agent = new https.Agent({keepAlive: false});
const timeoutMs = 30000;
const minPrices = JSON.parse(
    fs.readFileSync("minPrices.json", "utf-8")
);

const {
    stadiums,
    chatId,
    tokens
} = require("./consts.js");

let requestCounter = 0;
const bot = new Telegraf("1753359218:AAEEQA45GMMUT0AwoAFXFfjB-vhyZB-qzJc");
const {liveHeaders, allocationMap, didNotUpdateChatId, extractNextAction, LOGIN_STATE_TREE} = require("./consts");
const {all} = require("axios");
const metaFilePath = path.join(__dirname, 'notUpdatedMessages_meta.json');
const filePath = path.join(__dirname, 'notUpdatedMessages.txt');
const EXPIRY_MINUTES = 60;
const RESET_INTERVAL_MS = 2 * 24 * 60 * 60 * 1000; // 2 days
const XLSX = require("xlsx");
const {quote} = require("telegraf/format");


const CHUNK_PATH_RE = /\/_next\/static\/chunks\/[^"'\s]+\.js/g;
const NAMED_STRING_RE = /"([a-zA-Z_$][\w$]*)"/g;
const HEX_STRING_RE = /"([a-f0-9]{20,80})"/g;
const MARKER_RE = /createServerReference|callServer|findSourceMapURL/;
const WINDOW_BACK = 500;


function writeSalesExcelFile(allGames) {
    const workbook = XLSX.utils.book_new();

    for (const game of allGames) {
        const sales = game.sales || [];

        // Create rows
        const rows = sales.map(s => ({
            category: s.category || "",
            section: s.section || "",
            splitAs: s.splitAs || "",
            seatingArrangement: s.seatingArrangement || "",
            allocation: s.allocation || "",
            restrictions: (s.restrictions || []).join(", "),
            shippingType: s.shippingType || "",
            quantity: s.quantity || "",
            sellAmount: s.sellAmount || "",
            createdOn: s.createdOn || "",
        }));

        // Headers
        const headers = [
            "category",
            "section",
            "splitAs",
            "seatingArrangement",
            "allocation",
            "restrictions",
            "shippingType",
            "quantity",
            "sellAmount",
            "createdOn",
        ];

        const worksheet = XLSX.utils.json_to_sheet(rows, { header: headers });

        // Excel tab name
        const sheetName = game.eventSummary.name
            ? game.eventSummary.name.substring(0, 31)  // Excel allows 31 chars
            : `${game.eventSummary.name.substring(0,31)}`;

        XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    }

    // Output path
    const filePath = path.join(__dirname, "rrz.xlsx");

    // Write file locally
    XLSX.writeFile(workbook, filePath);

    console.log(`📊 Excel file created: ${filePath}`);
}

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


function readSalesExcelFile(filePath) {
    const workbook = XLSX.readFile(filePath);
    const games = [];

    for (const sheetName of workbook.SheetNames) {
        const worksheet = workbook.Sheets[sheetName];

        // Convert rows back to objects
        const rows = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

        // Rebuild restrictions as array
        const sales = rows.map(r => ({
            category: r.category || "",
            section: r.section || "",
            splitAs: r.splitAs || "",
            seatingArrangement: r.seatingArrangement || "",
            allocation: r.allocation || "",
            restrictions: (r.restrictions ? r.restrictions.split(",").map(s => s.trim()) : []),
            shippingType: r.shippingType || "",
            quantity: r.quantity || "",
            sellAmount: r.sellAmount || "",
            createdOn: r.createdOn || "",
        }));

        games.push({
            eventSummary: { name: sheetName },
            sales
        });
    }

    return { workbook, games };
}



async function getAllSalesForMatches(allGames, cookieHeader) {
    const timeoutMs = 15000;

    const axiosInstance = axios.create({
        headers: {
            ...liveHeaders,
            Cookie: cookieHeader
        },
        httpsAgent: agent,
        timeout: timeoutMs,
    });

    // Run all games in parallel
    const results = await Promise.all(
        allGames.map(async (game) => {
            const url = `https://www.liveticketgroup.com/api/market-data/${game.id}/sales?take=1000000`;

            try {
                const resp = await axiosInstance.get(url);
                const sales = resp?.data || {};
                const orders = sales.orders || [];

                // Sort sales by sellAmount ascending
                orders.sort(
                    (a, b) => (Number(a.sellAmount) || 0) - (Number(b.sellAmount) || 0)
                );

                // Attach to game object
                return {
                    ...game,
                    sales: orders,
                };

            } catch (err) {
                console.error(`❌ Failed to get sales for match ${game.id}:`, err.message);

                return {
                    ...game,
                    sales: [], // attach empty array on error
                };
            }
        })
    );

    return results;
}


const sleep = (ms) => new Promise(r => setTimeout(r, ms));

function looksValidInventory(raw, expectedPage) {
    const needle = '"queries\\":[{\\"state\\":{\\"data\\":{\\"items\\":';
    const after = raw.split(needle)[1];
    if (!after) return false;

    const pageNeedle = expectedPage != null ? `,\\"pageNumber\\":${expectedPage}` : ',\\"pageNumber\\":';
    const before = after.split(pageNeedle)[0];
    if (!before) return false;

    try {
        const items = JSON.parse(before.replace(/\\"/g, '"'));
        return Array.isArray(items);
    } catch {
        return false;
    }
}

async function fetchPage(axiosInstance, page, pageSize) {
    const res = await axiosInstance.get(
        `https://www.liveticketgroup.com/inventory?page=${page}&pageSize=${pageSize}`
    );
    return res.data;
}

async function getAllGames(axiosInstance, {
    pageSize = 10,
    concurrency = 5,
    maxAttempts = 5,
    baseDelayMs = 500,
    timeoutMs = 15000,
} = {}) {


    // --- Page 1: discover totalPages + get initial items
    const firstRaw = await fetchPage(axiosInstance, 1, pageSize);

    const firstChunk = firstRaw.split('"queries\\":[{\\"state\\":{\\"data\\":{\\"items\\":')[1];
    if (!firstChunk) throw new Error("Failed to extract initial data block");

    const itemsBlock = firstChunk.split(',\\"pageNumber\\":1')[0];
    const totalPagesMatch = firstChunk.match(/\\"totalPages\\":(\d+)/);
    const totalPages = totalPagesMatch ? parseInt(totalPagesMatch[1], 10) : 1;

    let allItems = JSON.parse(itemsBlock.replace(/\\"/g, '"'));
    if (totalPages <= 1) return allItems;

    // --- Build retry-aware work queue
    const queue = [];
    for (let p = 2; p <= totalPages; p++) queue.push({ page: p, attempt: 0 });

    const failedPaths = [];  // for final reporting

    async function worker() {
        while (true) {
            const task = queue.shift();
            if (!task) break;

            const { page, attempt } = task;
            try {
                // small jitter so workers don't align
                await sleep(Math.floor(Math.random() * 150));
                const raw = await fetchPage(axiosInstance, page, pageSize);

                if (!looksValidInventory(raw, page)) {
                    throw new Error("Body did not match inventory signature");
                }

                // parse items (same parsing you used)
                const data = raw
                    .split('"queries\\":[{\\"state\\":{\\"data\\":{\\"items\\":')[1]
                    .split(`,\\"pageNumber\\":${page}`)[0];
                const items = JSON.parse(data.replace(/\\"/g, '"'));
                allItems.push(...items);

            } catch (err) {
                // requeue with backoff if we have attempts left
                const nextAttempt = attempt + 1;
                if (nextAttempt <= maxAttempts) {
                    const jitter = Math.floor(Math.random() * 250);
                    const backoff = baseDelayMs * Math.pow(2, nextAttempt - 1) + jitter;
                    // schedule reinsert after backoff
                    setTimeout(() => queue.push({ page, attempt: nextAttempt }), backoff);
                } else {
                    // keep a breadcrumb for investigation
                    failedPaths.push(`/inventory?page=${page}&pageSize=${pageSize}`);
                    // (optional) console.warn(...) here
                }
            }
        }
    }

    // spin workers
    const workers = Array.from({ length: Math.min(concurrency, queue.length) }, worker);
    await Promise.all(workers);

    if (failedPaths.length) {
        console.warn("Some pages never validated:", failedPaths);
        // choose: either throw, or return partial + the list
        // throw new Error(`Pages failed after retries: ${failedPaths.join(", ")}`);
    }

    return allItems;
}

const chunk = (arr, size) => {
    const out = [];
    for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
    return out;
};
async function getAllOffersApi(axiosInstance,allGames) {


    // Fetch offers for each game (parallel)
    const results = await Promise.all(
        allGames.map(async (game) => {
            const url = `https://www.liveticketgroup.com/api/market-data/${game.id}/listings`;

            try {
                const resp = await axiosInstance.get(url);
                const listings = resp?.data?.listings || []; // ensure array

                return {
                    ...game,          // keep all original game fields
                    allOffers: listings
                };

            } catch (err) {
                console.error(`❌ Failed to get sales for match ${game.id}:`, err.message);

                return {
                    ...game,
                    allOffers: []     // empty on error
                };
            }
        })
    );

    return results;
}

async function getAllOffers(allGames) {
    const BATCH_SIZE = 10;
    const BETWEEN_BATCH_SLEEP_MS = 65000; // 1m05s safety buffer
    const AllOffers = [];

    const batches = chunk(allGames, BATCH_SIZE);

    for (let b = 0; b < batches.length; b++) {
        const games = batches[b];
        const batchOffers = [];

        // process each game sequentially
        for (const { id, eventSummary, venueSummary } of games) {
            const match = eventSummary.name.trim().toLowerCase().replace(/ /g, '-').replace('-vs-', '-v-');
            const league = eventSummary.typeName.replace('vs', 'v')
                .trim().replace('& ', '').toLowerCase().replace(/ /g, '-');
            const stadium = venueSummary.name;

            const offers = await getSingleOffer(id, match, league);
            batchOffers.push({ id, match, league, offers, stadium });

            // optional: small delay between each request if needed
            // await sleep(2000);
        }

        AllOffers.push(...batchOffers);

        await sendTelegramMessage(`processed offers: ${AllOffers.length} so far`);

        if (b + 1 < batches.length) {
            await sleep(BETWEEN_BATCH_SLEEP_MS);
        }
    }

    await sendTelegramMessage('all offers length: ' + AllOffers.length);
    return AllOffers;
}

async function getMyOffersSingleGame(eventId, cookieHeader) {
    return await axios.get(`https://www.liveticketgroup.com/inventory/event/${eventId}`, {
        headers: {
            ...liveHeaders,
            Cookie: cookieHeader  // Capital-C preferred for HTTP
        },
        httpsAgent: agent
    });
}

function mergeMyOfferFields(allGames, myOffersWithFace) {
    // Build map: gameId → Map(ticketId → fullOfferObject)
    const offerMap = new Map();

    for (const entry of myOffersWithFace) {
        const { id, myOffers } = entry;

        const ticketMap = new Map(
            myOffers.map(o => [o.ticketId, o])
        );

        offerMap.set(id, ticketMap);
    }

    // Now merge fields into allGames.myOffers
    return allGames.map(game => {
        const gameOfferMap = offerMap.get(game.id) || new Map();

        const updatedMyOffers = game.myOffers.map(o => {
            const realOffer = gameOfferMap.get(o.ticketId);

            if (!realOffer) return o; // offer not found → return unchanged

            return {
                ...o,
                faceAmount: realOffer.faceAmount ?? o.faceAmount,
                allocationId: realOffer.allocationId ?? o.allocationId,
                ticketOptions: realOffer.ticketOptions ?? o.ticketOptions,
                layoutSectionId: realOffer.venueLayoutCategory?.id ?? o.venueLayoutCategoryId
            };
        });

        return {
            ...game,
            myOffers: updatedMyOffers
        };
    });
}


async function separateOffersAPI(allGames, cookieHeader) {
        allGames = allGames.map(game => {
        const myOffers = game.allOffers.filter(o => o.currentBroker === true);
        const theirOffers = game.allOffers.filter(o => !o.currentBroker);

        return {
            ...game,
            myOffers,
            theirOffers
        };
    });

    const myOffersWithExtraInfo = await Promise.all(
        allGames.map(async ({id}) => {
            const offer = await getMyOffersSingleGame(id, cookieHeader);
            // fix : make sure i get all offers from game
            const jsonText = offer.data.split('{\\"data\\":{\\"items\\":')[1].split(',\\"pageNumber\\":1')[0];
            const parsedOffers = JSON.parse(jsonText.replace(/\\"/g, '"'));
            return {id, myOffers: parsedOffers}; // or format as needed
        })
    );

    allGames = mergeMyOfferFields(allGames, myOffersWithExtraInfo)
    return allGames;
}

/*
async function separateOffers(allTheOffers, cookieHeader) {

    const myOffers = await Promise.all(
        allTheOffers.map(async ({id}) => {
            const offer = await getMyOffersSingleGame(id, cookieHeader);
            // fix : make sure i get all offers from game
            const jsonText = offer.data.split('{\\"data\\":{\\"items\\":')[1].split(',\\"pageNumber\\":1')[0];
            const parsedOffers = JSON.parse(jsonText.replace(/\\"/g, '"'));
            return {id, myOffers: parsedOffers}; // or format as needed
        })
    );

    return allTheOffers.map(({id, match, stadium, offers}) => {
        const myMatchOffersEntry = myOffers.find(o => o.id === id);
        const myMatchOffers = myMatchOffersEntry?.myOffers || [];

        const myTicketIdToFaceAmount = new Map(
            myMatchOffers.map(({ticketId, faceAmount}) => [ticketId, faceAmount])
        );

        const myTicketIds = new Set(myMatchOffers.map(o => o.ticketId));

        const myOffersForMatch = offers
            .filter(o => myTicketIds.has(o.ticketId))
            .map(o => ({
                ...o,
                faceAmount: myTicketIdToFaceAmount.get(o.ticketId) || null
            }));

        const theirOffersForMatch = offers.filter(o => !myTicketIds.has(o.ticketId));

        return {
            id,
            match,
            stadium,
            myOffers: myOffersForMatch,
            theirOffers: theirOffersForMatch
        };
    });
}

function organizeAllOffers(allMatchesOffers) {
    allMatchesOffers.forEach((allOffers) => allOffers.offers?.forEach(offer => {
        offer.customAmount = categorizeSeating(offer);
        const restrictionsOption = offer.ticketOptions.find(option => option.type === "Restrictions");
        if (offer.ticketOptions.length > 1) {
            offer.isRestricted = (restrictionsOption?.options[0]?.name === "Restricted View" || (restrictionsOption?.options[1] && restrictionsOption?.options[1]?.name === "Restricted View"));
            offer.isJuniors = restrictionsOption?.options[0]?.name.includes("Junior") && !restrictionsOption?.options[0]?.name.includes("Adult") || (restrictionsOption?.options[1] && restrictionsOption?.options[1]?.name.includes("Junior") && !restrictionsOption?.options[1]?.name.includes("Adult"));
            offer.isAdultJuniors = restrictionsOption?.options[0]?.name.includes("Junior") && restrictionsOption?.options[0]?.name.includes("Adult") || (restrictionsOption?.options[1] && restrictionsOption?.options[1]?.name.includes("Junior") && restrictionsOption?.options[1]?.name.includes("Adult"))
        } else {
            offer.isRestricted = false;
            offer.isJuniors = false;
            offer.isAdultJuniors = false;
        }
    }));

    return allMatchesOffers;
}*/

function organizeAllOffersAPI(allMatchesOffers) {
    allMatchesOffers.forEach((game) => game.allOffers?.forEach(offer => {
        offer.customAmount = categorizeSeatingAPI(offer);
        const restrictions = offer.restrictions || [];

        offer.isRestricted = false;
        offer.isJuniors = false;
        offer.isAdultJuniors = false;

        for (const r of restrictions) {
            const name = r?.name || "";

            // Restricted View
            if (name === "Restricted View") {
                offer.isRestricted = true;
            }

            // Juniors only (Junior present, Adult NOT present)
            if ((name.includes("Junior") && !name.includes("Adult")) || (name.includes("Young"))) {
                offer.isJuniors = true;
            }

            // Adult + Juniors mixed tickets
            if (name.includes("Junior") && name.includes("Adult")) {
                offer.isAdultJuniors = true;
            }
        }
    }));

    return allMatchesOffers;
}

async function getOffersToFix(merged) {
    let didNotUpdateMessages = [];
    let offersToFix = [];

    try {
        for (const currentMatch of merged) {

            // 👉 this already returns myOffers WITH cheapestPrice
            const updatedMyOffers = findCheapestPrices(
                currentMatch.myOffers,
                currentMatch.theirOffers,
                currentMatch.venueSummary.name
            );

            // ✅ overwrite original myOffers with enriched version

            for (const off of updatedMyOffers) {
                try {
                    if (
                        off.cheapestPrice !== null &&
                        Number(off.cheapestPrice.toFixed(2)) !== off.sellAmount
                    ) {
                        if (minPrices[off.ticketId] && off.cheapestPrice >= minPrices[off.ticketId]) {
                            off.matchName = currentMatch.eventSummary.name;
                            off.matchId = currentMatch.eventSummary.id;

                            offersToFix.push(off);
                            off.sellAmount = off.cheapestPrice;
                        } else {
                            didNotUpdateMessages.push(
                                `did not update ${currentMatch?.eventSummary.name} in section ${off.categoryName} for ${off.customAmount} from ${off.sellAmount} to ${off.cheapestPrice} because minimum is ${off.faceAmount}`
                            );
                        }
                    }

                } catch (e) {
                    console.log('error processing offer', e);
                }
            }

            currentMatch.myOffers = updatedMyOffers;
        }

        return {
            offersToFix,
            didNotUpdateMessages,
            merged // ✅ now includes cheapestPrice inside myOffers
        };

    } catch (error) {
        console.log(error);
    }
}

/*async function getOffersToFix(merged) {
    let myOffers;
    let didNotUpdateMessages = [];
    let offersToFix = [];
    try {
        for (const currentMatch of merged) {
            myOffers = findCheapestPrices(currentMatch.myOffers, currentMatch.theirOffers, currentMatch.venueSummary.name);
            for (const off of myOffers) {
                try {
                    if (off.cheapestPrice !== null && Number(off.cheapestPrice.toFixed(2)) !== off.sellAmount) {
                        if (!off.faceAmount || off.cheapestPrice >= off.faceAmount) {
                            off.matchName = currentMatch.eventSummary.name;
                            off.matchId = currentMatch.eventSummary.id;
                            offersToFix.push(off)
                        } else if (off.cheapestPrice < off.faceAmount) {
                            didNotUpdateMessages.push(`did not update ${currentMatch?.eventSummary.name} in section ${off.categoryName} for ${off.customAmount} from ${off.sellAmount} to ${off.cheapestPrice} because minimum is ${off.faceAmount}`);
                        }
                    }

                } catch (e) {
                    console.log('error')
                }
            }
        }

        return {offersToFix, didNotUpdateMessages};
    } catch (error) {
        console.log(error);
    }
}*/

function categorizeSeating(offer) {
    const seatingArrangementOption = offer.ticketOptions.find(option => option.type === "SeatingArrangement");

    if (!seatingArrangementOption) {
        return "Unknown Configuration"; // No seating arrangement found
    }

    const code = seatingArrangementOption.options[0].code;
    const maxQuantity = Math.max(...offer.quantities);

    if (maxQuantity >= 5 && code === "1SA") {
        return "5 Seated Together";
    } else if (code === "1SC") {
        return "Connecting";
    } else if ((maxQuantity === 4 && (code === "1SA" || code === "1S4")) || (maxQuantity > 4 && code === "1S4")) {
        return "4 Seated Together";
    } else if ((maxQuantity === 3 && (code === "1SA" || code === "1S3" || code === "1S4")) || (maxQuantity > 3 && code === "1S3")) {
        return "3 Seated Together";
    } else if ((maxQuantity === 2 && (code === "1SA" || code === "1S2" || code === "1S3" || code === "1S4")) || (maxQuantity > 2 && code === "1S2")) {
        return "2 Seated Together";
    } else if (maxQuantity === 1 || code === "1S1") {
        return "1 Seated Together";
    } else {
        return "Unknown Configuration";
    }
}

function categorizeSeatingAPI(offer) {
    let arrangement = offer.seatingArrangement;
    if (!arrangement) {
        return "Unknown Configuration"; // No seating arrangement found
    }

    const maxQuantity = offer.quantity;

    if (maxQuantity >= 5 && arrangement === "All Together") {
        return "5 Seated Together";
    } else if (arrangement === "Connecting Seats") {
        return "Connecting";
    } else if ((maxQuantity === 4 && (arrangement === "All Together" || arrangement === "Up To 4 Together")) || (maxQuantity > 4 && arrangement === "Up To 4 Together")) {
        return "4 Seated Together";
    } else if ((maxQuantity === 3 && (arrangement === "All Together" || arrangement === "Up To 3 Together" || arrangement === "Up To 4 Together")) || (maxQuantity > 3 && arrangement === "Up To 3 Together")) {
        return "3 Seated Together";
    } else if ((maxQuantity === 2 && (arrangement === "All Together" || arrangement === "Up To 2 Together" || arrangement === "Up To 3 Together" || arrangement === "Up To 4 Together")) || (maxQuantity > 2 && arrangement === "Up To 2 Together")) {
        return "2 Seated Together";
    } else if (maxQuantity === 1 || arrangement === "Single Seat(s)") {
        return "1 Seated Together";
    } else {
        return "Unknown Configuration";
    }
}


function findCheapestPrices(myOffers, otherOffers, stadium) {
    return myOffers.map(myOffer => {
        const currStadium = stadiums.get(stadium);
        const myCustomAmount = myOffer.customAmount;
        const myRelevantSeatingCategory = myOffer.categoryName;
        const myRelevantBlock = myOffer.sectionName;
        let myCentralLevel = myRelevantBlock !== null ? currStadium?.get(myRelevantBlock) : 100;
        let theirCentralLevel;
        let theirRelevantSeatingCategory
        let theirRelevantBlock;
        let relevantOffers = otherOffers.filter(offer => {
            theirRelevantSeatingCategory = offer.categoryName;
            theirRelevantBlock = offer.sectionName;
            if (myRelevantBlock !== undefined && myRelevantBlock !== theirRelevantBlock)
            return false;

            return theirRelevantSeatingCategory.trim() === myRelevantSeatingCategory.trim();
        });

        if (!myOffer.isRestricted) {
            relevantOffers = relevantOffers.filter(offer => !offer.isRestricted);
        }

        if (!myOffer.isJuniors) {
            relevantOffers = relevantOffers.filter(offer => !offer.isJuniors);
        }
        if (!myOffer.isAdultJuniors && !myOffer.isJuniors) {
            relevantOffers = relevantOffers.filter(offer => !offer.isAdultJuniors);
        }

        let filteredOffers = relevantOffers.filter(offer => {
            const otherCustomAmount = offer.customAmount;
            switch (myCustomAmount) {
                case "1 Seated Together":
                    return true;
                case "Connecting":
                    return otherCustomAmount !== "1 Seated Together";
                case "2 Seated Together":
                    return otherCustomAmount !== "1 Seated Together" && otherCustomAmount !== "Connecting";
                case "3 Seated Together":
                    return otherCustomAmount === "3 Seated Together" || otherCustomAmount === "5 Seated Together"; /*|| (otherCustomAmount === "4 Seated Together" && offer.quantities.includes(3)*/
                case "4 Seated Together":
                    return otherCustomAmount === "4 Seated Together" || (otherCustomAmount === "5 Seated Together" /*&& offer.quantities.includes(4)*/);
                case "5 Seated Together":
                    return otherCustomAmount === "3 Seated Together" || otherCustomAmount === "5 Seated Together";
                default:
                    return false; // In case of unexpected customAmount
            }
        });

        let prices = filteredOffers.map(offer => offer.sellAmount);
        prices.sort((a, b) => a - b);

        // Find the cheapest price among the filtered offers
        let cheapestPrice;
        let secondCheapest;
        if (prices.length > 0)
            cheapestPrice = prices[0];

        if (prices.length > 1)
            secondCheapest = prices[1];

        if (cheapestPrice && secondCheapest && secondCheapest - cheapestPrice > 974.99) {
            cheapestPrice = secondCheapest
        }
        if (!cheapestPrice) {
            filteredOffers = relevantOffers.filter(offer => {
                const otherCustomAmount = offer.customAmount;
                switch (myCustomAmount) {
                    case "1 Seated Together":
                        return true; // Compare with all
                    case "2 Seated Together":
                    case "3 Seated Together":
                    case "4 Seated Together":
                    case "5 Seated Together":
                        return otherCustomAmount !== "1 Seated Together" && otherCustomAmount !== "2 Seated Together" && otherCustomAmount !== "Connecting";
                    case "Connecting":
                        return otherCustomAmount !== "1 Seated Together";
                    default:
                        return false; // In case of unexpected customAmount
                }
            });

            cheapestPrice = Math.min(...filteredOffers.map(offer => offer.sellAmount));
        }
        let newPrice;
        if ((myOffer.sellAmount < cheapestPrice) && ((cheapestPrice - myOffer.sellAmount < 2) || (myOffer.isRestricted && cheapestPrice - myOffer.sellAmount < 5))) {
            newPrice = myOffer.sellAmount;
        } else {
            let deduction = myOffer.isRestricted
                ? (Math.random() * (2.5 - 1.5)) + 1.5   // 1.50 → 2.50
                : (Math.random() * (0.10 - 0.02)) + 0.02; // 0.02 → 0.10

            newPrice = cheapestPrice - deduction;
        }

        return {
            ...myOffer,
            cheapestPrice: isFinite(newPrice) ? newPrice : null // Return null if no valid offers found
        };
    });
}

/*
async function fixPrices(pricesToFix, cookieHeader) {
    let updatedMessages = [];
    await Promise.all(
        pricesToFix.map(async (currentOffer) => {
            try {
                let m = await axios.put(
                    "https://www.liveticketgroup.com/api/listing/update",
                    {
                        [currentOffer.ticketId]: {
                            sellAmount: currentOffer.cheapestPrice,
                            layoutSectionId: currentOffer.layoutSectionId,
                           // faceAmount: currentOffer.faceAmount,
                            allocation: allocationMap[currentOffer.allocationId],
                            ticketOptions: currentOffer.ticketOptions,
                        },
                    },
                    {
                        headers: {
                            accept: "application/json, text/plain, *!/!*",
                            "accept-language": "en-US,en;q=0.9",
                            "content-type": "application/json",
                            cookie: cookieHeader,
                            referer: "https://www.liveticketgroup.com/inventory/event/38617",
                            "Referrer-Policy": "strict-origin-when-cross-origin",
                        },
                        httpsAgent: agent
                    }
                );

                updatedMessages.push(`updated ${currentOffer?.matchName} in section ${currentOffer.section} for ${currentOffer.customAmount} from ${currentOffer.sellAmount} to ${currentOffer.cheapestPrice}`)
            } catch (err) {
                updatedMessages.push(`failed to update ${currentOffer.match} in section ${currentOffer.section} for ${currentOffer.customAmount}`)
                console.error(`Failed to update ticket ${currentOffer.ticketId}:`, err.message);
            }
        })
    );

    return updatedMessages;
}
*/
async function removeNotes(listings, cookieHeader) {
    let updatedMessages = [];

    // ✅ flatten listings → [{ticketId, eventId}]
    const tasks = [];

    for (const group of listings) {
        for (const ticket of group.ticket) {
            if (ticket.quantity !== 6)
            tasks.push({
                ticketId: ticket.id,
                eventId: group.eventId
            });
        }
    }

    const batchSize = 80;

    for (let i = 0; i < tasks.length; i += batchSize) {
        const batch = tasks.slice(i, i + batchSize);

        console.log(`🚀 Running batch ${i / batchSize + 1}`);

        await Promise.allSettled(
            batch.map(async ({ ticketId, eventId }) => {
                try {
                    await axios.patch(
                        `https://www.liveticketgroup.com/api/listing/${ticketId}`,
                        [
                            {
                                op: "replace",
                                path: "/quantity",
                                value: 6
                            }
                        ],
                        {
                            headers: {
                                "accept": "application/json, text/plain, */*",
                                "content-type": "application/json",
                                "cookie": cookieHeader,
                                "referer": `https://www.liveticketgroup.com/inventory/event/${eventId}/ticket/${ticketId}`
                            },
                            httpsAgent: agent
                        }
                    );

                    updatedMessages.push(`✅ cleared notes for ticket ${ticketId}`);

                } catch (err) {
                    updatedMessages.push(`❌ failed ticket ${ticketId}`);

                    console.error(
                        `Failed ticket ${ticketId}:`,
                        err.response?.status,
                        err.response?.data
                    );
                }
            })
        );

        // ⏳ wait 1 minute between batches
        if (i + batchSize < tasks.length) {
            console.log("⏳ Waiting 60 seconds...");
            await new Promise(res => setTimeout(res, 60000));
        }
    }

    console.log("✅ Done removing notes");

    return updatedMessages;
}
async function fixPrices(pricesToFix, cookieHeader) {
    let updatedMessages = [];

    await Promise.all(
        pricesToFix.map(async (currentOffer) => {
            try {
                const res = await axios.patch(
                    `https://www.liveticketgroup.com/api/listing/${currentOffer.ticketId}`,
                    [
                        {
                            op: "replace",
                            path: "/sellAmount",
                            value: currentOffer.cheapestPrice
                        }
                    ],
                    {
                        headers: {
                            "accept": "application/json, text/plain, */*",
                            "content-type": "application/json",
                            "cookie": cookieHeader,
                            "referer": `https://www.liveticketgroup.com/inventory/event/${currentOffer.eventId}/ticket/${currentOffer.ticketId}`
                        },
                        httpsAgent: agent
                    }
                );

                updatedMessages.push(
                    `✅ updated ${currentOffer?.matchName} in section ${currentOffer.section} (${currentOffer.customAmount}) from ${currentOffer.sellAmount} → ${currentOffer.cheapestPrice}`
                );

            } catch (err) {
                updatedMessages.push(
                    `❌ failed ${currentOffer.matchName} (${currentOffer.ticketId})`
                );

                console.error(
                    `Failed to update ticket ${currentOffer.ticketId}:`,
                    err.response?.status,
                    err.response?.data
                );
            }
        })
    );

    return updatedMessages;
}

function findResale(allOffers) {
    //NO ADDED FEES
    let xx = [];
    for (let i = 0; i < Object.keys(allOffers).length; i++) {
        xx = xx.concat(allOffers[Object.keys(allOffers)[i]]);
    }

    xx = xx.filter((y) => y.row.toLowerCase().includes("fee"));
    let cheapest = false;
    let mm = []
    xx.forEach((oo) => {
        cheapest = false;
        if (oo.badges) {
            oo.badges.forEach((element) => {
                if (element.includes("cheapest") || element.includes("Cheapest")) {
                    cheapest = true;
                }
            })
            if (cheapest === true) {
                mm.push(oo)
            }
        }
    })

    return mm;
}

async function promisePool(items, poolLimit, handler) {
    const results = [];
    const executing = [];

    for (const item of items) {
        const p = Promise.resolve().then(() => handler(item));
        results.push(p);

        if (poolLimit <= items.length) {
            const e = p.then(() => executing.splice(executing.indexOf(e), 1));
            executing.push(e);
            if (executing.length >= poolLimit) await Promise.race(executing);
        }
    }

    return Promise.all(results);
}


async function getSingleOffer(eventId, match, league) {
    try {
        if (eventId) {
            // Fetch the first page to get total pages
            let firstPageUrl = `https://www.livefootballtickets.com/api/fixtures/${eventId}?eventCode=${match}&eventTypeCode=${league}&locale=en-GB&pageNumber=1&pageSize=8000`;
            requestCounter++;
            let firstPageResponse = await axios.get(firstPageUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                    'Accept-Language': 'en-US,en;q=0.5',
                    'Referer': 'https://www.google.com/',
                    'Connection': 'keep-alive',
                    'Upgrade-Insecure-Requests': '1',
                },
                httpsAgent: agent
            });

            if (!firstPageResponse.data.tickets || firstPageResponse.data.tickets.totalPages === 0) {
                return [];
            }

            let tickets = firstPageResponse.data.tickets.items;
            let pagesLength = firstPageResponse.data.tickets.totalPages;

            // Create an array of promises to fetch the remaining pages
            let pagePromises = [];
            for (let i = 2; i <= pagesLength; i++) {
                let pagesUrl = `https://www.livefootballtickets.com/api/fixtures/${eventId}?eventCode=${match}&eventTypeCode=${league}&locale=en-GB&pageNumber=${i}&pageSize=8000`;
                requestCounter++;
                pagePromises.push(axios.get(pagesUrl, {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                        'Accept-Language': 'en-US,en;q=0.5',
                        'Referer': 'https://www.google.com/',
                        'Connection': 'keep-alive',
                        'Upgrade-Insecure-Requests': '1',
                    },
                    httpsAgent: agent
                }));
            }

            // Await all promises and extract the ticket items from each response
            let pageResponses = await Promise.all(pagePromises);
            pageResponses.forEach(response => {
                tickets = tickets.concat(response.data.tickets?.items);
            });

            return tickets;
        }

        return [];
    } catch (e) {
        console.error("Error fetching tickets:", e);
        return [];
    }
}

async function sendTelegramMessage(message) {
    try {
        const index = crypto.randomInt(0, tokens.length);
        const randomToken = tokens[index];
        const bot = new Telegraf(randomToken);
       // await bot.telegram.sendMessage(didNotUpdateChatId, message);
        await bot.telegram.sendMessage(chatId, message);
    } catch (e) {
        console.log(e)
    }
}

function normalizeMessage(msg) {
    // This regex removes the "to <number>" part in "from <number> to <number>"
    return msg.replace(/to\s[\d.]+/, 'to');
}

async function sendDidNotUpdateMessages(messages) {
    const now = Date.now();

    let lastReset = 0;
    if (fs.existsSync(metaFilePath)) {
        try {
            const meta = JSON.parse(fs.readFileSync(metaFilePath, 'utf-8'));
            lastReset = meta.lastReset || 0;
        } catch {
            // ignore broken meta file
        }
    }

    if (now - lastReset > RESET_INTERVAL_MS) {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
        fs.writeFileSync(filePath, '', 'utf-8'); // recreate empty file
        fs.writeFileSync(metaFilePath, JSON.stringify({lastReset: now}), 'utf-8');
    }

    // Read existing entries
    let existingEntries = {};
    if (fs.existsSync(filePath)) {
        const lines = fs.readFileSync(filePath, 'utf-8').split('\n').filter(Boolean);
        for (const line of lines) {
            const [msg, timestamp] = line.split('|||');
            existingEntries[msg] = parseInt(timestamp, 10);
        }
    }

    const messagesToSend = messages.filter(msg => {
        const key = normalizeMessage(msg);
        const lastSent = existingEntries[key];
        return !lastSent || (now - lastSent > EXPIRY_MINUTES * 60 * 1000);
    });

    // Send eligible messages
    await Promise.all(messagesToSend.map(async (message) => {
        const key = normalizeMessage(message);
        const index = crypto.randomInt(0, tokens.length);
        const randomToken = tokens[index];
        const bot = new Telegraf(randomToken);
        try {
            await bot.telegram.sendMessage(didNotUpdateChatId, message);
            existingEntries[key] = now; // Always use normalized key
        } catch (error) {
            console.error(`Failed to send message with token ${randomToken}:`, error.message);
        }
    }));

    // Write updated entries to file
    const fileContent = Object.entries(existingEntries)
        .map(([key, ts]) => `${key}|||${ts}`)
        .join('\n');

    fs.writeFileSync(filePath, fileContent, 'utf-8');
}

function mergeApiSalesIntoExcel(apiGames, excelPath) {
    const { workbook, games: excelGames } = readSalesExcelFile(excelPath);

    for (const apiGame of apiGames) {
        const apiName = apiGame.eventSummary.name.substring(0, 31);

        // Find matching sheet
        const excelGame = excelGames.find(g => g.eventSummary.name === apiName);
        if (!excelGame) {
            console.warn(`⚠ Sheet for '${apiName}' not found — skipping`);
            continue;
        }

        const existingSales = excelGame.sales;
        const newSales = apiGame.sales || [];
        let kk = 0;

        // Merge unique sales only
        for (const sale of newSales) {
            const exists = existingSales.some(s =>
                s.category === sale.category &&
                Number(s.sellAmount) === Number(s.sellAmount) &&
                s.createdOn === sale.createdOn
            );

            if (!exists) {
                existingSales.push({
                    ...sale,
                    restrictions: sale.restrictions || []
                });
                console.log(`➕ Added sale to ${apiName}:`, sale.sellAmount);
            } else {
                console.log(kk)
                console.log(`⏭ Already exists, skipping sale in ${apiName}`);
            }
            kk++
        }

        // Rewrite sheet
        const updatedRows = existingSales.map(s => ({
            category: s.category,
            section: s.section || "",
            splitAs: s.splitAs,
            seatingArrangement: s.seatingArrangement,
            allocation: s.allocation,
            restrictions: s.restrictions.join(", "),
            shippingType: s.shippingType,
            quantity: s.quantity,
            sellAmount: s.sellAmount,
            createdOn: s.createdOn
        }));

        const worksheet = XLSX.utils.json_to_sheet(updatedRows);
        workbook.Sheets[apiName] = worksheet;
    }

    // Finally save the updated file
    XLSX.writeFile(workbook, excelPath);

    console.log("✅ Excel file updated successfully:", excelPath);
}


function saveListingsToFile(data) {
    try {
        fs.writeFileSync(
            "listings.json",
            JSON.stringify(data, null, 2), // pretty JSON
            "utf-8"
        );
        console.log("✅ listings.json saved");
    } catch (err) {
        console.error("❌ Failed to write file:", err);
    }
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

(async () => {
    try {
        const res = await extractNextAction({
            origin: 'https://www.liveticketgroup.com',
            pagePath: '/login',
            actionName: 'login',
            stateTree: LOGIN_STATE_TREE
        });

      //  console.log(JSON.stringify(res, null, 2));
        await sendTelegramMessage("start");
        liveHeaders["next-action"] = res.nextAction;
        liveHeaders["next-router-state-tree"]= res.nextRouterStateTree;
        const cookieHeader = await login();
        const axiosInstance = axios.create({
            headers: { ...liveHeaders, Cookie: cookieHeader },
            httpsAgent: agent,            // ensure keepAlive: true when you create it
            timeout: timeoutMs,
        });

       // let order = await getOrder(axiosInstance, 1808153)
        let allGames = await getAllGames(axiosInstance);
        /*allGames = await getAllSalesForMatches(allGames, cookieHeader);
        await mergeApiSalesIntoExcel(allGames, "yyy.xlsx");*/
       // allGames.splice(100);
        allGames = await getAllOffersApi(axiosInstance,allGames);
       // let allOffers = await getAllOffers(allGames);
        //allOffers = organizeAllOffers(allOffers);
        allGames = organizeAllOffersAPI(allGames);

        //let merged = await separateOffers(allOffers, cookieHeader);
        let merged = await separateOffersAPI(allGames, cookieHeader);
        let ids = [];
        merged.forEach((x) => {
          ids = ids.concat({ticket: x.myOffers.map((y)=> { return {id:y.ticketId, quantity: y.quantity}}), eventId:  x.eventSummary.id})
        })
        await removeNotes(ids, cookieHeader)
        const result = await getOffersToFix(merged);

        const offersToFix = result.offersToFix;
        const updatedMerged = result.merged;
        updatedMerged.map((x) => x.allOffers = []);
        updatedMerged.map((x) => x.theirOffers = []);
        await fixPrices(offersToFix, cookieHeader);
        saveListingsToFile(updatedMerged)
        /*for (let updatedOffer of updatedOffers) {
            await sendTelegramMessage(updatedOffer)
            await new Promise((res) => setTimeout(() => res(true), 1000));
        }

        await sendDidNotUpdateMessages(didNotUpdateMessages);
        console.log('request counter')
        console.log(requestCounter)*/
        console.log('finish')
        await sendTelegramMessage("finish");

    } catch (error) {
        console.log(error)
    }


})()