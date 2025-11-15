const axios = require("axios");
const {Telegraf} = require("telegraf");
const fs = require("fs");
const path = require('path');
const https = require('https');
const crypto = require('crypto');
const agent = new https.Agent({keepAlive: false});

const {
    stadiums,
    chatId,
    tokens
} = require("./consts.js");

let requestCounter = 0;
const bot = new Telegraf("1753359218:AAEEQA45GMMUT0AwoAFXFfjB-vhyZB-qzJc");
const {liveHeaders, allocationMap, didNotUpdateChatId} = require("./consts");
const {all} = require("axios");
const metaFilePath = path.join(__dirname, 'notUpdatedMessages_meta.json');
const filePath = path.join(__dirname, 'notUpdatedMessages.txt');
const EXPIRY_MINUTES = 60;
const RESET_INTERVAL_MS = 2 * 24 * 60 * 60 * 1000; // 2 days


async function login() {
    const loginPayload = "[{\"email\":\"yuvalgor1357@gmail.com\",\"password\":\"=SPORTivi2024GBP\"}]";

    const loginResp = await axios.post(
        "https://www.liveticketgroup.com/login",
        loginPayload,
        {
            headers: liveHeaders,
            maxRedirects: 0,
            validateStatus: () => true,
            httpsAgent: agent
        }
    );

    return loginResp.headers["set-cookie"]
        .map(cookie => cookie.split(';')[0]) // Get only the key=value part
        .join('; ');
}

/*
async function getAllGames(cookieHeader) {
    let allGames = await axios.get("https://www.liveticketgroup.com/inventory?pageSize=400", {
        headers: {
            ...liveHeaders,
            Cookie: cookieHeader
        }
    });
    // fix to get all game in all pages
    allGames = allGames.data.split('"queries\\":[{\\"state\\":{\\"data\\":{\\"items\\":')[1].split(',\\"pageNumber\\":1')[0];
    allGames = allGames.replace(/\\"/g, '"');

    return JSON.parse(allGames);
}
*/

/*
async function getAllGames(cookieHeader) {
    const pageSize = 10;

    // Step 1: Fetch page 1 to get totalPages
    const firstRes = await axios.get(`https://www.liveticketgroup.com/inventory?page=1&pageSize=${pageSize}`, {
        headers: {
            ...liveHeaders,
            Cookie: cookieHeader
        },
        httpsAgent: agent
    });


    const raw = firstRes.data;

    let chunk;
    try {
        chunk = raw.split('"queries\\":[{\\"state\\":{\\"data\\":{\\"items\\":')[1];
    } catch (e) {
        throw new Error("Failed to extract initial data block");
    }

    const itemsBlock = chunk.split(',\\"pageNumber\\":1')[0];
    const totalPagesMatch = chunk.match(/\\"totalPages\\":(\d+)/);
    const totalPages = totalPagesMatch ? parseInt(totalPagesMatch[1]) : 1;

    let allItems = JSON.parse(itemsBlock.replace(/\\"/g, '"'));

    if (totalPages <= 1) return allItems;

    // Step 2: Generate page requests for 2 to totalPages
    const pageRequests = [];
    for (let page = 2; page <= totalPages; page++) {
        pageRequests.push(
            axios.get(`https://www.liveticketgroup.com/inventory?page=${page}&pageSize=${pageSize}`, {
                headers: {
                    ...liveHeaders,
                    Cookie: cookieHeader
                },
                httpsAgent: agent
            })
        );
    }

    // Step 3: Run all in parallel
    const responses = await Promise.all(pageRequests);

    // Step 4: Parse and extract items from each
    for (const res of responses) {
        try {
            const data = res.data
                .split('"queries\\":[{\\"state\\":{\\"data\\":{\\"items\\":')[1]
                .split(',\\"pageNumber\\":')[0];

            const items = JSON.parse(data.replace(/\\"/g, '"'));
            allItems.push(...items);
        } catch (err) {
            console.warn(res.request.path)
            console.warn("Failed to parse one of the pages:", err);
        }
    }

    return allItems;
}
*/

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

