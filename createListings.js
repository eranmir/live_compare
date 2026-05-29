const axios = require("axios");
const https = require("https");
const {
    liveHeaders, tottenhamStadium, splits, arsenalStadium, chelseaStadium, liverpoolStadium, fulhamStadium,
    palaceStadium, fachelsealeeds, facitysaints, fafinalmidday, fafinalchelsea, budapestfinal, communitystadium,
    extractNextAction,
    LOGIN_STATE_TREE
} = require("./consts");

const agent = new https.Agent({keepAlive: true});
const timeoutMs = 30000;


// 🔐 LOGIN (Next.js action)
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

// 📤 CREATE LISTING
async function createListing(axiosInstance, showId, categoryId, split, sectionId = null) {
    const url = "https://www.liveticketgroup.com/api/listing";

    const headers = {
        "accept": "application/json, text/plain, */*",
        "accept-language": "en-US,en;q=0.9",
        "cache-control": "no-cache",
        "content-type": "application/json",
        "pnkuma6axd": "value",
        "pragma": "no-cache",
        "priority": "u=1, i",
        "sec-ch-ua": `"Chromium";v="146", "Not-A.Brand";v="24", "Google Chrome";v="146"`,
        "sec-ch-ua-mobile": "?0",
        "sec-ch-ua-platform": `"macOS"`,
        "sec-fetch-dest": "empty",
        "sec-fetch-mode": "cors",
        "sec-fetch-site": "same-origin",
        "referer": `https://www.liveticketgroup.com/inventory/event/${showId}/ticket/new`,

        // 🔥 IMPORTANT: paste FULL cookie string here exactly
        //  "cookie": `_ga=GA1.1.500933123.1739958294; ASLBSA=00033c0d1226068ba70123d7998ae5e00bc1c9ae51f0231dd84e184afbb5c05c8a73; ASLBSACORS=00033c0d1226068ba70123d7998ae5e00bc1c9ae51f0231dd84e184afbb5c05c8a73; admin-portal-navigation-sidebar-expanded=false; inventoryQueryParams=%7B%22eventName%22%3A%22chelsea%20vs%20no%22%7D; listingQueryParams=; _clck=3mtjhq%5E2%5Eg4y%5E0%5E2275; ltg-rtoken=7F19AEE147DCC3036A635EF978363E754AC0E11A1183EC66D0986C70BF4C047C; __Secure-authjs.callback-url=https%3A%2F%2Fwww.liveticketgroup.com%2Flogin; ltg-token=eyJhbGciOiJSUzI1NiIsImtpZCI6IjY2MTA5NjlBQUE3MDZCOEE0QkY0MjQ2QjE5QUEyN0FCQzQ1NjFCNjRSUzI1NiIsInR5cCI6ImF0K2p3dCIsIng1dCI6IlpoQ1dtcXB3YTRwTDlDUnJHYW9ucThSV0cyUSJ9.eyJuYmYiOjE3NzUzNzkzMjUsImV4cCI6MTc3NTM5MzcyNSwiaXNzIjoiaHR0cHM6Ly9wcm9kLWlkZW50aXR5c2VydmVyLnRoYW5rZnVsYmF5LTI1NmJlNzI2Lndlc3RldXJvcGUuYXp1cmVjb250YWluZXJhcHBzLmlvIiwiYXVkIjpbInBvcnRhbF9hcGkiLCJodHRwczovL3Byb2QtaWRlbnRpdHlzZXJ2ZXIudGhhbmtmdWxiYXktMjU2YmU3MjYud2VzdGV1cm9wZS5henVyZWNvbnRhaW5lcmFwcHMuaW8vcmVzb3VyY2VzIl0sImNsaWVudF9pZCI6InBvcnRhbF91aSIsInN1YiI6ImU4MTMxOTBiLTM0NDctNGI3ZC05ZTk5LTE2M2UyYjM4ODlhMSIsImF1dGhfdGltZSI6MTc3NTM3OTMyNSwiaWRwIjoibG9jYWwiLCJldmVudFR5cGVQZXJtaXNzaW9ucyI6IkZvb3RiYWxsLCBSdWdieSwgVGVubmlzLCBDb25jZXJ0IiwidXNlcklkIjoiOTg4MTM3Iiwicm9sZSI6IklzQnJva2VyIiwiZW1haWwiOiJsaXZlZXZlbnRob3Nwb0BnbWFpbC5jb20iLCJqdGkiOiIwMEI3QzFDQkZGODA2OTRGQzIwQUJBQUZBQjA2NTE3MSIsImlhdCI6MTc3NTM3OTMyNSwic2NvcGUiOlsib3BlbmlkIiwicG9ydGFsX2FwaS5yZWFkIiwicG9ydGFsX2FwaS53cml0ZSIsInByb2ZpbGUiLCJyb2xlcyIsIm9mZmxpbmVfYWNjZXNzIl0sImFtciI6WyJwd2QiXX0.XvP4KxyJtTQ8fQW6t_X850O8fzzJfdpHH9moa17mxTSGfYI2fvp3eCJuR82r-pyDdBA-eDQ_Oityn8s6lkYS50lvDLG64WjpevKn9ZVsFT-21GCxayUNv12S8b5Ni6cAfneLxN4J_iqsaDho6jz6LeVobT0vBhxHaXZmFKZIHQ-L_xJaUjHcDq1Id2ajxcImLzskUk8Aq0pD-ENX3Wv1KsABmXdpe4KspI0RpK28xHOaCPvpUlfbCDs45lqp6yTzkfzrvDrDURkFlLN0lZqCo_KA4M-Ki9l146u6X99NzRE-Pys0FPqrqtNW4y3DDwfq3Pi2rHaFVzNM3PpdOTEAhK9tc6DQa68FosWudyw-Bb_QE7J68BA-Mm7RCbqmpSVrxUYhPD7t5Jf8EYBWYjngG3mSJG2yVCN1bPltL1tN3bcZf0uNWyTs9yShS7g1_Hp6OIc594aR7AS8iANdagN1wA4-ZA396RYi4wT1AIEjAbiOyQL93FYpmgKUXQXrN6m1G9vVVU6m_Hx-F7sD1n-2tVG9zvT1XbDiq1OVZU8DNMDZfe9tVx6NO67ki_iKkakwfPUhcv-jBRxvJ2GGygcRqPZ2hvpzwPTXRgT1-oAq5xNPesACLIKacdQpK15zZAukOxWsDdvDrqhO6Fd5GPYZiDtvRn4WRnGObGFeW3muoIo; __Secure-authjs.session-token=eyJhbGciOiJkaXIiLCJlbmMiOiJBMjU2Q0JDLUhTNTEyIiwia2lkIjoiNXZiMHoybll1UTE4Smh2X3NheWYwMExiaDhyVEd4RnpkZXlnXy1ueXNub2hsR1RHTHV1c1pjUkdzWGNXMk5LWWlDY05zRE9SejhQR2lCNFUxYndzYkEifQ..sGxQeWFpQdNYdoDwweGyBA.VMuPbiAD0kxG2gmTdRx5au6-NJXfFVcQ_QaxPmJSWGX7JPj_GpGEQ6GrPqHUPvMhKl0s_rDHPQ38hNcepFLPkqJ4D3DSNtqu6ZedGIrzCDXHZb5W8MSOyRy7wG252KyIBsN5Fub77iqhwzLzAGBQ4jn1GbhBStWi5FlHlluwCA9XOflrfRQ1R-Juu8aMaDDdCNtlcmS97NYSKWWh7tBdLQtqLC3QoAQCo2i4ijP1tans8hwlB-u0cbMLmL1O4gdBrDOJ8YrwOCqNkMKJpUt6xkH0AW85ytQbnksRB-ibJerJtZuhUdhpZrNbM4-mjZYbt8wje4DZL5SsXt70wGQT7_HuJkmitAu18R8cjYWTDosBQsr9bzQEtMxcG4XihYlus2Y1m951MnU4xFk1BluS6OM6A2hYOei7IpkBpXiiW3RSMTRF7O67BxqBDJQTdZtmBNbDmxQF8zvcOajX0u8XKOV28FT8p-I9agOgfcZyaGzM6Dh29un-YBcANr0eRKRrqs-H0RWzPqtVch5j0WRpNc_55weur3YzNe4sbcUNa9i7QKqVKS4gz0_eeJ-Ms0Jzj3ydQfl1SeRej36YsOwZeuwUf20ShZ0tZXu9c6NsQXgZOy2A-E6lUgDkqGiBHNSI5kAukLa6OTgOG8zybc0lR9yVQ2D7FMtGNC3pBWoiw83b7-VK8DjPBKyXStx-TQCU4zmTp2_TgkSI2VSHvRig8R_SFA57JhdXmqIIwb-_XDHZfn6UtUQx_9JYEUiPSwn9ObokNcmavKxIFiOJD7jnvxlHerHZIpq3wI79xN6M-bz2z75dyvF6-r1zYik5Xetf3gYkP0F5awidVl-za-Xv2JtJdKyQ_c3xUVk7iREXaxfo_KXuihjhVUz8fmDIjX-XPISQBw-TiakheD5jVfXCdZ1INKNMOEHyO9M9HgAORh-qUjkKC03HLForGL_fGQ8RBdEOVR8y1ZmcsEWomtaeW6Jl_FvB63MS4HSdt5UGqDPpv8SFeAmOF1w9EyQkIbHV2LwK5CcXjISf9t5lJ7VTaI7v-zyWjMCKo4cQgFE_HqARrsu93fWyjaGk-NnENJ0j_-XplX5MxpIKhrPo1SHVTqPrMC9x_lCfWy1MEouhGwgSIulnyEb2L8F7Jke6Bp9gzhe1HpQjqvrvAtAKSK8AB4UD-XbIkRX9P3ubIwulUUecxUmt2RC8C-nhS_IRo-lMpJ6rpSOmxtfsisim1e0VMj4OEutzWKqxvFxuiB88NfszOosiYBXsz-EUlndmtSbkUV4uwJU7-tw1XdGvq_U50b7kEyHPMu6eA-l5-R0Jvtn3rnre4JKI-EFQSDUwo2naKgXtc9cmHrQ1bwaB-lKOvQUW9tpQmH3HwoHbJVTpVWULandiWsquhJqZG-O-VIvtnAN2dUwJu_16ENc58C1N9ETV16tY9pjHG3DeQFwsak0QMkIKg-m-_L8XwW6hoMldOe1VO1ZELOVK6qHhBlA2Pa0nYNVl1gKXuqj_slMqzKcC4dQMm9-t3590YpVPBasnkh-1-WcZ3bEIMsmjPm7UCbuvB_jQEZ5Bj_G2NKbh92SaWM7_d250XFbtk7cxPnQUxsPeSJFcOn5LjAOMRBxdjDgTysg65UTwSsFibRyJZSHPD-k3s99r21jLe0Pj1H07glMU5rotFa9GWIU098MPY7i_cGXzU4O97LmPwISxT8AYGAgZCu0uaQJi0Oxx5WwIlqQopkzCSO6uj4xvrqK6P6IAEamnUZd6tvoTl0wiUvNIPt49twqZNd42Y9XVpMSmmlvKmM4XIqmvwnk8r9ZIaA7l_p8AocF12VIaHeuEucOMjcXxuZzpVUPnnszkyzROXstVC7zf5rUVb_w7koitiKgTVluGPYpky0UaM-a_zXotoeWarZeEEsLV0fRYZrotMSKfC7Rk1M1DBOVz5MMqxBr_YcPqZw_UNCqZ9EozTc2jRaB1Dwbvw7mbb3RUjusQGtlsf5pHIRAzgxWINAu1Pgd0PI8ys1TG5Ykt42oEw4KgQIFVjBZxBygM0D4Ja-OMZcaDhOAYl-nt_A-s8uw3CublbJPckpcJA9lYzRJ_4r8Tlocbu3Z9fYY1ntMKN5u2YUYIsoUhOAEWgniHDjWtLgb0S1QynACsPM22ImJQlUEaqWebYRyYE2HSq6fz_VuC-cprnJeVVDDgbOtKqGQXErZaZrtlzMVIhgkF8HXs_ANrTqaeWPIqOcaWIkAneJ8Jjc569N1it2Op1269alOYoHofrbWSsjCcMJ_FA3dhIR_ZNXyTWkXE8xJ7Cr0U9timXSJWr22Jtux5oKjgn7SEsiwPd4EcHGY7ZCdVhvlJYa9FFykHjgNr7TcQQPWvI46Gmwd20iI5mkCc8Yx9tYr_3bZIy4usdlEC6r6ukp-9A1QZDoIVCjDcTDdUkilXDF0KmqRYbgt9k9sP3faJP4A6E6oS80kXhQCnTUiHD70D5QR-dv_RZhCaVjeERSVLRmErXqJouKnGMy9krQeGaqoUfOvj0ixN42CFYKNMVqFKIoBlCvsOA-5zazRvoZPaUIUc-fcfXLyLlkSCkcP8cHgIKzDEi8-8Rsc3DAlOyuU_nmUyxgcd3A2d0Ge40PWnypRky-bJx6JCsgiY9w7FyRldsXWHUE-TyoulnxUOfYzW1rAYuXE32PowbQdD3Xh2Q0JE2fi5QqtjINb7AJ8oMcreHoWFk6mY6g8LdCQPJipc5-JPDs4JJnjUH19ljaHyro1Sg0gfuj5URS-ThovSxCaKNDTAU_DDk29koy-6otUwF2i3I4eLbDsMlB6O92IhJCj5n1VTbM4nUQOXPUAAhOj8KjP7BPVvBSdkvapzSgUd7i4VWl3uuFgqRXLwDmuUVgZHV69pejv0woE17j4uR4bYwlDAXbAdC8A90IkgUmYBRHKSw27mq3WcA7tBL86IT8uI7v4Qcm_D58endCVAeY6KJzAICJiJ7Ae9x3D7gMJMRD5k1FGtEhmBC8IDZY6t3VLoFGCvuAz120MiUVjiH0glcA.2JJX9yJVqk5rDGeSQNTjv8qfEGSfqHt0DApeZsNc0GI; backToInventoryUrl=%2Finventory; _clsk=e31lhg%5E1775379474956%5E5%5E1%5Ej.clarity.ms%2Fcollect; _ga_2H9PG01DNT=GS2.1.s1775379324$o32$g1$t1775379499$j27$l0$h1688963344; _dd_s=logs=1&id=2522bd55-b728-4999-a1d2-45179d2ad2b6&created=1775379336851&expire=1775380401842`
    };
    const payload = {
        showId: showId,
        isPackage: false,
        live: true,
        onHand: false,
        quantity: 6,
        row: null,
        notes: "NO AGENCY!",
        layoutCategoryId: categoryId,
        layoutSectionId:null,
        shippingMethods: [
            {shippingLayoutId: 2, rate: 0}
        ],
        sellAmount: 30000, // later plug pricing logic
        splitAs: 2,
        shippingType: 4,
        currency: "GBP",
        allocation: "2",
        ticketOptions: [
            {type: "Restrictions", options: []},
            {
                type: "SeatingArrangement",
                options: [
                    {
                        name: split.name,
                        code: split.code
                    }
                ]
            }
        ]
    };

    try {
        const res =  await axiosInstance.post(url, payload, {
            headers: headers
        });
        // const res = await axios.post(url, data, { headers });
        console.log("SUCCESS:", res.data);
    } catch (err) {
        console.log("ERROR STATUS:", err.response?.status);
        console.log("ERROR DATA:", err.response?.data);
    }
}