async function getAllGames(cookieHeader, {
    pageSize = 10,
    concurrency = 5,
    maxAttempts = 5,
    baseDelayMs = 500,
    timeoutMs = 15000,
} = {}) {

    const axiosInstance = axios.create({
        headers: { ...liveHeaders, Cookie: cookieHeader },
        httpsAgent: agent,            // ensure keepAlive: true when you create it
        timeout: timeoutMs,
    });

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

/*async function getAllOffers(allGames) {
    const AllOffers = await promisePool(allGames, 5, async ({id, eventSummary, venueSummary}) => {
        const match = eventSummary.name.trim().toLowerCase().replace(/ /g, '-').replace('-vs-', '-v-');
        const league = eventSummary.typeName.replace('vs', 'v').trim().replace('& ', '').toLowerCase().replace(/ /g, '-');
        const stadium = venueSummary.name;

        const offers = await getSingleOffer(id, match, league);

        return {id, match, league, offers, stadium};
    });

    /!*const AllOffers = await Promise.all(
        allGames.map(({id, eventSummary, venueSummary}) => {
            let match = eventSummary.name.trim().toLowerCase().replace(/ /g, '-').replace('-vs-', '-v-');
            let league = eventSummary.typeName.replace('vs', 'v').trim().replace('& ', '').toLowerCase().replace(/ /g, '-');
            let stadium = venueSummary.name;
            return getSingleOffer(id, match, league).then((offers) => ({
                id,
                match,
                league,
                offers,
                stadium
            }));
        })
    );*!/

    await sendTelegramMessage('all offers length: ' + AllOffers.length);

    return AllOffers;
}*/

const chunk = (arr, size) => {
    const out = [];
    for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
    return out;
};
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

/*async function getAllOffers(allGames) {
    const BATCH_SIZE = 5;
    const BETWEEN_BATCH_SLEEP_MS = 65000; // 1m05s safety buffer
    const AllOffers = [];

    const batches = chunk(allGames, BATCH_SIZE);

    for (let b = 0; b < batches.length; b++) {
        const games = batches[b];

        const batchOffers = await Promise.all(
            games.map(async ({ id, eventSummary, venueSummary }) => {
                const match = eventSummary.name.trim().toLowerCase().replace(/ /g, '-').replace('-vs-', '-v-');
                const league = eventSummary.typeName.replace('vs', 'v')
                    .trim().replace('& ', '').toLowerCase().replace(/ /g, '-');
                const stadium = venueSummary.name;

                const offers = await getSingleOffer(id, match, league);
                return { id, match, league, offers, stadium };
            })
        );

        AllOffers.push(...batchOffers);

        await sendTelegramMessage(`processed offers: ${AllOffers.length} so far`);

        if (b + 1 < batches.length) {
            await sleep(BETWEEN_BATCH_SLEEP_MS);
        }
    }

    await sendTelegramMessage('all offers length: ' + AllOffers.length);
    return AllOffers;
}*/

async function getMyOffersSingleGame(eventId, cookieHeader) {
    return await axios.get(`https://www.liveticketgroup.com/inventory/event/${eventId}`, {
        headers: {
            ...liveHeaders,
            Cookie: cookieHeader  // Capital-C preferred for HTTP
        },
        httpsAgent: agent
    });
}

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
}