async function createAllListings(showId, stadiumConfig, axiosInstance) {
    const tasks = [];

    // build all tasks
    for (const category of stadiumConfig) {
        // for (const section of category.sections) {
        for (const split of splits) {
            tasks.push(() =>
                createListing(
                    axiosInstance,
                    showId,
                    category.categoryId,
                    split,
                    //   section?.sectionId || null
                )
            );
        }
        //}
    }

    const batchSize = 50;

    for (let i = 0; i < tasks.length; i += batchSize) {
        const batch = tasks.slice(i, i + batchSize);

        console.log(`🚀 Running batch ${i / batchSize + 1}`);

        // run batch in parallel
        await Promise.allSettled(batch.map(fn => fn()));

        // wait 60 sec if not last batch
        if (i + batchSize < tasks.length) {
            console.log("⏳ Waiting 60 seconds...");
            await new Promise(res => setTimeout(res, 60000));
        }
    }

    console.log("✅ All listings processed");
}

async function copiedCreate(axiosInstance) {
    const url = "https://www.liveticketgroup.com/api/listing";

    const data = {
        showId: 42988,
        isPackage: false,
        live: true,
        onHand: false,
        quantity: 1,
        row: null,
        layoutCategoryId: 6,
        layoutSectionId: null,
        shippingMethods: [
            {
                shippingLayoutId: 2,
                rate: 0
            }
        ],
        sellAmount: 788,
        splitAs: 2,
        shippingType: 4,
        currency: "GBP",
        allocation: "2",
        ticketOptions: [
            {
                type: "Restrictions",
                options: []
            },
            {
                type: "SeatingArrangement",
                options: [
                    {
                        name: "Up To 2 Together",
                        code: "1S2",
                        lightMode: {
                            bg: "#E3FBE3",
                            bgHover: "#C7F7C7",
                            border: "#C7F7C7",
                            text: "#1F7A1F"
                        },
                        darkMode: {
                            bg: "#042F04",
                            bgHover: "#0A470A",
                            border: "#0A470A",
                            text: "#E3FBE3"
                        }
                    }
                ]
            }
        ]
    };

    const headers = {
        "accept": "application/json, text/plain, */*",
        "accept-language": "en-US,en;q=0.9",
        "cache-control": "no-cache",
        "content-type": "application/json",
        "pnkuma6axd": "value",
        "pragma": "no-cache",
        "priority": "u=1, i",
        "sec-ch-ua": `"Chromium";v="146", "Not-A.Brand";v="24", "Google Chrome";v="146"`,
        "sec-ch-ua-mobile": "?0",
        "sec-ch-ua-platform": `"macOS"`,
        "sec-fetch-dest": "empty",
        "sec-fetch-mode": "cors",
        "sec-fetch-site": "same-origin",
        "referer": "https://www.liveticketgroup.com/inventory/event/42988/ticket/new",

        // 🔥 IMPORTANT: paste FULL cookie string here exactly
        //"cookie": `_ga=GA1.1.500933123.1739958294; ASLBSA=00033c0d1226068ba70123d7998ae5e00bc1c9ae51f0231dd84e184afbb5c05c8a73; ASLBSACORS=00033c0d1226068ba70123d7998ae5e00bc1c9ae51f0231dd84e184afbb5c05c8a73; admin-portal-navigation-sidebar-expanded=false; inventoryQueryParams=%7B%22eventName%22%3A%22chelsea%20vs%20no%22%7D; listingQueryParams=; _clck=3mtjhq%5E2%5Eg4y%5E0%5E2275; ltg-rtoken=7F19AEE147DCC3036A635EF978363E754AC0E11A1183EC66D0986C70BF4C047C; __Secure-authjs.callback-url=https%3A%2F%2Fwww.liveticketgroup.com%2Flogin; ltg-token=eyJhbGciOiJSUzI1NiIsImtpZCI6IjY2MTA5NjlBQUE3MDZCOEE0QkY0MjQ2QjE5QUEyN0FCQzQ1NjFCNjRSUzI1NiIsInR5cCI6ImF0K2p3dCIsIng1dCI6IlpoQ1dtcXB3YTRwTDlDUnJHYW9ucThSV0cyUSJ9.eyJuYmYiOjE3NzUzNzkzMjUsImV4cCI6MTc3NTM5MzcyNSwiaXNzIjoiaHR0cHM6Ly9wcm9kLWlkZW50aXR5c2VydmVyLnRoYW5rZnVsYmF5LTI1NmJlNzI2Lndlc3RldXJvcGUuYXp1cmVjb250YWluZXJhcHBzLmlvIiwiYXVkIjpbInBvcnRhbF9hcGkiLCJodHRwczovL3Byb2QtaWRlbnRpdHlzZXJ2ZXIudGhhbmtmdWxiYXktMjU2YmU3MjYud2VzdGV1cm9wZS5henVyZWNvbnRhaW5lcmFwcHMuaW8vcmVzb3VyY2VzIl0sImNsaWVudF9pZCI6InBvcnRhbF91aSIsInN1YiI6ImU4MTMxOTBiLTM0NDctNGI3ZC05ZTk5LTE2M2UyYjM4ODlhMSIsImF1dGhfdGltZSI6MTc3NTM3OTMyNSwiaWRwIjoibG9jYWwiLCJldmVudFR5cGVQZXJtaXNzaW9ucyI6IkZvb3RiYWxsLCBSdWdieSwgVGVubmlzLCBDb25jZXJ0IiwidXNlcklkIjoiOTg4MTM3Iiwicm9sZSI6IklzQnJva2VyIiwiZW1haWwiOiJsaXZlZXZlbnRob3Nwb0BnbWFpbC5jb20iLCJqdGkiOiIwMEI3QzFDQkZGODA2OTRGQzIwQUJBQUZBQjA2NTE3MSIsImlhdCI6MTc3NTM3OTMyNSwic2NvcGUiOlsib3BlbmlkIiwicG9ydGFsX2FwaS5yZWFkIiwicG9ydGFsX2FwaS53cml0ZSIsInByb2ZpbGUiLCJyb2xlcyIsIm9mZmxpbmVfYWNjZXNzIl0sImFtciI6WyJwd2QiXX0.XvP4KxyJtTQ8fQW6t_X850O8fzzJfdpHH9moa17mxTSGfYI2fvp3eCJuR82r-pyDdBA-eDQ_Oityn8s6lkYS50lvDLG64WjpevKn9ZVsFT-21GCxayUNv12S8b5Ni6cAfneLxN4J_iqsaDho6jz6LeVobT0vBhxHaXZmFKZIHQ-L_xJaUjHcDq1Id2ajxcImLzskUk8Aq0pD-ENX3Wv1KsABmXdpe4KspI0RpK28xHOaCPvpUlfbCDs45lqp6yTzkfzrvDrDURkFlLN0lZqCo_KA4M-Ki9l146u6X99NzRE-Pys0FPqrqtNW4y3DDwfq3Pi2rHaFVzNM3PpdOTEAhK9tc6DQa68FosWudyw-Bb_QE7J68BA-Mm7RCbqmpSVrxUYhPD7t5Jf8EYBWYjngG3mSJG2yVCN1bPltL1tN3bcZf0uNWyTs9yShS7g1_Hp6OIc594aR7AS8iANdagN1wA4-ZA396RYi4wT1AIEjAbiOyQL93FYpmgKUXQXrN6m1G9vVVU6m_Hx-F7sD1n-2tVG9zvT1XbDiq1OVZU8DNMDZfe9tVx6NO67ki_iKkakwfPUhcv-jBRxvJ2GGygcRqPZ2hvpzwPTXRgT1-oAq5xNPesACLIKacdQpK15zZAukOxWsDdvDrqhO6Fd5GPYZiDtvRn4WRnGObGFeW3muoIo; __Secure-authjs.session-token=eyJhbGciOiJkaXIiLCJlbmMiOiJBMjU2Q0JDLUhTNTEyIiwia2lkIjoiNXZiMHoybll1UTE4Smh2X3NheWYwMExiaDhyVEd4RnpkZXlnXy1ueXNub2hsR1RHTHV1c1pjUkdzWGNXMk5LWWlDY05zRE9SejhQR2lCNFUxYndzYkEifQ..sGxQeWFpQdNYdoDwweGyBA.VMuPbiAD0kxG2gmTdRx5au6-NJXfFVcQ_QaxPmJSWGX7JPj_GpGEQ6GrPqHUPvMhKl0s_rDHPQ38hNcepFLPkqJ4D3DSNtqu6ZedGIrzCDXHZb5W8MSOyRy7wG252KyIBsN5Fub77iqhwzLzAGBQ4jn1GbhBStWi5FlHlluwCA9XOflrfRQ1R-Juu8aMaDDdCNtlcmS97NYSKWWh7tBdLQtqLC3QoAQCo2i4ijP1tans8hwlB-u0cbMLmL1O4gdBrDOJ8YrwOCqNkMKJpUt6xkH0AW85ytQbnksRB-ibJerJtZuhUdhpZrNbM4-mjZYbt8wje4DZL5SsXt70wGQT7_HuJkmitAu18R8cjYWTDosBQsr9bzQEtMxcG4XihYlus2Y1m951MnU4xFk1BluS6OM6A2hYOei7IpkBpXiiW3RSMTRF7O67BxqBDJQTdZtmBNbDmxQF8zvcOajX0u8XKOV28FT8p-I9agOgfcZyaGzM6Dh29un-YBcANr0eRKRrqs-H0RWzPqtVch5j0WRpNc_55weur3YzNe4sbcUNa9i7QKqVKS4gz0_eeJ-Ms0Jzj3ydQfl1SeRej36YsOwZeuwUf20ShZ0tZXu9c6NsQXgZOy2A-E6lUgDkqGiBHNSI5kAukLa6OTgOG8zybc0lR9yVQ2D7FMtGNC3pBWoiw83b7-VK8DjPBKyXStx-TQCU4zmTp2_TgkSI2VSHvRig8R_SFA57JhdXmqIIwb-_XDHZfn6UtUQx_9JYEUiPSwn9ObokNcmavKxIFiOJD7jnvxlHerHZIpq3wI79xN6M-bz2z75dyvF6-r1zYik5Xetf3gYkP0F5awidVl-za-Xv2JtJdKyQ_c3xUVk7iREXaxfo_KXuihjhVUz8fmDIjX-XPISQBw-TiakheD5jVfXCdZ1INKNMOEHyO9M9HgAORh-qUjkKC03HLForGL_fGQ8RBdEOVR8y1ZmcsEWomtaeW6Jl_FvB63MS4HSdt5UGqDPpv8SFeAmOF1w9EyQkIbHV2LwK5CcXjISf9t5lJ7VTaI7v-zyWjMCKo4cQgFE_HqARrsu93fWyjaGk-NnENJ0j_-XplX5MxpIKhrPo1SHVTqPrMC9x_lCfWy1MEouhGwgSIulnyEb2L8F7Jke6Bp9gzhe1HpQjqvrvAtAKSK8AB4UD-XbIkRX9P3ubIwulUUecxUmt2RC8C-nhS_IRo-lMpJ6rpSOmxtfsisim1e0VMj4OEutzWKqxvFxuiB88NfszOosiYBXsz-EUlndmtSbkUV4uwJU7-tw1XdGvq_U50b7kEyHPMu6eA-l5-R0Jvtn3rnre4JKI-EFQSDUwo2naKgXtc9cmHrQ1bwaB-lKOvQUW9tpQmH3HwoHbJVTpVWULandiWsquhJqZG-O-VIvtnAN2dUwJu_16ENc58C1N9ETV16tY9pjHG3DeQFwsak0QMkIKg-m-_L8XwW6hoMldOe1VO1ZELOVK6qHhBlA2Pa0nYNVl1gKXuqj_slMqzKcC4dQMm9-t3590YpVPBasnkh-1-WcZ3bEIMsmjPm7UCbuvB_jQEZ5Bj_G2NKbh92SaWM7_d250XFbtk7cxPnQUxsPeSJFcOn5LjAOMRBxdjDgTysg65UTwSsFibRyJZSHPD-k3s99r21jLe0Pj1H07glMU5rotFa9GWIU098MPY7i_cGXzU4O97LmPwISxT8AYGAgZCu0uaQJi0Oxx5WwIlqQopkzCSO6uj4xvrqK6P6IAEamnUZd6tvoTl0wiUvNIPt49twqZNd42Y9XVpMSmmlvKmM4XIqmvwnk8r9ZIaA7l_p8AocF12VIaHeuEucOMjcXxuZzpVUPnnszkyzROXstVC7zf5rUVb_w7koitiKgTVluGPYpky0UaM-a_zXotoeWarZeEEsLV0fRYZrotMSKfC7Rk1M1DBOVz5MMqxBr_YcPqZw_UNCqZ9EozTc2jRaB1Dwbvw7mbb3RUjusQGtlsf5pHIRAzgxWINAu1Pgd0PI8ys1TG5Ykt42oEw4KgQIFVjBZxBygM0D4Ja-OMZcaDhOAYl-nt_A-s8uw3CublbJPckpcJA9lYzRJ_4r8Tlocbu3Z9fYY1ntMKN5u2YUYIsoUhOAEWgniHDjWtLgb0S1QynACsPM22ImJQlUEaqWebYRyYE2HSq6fz_VuC-cprnJeVVDDgbOtKqGQXErZaZrtlzMVIhgkF8HXs_ANrTqaeWPIqOcaWIkAneJ8Jjc569N1it2Op1269alOYoHofrbWSsjCcMJ_FA3dhIR_ZNXyTWkXE8xJ7Cr0U9timXSJWr22Jtux5oKjgn7SEsiwPd4EcHGY7ZCdVhvlJYa9FFykHjgNr7TcQQPWvI46Gmwd20iI5mkCc8Yx9tYr_3bZIy4usdlEC6r6ukp-9A1QZDoIVCjDcTDdUkilXDF0KmqRYbgt9k9sP3faJP4A6E6oS80kXhQCnTUiHD70D5QR-dv_RZhCaVjeERSVLRmErXqJouKnGMy9krQeGaqoUfOvj0ixN42CFYKNMVqFKIoBlCvsOA-5zazRvoZPaUIUc-fcfXLyLlkSCkcP8cHgIKzDEi8-8Rsc3DAlOyuU_nmUyxgcd3A2d0Ge40PWnypRky-bJx6JCsgiY9w7FyRldsXWHUE-TyoulnxUOfYzW1rAYuXE32PowbQdD3Xh2Q0JE2fi5QqtjINb7AJ8oMcreHoWFk6mY6g8LdCQPJipc5-JPDs4JJnjUH19ljaHyro1Sg0gfuj5URS-ThovSxCaKNDTAU_DDk29koy-6otUwF2i3I4eLbDsMlB6O92IhJCj5n1VTbM4nUQOXPUAAhOj8KjP7BPVvBSdkvapzSgUd7i4VWl3uuFgqRXLwDmuUVgZHV69pejv0woE17j4uR4bYwlDAXbAdC8A90IkgUmYBRHKSw27mq3WcA7tBL86IT8uI7v4Qcm_D58endCVAeY6KJzAICJiJ7Ae9x3D7gMJMRD5k1FGtEhmBC8IDZY6t3VLoFGCvuAz120MiUVjiH0glcA.2JJX9yJVqk5rDGeSQNTjv8qfEGSfqHt0DApeZsNc0GI; backToInventoryUrl=%2Finventory; _clsk=e31lhg%5E1775379474956%5E5%5E1%5Ej.clarity.ms%2Fcollect; _ga_2H9PG01DNT=GS2.1.s1775379324$o32$g1$t1775379499$j27$l0$h1688963344; _dd_s=logs=1&id=2522bd55-b728-4999-a1d2-45179d2ad2b6&created=1775379336851&expire=1775380401842`
    };
    try {
        const res =  await axiosInstance.post(url, data, {
            headers: headers
        });
        // const res = await axios.post(url, data, { headers });
        console.log("SUCCESS:", res.data);
    } catch (err) {
        console.log("ERROR STATUS:", err.response?.status);
        console.log("ERROR DATA:", err.response?.data);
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
        //   await sendTelegramMessage("start");
        liveHeaders["next-action"] = res.nextAction;
        liveHeaders["next-router-state-tree"]= res.nextRouterStateTree;
        const cookieHeader = await login();
        const axiosInstance = axios.create({
            headers: { ...liveHeaders, Cookie: cookieHeader },
            httpsAgent: agent,            // ensure keepAlive: true when you create it
            timeout: timeoutMs,
        });

        //await copiedCreate(axiosInstance)

        //   await createListing(axiosInstance,42988,6, splits[0], null);

        await createAllListings("5ieABEMTPSOeLKtRlSiy-kxF0JyqaUhCYya5tcHsdFY", communitystadium, axiosInstance);

    } catch (err) {
        console.error("🔥 Fatal error:", err);
    }
})();