async function getOffersToFix(merged) {
    let myOffers;
    let didNotUpdateMessages = [];
    let offersToFix = [];
    try {
        for (const currentMatch of merged) {
            myOffers = findCheapestPrices(currentMatch.myOffers, currentMatch.theirOffers, currentMatch.stadium);
            for (const off of myOffers) {
                try {
                    if (off.cheapestPrice !== null && Number(off.cheapestPrice.toFixed(2)) !== off.price.gbp) {
                        if (!off.faceAmount || off.cheapestPrice >= off.faceAmount) {
                            off.matchName = currentMatch.match;
                            off.matchId = currentMatch.id;
                            offersToFix.push(off)
                        } else if (off.cheapestPrice < off.faceAmount) {
                            didNotUpdateMessages.push(`did not update ${currentMatch?.match} in section ${off.section} for ${off.customAmount} from ${off.price.gbp} to ${off.cheapestPrice} because minimum is ${off.faceAmount}`);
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
}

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

function findCheapestPrices(myOffers, otherOffers, stadium) {
    return myOffers.map(myOffer => {
        const currStadium = stadiums.get(stadium);
        const mySection = myOffer.section;
        const myCustomAmount = myOffer.customAmount;
        const myRelevantSeatingCategory = mySection.includes('-')
            ? mySection.split('-').find(part => isNaN(part.trim())).trim()
            : mySection.trim();
        const myRelevantBlock = mySection.indexOf('-') !== -1 ? mySection.split('-')[0].trim() : null
        let myCentralLevel = myRelevantBlock !== null ? currStadium?.get(myRelevantBlock) : 100;
        let theirCentralLevel;
        let theirRelevantSeatingCategory
        let theirRelevantBlock;
        let relevantOffers = otherOffers.filter(offer => {
            theirRelevantSeatingCategory = offer.section.includes('-')
                ? offer.section.split('-').find(part => isNaN(part.trim())).trim()
                : offer.section.trim();
            theirRelevantBlock = offer.section.indexOf('-') !== -1 ? offer.section.split('-')[0].trim() : null;
            theirCentralLevel = theirRelevantBlock !== null ? currStadium?.get(theirRelevantBlock) : 100;

            if (myCentralLevel === 100 || myCentralLevel >= theirCentralLevel || myCentralLevel === undefined || myCentralLevel === null) {
                return theirRelevantSeatingCategory.trim() === myRelevantSeatingCategory.trim();
            }

            return false;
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
                    return otherCustomAmount === "3 Seated Together" || otherCustomAmount === "5 Seated Together" || (otherCustomAmount === "4 Seated Together" && offer.quantities.includes(3));
                case "4 Seated Together":
                    return otherCustomAmount === "4 Seated Together" || (otherCustomAmount === "5 Seated Together" && offer.quantities.includes(4));
                case "5 Seated Together":
                    return otherCustomAmount === "3 Seated Together" || otherCustomAmount === "5 Seated Together";
                default:
                    return false; // In case of unexpected customAmount
            }
        });

        let prices = filteredOffers.map(offer => offer.price.gbp);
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
                        return otherCustomAmount !== "1 Seated Together" && otherCustomAmount !== "Connecting";
                    case "Connecting":
                        return otherCustomAmount !== "1 Seated Together";
                    default:
                        return false; // In case of unexpected customAmount
                }
            });

            cheapestPrice = Math.min(...filteredOffers.map(offer => offer.price.gbp));
        }
        let newPrice;
        if ((myOffer.price.gbp < cheapestPrice) && ((cheapestPrice - myOffer.price.gbp < 2) || (myOffer.isRestricted && cheapestPrice - myOffer.price.gbp < 5))) {
            newPrice = myOffer.price.gbp;
        } else {
            let deduction = myOffer.isRestricted ? (Math.random() * (4.5 - 3.5)) + 3.5 : (Math.random() * (1 - 0.01)) + 0.01;
            newPrice = cheapestPrice - deduction;
            newPrice = Math.floor(newPrice * 10) / 10;
        }

        return {
            ...myOffer,
            cheapestPrice: isFinite(newPrice) ? newPrice : null // Return null if no valid offers found
        };
    });
}

async function fixPrices(pricesToFix, cookieHeader) {
    let updatedMessages = [];
    await Promise.all(
        pricesToFix.map(async (currentOffer) => {
            try {
                await axios.put(
                    "https://www.liveticketgroup.com/api/listing/update",
                    {
                        [currentOffer.ticketId]: {
                            sellAmount: currentOffer.cheapestPrice,
                            layoutSectionId: currentOffer.layoutSectionId,
                            faceAmount: currentOffer.faceAmount,
                            allocation: allocationMap[currentOffer.allocationId],
                            ticketOptions: currentOffer.ticketOptions,
                        },
                    },
                    {
                        headers: {
                            accept: "application/json, text/plain, */*",
                            "accept-language": "en-US,en;q=0.9",
                            "content-type": "application/json",
                            cookie: cookieHeader,
                            referer: "https://www.liveticketgroup.com/inventory/event/38617",
                            "Referrer-Policy": "strict-origin-when-cross-origin",
                        },
                        httpsAgent: agent
                    }
                );

                updatedMessages.push(`updated ${currentOffer?.matchName} in section ${currentOffer.section} for ${currentOffer.customAmount} from ${currentOffer.price.gbp} to ${currentOffer.cheapestPrice}`)
            } catch (err) {
                updatedMessages.push(`failed to update ${currentOffer.match} in section ${currentOffer.section} for ${currentOffer.customAmount}`)
                console.error(`Failed to update ticket ${currentOffer.ticketId}:`, err.message);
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

(async () => {
    try {
        await sendTelegramMessage("start");
        const cookieHeader = await login();
        let allGames = await getAllGames(cookieHeader);
        allGames.splice(20)
       // allGames.splice(100);
        let allOffers = await getAllOffers(allGames);
        allOffers = organizeAllOffers(allOffers);

        let merged = await separateOffers(allOffers, cookieHeader);
        const {offersToFix, didNotUpdateMessages} = await getOffersToFix(merged);
        const updatedOffers = await fixPrices(offersToFix, cookieHeader);
        for (let updatedOffer of updatedOffers) {
            await sendTelegramMessage(updatedOffer)
            await new Promise((res) => setTimeout(() => res(true), 1000));
        }

        await sendDidNotUpdateMessages(didNotUpdateMessages);
        console.log('request counter')
        console.log(requestCounter)
        console.log('finish')
        await sendTelegramMessage("finish");

    } catch (error) {
        console.log(error)
    }


})()