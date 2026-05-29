const CHUNK_PATH_RE = /\/_next\/static\/chunks\/[^"'\s]+\.js/g;
const NAMED_STRING_RE = /"([a-zA-Z_$][\w$]*)"/g;
const HEX_STRING_RE = /"([a-f0-9]{20,80})"/g;
const MARKER_RE = /createServerReference|callServer|findSourceMapURL/;
const WINDOW_BACK = 500;

module.exports = {
    splits : [
        { name: "Single Seat(s)", code: "1S1", splitValue: 1 },
        { name: "Up To 2 Together", code: "1S2", splitValue: 2,},
      { name: "Up To 3 Together", code: "1S3", splitValue: 3 },
        { name: "Up To 4 Together", code: "1S4", splitValue: 4 }
    ],
     LOGIN_STATE_TREE : [
        '',
        {
            children: [
                '(landing)',
                {
                    children: [
                        'login',
                        {
                            children: ['__PAGE__', {}, null, null],
                        },
                        null,
                        null,
                    ],
                },
                null,
                null,
                true,
            ],
        },
        null,
        null,
    ],

    async extractNextAction(opts) {
        const fetchImpl = opts.fetchImpl ?? fetch;
        const pageUrl = new URL(opts.pagePath, opts.origin).href;

        // 1. Pull chunk URLs out of the page HTML.
        const html = await fetchImpl(pageUrl).then((r) => r.text());

        const chunkUrls = new Set();

        for (const m of html.matchAll(CHUNK_PATH_RE)) {
            chunkUrls.add(new URL(m[0], opts.origin).href);
        }

        // 2. Search chunks for server action hashes.
        const actions = {};
        let chunkWithAction;

        await Promise.all(
            [...chunkUrls].map(async (url) => {
                const js = await fetchImpl(url)
                    .then((r) => r.text())
                    .catch(() => '');

                if (!js) return;

                for (const nameMatch of js.matchAll(NAMED_STRING_RE)) {
                    const name = nameMatch[1];

                    const end = nameMatch.index;
                    const start = Math.max(0, end - WINDOW_BACK);

                    const windowText = js.slice(start, end);

                    if (!MARKER_RE.test(windowText)) continue;

                    const hashes = [...windowText.matchAll(HEX_STRING_RE)];

                    if (!hashes.length) continue;

                    actions[name] = hashes[hashes.length - 1][1];

                    if (name === opts.actionName) {
                        chunkWithAction = url;
                    }
                }
            })
        );

        return {
            nextAction: actions[opts.actionName],
            nextRouterStateTree: encodeURIComponent(
                JSON.stringify(opts.stateTree)
            ),
            allActions: actions,
            chunkWithAction,
        };
    },

    liveHeaders: {
        "accept": "text/x-component",
        "accept-language": "en-US,en;q=0.9",
        "content-type": "text/plain;charset=UTF-8",
       // "next-action": "40db9f681ef1f007d5e6fe302e2819c7d71ce945c9",
     //   "next-router-state-tree": "%5B%22%22%2C%7B%22children%22%3A%5B%22(landing)%22%2C%7B%22children%22%3A%5B%22login%22%2C%7B%22children%22%3A%5B%22__PAGE__%22%2C%7B%7D%2Cnull%2Cnull%5D%7D%2Cnull%2Cnull%5D%7D%2Cnull%2Cnull%2Ctrue%5D%7D%2Cnull%2Cnull%5D",
        "priority": "u=1, i",
        "sec-ch-ua": "\"Google Chrome\";v=\"135\", \"Not-A.Brand\";v=\"8\", \"Chromium\";v=\"135\"",
        "sec-ch-ua-mobile": "?0",
        "sec-ch-ua-platform": "\"macOS\"",
        "sec-fetch-dest": "empty",
        "sec-fetch-mode": "cors",
        "sec-fetch-site": "same-origin",
        "Referer": "https://www.liveticketgroup.com/login",
        "Referrer-Policy": "strict-origin-when-cross-origin"
    },
    tokens: [
        "1715620562:AAHjdYlA7qoUdZ1ObFHfYmMIArOOLsr1Seg",
        "7506546757:AAHUr73JoTiLFdm8PlxshRdd47-JHblSq4c",
        "6830020243:AAFDQQFx959SEEWDRdbq7Ie_Y8lpel70uTo",
        "7256121657:AAGPD5OrM_CUochVdJU__WnDXZRTKuRvy9g",
        "7757411028:AAGzo8QKYPfVvgLv3KZinknW3w2hUXhjdKc",
        "8125965826:AAGYwx59MfYNrg0KtG93xLFgtEmRusAyhh0",
        "6661820949:AAHES9Ge6jx2pVbKQKb_NQymNpGcfzhIolw",
        "1753359218:AAEEQA45GMMUT0AwoAFXFfjB-vhyZB-qzJc",
        "7151859168:AAFGlHaLtUgIMY3W_wElDWnUQvvGGKDssMU",
        "7479740003:AAHMTp7Fs06qbyaSpV0EIwVze7Qv-j61exI",
        "7855065912:AAFnEAQWInIkIOkWFG2vdI6Tc70puY1dsII",
        "7331854177:AAF95hbG6aI0hbMNiFW-1i5exIU79QkRLpE"
    ],
    allocationMap : {
        Neutral: "1",
        Home: "2",
        Away: "3"
    },
    chatId: -4601755795,
    didNotUpdateChatId: -4926441425,
    communitystadium: [
       /* {
            "categoryId": 13112,
            "name": "\tRIVERSIDE TERRACE HOSPITALITY",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 57092,
                    "name": "BLOCK M29"
                },
                {
                    "sectionId": 57093,
                    "name": "BLOCK M30"
                },
                {
                    "sectionId": 57094,
                    "name": "BLOCK M31"
                }
            ]
        },*/
        {
            "categoryId": 13113,
            "name": "MANCHESTER CITY SHORTSIDE UPPER TIER",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 13114,
            "name": "MANCHESTER CITY SHORTSIDE MIDDLE TIER",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 13115,
            "name": "MANCHESTER CITY SHORTSIDE LOWER TIER",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 13116,
            "name": "MANCHESTER CITY LONGSIDE UPPER TIER",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 13117,
            "name": "MANCHESTER CITY LONGSIDE MIDDLE TIER",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 13118,
            "name": "MANCHESTER CITY LONGSIDE LOWER TIER",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 13162,
            "name": "ARSENAL SHORTSIDE UPPER TIER",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 13163,
            "name": "ARSENAL SHORTSIDE MIDDLE TIER",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 13164,
            "name": "ARSENAL SHORTSIDE LOWER TIER",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 13165,
            "name": "ARSENAL LONGSIDE UPPER TIER",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 13166,
            "name": "ARSENAL LONGSIDE MIDDLE TIER",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 13167,
            "name": "ARSENAL LONGSIDE LOWER TIER",
            "sectionMandatory": false,
            "sections": []
        },
      /*  {
            "categoryId": 13168,
            "name": "PRIVATE BOX HOSPITALITY",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 13169,
            "name": "CAPTAIN'S CLUB HOSPITALITY",
            "sectionMandatory": false,
            "sections": []
        }*/
    ],
    stadiums: new Map([['Emirates Stadium', new Map([
                    ["max", 3],
                    ["2", 2],
                    ["1", 1],
                    ["31", 1],
                    ["32", 2],
                    ["15",2],
                    ["16",1],
                    ["17",1],
                    ["18",2],
                    ["14",3],
                    ["13",4],
                    ["3",3],
                    ["4",4],
                    ["19",3],
                    ["30",3],
                    ["29",4],
                    ["91",1],
                    ["92",1],
                    ["133",1],
                    ["134",1],
                    ["111",1],
                    ["112",1],
                    ["113",1],
                    ["114",1],
                    ["93",2],
                    ["94",3],
                    ["132",2],
                    ["131",3],
                    ["109",3],
                    ["110",2],
                    ["115",2],
                    ["116",3],
                    ["117",1],
                    ["108",1],
                    ["95",1],
                    ["130",1],
                    ["27",1],
                    ["6",1],
                    ["11",1],
                    ["107",1],
                    ["96",1],
                    ["129",1],
                    ["118",1],
        ])],
        ['Etihad Stadium', new Map([
            ["max",4],
            ["104",1],
            ["105",1],
            ["106",1],
            ["125",1],
            ["127",1],
            ["123",2],
            ["128",2],
            ["102",2],
            ["107",2],
            ["109",3],
            ["122",3],
            ["101",3],
            ["130",3],
            ["131",4],
            ["142",4],
            ["110",4],
            ["121",4],
            ["204",1],
            ["207",1],
            ["227",1],
            ["223",1],
            ["228",2],
            ["202",2],
            ["209",2],
            ["210",2],
            ["221",2],
            ["222",2],
            ["222",2],
            ["230",3],
            ["201",3],
            ["242",4],
            ["231",4],
            ["304",1],
            ["305",1],
            ["306",1],
            ["325",1],
            ["326",1],
            ["327",1],
        ])],
        ['Olympic Stadium London', new Map([
            ["max", 3],
            ["135", 1],
            ["136", 1],
            ["137", 1],
            ["106", 1],
            ["107",1],
            ["108",1],
            ["109",1],
            ["110",1],
            ["134",2],
            ["138",2],
            ["133",2],
            ["139",2],
            ["140",3],
            ["141",3],
            ["132",3],
            ["131",3],
            ["105",2],
            ["111",2],
            ["112",3],
            ["113",3],
            ["103",3],
            ["104",3],
            ["234",1],
            ["235",1],
            ["236",1],
            ["237",1],
            ["238",1],
            ["206",1],
            ["207",1],
            ["208",1],
            ["209",1],
            ["210",1],
            ["211",2],
            ["205",2],
            ["239",2],
            ["240",3],
            ["241",3],
            ["231",3],
            ["232",3],
            ["212",3],
            ["213",3],
            ["203",3],
            ["204",3],
            ["233",3],
        ])],
        ['Stamford Bridge', new Map([
            ['EU3',1],
            ['EU5',1],
            ['EU1',2],
            ['EU7',2],
            ['WL1',3],
            ['WL8',3],
            ['WL7',2],
            ['WL2',2],
            ['WL3',1],
            ['WL4',1],
            ['WL5',1],
        ])],
        ['Tottenham Hotspur Stadium', new Map([
            ["max", 3],
            ["103", 2],
            ["104", 1],
            ["105", 1],
            ["119", 2],
            ["122", 2],
            ["212",1],
            ["001",1],
            ["002",1],
            ["003",1],
            ["102",3],
            ["107",3],
            ["123",3],
            ["101",4],
            ["108",4],
            ["124",4],
            ["525",1],
            ["527",1],
            ["504",1],
            ["505",1],
            ["502",2],
            ["503",2],
            ["506",2],
            ["507",2],
            ["528",2],
            ["529",2],
            ["523",2],
            ["524",2],
            ["521",3],
            ["522",3],
            ["530",3],
            ["501",3],
            ["508",3],
            ["509",3],
        ])],
    ]),
    fafinalchelsea: [
        {
            "categoryId": 2060,
            "name": "CHELSEA SHORTSIDE LOWER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12228,
                    "name": "106"
                },
                {
                    "sectionId": 12229,
                    "name": "107"
                },
                {
                    "sectionId": 12230,
                    "name": "108"
                },
                {
                    "sectionId": 12231,
                    "name": "109"
                },
                {
                    "sectionId": 12232,
                    "name": "110"
                },
                {
                    "sectionId": 12233,
                    "name": "111"
                },
                {
                    "sectionId": 12234,
                    "name": "134"
                },
                {
                    "sectionId": 12235,
                    "name": "135"
                },
                {
                    "sectionId": 12236,
                    "name": "136"
                },
                {
                    "sectionId": 12237,
                    "name": "137"
                },
                {
                    "sectionId": 12238,
                    "name": "138"
                },
                {
                    "sectionId": 12239,
                    "name": "139"
                },
                {
                    "sectionId": 12240,
                    "name": "128"
                },
                {
                    "sectionId": 12241,
                    "name": "129"
                },
                {
                    "sectionId": 12242,
                    "name": "130"
                },
                {
                    "sectionId": 12243,
                    "name": "131"
                },
                {
                    "sectionId": 12244,
                    "name": "132"
                },
                {
                    "sectionId": 12245,
                    "name": "133"
                },
                {
                    "sectionId": 12246,
                    "name": "112"
                },
                {
                    "sectionId": 12247,
                    "name": "113"
                },
                {
                    "sectionId": 12248,
                    "name": "114"
                },
                {
                    "sectionId": 12249,
                    "name": "115"
                },
                {
                    "sectionId": 12250,
                    "name": "116"
                },
                {
                    "sectionId": 12251,
                    "name": "117"
                }
            ]
        },
        {
            "categoryId": 2061,
            "name": "CHELSEA SHORTSIDE UPPER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12252,
                    "name": "546"
                },
                {
                    "sectionId": 12253,
                    "name": "547"
                },
                {
                    "sectionId": 12254,
                    "name": "540"
                },
                {
                    "sectionId": 12255,
                    "name": "541"
                },
                {
                    "sectionId": 12256,
                    "name": "542"
                },
                {
                    "sectionId": 12257,
                    "name": "543"
                },
                {
                    "sectionId": 12258,
                    "name": "544"
                },
                {
                    "sectionId": 12259,
                    "name": "545"
                },
                {
                    "sectionId": 12260,
                    "name": "534"
                },
                {
                    "sectionId": 12261,
                    "name": "535"
                },
                {
                    "sectionId": 12262,
                    "name": "536"
                },
                {
                    "sectionId": 12263,
                    "name": "537"
                },
                {
                    "sectionId": 12264,
                    "name": "538"
                },
                {
                    "sectionId": 12265,
                    "name": "539"
                },
                {
                    "sectionId": 12266,
                    "name": "518"
                },
                {
                    "sectionId": 12267,
                    "name": "519"
                },
                {
                    "sectionId": 12268,
                    "name": "520"
                },
                {
                    "sectionId": 12269,
                    "name": "521"
                },
                {
                    "sectionId": 12270,
                    "name": "532"
                },
                {
                    "sectionId": 12271,
                    "name": "533"
                },
                {
                    "sectionId": 12272,
                    "name": "512"
                },
                {
                    "sectionId": 12273,
                    "name": "513"
                },
                {
                    "sectionId": 12274,
                    "name": "514"
                },
                {
                    "sectionId": 12275,
                    "name": "515"
                },
                {
                    "sectionId": 12276,
                    "name": "516"
                },
                {
                    "sectionId": 12277,
                    "name": "517"
                },
                {
                    "sectionId": 12278,
                    "name": "506"
                },
                {
                    "sectionId": 12279,
                    "name": "507"
                },
                {
                    "sectionId": 12280,
                    "name": "508"
                },
                {
                    "sectionId": 12281,
                    "name": "509"
                },
                {
                    "sectionId": 12282,
                    "name": "510"
                },
                {
                    "sectionId": 12283,
                    "name": "511"
                }
            ]
        },
        {
            "categoryId": 2062,
            "name": "CHELSEA LONGSIDE LOWER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12284,
                    "name": "140"
                },
                {
                    "sectionId": 12285,
                    "name": "141"
                },
                {
                    "sectionId": 12286,
                    "name": "142"
                },
                {
                    "sectionId": 12287,
                    "name": "143"
                },
                {
                    "sectionId": 12288,
                    "name": "102"
                },
                {
                    "sectionId": 12289,
                    "name": "103"
                },
                {
                    "sectionId": 12290,
                    "name": "122"
                },
                {
                    "sectionId": 12291,
                    "name": "123"
                },
                {
                    "sectionId": 12292,
                    "name": "124"
                },
                {
                    "sectionId": 12293,
                    "name": "125"
                },
                {
                    "sectionId": 12294,
                    "name": "126"
                },
                {
                    "sectionId": 12295,
                    "name": "127"
                },
                {
                    "sectionId": 12296,
                    "name": "104"
                },
                {
                    "sectionId": 12297,
                    "name": "105"
                },
                {
                    "sectionId": 12298,
                    "name": "118"
                },
                {
                    "sectionId": 12299,
                    "name": "119"
                },
                {
                    "sectionId": 12300,
                    "name": "120"
                },
                {
                    "sectionId": 12301,
                    "name": "121"
                }
            ]
        },
        {
            "categoryId": 2063,
            "name": "CHELSEA LONGSIDE UPPER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12302,
                    "name": "530"
                },
                {
                    "sectionId": 12303,
                    "name": "531"
                },
                {
                    "sectionId": 12304,
                    "name": "524"
                },
                {
                    "sectionId": 12305,
                    "name": "525"
                },
                {
                    "sectionId": 12306,
                    "name": "526"
                },
                {
                    "sectionId": 12307,
                    "name": "527"
                },
                {
                    "sectionId": 12308,
                    "name": "528"
                },
                {
                    "sectionId": 12309,
                    "name": "529"
                },
                {
                    "sectionId": 12310,
                    "name": "502"
                },
                {
                    "sectionId": 12311,
                    "name": "503"
                },
                {
                    "sectionId": 12312,
                    "name": "504"
                },
                {
                    "sectionId": 12313,
                    "name": "505"
                },
                {
                    "sectionId": 12314,
                    "name": "522"
                },
                {
                    "sectionId": 12315,
                    "name": "523"
                },
                {
                    "sectionId": 12316,
                    "name": "548"
                },
                {
                    "sectionId": 12317,
                    "name": "549"
                },
                {
                    "sectionId": 12318,
                    "name": "550"
                },
                {
                    "sectionId": 12319,
                    "name": "551"
                },
                {
                    "sectionId": 12320,
                    "name": "552"
                },
                {
                    "sectionId": 12321,
                    "name": "501"
                }
            ]
        },
        {
            "categoryId": 2064,
            "name": "CHELSEA CLUB LEVEL SHORTSIDE",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12322,
                    "name": "232"
                },
                {
                    "sectionId": 12323,
                    "name": "233"
                },
                {
                    "sectionId": 12324,
                    "name": "234"
                },
                {
                    "sectionId": 12325,
                    "name": "235"
                },
                {
                    "sectionId": 12326,
                    "name": "236"
                },
                {
                    "sectionId": 12327,
                    "name": "237"
                },
                {
                    "sectionId": 12328,
                    "name": "220"
                },
                {
                    "sectionId": 12329,
                    "name": "221"
                },
                {
                    "sectionId": 12330,
                    "name": "214"
                },
                {
                    "sectionId": 12331,
                    "name": "215"
                },
                {
                    "sectionId": 12332,
                    "name": "216"
                },
                {
                    "sectionId": 12333,
                    "name": "217"
                },
                {
                    "sectionId": 12334,
                    "name": "218"
                },
                {
                    "sectionId": 12335,
                    "name": "219"
                },
                {
                    "sectionId": 12336,
                    "name": "208"
                },
                {
                    "sectionId": 12337,
                    "name": "209"
                },
                {
                    "sectionId": 12338,
                    "name": "210"
                },
                {
                    "sectionId": 12339,
                    "name": "211"
                },
                {
                    "sectionId": 12340,
                    "name": "212"
                },
                {
                    "sectionId": 12341,
                    "name": "213"
                },
                {
                    "sectionId": 12342,
                    "name": "244"
                },
                {
                    "sectionId": 12343,
                    "name": "245"
                },
                {
                    "sectionId": 12344,
                    "name": "246"
                },
                {
                    "sectionId": 12345,
                    "name": "247"
                },
                {
                    "sectionId": 12346,
                    "name": "206"
                },
                {
                    "sectionId": 12347,
                    "name": "207"
                },
                {
                    "sectionId": 12348,
                    "name": "238"
                },
                {
                    "sectionId": 12349,
                    "name": "239"
                },
                {
                    "sectionId": 12350,
                    "name": "240"
                },
                {
                    "sectionId": 12351,
                    "name": "241"
                },
                {
                    "sectionId": 12352,
                    "name": "242"
                },
                {
                    "sectionId": 12353,
                    "name": "243"
                }
            ]
        },
        {
            "categoryId": 2065,
            "name": "CHELSEA CLUB LEVEL LONGSIDE",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12354,
                    "name": "202"
                },
                {
                    "sectionId": 12355,
                    "name": "203"
                },
                {
                    "sectionId": 12356,
                    "name": "204"
                },
                {
                    "sectionId": 12357,
                    "name": "205"
                },
                {
                    "sectionId": 12358,
                    "name": "248"
                },
                {
                    "sectionId": 12359,
                    "name": "249"
                },
                {
                    "sectionId": 12360,
                    "name": "250"
                },
                {
                    "sectionId": 12361,
                    "name": "251"
                },
                {
                    "sectionId": 12362,
                    "name": "252"
                },
                {
                    "sectionId": 12363,
                    "name": "201"
                },
                {
                    "sectionId": 12364,
                    "name": "226"
                },
                {
                    "sectionId": 12365,
                    "name": "227"
                },
                {
                    "sectionId": 12366,
                    "name": "228"
                },
                {
                    "sectionId": 12367,
                    "name": "229"
                },
                {
                    "sectionId": 12368,
                    "name": "230"
                },
                {
                    "sectionId": 12369,
                    "name": "231"
                },
                {
                    "sectionId": 12370,
                    "name": "222"
                },
                {
                    "sectionId": 12371,
                    "name": "223"
                },
                {
                    "sectionId": 12372,
                    "name": "224"
                },
                {
                    "sectionId": 12373,
                    "name": "225"
                }
            ]
        },
        {
            "categoryId": 2066,
            "name": "CHELSEA BOBBY MOORE",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12374,
                    "name": "144"
                },
                {
                    "sectionId": 12375,
                    "name": "101"
                },
                {
                    "sectionId": 12376,
                    "name": "143"
                },
                {
                    "sectionId": 12377,
                    "name": "102"
                }
            ]
        },
        {
            "categoryId": 2085,
            "name": "CHELSEA SHORTSIDE",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 2086,
            "name": "CHELSEA LONGSIDE",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 2087,
            "name": "CHELSEA CLUB LEVEL",
            "sectionMandatory": false,
            "sections": []
        },
    ],
    fafinalmidday: [
        {
            "categoryId": 2049,
            "name": "MANCHESTER CITY SHORTSIDE",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 2050,
            "name": "MANCHESTER CITY SHORTSIDE LOWER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12076,
                    "name": "106"
                },
                {
                    "sectionId": 12077,
                    "name": "107"
                },
                {
                    "sectionId": 12078,
                    "name": "108"
                },
                {
                    "sectionId": 12079,
                    "name": "109"
                },
                {
                    "sectionId": 12080,
                    "name": "110"
                },
                {
                    "sectionId": 12081,
                    "name": "111"
                },
                {
                    "sectionId": 12082,
                    "name": "134"
                },
                {
                    "sectionId": 12083,
                    "name": "135"
                },
                {
                    "sectionId": 12084,
                    "name": "136"
                },
                {
                    "sectionId": 12085,
                    "name": "137"
                },
                {
                    "sectionId": 12086,
                    "name": "138"
                },
                {
                    "sectionId": 12087,
                    "name": "139"
                },
                {
                    "sectionId": 12088,
                    "name": "128"
                },
                {
                    "sectionId": 12089,
                    "name": "129"
                },
                {
                    "sectionId": 12090,
                    "name": "130"
                },
                {
                    "sectionId": 12091,
                    "name": "131"
                },
                {
                    "sectionId": 12092,
                    "name": "132"
                },
                {
                    "sectionId": 12093,
                    "name": "133"
                },
                {
                    "sectionId": 12094,
                    "name": "112"
                },
                {
                    "sectionId": 12095,
                    "name": "113"
                },
                {
                    "sectionId": 12096,
                    "name": "114"
                },
                {
                    "sectionId": 12097,
                    "name": "115"
                },
                {
                    "sectionId": 12098,
                    "name": "116"
                },
                {
                    "sectionId": 12099,
                    "name": "117"
                }
            ]
        },
        {
            "categoryId": 2051,
            "name": "MANCHESTER CITY SHORTSIDE UPPER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12100,
                    "name": "546"
                },
                {
                    "sectionId": 12101,
                    "name": "547"
                },
                {
                    "sectionId": 12102,
                    "name": "540"
                },
                {
                    "sectionId": 12103,
                    "name": "541"
                },
                {
                    "sectionId": 12104,
                    "name": "542"
                },
                {
                    "sectionId": 12105,
                    "name": "543"
                },
                {
                    "sectionId": 12106,
                    "name": "544"
                },
                {
                    "sectionId": 12107,
                    "name": "545"
                },
                {
                    "sectionId": 12108,
                    "name": "534"
                },
                {
                    "sectionId": 12109,
                    "name": "535"
                },
                {
                    "sectionId": 12110,
                    "name": "536"
                },
                {
                    "sectionId": 12111,
                    "name": "537"
                },
                {
                    "sectionId": 12112,
                    "name": "538"
                },
                {
                    "sectionId": 12113,
                    "name": "539"
                },
                {
                    "sectionId": 12114,
                    "name": "518"
                },
                {
                    "sectionId": 12115,
                    "name": "519"
                },
                {
                    "sectionId": 12116,
                    "name": "520"
                },
                {
                    "sectionId": 12117,
                    "name": "521"
                },
                {
                    "sectionId": 12118,
                    "name": "532"
                },
                {
                    "sectionId": 12119,
                    "name": "533"
                },
                {
                    "sectionId": 12120,
                    "name": "512"
                },
                {
                    "sectionId": 12121,
                    "name": "513"
                },
                {
                    "sectionId": 12122,
                    "name": "514"
                },
                {
                    "sectionId": 12123,
                    "name": "515"
                },
                {
                    "sectionId": 12124,
                    "name": "516"
                },
                {
                    "sectionId": 12125,
                    "name": "517"
                },
                {
                    "sectionId": 12126,
                    "name": "506"
                },
                {
                    "sectionId": 12127,
                    "name": "507"
                },
                {
                    "sectionId": 12128,
                    "name": "508"
                },
                {
                    "sectionId": 12129,
                    "name": "509"
                },
                {
                    "sectionId": 12130,
                    "name": "510"
                },
                {
                    "sectionId": 12131,
                    "name": "511"
                }
            ]
        },
        {
            "categoryId": 2052,
            "name": "MANCHESTER CITY LONGSIDE",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 2053,
            "name": "MANCHESTER CITY LONGSIDE LOWER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12132,
                    "name": "140"
                },
                {
                    "sectionId": 12133,
                    "name": "141"
                },
                {
                    "sectionId": 12134,
                    "name": "142"
                },
                {
                    "sectionId": 12135,
                    "name": "143"
                },
                {
                    "sectionId": 12136,
                    "name": "102"
                },
                {
                    "sectionId": 12137,
                    "name": "103"
                },
                {
                    "sectionId": 12138,
                    "name": "122"
                },
                {
                    "sectionId": 12139,
                    "name": "123"
                },
                {
                    "sectionId": 12140,
                    "name": "124"
                },
                {
                    "sectionId": 12141,
                    "name": "125"
                },
                {
                    "sectionId": 12142,
                    "name": "126"
                },
                {
                    "sectionId": 12143,
                    "name": "127"
                },
                {
                    "sectionId": 12144,
                    "name": "104"
                },
                {
                    "sectionId": 12145,
                    "name": "105"
                },
                {
                    "sectionId": 12146,
                    "name": "118"
                },
                {
                    "sectionId": 12147,
                    "name": "119"
                },
                {
                    "sectionId": 12148,
                    "name": "120"
                },
                {
                    "sectionId": 12149,
                    "name": "121"
                }
            ]
        },
        {
            "categoryId": 2054,
            "name": "MANCHESTER CITY LONGSIDE UPPER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12150,
                    "name": "530"
                },
                {
                    "sectionId": 12151,
                    "name": "531"
                },
                {
                    "sectionId": 12152,
                    "name": "524"
                },
                {
                    "sectionId": 12153,
                    "name": "525"
                },
                {
                    "sectionId": 12154,
                    "name": "526"
                },
                {
                    "sectionId": 12155,
                    "name": "527"
                },
                {
                    "sectionId": 12156,
                    "name": "528"
                },
                {
                    "sectionId": 12157,
                    "name": "529"
                },
                {
                    "sectionId": 12158,
                    "name": "502"
                },
                {
                    "sectionId": 12159,
                    "name": "503"
                },
                {
                    "sectionId": 12160,
                    "name": "504"
                },
                {
                    "sectionId": 12161,
                    "name": "505"
                },
                {
                    "sectionId": 12162,
                    "name": "522"
                },
                {
                    "sectionId": 12163,
                    "name": "523"
                },
                {
                    "sectionId": 12164,
                    "name": "548"
                },
                {
                    "sectionId": 12165,
                    "name": "549"
                },
                {
                    "sectionId": 12166,
                    "name": "550"
                },
                {
                    "sectionId": 12167,
                    "name": "551"
                },
                {
                    "sectionId": 12168,
                    "name": "552"
                },
                {
                    "sectionId": 12169,
                    "name": "501"
                }
            ]
        },
        {
            "categoryId": 2055,
            "name": "MANCHESTER CITY CLUB LEVEL",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 2056,
            "name": "MANCHESTER CITY CLUB LEVEL SHORTSIDE",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12170,
                    "name": "232"
                },
                {
                    "sectionId": 12171,
                    "name": "233"
                },
                {
                    "sectionId": 12172,
                    "name": "234"
                },
                {
                    "sectionId": 12173,
                    "name": "235"
                },
                {
                    "sectionId": 12174,
                    "name": "236"
                },
                {
                    "sectionId": 12175,
                    "name": "237"
                },
                {
                    "sectionId": 12176,
                    "name": "220"
                },
                {
                    "sectionId": 12177,
                    "name": "221"
                },
                {
                    "sectionId": 12178,
                    "name": "214"
                },
                {
                    "sectionId": 12179,
                    "name": "215"
                },
                {
                    "sectionId": 12180,
                    "name": "216"
                },
                {
                    "sectionId": 12181,
                    "name": "217"
                },
                {
                    "sectionId": 12182,
                    "name": "218"
                },
                {
                    "sectionId": 12183,
                    "name": "219"
                },
                {
                    "sectionId": 12184,
                    "name": "208"
                },
                {
                    "sectionId": 12185,
                    "name": "209"
                },
                {
                    "sectionId": 12186,
                    "name": "210"
                },
                {
                    "sectionId": 12187,
                    "name": "211"
                },
                {
                    "sectionId": 12188,
                    "name": "212"
                },
                {
                    "sectionId": 12189,
                    "name": "213"
                },
                {
                    "sectionId": 12190,
                    "name": "244"
                },
                {
                    "sectionId": 12191,
                    "name": "245"
                },
                {
                    "sectionId": 12192,
                    "name": "246"
                },
                {
                    "sectionId": 12193,
                    "name": "247"
                },
                {
                    "sectionId": 12194,
                    "name": "206"
                },
                {
                    "sectionId": 12195,
                    "name": "207"
                },
                {
                    "sectionId": 12196,
                    "name": "238"
                },
                {
                    "sectionId": 12197,
                    "name": "239"
                },
                {
                    "sectionId": 12198,
                    "name": "240"
                },
                {
                    "sectionId": 12199,
                    "name": "241"
                },
                {
                    "sectionId": 12200,
                    "name": "242"
                },
                {
                    "sectionId": 12201,
                    "name": "243"
                }
            ]
        },
        {
            "categoryId": 2057,
            "name": "MANCHESTER CITY CLUB LEVEL LONGSIDE",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12202,
                    "name": "202"
                },
                {
                    "sectionId": 12203,
                    "name": "203"
                },
                {
                    "sectionId": 12204,
                    "name": "204"
                },
                {
                    "sectionId": 12205,
                    "name": "205"
                },
                {
                    "sectionId": 12206,
                    "name": "248"
                },
                {
                    "sectionId": 12207,
                    "name": "249"
                },
                {
                    "sectionId": 12208,
                    "name": "250"
                },
                {
                    "sectionId": 12209,
                    "name": "251"
                },
                {
                    "sectionId": 12210,
                    "name": "252"
                },
                {
                    "sectionId": 12211,
                    "name": "201"
                },
                {
                    "sectionId": 12212,
                    "name": "226"
                },
                {
                    "sectionId": 12213,
                    "name": "227"
                },
                {
                    "sectionId": 12214,
                    "name": "228"
                },
                {
                    "sectionId": 12215,
                    "name": "229"
                },
                {
                    "sectionId": 12216,
                    "name": "230"
                },
                {
                    "sectionId": 12217,
                    "name": "231"
                },
                {
                    "sectionId": 12218,
                    "name": "222"
                },
                {
                    "sectionId": 12219,
                    "name": "223"
                },
                {
                    "sectionId": 12220,
                    "name": "224"
                },
                {
                    "sectionId": 12221,
                    "name": "225"
                }
            ]
        },
        {
            "categoryId": 2058,
            "name": "NEUTRAL BOBBY MOORE",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12222,
                    "name": "144"
                },
                {
                    "sectionId": 12223,
                    "name": "101"
                },
                {
                    "sectionId": 12224,
                    "name": "143"
                },
                {
                    "sectionId": 12225,
                    "name": "102"
                }
            ]
        },
        {
            "categoryId": 2088,
            "name": "MANCHESTER CITY BOBBY MOORE",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12680,
                    "name": "143"
                },
                {
                    "sectionId": 12681,
                    "name": "144"
                },
                {
                    "sectionId": 12682,
                    "name": "101"
                },
                {
                    "sectionId": 12683,
                    "name": "102"
                }
            ]
        },
        {
            "categoryId": 2089,
            "name": "NEUTRAL CLUB LEVEL SHORTSIDE",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12684,
                    "name": "206"
                },
                {
                    "sectionId": 12685,
                    "name": "207"
                },
                {
                    "sectionId": 12686,
                    "name": "208"
                },
                {
                    "sectionId": 12687,
                    "name": "209"
                },
                {
                    "sectionId": 12688,
                    "name": "210"
                },
                {
                    "sectionId": 12689,
                    "name": "211"
                },
                {
                    "sectionId": 12690,
                    "name": "212"
                },
                {
                    "sectionId": 12691,
                    "name": "213"
                },
                {
                    "sectionId": 12692,
                    "name": "214"
                },
                {
                    "sectionId": 12693,
                    "name": "215"
                },
                {
                    "sectionId": 12694,
                    "name": "216"
                },
                {
                    "sectionId": 12695,
                    "name": "217"
                },
                {
                    "sectionId": 12696,
                    "name": "218"
                },
                {
                    "sectionId": 12697,
                    "name": "219"
                },
                {
                    "sectionId": 12698,
                    "name": "220"
                },
                {
                    "sectionId": 12699,
                    "name": "221"
                },
                {
                    "sectionId": 12700,
                    "name": "232"
                },
                {
                    "sectionId": 12701,
                    "name": "233"
                },
                {
                    "sectionId": 12702,
                    "name": "234"
                },
                {
                    "sectionId": 12703,
                    "name": "235"
                },
                {
                    "sectionId": 12704,
                    "name": "236"
                },
                {
                    "sectionId": 12705,
                    "name": "237"
                },
                {
                    "sectionId": 12706,
                    "name": "238"
                },
                {
                    "sectionId": 12707,
                    "name": "239"
                },
                {
                    "sectionId": 12708,
                    "name": "240"
                },
                {
                    "sectionId": 12709,
                    "name": "241"
                },
                {
                    "sectionId": 12710,
                    "name": "242"
                },
                {
                    "sectionId": 12711,
                    "name": "243"
                },
                {
                    "sectionId": 12712,
                    "name": "244"
                },
                {
                    "sectionId": 12713,
                    "name": "245"
                },
                {
                    "sectionId": 12714,
                    "name": "246"
                },
                {
                    "sectionId": 12715,
                    "name": "247"
                }
            ]
        },
        {
            "categoryId": 2090,
            "name": "NEUTRAL CLUB LEVEL LONGSIDE",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12716,
                    "name": "201"
                },
                {
                    "sectionId": 12717,
                    "name": "202"
                },
                {
                    "sectionId": 12718,
                    "name": "203"
                },
                {
                    "sectionId": 12719,
                    "name": "204"
                },
                {
                    "sectionId": 12720,
                    "name": "205"
                },
                {
                    "sectionId": 12721,
                    "name": "222"
                },
                {
                    "sectionId": 12722,
                    "name": "223"
                },
                {
                    "sectionId": 12723,
                    "name": "224"
                },
                {
                    "sectionId": 12724,
                    "name": "225"
                },
                {
                    "sectionId": 12725,
                    "name": "226"
                },
                {
                    "sectionId": 12726,
                    "name": "227"
                },
                {
                    "sectionId": 12727,
                    "name": "228"
                },
                {
                    "sectionId": 12728,
                    "name": "229"
                },
                {
                    "sectionId": 12729,
                    "name": "230"
                },
                {
                    "sectionId": 12730,
                    "name": "231"
                },
                {
                    "sectionId": 12731,
                    "name": "248"
                },
                {
                    "sectionId": 12732,
                    "name": "249"
                },
                {
                    "sectionId": 12733,
                    "name": "250"
                },
                {
                    "sectionId": 12734,
                    "name": "251"
                },
                {
                    "sectionId": 12735,
                    "name": "252"
                }
            ]
        },
        {
            "categoryId": 12533,
            "name": "\tNUMBER NINE HOSPITALITY",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 51046,
                    "name": "203"
                }
            ]
        },
        {
            "categoryId": 12534,
            "name": "LONGSIDE BOXES",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 51049,
                    "name": "3001"
                },
                {
                    "sectionId": 51050,
                    "name": "3002"
                },
                {
                    "sectionId": 51051,
                    "name": "3003"
                },
                {
                    "sectionId": 51052,
                    "name": "3004"
                },
                {
                    "sectionId": 51053,
                    "name": "3005"
                },
                {
                    "sectionId": 51054,
                    "name": "3006"
                },
                {
                    "sectionId": 51055,
                    "name": "3007"
                },
                {
                    "sectionId": 51056,
                    "name": "3008"
                },
                {
                    "sectionId": 51057,
                    "name": "3009"
                },
                {
                    "sectionId": 51058,
                    "name": "3010"
                },
                {
                    "sectionId": 51059,
                    "name": "3011"
                },
                {
                    "sectionId": 51060,
                    "name": "3012"
                },
                {
                    "sectionId": 51061,
                    "name": "3013"
                },
                {
                    "sectionId": 51062,
                    "name": "3014"
                },
                {
                    "sectionId": 51063,
                    "name": "3015"
                },
                {
                    "sectionId": 51064,
                    "name": "3016"
                },
                {
                    "sectionId": 51065,
                    "name": "3017"
                },
                {
                    "sectionId": 51066,
                    "name": "3018"
                },
                {
                    "sectionId": 51067,
                    "name": "3019"
                },
                {
                    "sectionId": 51068,
                    "name": "3020"
                },
                {
                    "sectionId": 51069,
                    "name": "3021"
                },
                {
                    "sectionId": 51070,
                    "name": "3022"
                },
                {
                    "sectionId": 51071,
                    "name": "3023"
                },
                {
                    "sectionId": 51072,
                    "name": "3038"
                },
                {
                    "sectionId": 51073,
                    "name": "3039"
                },
                {
                    "sectionId": 51074,
                    "name": "3040"
                },
                {
                    "sectionId": 51075,
                    "name": "3041"
                },
                {
                    "sectionId": 51076,
                    "name": "3042"
                },
                {
                    "sectionId": 51077,
                    "name": "3043"
                },
                {
                    "sectionId": 51078,
                    "name": "3044"
                },
                {
                    "sectionId": 51079,
                    "name": "3045"
                },
                {
                    "sectionId": 51080,
                    "name": "3046"
                },
                {
                    "sectionId": 51081,
                    "name": "3047"
                },
                {
                    "sectionId": 51082,
                    "name": "3048"
                },
                {
                    "sectionId": 51083,
                    "name": "3049"
                },
                {
                    "sectionId": 51084,
                    "name": "3050"
                },
                {
                    "sectionId": 51085,
                    "name": "3051"
                },
                {
                    "sectionId": 51086,
                    "name": "3052"
                },
                {
                    "sectionId": 51087,
                    "name": "3053"
                },
                {
                    "sectionId": 51088,
                    "name": "3054"
                },
                {
                    "sectionId": 51089,
                    "name": "3055"
                },
                {
                    "sectionId": 51090,
                    "name": "3056"
                },
                {
                    "sectionId": 51091,
                    "name": "3057"
                },
                {
                    "sectionId": 51092,
                    "name": "3058"
                },
                {
                    "sectionId": 51093,
                    "name": "3059"
                },
                {
                    "sectionId": 51094,
                    "name": "3060"
                },
                {
                    "sectionId": 51095,
                    "name": "3061"
                },
                {
                    "sectionId": 51096,
                    "name": "3062"
                },
                {
                    "sectionId": 51097,
                    "name": "3063"
                },
                {
                    "sectionId": 51098,
                    "name": "3064"
                },
                {
                    "sectionId": 51099,
                    "name": "3065"
                },
                {
                    "sectionId": 51100,
                    "name": "3066"
                },
                {
                    "sectionId": 51101,
                    "name": "3067"
                },
                {
                    "sectionId": 51102,
                    "name": "3068"
                },
                {
                    "sectionId": 51103,
                    "name": "3069"
                },
                {
                    "sectionId": 51104,
                    "name": "3070"
                },
                {
                    "sectionId": 51105,
                    "name": "3071"
                },
                {
                    "sectionId": 51106,
                    "name": "3072"
                },
                {
                    "sectionId": 51107,
                    "name": "3073"
                },
                {
                    "sectionId": 51108,
                    "name": "3074"
                },
                {
                    "sectionId": 51109,
                    "name": "3075"
                },
                {
                    "sectionId": 51110,
                    "name": "3076"
                },
                {
                    "sectionId": 51111,
                    "name": "3077"
                },
                {
                    "sectionId": 51112,
                    "name": "3078"
                },
                {
                    "sectionId": 51113,
                    "name": "3079"
                },
                {
                    "sectionId": 51114,
                    "name": "3080"
                },
                {
                    "sectionId": 51115,
                    "name": "3081"
                },
                {
                    "sectionId": 51116,
                    "name": "3082"
                },
                {
                    "sectionId": 51117,
                    "name": "3083"
                },
                {
                    "sectionId": 51118,
                    "name": "3098"
                },
                {
                    "sectionId": 51119,
                    "name": "3099"
                },
                {
                    "sectionId": 51120,
                    "name": "3100"
                },
                {
                    "sectionId": 51121,
                    "name": "3101"
                },
                {
                    "sectionId": 51122,
                    "name": "3102"
                },
                {
                    "sectionId": 51123,
                    "name": "3103"
                },
                {
                    "sectionId": 51124,
                    "name": "3104"
                },
                {
                    "sectionId": 51125,
                    "name": "3105"
                },
                {
                    "sectionId": 51126,
                    "name": "3106"
                },
                {
                    "sectionId": 51127,
                    "name": "3107"
                },
                {
                    "sectionId": 51128,
                    "name": "3108"
                },
                {
                    "sectionId": 51129,
                    "name": "3109"
                },
                {
                    "sectionId": 51130,
                    "name": "3110"
                },
                {
                    "sectionId": 51131,
                    "name": "3111"
                },
                {
                    "sectionId": 51132,
                    "name": "3112"
                },
                {
                    "sectionId": 51133,
                    "name": "3113"
                },
                {
                    "sectionId": 51134,
                    "name": "3114"
                },
                {
                    "sectionId": 51135,
                    "name": "3115"
                },
                {
                    "sectionId": 51136,
                    "name": "3116"
                },
                {
                    "sectionId": 51137,
                    "name": "3117"
                },
                {
                    "sectionId": 51138,
                    "name": "4001"
                },
                {
                    "sectionId": 51139,
                    "name": "4002"
                },
                {
                    "sectionId": 51140,
                    "name": "4003"
                },
                {
                    "sectionId": 51141,
                    "name": "4004"
                },
                {
                    "sectionId": 51142,
                    "name": "4005"
                },
                {
                    "sectionId": 51143,
                    "name": "4006"
                },
                {
                    "sectionId": 51144,
                    "name": "4007"
                },
                {
                    "sectionId": 51145,
                    "name": "4008"
                },
                {
                    "sectionId": 51146,
                    "name": "4009"
                },
                {
                    "sectionId": 51147,
                    "name": "4010"
                },
                {
                    "sectionId": 51148,
                    "name": "4011"
                },
                {
                    "sectionId": 51149,
                    "name": "4012"
                },
                {
                    "sectionId": 51150,
                    "name": "4013"
                },
                {
                    "sectionId": 51151,
                    "name": "4014"
                },
                {
                    "sectionId": 51152,
                    "name": "4015"
                },
                {
                    "sectionId": 51153,
                    "name": "4016"
                },
                {
                    "sectionId": 51154,
                    "name": "4017"
                },
                {
                    "sectionId": 51155,
                    "name": "4018"
                },
                {
                    "sectionId": 51156,
                    "name": "4019"
                },
                {
                    "sectionId": 51157,
                    "name": "4020"
                },
                {
                    "sectionId": 51158,
                    "name": "4021"
                },
                {
                    "sectionId": 51159,
                    "name": "4022"
                },
                {
                    "sectionId": 51160,
                    "name": "4023"
                },
                {
                    "sectionId": 51161,
                    "name": "4024"
                },
                {
                    "sectionId": 51162,
                    "name": "4025"
                },
                {
                    "sectionId": 51163,
                    "name": "4026"
                },
                {
                    "sectionId": 51164,
                    "name": "4027"
                },
                {
                    "sectionId": 51165,
                    "name": "4028"
                },
                {
                    "sectionId": 51166,
                    "name": "4029"
                },
                {
                    "sectionId": 51167,
                    "name": "4030"
                },
                {
                    "sectionId": 51168,
                    "name": "4031"
                },
                {
                    "sectionId": 51169,
                    "name": "4032"
                },
                {
                    "sectionId": 51170,
                    "name": "4033"
                },
                {
                    "sectionId": 51171,
                    "name": "4034"
                },
                {
                    "sectionId": 51172,
                    "name": "4035"
                },
                {
                    "sectionId": 51173,
                    "name": "4036"
                },
                {
                    "sectionId": 51174,
                    "name": "4037"
                },
                {
                    "sectionId": 51175,
                    "name": "4038"
                },
                {
                    "sectionId": 51176,
                    "name": "4039"
                },
                {
                    "sectionId": 51177,
                    "name": "4040"
                },
                {
                    "sectionId": 51178,
                    "name": "4041"
                },
                {
                    "sectionId": 51179,
                    "name": "4042"
                },
                {
                    "sectionId": 51180,
                    "name": "4043"
                }
            ]
        },
        {
            "categoryId": 12535,
            "name": "SHORTSIDE BOXES",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 51181,
                    "name": "3024"
                },
                {
                    "sectionId": 51182,
                    "name": "3025"
                },
                {
                    "sectionId": 51183,
                    "name": "3026"
                },
                {
                    "sectionId": 51184,
                    "name": "3028"
                },
                {
                    "sectionId": 51185,
                    "name": "3029"
                },
                {
                    "sectionId": 51186,
                    "name": "3030"
                },
                {
                    "sectionId": 51187,
                    "name": "3031"
                },
                {
                    "sectionId": 51188,
                    "name": "3032"
                },
                {
                    "sectionId": 51189,
                    "name": "3033"
                },
                {
                    "sectionId": 51190,
                    "name": "3034"
                },
                {
                    "sectionId": 51191,
                    "name": "3035"
                },
                {
                    "sectionId": 51192,
                    "name": "3036"
                },
                {
                    "sectionId": 51193,
                    "name": "3037"
                },
                {
                    "sectionId": 51194,
                    "name": "3084"
                },
                {
                    "sectionId": 51195,
                    "name": "3085"
                },
                {
                    "sectionId": 51196,
                    "name": "3086"
                },
                {
                    "sectionId": 51197,
                    "name": "3087"
                },
                {
                    "sectionId": 51198,
                    "name": "3088"
                },
                {
                    "sectionId": 51199,
                    "name": "3089"
                },
                {
                    "sectionId": 51200,
                    "name": "3090"
                },
                {
                    "sectionId": 51201,
                    "name": "3091"
                },
                {
                    "sectionId": 51202,
                    "name": "3092"
                },
                {
                    "sectionId": 51203,
                    "name": "3093"
                },
                {
                    "sectionId": 51204,
                    "name": "3094"
                },
                {
                    "sectionId": 51205,
                    "name": "3095"
                },
                {
                    "sectionId": 51206,
                    "name": "3096"
                },
                {
                    "sectionId": 51207,
                    "name": "3097"
                },
                {
                    "sectionId": 51208,
                    "name": "PITCH VIEW EAST"
                },
                {
                    "sectionId": 51209,
                    "name": "PITCH VIEW WEST"
                }
            ]
        }
    ],
    facitysaints:
        [
            {
                "categoryId": 2882,
                "name": "MANCHESTER CITY SHORTSIDE LOWER TIER",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 18692,
                        "name": "106"
                    },
                    {
                        "sectionId": 18693,
                        "name": "107"
                    },
                    {
                        "sectionId": 18694,
                        "name": "108"
                    },
                    {
                        "sectionId": 18695,
                        "name": "109"
                    },
                    {
                        "sectionId": 18696,
                        "name": "110"
                    },
                    {
                        "sectionId": 18697,
                        "name": "111"
                    },
                    {
                        "sectionId": 18698,
                        "name": "134"
                    },
                    {
                        "sectionId": 18699,
                        "name": "135"
                    },
                    {
                        "sectionId": 18700,
                        "name": "136"
                    },
                    {
                        "sectionId": 18701,
                        "name": "137"
                    },
                    {
                        "sectionId": 18702,
                        "name": "138"
                    },
                    {
                        "sectionId": 18703,
                        "name": "139"
                    },
                    {
                        "sectionId": 18704,
                        "name": "128"
                    },
                    {
                        "sectionId": 18705,
                        "name": "129"
                    },
                    {
                        "sectionId": 18706,
                        "name": "130"
                    },
                    {
                        "sectionId": 18707,
                        "name": "131"
                    },
                    {
                        "sectionId": 18708,
                        "name": "132"
                    },
                    {
                        "sectionId": 18709,
                        "name": "133"
                    },
                    {
                        "sectionId": 18710,
                        "name": "112"
                    },
                    {
                        "sectionId": 18711,
                        "name": "113"
                    },
                    {
                        "sectionId": 18712,
                        "name": "114"
                    },
                    {
                        "sectionId": 18713,
                        "name": "115"
                    },
                    {
                        "sectionId": 18714,
                        "name": "116"
                    },
                    {
                        "sectionId": 18715,
                        "name": "117"
                    }
                ]
            },
            {
                "categoryId": 2884,
                "name": "MANCHESTER CITY SHORTSIDE UPPER TIER",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 18716,
                        "name": "546"
                    },
                    {
                        "sectionId": 18717,
                        "name": "547"
                    },
                    {
                        "sectionId": 18718,
                        "name": "540"
                    },
                    {
                        "sectionId": 18719,
                        "name": "541"
                    },
                    {
                        "sectionId": 18720,
                        "name": "542"
                    },
                    {
                        "sectionId": 18721,
                        "name": "543"
                    },
                    {
                        "sectionId": 18722,
                        "name": "544"
                    },
                    {
                        "sectionId": 18723,
                        "name": "545"
                    },
                    {
                        "sectionId": 18724,
                        "name": "534"
                    },
                    {
                        "sectionId": 18725,
                        "name": "535"
                    },
                    {
                        "sectionId": 18726,
                        "name": "536"
                    },
                    {
                        "sectionId": 18727,
                        "name": "537"
                    },
                    {
                        "sectionId": 18728,
                        "name": "538"
                    },
                    {
                        "sectionId": 18729,
                        "name": "539"
                    },
                    {
                        "sectionId": 18730,
                        "name": "518"
                    },
                    {
                        "sectionId": 18731,
                        "name": "519"
                    },
                    {
                        "sectionId": 18732,
                        "name": "520"
                    },
                    {
                        "sectionId": 18733,
                        "name": "521"
                    },
                    {
                        "sectionId": 18734,
                        "name": "532"
                    },
                    {
                        "sectionId": 18735,
                        "name": "533"
                    },
                    {
                        "sectionId": 18736,
                        "name": "512"
                    },
                    {
                        "sectionId": 18737,
                        "name": "513"
                    },
                    {
                        "sectionId": 18738,
                        "name": "514"
                    },
                    {
                        "sectionId": 18739,
                        "name": "515"
                    },
                    {
                        "sectionId": 18740,
                        "name": "516"
                    },
                    {
                        "sectionId": 18741,
                        "name": "517"
                    },
                    {
                        "sectionId": 18742,
                        "name": "506"
                    },
                    {
                        "sectionId": 18743,
                        "name": "507"
                    },
                    {
                        "sectionId": 18744,
                        "name": "508"
                    },
                    {
                        "sectionId": 18745,
                        "name": "509"
                    },
                    {
                        "sectionId": 18746,
                        "name": "510"
                    },
                    {
                        "sectionId": 18747,
                        "name": "511"
                    }
                ]
            },
            {
                "categoryId": 2885,
                "name": "MANCHESTER CITY LONGSIDE LOWER TIER",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 18748,
                        "name": "140"
                    },
                    {
                        "sectionId": 18749,
                        "name": "141"
                    },
                    {
                        "sectionId": 18750,
                        "name": "142"
                    },
                    {
                        "sectionId": 18751,
                        "name": "143"
                    },
                    {
                        "sectionId": 18752,
                        "name": "102"
                    },
                    {
                        "sectionId": 18753,
                        "name": "103"
                    },
                    {
                        "sectionId": 18754,
                        "name": "122"
                    },
                    {
                        "sectionId": 18755,
                        "name": "123"
                    },
                    {
                        "sectionId": 18756,
                        "name": "124"
                    },
                    {
                        "sectionId": 18757,
                        "name": "125"
                    },
                    {
                        "sectionId": 18758,
                        "name": "126"
                    },
                    {
                        "sectionId": 18759,
                        "name": "127"
                    },
                    {
                        "sectionId": 18760,
                        "name": "104"
                    },
                    {
                        "sectionId": 18761,
                        "name": "105"
                    },
                    {
                        "sectionId": 18762,
                        "name": "118"
                    },
                    {
                        "sectionId": 18763,
                        "name": "119"
                    },
                    {
                        "sectionId": 18764,
                        "name": "120"
                    },
                    {
                        "sectionId": 18765,
                        "name": "121"
                    }
                ]
            },
            {
                "categoryId": 2887,
                "name": "MANCHESTER CITY LONGSIDE UPPER TIER",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 18766,
                        "name": "530"
                    },
                    {
                        "sectionId": 18767,
                        "name": "531"
                    },
                    {
                        "sectionId": 18768,
                        "name": "524"
                    },
                    {
                        "sectionId": 18769,
                        "name": "525"
                    },
                    {
                        "sectionId": 18770,
                        "name": "526"
                    },
                    {
                        "sectionId": 18771,
                        "name": "527"
                    },
                    {
                        "sectionId": 18772,
                        "name": "528"
                    },
                    {
                        "sectionId": 18773,
                        "name": "529"
                    },
                    {
                        "sectionId": 18774,
                        "name": "502"
                    },
                    {
                        "sectionId": 18775,
                        "name": "503"
                    },
                    {
                        "sectionId": 18776,
                        "name": "504"
                    },
                    {
                        "sectionId": 18777,
                        "name": "505"
                    },
                    {
                        "sectionId": 18778,
                        "name": "522"
                    },
                    {
                        "sectionId": 18779,
                        "name": "523"
                    },
                    {
                        "sectionId": 18780,
                        "name": "548"
                    },
                    {
                        "sectionId": 18781,
                        "name": "549"
                    },
                    {
                        "sectionId": 18782,
                        "name": "550"
                    },
                    {
                        "sectionId": 18783,
                        "name": "551"
                    },
                    {
                        "sectionId": 18784,
                        "name": "552"
                    },
                    {
                        "sectionId": 18785,
                        "name": "501"
                    }
                ]
            },
            {
                "categoryId": 2888,
                "name": "MANCHESTER CITY CLUB LEVEL SHORTSIDE",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 18786,
                        "name": "232"
                    },
                    {
                        "sectionId": 18787,
                        "name": "233"
                    },
                    {
                        "sectionId": 18788,
                        "name": "234"
                    },
                    {
                        "sectionId": 18789,
                        "name": "235"
                    },
                    {
                        "sectionId": 18790,
                        "name": "236"
                    },
                    {
                        "sectionId": 18791,
                        "name": "237"
                    },
                    {
                        "sectionId": 18792,
                        "name": "220"
                    },
                    {
                        "sectionId": 18793,
                        "name": "221"
                    },
                    {
                        "sectionId": 18794,
                        "name": "214"
                    },
                    {
                        "sectionId": 18795,
                        "name": "215"
                    },
                    {
                        "sectionId": 18796,
                        "name": "216"
                    },
                    {
                        "sectionId": 18797,
                        "name": "217"
                    },
                    {
                        "sectionId": 18798,
                        "name": "218"
                    },
                    {
                        "sectionId": 18799,
                        "name": "219"
                    },
                    {
                        "sectionId": 18800,
                        "name": "208"
                    },
                    {
                        "sectionId": 18801,
                        "name": "209"
                    },
                    {
                        "sectionId": 18802,
                        "name": "210"
                    },
                    {
                        "sectionId": 18803,
                        "name": "211"
                    },
                    {
                        "sectionId": 18804,
                        "name": "212"
                    },
                    {
                        "sectionId": 18805,
                        "name": "213"
                    },
                    {
                        "sectionId": 18806,
                        "name": "244"
                    },
                    {
                        "sectionId": 18807,
                        "name": "245"
                    },
                    {
                        "sectionId": 18808,
                        "name": "246"
                    },
                    {
                        "sectionId": 18809,
                        "name": "247"
                    },
                    {
                        "sectionId": 18810,
                        "name": "206"
                    },
                    {
                        "sectionId": 18811,
                        "name": "207"
                    },
                    {
                        "sectionId": 18812,
                        "name": "238"
                    },
                    {
                        "sectionId": 18813,
                        "name": "239"
                    },
                    {
                        "sectionId": 18814,
                        "name": "240"
                    },
                    {
                        "sectionId": 18815,
                        "name": "241"
                    },
                    {
                        "sectionId": 18816,
                        "name": "242"
                    },
                    {
                        "sectionId": 18817,
                        "name": "243"
                    }
                ]
            },
            {
                "categoryId": 2890,
                "name": "MANCHESTER CITY CLUB LEVEL LONGSIDE",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 18818,
                        "name": "202"
                    },
                    {
                        "sectionId": 18819,
                        "name": "203"
                    },
                    {
                        "sectionId": 18820,
                        "name": "204"
                    },
                    {
                        "sectionId": 18821,
                        "name": "205"
                    },
                    {
                        "sectionId": 18822,
                        "name": "248"
                    },
                    {
                        "sectionId": 18823,
                        "name": "249"
                    },
                    {
                        "sectionId": 18824,
                        "name": "250"
                    },
                    {
                        "sectionId": 18825,
                        "name": "251"
                    },
                    {
                        "sectionId": 18826,
                        "name": "252"
                    },
                    {
                        "sectionId": 18827,
                        "name": "201"
                    },
                    {
                        "sectionId": 18828,
                        "name": "226"
                    },
                    {
                        "sectionId": 18829,
                        "name": "227"
                    },
                    {
                        "sectionId": 18830,
                        "name": "228"
                    },
                    {
                        "sectionId": 18831,
                        "name": "229"
                    },
                    {
                        "sectionId": 18832,
                        "name": "230"
                    },
                    {
                        "sectionId": 18833,
                        "name": "231"
                    },
                    {
                        "sectionId": 18834,
                        "name": "222"
                    },
                    {
                        "sectionId": 18835,
                        "name": "223"
                    },
                    {
                        "sectionId": 18836,
                        "name": "224"
                    },
                    {
                        "sectionId": 18837,
                        "name": "225"
                    }
                ]
            },
            {
                "categoryId": 2891,
                "name": "NEUTRAL BOBBY MOORE",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 18838,
                        "name": "144"
                    },
                    {
                        "sectionId": 18839,
                        "name": "101"
                    },
                    {
                        "sectionId": 18840,
                        "name": "143"
                    },
                    {
                        "sectionId": 18841,
                        "name": "102"
                    }
                ]
            },
            /*{
                "categoryId": 2893,
                "name": "SOUTHAMPTON SHORTSIDE LOWER TIER",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 18844,
                        "name": "106"
                    },
                    {
                        "sectionId": 18845,
                        "name": "107"
                    },
                    {
                        "sectionId": 18846,
                        "name": "108"
                    },
                    {
                        "sectionId": 18847,
                        "name": "109"
                    },
                    {
                        "sectionId": 18848,
                        "name": "110"
                    },
                    {
                        "sectionId": 18849,
                        "name": "111"
                    },
                    {
                        "sectionId": 18850,
                        "name": "134"
                    },
                    {
                        "sectionId": 18851,
                        "name": "135"
                    },
                    {
                        "sectionId": 18852,
                        "name": "136"
                    },
                    {
                        "sectionId": 18853,
                        "name": "137"
                    },
                    {
                        "sectionId": 18854,
                        "name": "138"
                    },
                    {
                        "sectionId": 18855,
                        "name": "139"
                    },
                    {
                        "sectionId": 18856,
                        "name": "128"
                    },
                    {
                        "sectionId": 18857,
                        "name": "129"
                    },
                    {
                        "sectionId": 18858,
                        "name": "130"
                    },
                    {
                        "sectionId": 18859,
                        "name": "131"
                    },
                    {
                        "sectionId": 18860,
                        "name": "132"
                    },
                    {
                        "sectionId": 18861,
                        "name": "133"
                    },
                    {
                        "sectionId": 18862,
                        "name": "112"
                    },
                    {
                        "sectionId": 18863,
                        "name": "113"
                    },
                    {
                        "sectionId": 18864,
                        "name": "114"
                    },
                    {
                        "sectionId": 18865,
                        "name": "115"
                    },
                    {
                        "sectionId": 18866,
                        "name": "116"
                    },
                    {
                        "sectionId": 18867,
                        "name": "117"
                    }
                ]
            },
            {
                "categoryId": 2895,
                "name": "SOUTHAMPTON SHORTSIDE UPPER TIER",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 18868,
                        "name": "546"
                    },
                    {
                        "sectionId": 18869,
                        "name": "547"
                    },
                    {
                        "sectionId": 18870,
                        "name": "540"
                    },
                    {
                        "sectionId": 18871,
                        "name": "541"
                    },
                    {
                        "sectionId": 18872,
                        "name": "542"
                    },
                    {
                        "sectionId": 18873,
                        "name": "543"
                    },
                    {
                        "sectionId": 18874,
                        "name": "544"
                    },
                    {
                        "sectionId": 18875,
                        "name": "545"
                    },
                    {
                        "sectionId": 18876,
                        "name": "534"
                    },
                    {
                        "sectionId": 18877,
                        "name": "535"
                    },
                    {
                        "sectionId": 18878,
                        "name": "536"
                    },
                    {
                        "sectionId": 18879,
                        "name": "537"
                    },
                    {
                        "sectionId": 18880,
                        "name": "538"
                    },
                    {
                        "sectionId": 18881,
                        "name": "539"
                    },
                    {
                        "sectionId": 18882,
                        "name": "518"
                    },
                    {
                        "sectionId": 18883,
                        "name": "519"
                    },
                    {
                        "sectionId": 18884,
                        "name": "520"
                    },
                    {
                        "sectionId": 18885,
                        "name": "521"
                    },
                    {
                        "sectionId": 18886,
                        "name": "532"
                    },
                    {
                        "sectionId": 18887,
                        "name": "533"
                    },
                    {
                        "sectionId": 18888,
                        "name": "512"
                    },
                    {
                        "sectionId": 18889,
                        "name": "513"
                    },
                    {
                        "sectionId": 18890,
                        "name": "514"
                    },
                    {
                        "sectionId": 18891,
                        "name": "515"
                    },
                    {
                        "sectionId": 18892,
                        "name": "516"
                    },
                    {
                        "sectionId": 18893,
                        "name": "517"
                    },
                    {
                        "sectionId": 18894,
                        "name": "506"
                    },
                    {
                        "sectionId": 18895,
                        "name": "507"
                    },
                    {
                        "sectionId": 18896,
                        "name": "508"
                    },
                    {
                        "sectionId": 18897,
                        "name": "509"
                    },
                    {
                        "sectionId": 18898,
                        "name": "510"
                    },
                    {
                        "sectionId": 18899,
                        "name": "511"
                    }
                ]
            },
            {
                "categoryId": 2896,
                "name": "SOUTHAMPTON LONGSIDE LOWER TIER",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 18900,
                        "name": "140"
                    },
                    {
                        "sectionId": 18901,
                        "name": "141"
                    },
                    {
                        "sectionId": 18902,
                        "name": "142"
                    },
                    {
                        "sectionId": 18903,
                        "name": "143"
                    },
                    {
                        "sectionId": 18904,
                        "name": "102"
                    },
                    {
                        "sectionId": 18905,
                        "name": "103"
                    },
                    {
                        "sectionId": 18906,
                        "name": "122"
                    },
                    {
                        "sectionId": 18907,
                        "name": "123"
                    },
                    {
                        "sectionId": 18908,
                        "name": "124"
                    },
                    {
                        "sectionId": 18909,
                        "name": "125"
                    },
                    {
                        "sectionId": 18910,
                        "name": "126"
                    },
                    {
                        "sectionId": 18911,
                        "name": "127"
                    },
                    {
                        "sectionId": 18912,
                        "name": "104"
                    },
                    {
                        "sectionId": 18913,
                        "name": "105"
                    },
                    {
                        "sectionId": 18914,
                        "name": "118"
                    },
                    {
                        "sectionId": 18915,
                        "name": "119"
                    },
                    {
                        "sectionId": 18916,
                        "name": "120"
                    },
                    {
                        "sectionId": 18917,
                        "name": "121"
                    }
                ]
            },
            {
                "categoryId": 2898,
                "name": "SOUTHAMPTON LONGSIDE UPPER TIER",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 18918,
                        "name": "530"
                    },
                    {
                        "sectionId": 18919,
                        "name": "531"
                    },
                    {
                        "sectionId": 18920,
                        "name": "524"
                    },
                    {
                        "sectionId": 18921,
                        "name": "525"
                    },
                    {
                        "sectionId": 18922,
                        "name": "526"
                    },
                    {
                        "sectionId": 18923,
                        "name": "527"
                    },
                    {
                        "sectionId": 18924,
                        "name": "528"
                    },
                    {
                        "sectionId": 18925,
                        "name": "529"
                    },
                    {
                        "sectionId": 18926,
                        "name": "502"
                    },
                    {
                        "sectionId": 18927,
                        "name": "503"
                    },
                    {
                        "sectionId": 18928,
                        "name": "504"
                    },
                    {
                        "sectionId": 18929,
                        "name": "505"
                    },
                    {
                        "sectionId": 18930,
                        "name": "522"
                    },
                    {
                        "sectionId": 18931,
                        "name": "523"
                    },
                    {
                        "sectionId": 18932,
                        "name": "548"
                    },
                    {
                        "sectionId": 18933,
                        "name": "549"
                    },
                    {
                        "sectionId": 18934,
                        "name": "550"
                    },
                    {
                        "sectionId": 18935,
                        "name": "551"
                    },
                    {
                        "sectionId": 18936,
                        "name": "552"
                    },
                    {
                        "sectionId": 18937,
                        "name": "501"
                    }
                ]
            },
            {
                "categoryId": 2899,
                "name": "SOUTHAMPTON CLUB LEVEL SHORTSIDE",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 18938,
                        "name": "232"
                    },
                    {
                        "sectionId": 18939,
                        "name": "233"
                    },
                    {
                        "sectionId": 18940,
                        "name": "234"
                    },
                    {
                        "sectionId": 18941,
                        "name": "235"
                    },
                    {
                        "sectionId": 18942,
                        "name": "236"
                    },
                    {
                        "sectionId": 18943,
                        "name": "237"
                    },
                    {
                        "sectionId": 18944,
                        "name": "220"
                    },
                    {
                        "sectionId": 18945,
                        "name": "221"
                    },
                    {
                        "sectionId": 18946,
                        "name": "214"
                    },
                    {
                        "sectionId": 18947,
                        "name": "215"
                    },
                    {
                        "sectionId": 18948,
                        "name": "216"
                    },
                    {
                        "sectionId": 18949,
                        "name": "217"
                    },
                    {
                        "sectionId": 18950,
                        "name": "218"
                    },
                    {
                        "sectionId": 18951,
                        "name": "219"
                    },
                    {
                        "sectionId": 18952,
                        "name": "208"
                    },
                    {
                        "sectionId": 18953,
                        "name": "209"
                    },
                    {
                        "sectionId": 18954,
                        "name": "210"
                    },
                    {
                        "sectionId": 18955,
                        "name": "211"
                    },
                    {
                        "sectionId": 18956,
                        "name": "212"
                    },
                    {
                        "sectionId": 18957,
                        "name": "213"
                    },
                    {
                        "sectionId": 18958,
                        "name": "244"
                    },
                    {
                        "sectionId": 18959,
                        "name": "245"
                    },
                    {
                        "sectionId": 18960,
                        "name": "246"
                    },
                    {
                        "sectionId": 18961,
                        "name": "247"
                    },
                    {
                        "sectionId": 18962,
                        "name": "206"
                    },
                    {
                        "sectionId": 18963,
                        "name": "207"
                    },
                    {
                        "sectionId": 18964,
                        "name": "238"
                    },
                    {
                        "sectionId": 18965,
                        "name": "239"
                    },
                    {
                        "sectionId": 18966,
                        "name": "240"
                    },
                    {
                        "sectionId": 18967,
                        "name": "241"
                    },
                    {
                        "sectionId": 18968,
                        "name": "242"
                    },
                    {
                        "sectionId": 18969,
                        "name": "243"
                    }
                ]
            },
            {
                "categoryId": 2901,
                "name": "SOUTHAMPTON CLUB LEVEL LONGSIDE",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 18970,
                        "name": "202"
                    },
                    {
                        "sectionId": 18971,
                        "name": "203"
                    },
                    {
                        "sectionId": 18972,
                        "name": "204"
                    },
                    {
                        "sectionId": 18973,
                        "name": "205"
                    },
                    {
                        "sectionId": 18974,
                        "name": "248"
                    },
                    {
                        "sectionId": 18975,
                        "name": "249"
                    },
                    {
                        "sectionId": 18976,
                        "name": "250"
                    },
                    {
                        "sectionId": 18977,
                        "name": "251"
                    },
                    {
                        "sectionId": 18978,
                        "name": "252"
                    },
                    {
                        "sectionId": 18979,
                        "name": "201"
                    },
                    {
                        "sectionId": 18980,
                        "name": "226"
                    },
                    {
                        "sectionId": 18981,
                        "name": "227"
                    },
                    {
                        "sectionId": 18982,
                        "name": "228"
                    },
                    {
                        "sectionId": 18983,
                        "name": "229"
                    },
                    {
                        "sectionId": 18984,
                        "name": "230"
                    },
                    {
                        "sectionId": 18985,
                        "name": "231"
                    },
                    {
                        "sectionId": 18986,
                        "name": "222"
                    },
                    {
                        "sectionId": 18987,
                        "name": "223"
                    },
                    {
                        "sectionId": 18988,
                        "name": "224"
                    },
                    {
                        "sectionId": 18989,
                        "name": "225"
                    }
                ]
            },
            {
                "categoryId": 2902,
                "name": "SOUTHAMPTON BOBBY MOORE",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 18990,
                        "name": "144"
                    },
                    {
                        "sectionId": 18991,
                        "name": "101"
                    },
                    {
                        "sectionId": 18992,
                        "name": "143"
                    },
                    {
                        "sectionId": 18993,
                        "name": "102"
                    }
                ]
            },*/
            {
                "categoryId": 2903,
                "name": "MANCHESTER CITY BOBBY MOORE",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 18994,
                        "name": "143"
                    },
                    {
                        "sectionId": 18995,
                        "name": "144"
                    },
                    {
                        "sectionId": 18996,
                        "name": "101"
                    },
                    {
                        "sectionId": 18997,
                        "name": "102"
                    }
                ]
            },
           /* {
                "categoryId": 2904,
                "name": "NEUTRAL CLUB LEVEL SHORTSIDE",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 18998,
                        "name": "206"
                    },
                    {
                        "sectionId": 18999,
                        "name": "207"
                    },
                    {
                        "sectionId": 19000,
                        "name": "208"
                    },
                    {
                        "sectionId": 19001,
                        "name": "209"
                    },
                    {
                        "sectionId": 19002,
                        "name": "210"
                    },
                    {
                        "sectionId": 19003,
                        "name": "211"
                    },
                    {
                        "sectionId": 19004,
                        "name": "212"
                    },
                    {
                        "sectionId": 19005,
                        "name": "213"
                    },
                    {
                        "sectionId": 19006,
                        "name": "214"
                    },
                    {
                        "sectionId": 19007,
                        "name": "215"
                    },
                    {
                        "sectionId": 19008,
                        "name": "216"
                    },
                    {
                        "sectionId": 19009,
                        "name": "217"
                    },
                    {
                        "sectionId": 19010,
                        "name": "218"
                    },
                    {
                        "sectionId": 19011,
                        "name": "219"
                    },
                    {
                        "sectionId": 19012,
                        "name": "220"
                    },
                    {
                        "sectionId": 19013,
                        "name": "221"
                    },
                    {
                        "sectionId": 19014,
                        "name": "232"
                    },
                    {
                        "sectionId": 19015,
                        "name": "233"
                    },
                    {
                        "sectionId": 19016,
                        "name": "234"
                    },
                    {
                        "sectionId": 19017,
                        "name": "235"
                    },
                    {
                        "sectionId": 19018,
                        "name": "236"
                    },
                    {
                        "sectionId": 19019,
                        "name": "237"
                    },
                    {
                        "sectionId": 19020,
                        "name": "238"
                    },
                    {
                        "sectionId": 19021,
                        "name": "239"
                    },
                    {
                        "sectionId": 19022,
                        "name": "240"
                    },
                    {
                        "sectionId": 19023,
                        "name": "241"
                    },
                    {
                        "sectionId": 19024,
                        "name": "242"
                    },
                    {
                        "sectionId": 19025,
                        "name": "243"
                    },
                    {
                        "sectionId": 19026,
                        "name": "244"
                    },
                    {
                        "sectionId": 19027,
                        "name": "245"
                    },
                    {
                        "sectionId": 19028,
                        "name": "246"
                    },
                    {
                        "sectionId": 19029,
                        "name": "247"
                    }
                ]
            },
            {
                "categoryId": 2905,
                "name": "NEUTRAL CLUB LEVEL LONGSIDE",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 19030,
                        "name": "201"
                    },
                    {
                        "sectionId": 19031,
                        "name": "202"
                    },
                    {
                        "sectionId": 19032,
                        "name": "203"
                    },
                    {
                        "sectionId": 19033,
                        "name": "204"
                    },
                    {
                        "sectionId": 19034,
                        "name": "205"
                    },
                    {
                        "sectionId": 19035,
                        "name": "222"
                    },
                    {
                        "sectionId": 19036,
                        "name": "223"
                    },
                    {
                        "sectionId": 19037,
                        "name": "224"
                    },
                    {
                        "sectionId": 19038,
                        "name": "225"
                    },
                    {
                        "sectionId": 19039,
                        "name": "226"
                    },
                    {
                        "sectionId": 19040,
                        "name": "227"
                    },
                    {
                        "sectionId": 19041,
                        "name": "228"
                    },
                    {
                        "sectionId": 19042,
                        "name": "229"
                    },
                    {
                        "sectionId": 19043,
                        "name": "230"
                    },
                    {
                        "sectionId": 19044,
                        "name": "231"
                    },
                    {
                        "sectionId": 19045,
                        "name": "248"
                    },
                    {
                        "sectionId": 19046,
                        "name": "249"
                    },
                    {
                        "sectionId": 19047,
                        "name": "250"
                    },
                    {
                        "sectionId": 19048,
                        "name": "251"
                    },
                    {
                        "sectionId": 19049,
                        "name": "252"
                    }
                ]
            }*/
        ],
    fachelsealeeds: [
        {
            "categoryId": 2068,
            "name": "CHELSEA SHORTSIDE LOWER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12378,
                    "name": "106"
                },
                {
                    "sectionId": 12379,
                    "name": "107"
                },
                {
                    "sectionId": 12380,
                    "name": "108"
                },
                {
                    "sectionId": 12381,
                    "name": "109"
                },
                {
                    "sectionId": 12382,
                    "name": "110"
                },
                {
                    "sectionId": 12383,
                    "name": "111"
                },
                {
                    "sectionId": 12384,
                    "name": "134"
                },
                {
                    "sectionId": 12385,
                    "name": "135"
                },
                {
                    "sectionId": 12386,
                    "name": "136"
                },
                {
                    "sectionId": 12387,
                    "name": "137"
                },
                {
                    "sectionId": 12388,
                    "name": "138"
                },
                {
                    "sectionId": 12389,
                    "name": "139"
                },
                {
                    "sectionId": 12390,
                    "name": "128"
                },
                {
                    "sectionId": 12391,
                    "name": "129"
                },
                {
                    "sectionId": 12392,
                    "name": "130"
                },
                {
                    "sectionId": 12393,
                    "name": "131"
                },
                {
                    "sectionId": 12394,
                    "name": "132"
                },
                {
                    "sectionId": 12395,
                    "name": "133"
                },
                {
                    "sectionId": 12396,
                    "name": "112"
                },
                {
                    "sectionId": 12397,
                    "name": "113"
                },
                {
                    "sectionId": 12398,
                    "name": "114"
                },
                {
                    "sectionId": 12399,
                    "name": "115"
                },
                {
                    "sectionId": 12400,
                    "name": "116"
                },
                {
                    "sectionId": 12401,
                    "name": "117"
                }
            ]
        },
        {
            "categoryId": 2069,
            "name": "CHELSEA SHORTSIDE UPPER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12402,
                    "name": "546"
                },
                {
                    "sectionId": 12403,
                    "name": "547"
                },
                {
                    "sectionId": 12404,
                    "name": "540"
                },
                {
                    "sectionId": 12405,
                    "name": "541"
                },
                {
                    "sectionId": 12406,
                    "name": "542"
                },
                {
                    "sectionId": 12407,
                    "name": "543"
                },
                {
                    "sectionId": 12408,
                    "name": "544"
                },
                {
                    "sectionId": 12409,
                    "name": "545"
                },
                {
                    "sectionId": 12410,
                    "name": "534"
                },
                {
                    "sectionId": 12411,
                    "name": "535"
                },
                {
                    "sectionId": 12412,
                    "name": "536"
                },
                {
                    "sectionId": 12413,
                    "name": "537"
                },
                {
                    "sectionId": 12414,
                    "name": "538"
                },
                {
                    "sectionId": 12415,
                    "name": "539"
                },
                {
                    "sectionId": 12416,
                    "name": "518"
                },
                {
                    "sectionId": 12417,
                    "name": "519"
                },
                {
                    "sectionId": 12418,
                    "name": "520"
                },
                {
                    "sectionId": 12419,
                    "name": "521"
                },
                {
                    "sectionId": 12420,
                    "name": "532"
                },
                {
                    "sectionId": 12421,
                    "name": "533"
                },
                {
                    "sectionId": 12422,
                    "name": "512"
                },
                {
                    "sectionId": 12423,
                    "name": "513"
                },
                {
                    "sectionId": 12424,
                    "name": "514"
                },
                {
                    "sectionId": 12425,
                    "name": "515"
                },
                {
                    "sectionId": 12426,
                    "name": "516"
                },
                {
                    "sectionId": 12427,
                    "name": "517"
                },
                {
                    "sectionId": 12428,
                    "name": "506"
                },
                {
                    "sectionId": 12429,
                    "name": "507"
                },
                {
                    "sectionId": 12430,
                    "name": "508"
                },
                {
                    "sectionId": 12431,
                    "name": "509"
                },
                {
                    "sectionId": 12432,
                    "name": "510"
                },
                {
                    "sectionId": 12433,
                    "name": "511"
                }
            ]
        },
        {
            "categoryId": 2071,
            "name": "CHELSEA  LONGSIDE LOWER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12434,
                    "name": "140"
                },
                {
                    "sectionId": 12435,
                    "name": "141"
                },
                {
                    "sectionId": 12436,
                    "name": "142"
                },
                {
                    "sectionId": 12437,
                    "name": "143"
                },
                {
                    "sectionId": 12438,
                    "name": "102"
                },
                {
                    "sectionId": 12439,
                    "name": "103"
                },
                {
                    "sectionId": 12440,
                    "name": "122"
                },
                {
                    "sectionId": 12441,
                    "name": "123"
                },
                {
                    "sectionId": 12442,
                    "name": "124"
                },
                {
                    "sectionId": 12443,
                    "name": "125"
                },
                {
                    "sectionId": 12444,
                    "name": "126"
                },
                {
                    "sectionId": 12445,
                    "name": "127"
                },
                {
                    "sectionId": 12446,
                    "name": "104"
                },
                {
                    "sectionId": 12447,
                    "name": "105"
                },
                {
                    "sectionId": 12448,
                    "name": "118"
                },
                {
                    "sectionId": 12449,
                    "name": "119"
                },
                {
                    "sectionId": 12450,
                    "name": "120"
                },
                {
                    "sectionId": 12451,
                    "name": "121"
                }
            ]
        },
        {
            "categoryId": 2072,
            "name": "CHELSEA LONGSIDE UPPER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12452,
                    "name": "530"
                },
                {
                    "sectionId": 12453,
                    "name": "531"
                },
                {
                    "sectionId": 12454,
                    "name": "524"
                },
                {
                    "sectionId": 12455,
                    "name": "525"
                },
                {
                    "sectionId": 12456,
                    "name": "526"
                },
                {
                    "sectionId": 12457,
                    "name": "527"
                },
                {
                    "sectionId": 12458,
                    "name": "528"
                },
                {
                    "sectionId": 12459,
                    "name": "529"
                },
                {
                    "sectionId": 12460,
                    "name": "502"
                },
                {
                    "sectionId": 12461,
                    "name": "503"
                },
                {
                    "sectionId": 12462,
                    "name": "504"
                },
                {
                    "sectionId": 12463,
                    "name": "505"
                },
                {
                    "sectionId": 12464,
                    "name": "522"
                },
                {
                    "sectionId": 12465,
                    "name": "523"
                },
                {
                    "sectionId": 12466,
                    "name": "548"
                },
                {
                    "sectionId": 12467,
                    "name": "549"
                },
                {
                    "sectionId": 12468,
                    "name": "550"
                },
                {
                    "sectionId": 12469,
                    "name": "551"
                },
                {
                    "sectionId": 12470,
                    "name": "552"
                },
                {
                    "sectionId": 12471,
                    "name": "501"
                }
            ]
        },
        {
            "categoryId": 2073,
            "name": "CHELSEA CLUB LEVEL",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 2074,
            "name": "CHELSEA CLUB LEVEL SHORTSIDE",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12472,
                    "name": "232"
                },
                {
                    "sectionId": 12473,
                    "name": "233"
                },
                {
                    "sectionId": 12474,
                    "name": "234"
                },
                {
                    "sectionId": 12475,
                    "name": "235"
                },
                {
                    "sectionId": 12476,
                    "name": "236"
                },
                {
                    "sectionId": 12477,
                    "name": "237"
                },
                {
                    "sectionId": 12478,
                    "name": "220"
                },
                {
                    "sectionId": 12479,
                    "name": "221"
                },
                {
                    "sectionId": 12480,
                    "name": "214"
                },
                {
                    "sectionId": 12481,
                    "name": "215"
                },
                {
                    "sectionId": 12482,
                    "name": "216"
                },
                {
                    "sectionId": 12483,
                    "name": "217"
                },
                {
                    "sectionId": 12484,
                    "name": "218"
                },
                {
                    "sectionId": 12485,
                    "name": "219"
                },
                {
                    "sectionId": 12486,
                    "name": "208"
                },
                {
                    "sectionId": 12487,
                    "name": "209"
                },
                {
                    "sectionId": 12488,
                    "name": "210"
                },
                {
                    "sectionId": 12489,
                    "name": "211"
                },
                {
                    "sectionId": 12490,
                    "name": "212"
                },
                {
                    "sectionId": 12491,
                    "name": "213"
                },
                {
                    "sectionId": 12492,
                    "name": "244"
                },
                {
                    "sectionId": 12493,
                    "name": "245"
                },
                {
                    "sectionId": 12494,
                    "name": "246"
                },
                {
                    "sectionId": 12495,
                    "name": "247"
                },
                {
                    "sectionId": 12496,
                    "name": "206"
                },
                {
                    "sectionId": 12497,
                    "name": "207"
                },
                {
                    "sectionId": 12498,
                    "name": "238"
                },
                {
                    "sectionId": 12499,
                    "name": "239"
                },
                {
                    "sectionId": 12500,
                    "name": "240"
                },
                {
                    "sectionId": 12501,
                    "name": "241"
                },
                {
                    "sectionId": 12502,
                    "name": "242"
                },
                {
                    "sectionId": 12503,
                    "name": "243"
                }
            ]
        },
        {
            "categoryId": 2075,
            "name": "CHELSEA CLUB LEVEL LONGSIDE",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12504,
                    "name": "202"
                },
                {
                    "sectionId": 12505,
                    "name": "203"
                },
                {
                    "sectionId": 12506,
                    "name": "204"
                },
                {
                    "sectionId": 12507,
                    "name": "205"
                },
                {
                    "sectionId": 12508,
                    "name": "248"
                },
                {
                    "sectionId": 12509,
                    "name": "249"
                },
                {
                    "sectionId": 12510,
                    "name": "250"
                },
                {
                    "sectionId": 12511,
                    "name": "251"
                },
                {
                    "sectionId": 12512,
                    "name": "252"
                },
                {
                    "sectionId": 12513,
                    "name": "201"
                },
                {
                    "sectionId": 12514,
                    "name": "226"
                },
                {
                    "sectionId": 12515,
                    "name": "227"
                },
                {
                    "sectionId": 12516,
                    "name": "228"
                },
                {
                    "sectionId": 12517,
                    "name": "229"
                },
                {
                    "sectionId": 12518,
                    "name": "230"
                },
                {
                    "sectionId": 12519,
                    "name": "231"
                },
                {
                    "sectionId": 12520,
                    "name": "222"
                },
                {
                    "sectionId": 12521,
                    "name": "223"
                },
                {
                    "sectionId": 12522,
                    "name": "224"
                },
                {
                    "sectionId": 12523,
                    "name": "225"
                }
            ]
        },
        {
            "categoryId": 2076,
            "name": "CHELSEA BOBBY MOORE",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12524,
                    "name": "144"
                },
                {
                    "sectionId": 12525,
                    "name": "101"
                },
                {
                    "sectionId": 12526,
                    "name": "143"
                },
                {
                    "sectionId": 12527,
                    "name": "102"
                }
            ]
        },
        /*{
            "categoryId": 2078,
            "name": "LEEDS UNITED SHORTSIDE LOWER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12530,
                    "name": "106"
                },
                {
                    "sectionId": 12531,
                    "name": "107"
                },
                {
                    "sectionId": 12532,
                    "name": "108"
                },
                {
                    "sectionId": 12533,
                    "name": "109"
                },
                {
                    "sectionId": 12534,
                    "name": "110"
                },
                {
                    "sectionId": 12535,
                    "name": "111"
                },
                {
                    "sectionId": 12536,
                    "name": "134"
                },
                {
                    "sectionId": 12537,
                    "name": "135"
                },
                {
                    "sectionId": 12538,
                    "name": "136"
                },
                {
                    "sectionId": 12539,
                    "name": "137"
                },
                {
                    "sectionId": 12540,
                    "name": "138"
                },
                {
                    "sectionId": 12541,
                    "name": "139"
                },
                {
                    "sectionId": 12542,
                    "name": "128"
                },
                {
                    "sectionId": 12543,
                    "name": "129"
                },
                {
                    "sectionId": 12544,
                    "name": "130"
                },
                {
                    "sectionId": 12545,
                    "name": "131"
                },
                {
                    "sectionId": 12546,
                    "name": "132"
                },
                {
                    "sectionId": 12547,
                    "name": "133"
                },
                {
                    "sectionId": 12548,
                    "name": "112"
                },
                {
                    "sectionId": 12549,
                    "name": "113"
                },
                {
                    "sectionId": 12550,
                    "name": "114"
                },
                {
                    "sectionId": 12551,
                    "name": "115"
                },
                {
                    "sectionId": 12552,
                    "name": "116"
                },
                {
                    "sectionId": 12553,
                    "name": "117"
                }
            ]
        },
        {
            "categoryId": 2079,
            "name": "LEEDS UNITED SHORTSIDE UPPER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12554,
                    "name": "546"
                },
                {
                    "sectionId": 12555,
                    "name": "547"
                },
                {
                    "sectionId": 12556,
                    "name": "540"
                },
                {
                    "sectionId": 12557,
                    "name": "541"
                },
                {
                    "sectionId": 12558,
                    "name": "542"
                },
                {
                    "sectionId": 12559,
                    "name": "543"
                },
                {
                    "sectionId": 12560,
                    "name": "544"
                },
                {
                    "sectionId": 12561,
                    "name": "545"
                },
                {
                    "sectionId": 12562,
                    "name": "534"
                },
                {
                    "sectionId": 12563,
                    "name": "535"
                },
                {
                    "sectionId": 12564,
                    "name": "536"
                },
                {
                    "sectionId": 12565,
                    "name": "537"
                },
                {
                    "sectionId": 12566,
                    "name": "538"
                },
                {
                    "sectionId": 12567,
                    "name": "539"
                },
                {
                    "sectionId": 12568,
                    "name": "518"
                },
                {
                    "sectionId": 12569,
                    "name": "519"
                },
                {
                    "sectionId": 12570,
                    "name": "520"
                },
                {
                    "sectionId": 12571,
                    "name": "521"
                },
                {
                    "sectionId": 12572,
                    "name": "532"
                },
                {
                    "sectionId": 12573,
                    "name": "533"
                },
                {
                    "sectionId": 12574,
                    "name": "512"
                },
                {
                    "sectionId": 12575,
                    "name": "513"
                },
                {
                    "sectionId": 12576,
                    "name": "514"
                },
                {
                    "sectionId": 12577,
                    "name": "515"
                },
                {
                    "sectionId": 12578,
                    "name": "516"
                },
                {
                    "sectionId": 12579,
                    "name": "517"
                },
                {
                    "sectionId": 12580,
                    "name": "506"
                },
                {
                    "sectionId": 12581,
                    "name": "507"
                },
                {
                    "sectionId": 12582,
                    "name": "508"
                },
                {
                    "sectionId": 12583,
                    "name": "509"
                },
                {
                    "sectionId": 12584,
                    "name": "510"
                },
                {
                    "sectionId": 12585,
                    "name": "511"
                }
            ]
        },
        {
            "categoryId": 2080,
            "name": "LEEDS UNITED LONGSIDE LOWER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12586,
                    "name": "140"
                },
                {
                    "sectionId": 12587,
                    "name": "141"
                },
                {
                    "sectionId": 12588,
                    "name": "142"
                },
                {
                    "sectionId": 12589,
                    "name": "143"
                },
                {
                    "sectionId": 12590,
                    "name": "102"
                },
                {
                    "sectionId": 12591,
                    "name": "103"
                },
                {
                    "sectionId": 12592,
                    "name": "122"
                },
                {
                    "sectionId": 12593,
                    "name": "123"
                },
                {
                    "sectionId": 12594,
                    "name": "124"
                },
                {
                    "sectionId": 12595,
                    "name": "125"
                },
                {
                    "sectionId": 12596,
                    "name": "126"
                },
                {
                    "sectionId": 12597,
                    "name": "127"
                },
                {
                    "sectionId": 12598,
                    "name": "104"
                },
                {
                    "sectionId": 12599,
                    "name": "105"
                },
                {
                    "sectionId": 12600,
                    "name": "118"
                },
                {
                    "sectionId": 12601,
                    "name": "119"
                },
                {
                    "sectionId": 12602,
                    "name": "120"
                },
                {
                    "sectionId": 12603,
                    "name": "121"
                }
            ]
        },
        {
            "categoryId": 2081,
            "name": "LEEDS UNITED LONGSIDE UPPER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12604,
                    "name": "530"
                },
                {
                    "sectionId": 12605,
                    "name": "531"
                },
                {
                    "sectionId": 12606,
                    "name": "524"
                },
                {
                    "sectionId": 12607,
                    "name": "525"
                },
                {
                    "sectionId": 12608,
                    "name": "526"
                },
                {
                    "sectionId": 12609,
                    "name": "527"
                },
                {
                    "sectionId": 12610,
                    "name": "528"
                },
                {
                    "sectionId": 12611,
                    "name": "529"
                },
                {
                    "sectionId": 12612,
                    "name": "502"
                },
                {
                    "sectionId": 12613,
                    "name": "503"
                },
                {
                    "sectionId": 12614,
                    "name": "504"
                },
                {
                    "sectionId": 12615,
                    "name": "505"
                },
                {
                    "sectionId": 12616,
                    "name": "522"
                },
                {
                    "sectionId": 12617,
                    "name": "523"
                },
                {
                    "sectionId": 12618,
                    "name": "548"
                },
                {
                    "sectionId": 12619,
                    "name": "549"
                },
                {
                    "sectionId": 12620,
                    "name": "550"
                },
                {
                    "sectionId": 12621,
                    "name": "551"
                },
                {
                    "sectionId": 12622,
                    "name": "552"
                },
                {
                    "sectionId": 12623,
                    "name": "501"
                }
            ]
        },
        {
            "categoryId": 2082,
            "name": "LEEDS UNITED CLUB LEVEL SHORTSIDE",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12624,
                    "name": "232"
                },
                {
                    "sectionId": 12625,
                    "name": "233"
                },
                {
                    "sectionId": 12626,
                    "name": "234"
                },
                {
                    "sectionId": 12627,
                    "name": "235"
                },
                {
                    "sectionId": 12628,
                    "name": "236"
                },
                {
                    "sectionId": 12629,
                    "name": "237"
                },
                {
                    "sectionId": 12630,
                    "name": "220"
                },
                {
                    "sectionId": 12631,
                    "name": "221"
                },
                {
                    "sectionId": 12632,
                    "name": "214"
                },
                {
                    "sectionId": 12633,
                    "name": "215"
                },
                {
                    "sectionId": 12634,
                    "name": "216"
                },
                {
                    "sectionId": 12635,
                    "name": "217"
                },
                {
                    "sectionId": 12636,
                    "name": "218"
                },
                {
                    "sectionId": 12637,
                    "name": "219"
                },
                {
                    "sectionId": 12638,
                    "name": "208"
                },
                {
                    "sectionId": 12639,
                    "name": "209"
                },
                {
                    "sectionId": 12640,
                    "name": "210"
                },
                {
                    "sectionId": 12641,
                    "name": "211"
                },
                {
                    "sectionId": 12642,
                    "name": "212"
                },
                {
                    "sectionId": 12643,
                    "name": "213"
                },
                {
                    "sectionId": 12644,
                    "name": "244"
                },
                {
                    "sectionId": 12645,
                    "name": "245"
                },
                {
                    "sectionId": 12646,
                    "name": "246"
                },
                {
                    "sectionId": 12647,
                    "name": "247"
                },
                {
                    "sectionId": 12648,
                    "name": "206"
                },
                {
                    "sectionId": 12649,
                    "name": "207"
                },
                {
                    "sectionId": 12650,
                    "name": "238"
                },
                {
                    "sectionId": 12651,
                    "name": "239"
                },
                {
                    "sectionId": 12652,
                    "name": "240"
                },
                {
                    "sectionId": 12653,
                    "name": "241"
                },
                {
                    "sectionId": 12654,
                    "name": "242"
                },
                {
                    "sectionId": 12655,
                    "name": "243"
                }
            ]
        },
        {
            "categoryId": 2083,
            "name": "LEEDS UNITED CLUB LEVEL LONGSIDE",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12656,
                    "name": "202"
                },
                {
                    "sectionId": 12657,
                    "name": "203"
                },
                {
                    "sectionId": 12658,
                    "name": "204"
                },
                {
                    "sectionId": 12659,
                    "name": "205"
                },
                {
                    "sectionId": 12660,
                    "name": "248"
                },
                {
                    "sectionId": 12661,
                    "name": "249"
                },
                {
                    "sectionId": 12662,
                    "name": "250"
                },
                {
                    "sectionId": 12663,
                    "name": "251"
                },
                {
                    "sectionId": 12664,
                    "name": "252"
                },
                {
                    "sectionId": 12665,
                    "name": "201"
                },
                {
                    "sectionId": 12666,
                    "name": "226"
                },
                {
                    "sectionId": 12667,
                    "name": "227"
                },
                {
                    "sectionId": 12668,
                    "name": "228"
                },
                {
                    "sectionId": 12669,
                    "name": "229"
                },
                {
                    "sectionId": 12670,
                    "name": "230"
                },
                {
                    "sectionId": 12671,
                    "name": "231"
                },
                {
                    "sectionId": 12672,
                    "name": "222"
                },
                {
                    "sectionId": 12673,
                    "name": "223"
                },
                {
                    "sectionId": 12674,
                    "name": "224"
                },
                {
                    "sectionId": 12675,
                    "name": "225"
                }
            ]
        },
        {
            "categoryId": 2084,
            "name": "LEEDS UNITED BOBBY MOORE",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12676,
                    "name": "144"
                },
                {
                    "sectionId": 12677,
                    "name": "101"
                },
                {
                    "sectionId": 12678,
                    "name": "143"
                },
                {
                    "sectionId": 12679,
                    "name": "102"
                }
            ]
        },
        {
            "categoryId": 2103,
            "name": "LEEDS UNITED CLUB LEVEL",
            "sectionMandatory": false,
            "sections": []
        },*/
        {
            "categoryId": 2104,
            "name": "BOBBY MOORE NEUTRAL",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12788,
                    "name": "101"
                },
                {
                    "sectionId": 12789,
                    "name": "102"
                },
                {
                    "sectionId": 12790,
                    "name": "143"
                },
                {
                    "sectionId": 12791,
                    "name": "144"
                }
            ]
        },
        {
            "categoryId": 2105,
            "name": "CLUB LEVEL SHORTSIDE NEUTRAL",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12736,
                    "name": "206"
                },
                {
                    "sectionId": 12737,
                    "name": "207"
                },
                {
                    "sectionId": 12738,
                    "name": "208"
                },
                {
                    "sectionId": 12739,
                    "name": "209"
                },
                {
                    "sectionId": 12740,
                    "name": "210"
                },
                {
                    "sectionId": 12741,
                    "name": "211"
                },
                {
                    "sectionId": 12742,
                    "name": "212"
                },
                {
                    "sectionId": 12743,
                    "name": "213"
                },
                {
                    "sectionId": 12744,
                    "name": "214"
                },
                {
                    "sectionId": 12745,
                    "name": "215"
                },
                {
                    "sectionId": 12746,
                    "name": "216"
                },
                {
                    "sectionId": 12747,
                    "name": "217"
                },
                {
                    "sectionId": 12748,
                    "name": "218"
                },
                {
                    "sectionId": 12749,
                    "name": "219"
                },
                {
                    "sectionId": 12750,
                    "name": "220"
                },
                {
                    "sectionId": 12751,
                    "name": "221"
                },
                {
                    "sectionId": 12752,
                    "name": "232"
                },
                {
                    "sectionId": 12753,
                    "name": "233"
                },
                {
                    "sectionId": 12754,
                    "name": "234"
                },
                {
                    "sectionId": 12755,
                    "name": "235"
                },
                {
                    "sectionId": 12756,
                    "name": "236"
                },
                {
                    "sectionId": 12757,
                    "name": "237"
                },
                {
                    "sectionId": 12758,
                    "name": "238"
                },
                {
                    "sectionId": 12759,
                    "name": "239"
                },
                {
                    "sectionId": 12760,
                    "name": "240"
                },
                {
                    "sectionId": 12761,
                    "name": "241"
                },
                {
                    "sectionId": 12762,
                    "name": "242"
                },
                {
                    "sectionId": 12763,
                    "name": "243"
                },
                {
                    "sectionId": 12764,
                    "name": "244"
                },
                {
                    "sectionId": 12765,
                    "name": "245"
                },
                {
                    "sectionId": 12766,
                    "name": "246"
                },
                {
                    "sectionId": 12767,
                    "name": "247"
                }
            ]
        },
        {
            "categoryId": 2106,
            "name": "CLUB LEVEL LONGSIDE NEUTRAL",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12768,
                    "name": "201"
                },
                {
                    "sectionId": 12769,
                    "name": "202"
                },
                {
                    "sectionId": 12770,
                    "name": "203"
                },
                {
                    "sectionId": 12771,
                    "name": "204"
                },
                {
                    "sectionId": 12772,
                    "name": "205"
                },
                {
                    "sectionId": 12773,
                    "name": "222"
                },
                {
                    "sectionId": 12774,
                    "name": "223"
                },
                {
                    "sectionId": 12775,
                    "name": "224"
                },
                {
                    "sectionId": 12776,
                    "name": "225"
                },
                {
                    "sectionId": 12777,
                    "name": "226"
                },
                {
                    "sectionId": 12778,
                    "name": "227"
                },
                {
                    "sectionId": 12779,
                    "name": "228"
                },
                {
                    "sectionId": 12780,
                    "name": "229"
                },
                {
                    "sectionId": 12781,
                    "name": "230"
                },
                {
                    "sectionId": 12782,
                    "name": "231"
                },
                {
                    "sectionId": 12783,
                    "name": "248"
                },
                {
                    "sectionId": 12784,
                    "name": "249"
                },
                {
                    "sectionId": 12785,
                    "name": "250"
                },
                {
                    "sectionId": 12786,
                    "name": "251"
                },
                {
                    "sectionId": 12787,
                    "name": "252"
                }
            ]
        }
    ],
    arsenalStadium: [
        {
            "categoryId": 3,
            "name": "SHORTSIDE LOWER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 1,
                    "name": "5"
                },
                {
                    "sectionId": 2,
                    "name": "6"
                },
                {
                    "sectionId": 3,
                    "name": "7"
                },
                {
                    "sectionId": 4,
                    "name": "8"
                },
                {
                    "sectionId": 5,
                    "name": "9"
                },
                {
                    "sectionId": 6,
                    "name": "10"
                },
                {
                    "sectionId": 7,
                    "name": "11"
                },
                {
                    "sectionId": 8,
                    "name": "12"
                },
                {
                    "sectionId": 9,
                    "name": "23"
                },
                {
                    "sectionId": 10,
                    "name": "24"
                },
                {
                    "sectionId": 11,
                    "name": "25"
                },
                {
                    "sectionId": 12,
                    "name": "26"
                },
                {
                    "sectionId": 13,
                    "name": "27"
                },
                {
                    "sectionId": 14,
                    "name": "28"
                }
            ]
        },
        {
            "categoryId": 4,
            "name": "SHORTSIDE UPPER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 19,
                    "name": "95"
                },
                {
                    "sectionId": 20,
                    "name": "96"
                },
                {
                    "sectionId": 21,
                    "name": "97"
                },
                {
                    "sectionId": 22,
                    "name": "98"
                },
                {
                    "sectionId": 23,
                    "name": "99"
                },
                {
                    "sectionId": 24,
                    "name": "100"
                },
                {
                    "sectionId": 25,
                    "name": "101"
                },
                {
                    "sectionId": 26,
                    "name": "102"
                },
                {
                    "sectionId": 27,
                    "name": "103"
                },
                {
                    "sectionId": 28,
                    "name": "104"
                },
                {
                    "sectionId": 29,
                    "name": "105"
                },
                {
                    "sectionId": 30,
                    "name": "106"
                },
                {
                    "sectionId": 31,
                    "name": "107"
                },
                {
                    "sectionId": 32,
                    "name": "108"
                },
                {
                    "sectionId": 33,
                    "name": "117"
                },
                {
                    "sectionId": 34,
                    "name": "118"
                },
                {
                    "sectionId": 35,
                    "name": "119"
                },
                {
                    "sectionId": 36,
                    "name": "120"
                },
                {
                    "sectionId": 37,
                    "name": "121"
                },
                {
                    "sectionId": 38,
                    "name": "122"
                },
                {
                    "sectionId": 39,
                    "name": "123"
                },
                {
                    "sectionId": 40,
                    "name": "124"
                },
                {
                    "sectionId": 41,
                    "name": "125"
                },
                {
                    "sectionId": 42,
                    "name": "126"
                },
                {
                    "sectionId": 43,
                    "name": "127"
                },
                {
                    "sectionId": 44,
                    "name": "128"
                },
                {
                    "sectionId": 45,
                    "name": "129"
                },
                {
                    "sectionId": 46,
                    "name": "130"
                }
            ]
        },
        {
            "categoryId": 5,
            "name": "LONGSIDE LOWER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 47,
                    "name": "1"
                },
                {
                    "sectionId": 48,
                    "name": "2"
                },
                {
                    "sectionId": 49,
                    "name": "3"
                },
                {
                    "sectionId": 50,
                    "name": "4"
                },
                {
                    "sectionId": 51,
                    "name": "29"
                },
                {
                    "sectionId": 52,
                    "name": "30"
                },
                {
                    "sectionId": 53,
                    "name": "31"
                },
                {
                    "sectionId": 54,
                    "name": "32"
                },
                {
                    "sectionId": 55,
                    "name": "13"
                },
                {
                    "sectionId": 56,
                    "name": "14"
                },
                {
                    "sectionId": 57,
                    "name": "15"
                },
                {
                    "sectionId": 58,
                    "name": "16"
                },
                {
                    "sectionId": 59,
                    "name": "17"
                },
                {
                    "sectionId": 60,
                    "name": "18"
                },
                {
                    "sectionId": 61,
                    "name": "19"
                }
            ]
        },
        {
            "categoryId": 6,
            "name": "LONGSIDE UPPER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 62,
                    "name": "91"
                },
                {
                    "sectionId": 63,
                    "name": "92"
                },
                {
                    "sectionId": 64,
                    "name": "93"
                },
                {
                    "sectionId": 65,
                    "name": "94"
                },
                {
                    "sectionId": 66,
                    "name": "131"
                },
                {
                    "sectionId": 67,
                    "name": "132"
                },
                {
                    "sectionId": 68,
                    "name": "133"
                },
                {
                    "sectionId": 69,
                    "name": "134"
                },
                {
                    "sectionId": 70,
                    "name": "109"
                },
                {
                    "sectionId": 71,
                    "name": "110"
                },
                {
                    "sectionId": 72,
                    "name": "111"
                },
                {
                    "sectionId": 73,
                    "name": "112"
                },
                {
                    "sectionId": 74,
                    "name": "113"
                },
                {
                    "sectionId": 75,
                    "name": "114"
                },
                {
                    "sectionId": 76,
                    "name": "115"
                },
                {
                    "sectionId": 77,
                    "name": "116"
                }
            ]
        },
        /*{
            "categoryId": 7,
            "name": "AWAY SECTION",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 15,
                    "name": "20"
                },
                {
                    "sectionId": 16,
                    "name": "21"
                },
                {
                    "sectionId": 17,
                    "name": "22"
                },
                {
                    "sectionId": 18,
                    "name": "23"
                }
            ]
        },*/
        {
            "categoryId": 9,
            "name": "CLUB LEVEL LONGSIDE",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 96,
                    "name": "C59"
                },
                {
                    "sectionId": 97,
                    "name": "C60"
                },
                {
                    "sectionId": 98,
                    "name": "C61"
                },
                {
                    "sectionId": 99,
                    "name": "C62"
                },
                {
                    "sectionId": 100,
                    "name": "C63"
                },
                {
                    "sectionId": 101,
                    "name": "C64"
                },
                {
                    "sectionId": 102,
                    "name": "C65"
                },
                {
                    "sectionId": 103,
                    "name": "C66"
                },
                {
                    "sectionId": 118,
                    "name": "C81"
                },
                {
                    "sectionId": 119,
                    "name": "C82"
                },
                {
                    "sectionId": 120,
                    "name": "C83"
                },
                {
                    "sectionId": 121,
                    "name": "C84"
                },
                {
                    "sectionId": 78,
                    "name": "C41"
                },
                {
                    "sectionId": 79,
                    "name": "C42"
                },
                {
                    "sectionId": 80,
                    "name": "C43"
                },
                {
                    "sectionId": 81,
                    "name": "C44"
                }
            ]
        },
        {
            "categoryId": 10,
            "name": "CLUB LEVEL SHORTSIDE",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 82,
                    "name": "C45"
                },
                {
                    "sectionId": 83,
                    "name": "C46"
                },
                {
                    "sectionId": 84,
                    "name": "C47"
                },
                {
                    "sectionId": 85,
                    "name": "C48"
                },
                {
                    "sectionId": 86,
                    "name": "C49"
                },
                {
                    "sectionId": 87,
                    "name": "C50"
                },
                {
                    "sectionId": 88,
                    "name": "C51"
                },
                {
                    "sectionId": 89,
                    "name": "C52"
                },
                {
                    "sectionId": 90,
                    "name": "C53"
                },
                {
                    "sectionId": 91,
                    "name": "C54"
                },
                {
                    "sectionId": 92,
                    "name": "C55"
                },
                {
                    "sectionId": 93,
                    "name": "C56"
                },
                {
                    "sectionId": 94,
                    "name": "C57"
                },
                {
                    "sectionId": 95,
                    "name": "C58"
                },
                {
                    "sectionId": 104,
                    "name": "C67"
                },
                {
                    "sectionId": 105,
                    "name": "C68"
                },
                {
                    "sectionId": 106,
                    "name": "C69"
                },
                {
                    "sectionId": 107,
                    "name": "C70"
                },
                {
                    "sectionId": 108,
                    "name": "C71"
                },
                {
                    "sectionId": 109,
                    "name": "C72"
                },
                {
                    "sectionId": 110,
                    "name": "C73"
                },
                {
                    "sectionId": 111,
                    "name": "C74"
                },
                {
                    "sectionId": 112,
                    "name": "C75"
                },
                {
                    "sectionId": 113,
                    "name": "C76"
                },
                {
                    "sectionId": 114,
                    "name": "C77"
                },
                {
                    "sectionId": 115,
                    "name": "C78"
                },
                {
                    "sectionId": 116,
                    "name": "C79"
                },
                {
                    "sectionId": 117,
                    "name": "C80"
                }
            ]
        },
        {
            "categoryId": 1198,
            "name": "BOX SEATS - SHORTSIDE",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 1199,
            "name": "BOX SEATS - LONGSIDE",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 7659,
            "name": "DIAMOND CLUB",
            "sectionMandatory": false,
            "sections": []
        }
    ],
    liverpoolStadium: [
        {
            "categoryId": 48,
            "name": "ANFIELD ROAD UPPER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 330,
                    "name": "BLOCK AU8"
                },
                {
                    "sectionId": 331,
                    "name": "BLOCK AU7"
                },
                {
                    "sectionId": 332,
                    "name": "BLOCK AU6"
                },
                {
                    "sectionId": 333,
                    "name": "BLOCK AU5"
                },
                {
                    "sectionId": 334,
                    "name": "BLOCK AU4"
                },
                {
                    "sectionId": 335,
                    "name": "BLOCK AU3"
                },
                {
                    "sectionId": 336,
                    "name": "BLOCK AU2"
                },
                {
                    "sectionId": 337,
                    "name": "BLOCK AU1"
                }
            ]
        },
        {
            "categoryId": 49,
            "name": "ANFIELD ROAD LOWER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 338,
                    "name": "BLOCK AL1"
                },
                {
                    "sectionId": 339,
                    "name": "BLOCK AL2"
                },
                {
                    "sectionId": 340,
                    "name": "BLOCK AL3"
                },
                {
                    "sectionId": 341,
                    "name": "BLOCK AL4"
                },
                {
                    "sectionId": 342,
                    "name": "BLOCK AL5"
                },
                {
                    "sectionId": 343,
                    "name": "BLOCK AL6"
                }
            ]
        },
        {
            "categoryId": 51,
            "name": "THE KOP",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 344,
                    "name": "102"
                },
                {
                    "sectionId": 345,
                    "name": "103"
                },
                {
                    "sectionId": 346,
                    "name": "104"
                },
                {
                    "sectionId": 347,
                    "name": "105"
                },
                {
                    "sectionId": 348,
                    "name": "106"
                },
                {
                    "sectionId": 349,
                    "name": "107"
                },
                {
                    "sectionId": 350,
                    "name": "108"
                },
                {
                    "sectionId": 351,
                    "name": "109"
                },
                {
                    "sectionId": 352,
                    "name": "202"
                },
                {
                    "sectionId": 353,
                    "name": "203"
                },
                {
                    "sectionId": 354,
                    "name": "204"
                },
                {
                    "sectionId": 355,
                    "name": "205"
                },
                {
                    "sectionId": 356,
                    "name": "206"
                },
                {
                    "sectionId": 357,
                    "name": "207"
                },
                {
                    "sectionId": 358,
                    "name": "208"
                },
                {
                    "sectionId": 359,
                    "name": "306"
                },
                {
                    "sectionId": 360,
                    "name": "305"
                },
                {
                    "sectionId": 361,
                    "name": "304"
                }
            ]
        },
        {
            "categoryId": 56,
            "name": "LONGSIDE UPPER",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 57,
            "name": "LONGSIDE LOWER",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 59,
            "name": "MAIN STAND LOWER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 362,
                    "name": "L1"
                },
                {
                    "sectionId": 363,
                    "name": "L2"
                },
                {
                    "sectionId": 364,
                    "name": "L3"
                },
                {
                    "sectionId": 365,
                    "name": "L4"
                },
                {
                    "sectionId": 366,
                    "name": "L5"
                },
                {
                    "sectionId": 367,
                    "name": "L6"
                },
                {
                    "sectionId": 368,
                    "name": "L7"
                },
                {
                    "sectionId": 369,
                    "name": "L8"
                },
                {
                    "sectionId": 370,
                    "name": "L9"
                },
                {
                    "sectionId": 371,
                    "name": "L10"
                },
                {
                    "sectionId": 372,
                    "name": "L11"
                },
                {
                    "sectionId": 373,
                    "name": "L12"
                },
                {
                    "sectionId": 374,
                    "name": "L13"
                },
                {
                    "sectionId": 375,
                    "name": "L14"
                },
                {
                    "sectionId": 376,
                    "name": "L15"
                },
                {
                    "sectionId": 377,
                    "name": "L16"
                }
            ]
        },
        {
            "categoryId": 60,
            "name": "MAIN STAND UPPER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 378,
                    "name": "U1"
                },
                {
                    "sectionId": 379,
                    "name": "U2"
                },
                {
                    "sectionId": 380,
                    "name": "U3"
                },
                {
                    "sectionId": 381,
                    "name": "U4"
                },
                {
                    "sectionId": 382,
                    "name": "U5"
                },
                {
                    "sectionId": 383,
                    "name": "U6"
                },
                {
                    "sectionId": 384,
                    "name": "U7"
                },
                {
                    "sectionId": 385,
                    "name": "U8"
                },
                {
                    "sectionId": 386,
                    "name": "U9"
                }
            ]
        },
        {
            "categoryId": 62,
            "name": "KENNY DALGLISH STAND LOWER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 387,
                    "name": "KG"
                },
                {
                    "sectionId": 388,
                    "name": "KH"
                },
                {
                    "sectionId": 389,
                    "name": "KI"
                },
                {
                    "sectionId": 390,
                    "name": "KJ"
                },
                {
                    "sectionId": 391,
                    "name": "KK"
                },
                {
                    "sectionId": 392,
                    "name": "KL"
                },
                {
                    "sectionId": 393,
                    "name": "KM"
                },
                {
                    "sectionId": 394,
                    "name": "KN"
                },
                {
                    "sectionId": 395,
                    "name": "KP"
                }
            ]
        },
        {
            "categoryId": 63,
            "name": "KENNY DALGLISH  UPPER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 396,
                    "name": "CE1"
                },
                {
                    "sectionId": 397,
                    "name": "CE2"
                },
                {
                    "sectionId": 398,
                    "name": "CE3"
                },
                {
                    "sectionId": 399,
                    "name": "CE4"
                },
                {
                    "sectionId": 400,
                    "name": "CE5"
                },
                {
                    "sectionId": 401,
                    "name": "CE6"
                },
                {
                    "sectionId": 402,
                    "name": "CE7"
                },
                {
                    "sectionId": 403,
                    "name": "CE8"
                },
                {
                    "sectionId": 404,
                    "name": "CE9"
                }
            ]
        },
        /*{
            "categoryId": 64,
            "name": "AWAY SECTION",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 405,
                    "name": "BLOCK AL9"
                },
                {
                    "sectionId": 406,
                    "name": "BLOCK AL8"
                },
                {
                    "sectionId": 9675,
                    "name": "BLOCK AL6"
                },
                {
                    "sectionId": 9676,
                    "name": "BLOCK AL7"
                }
            ]
        },*/
        {
            "categoryId": 65,
            "name": "LONGSIDE HOSPITALITY",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 66,
            "name": "PREMIER CLUB EXECUTIVE",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 407,
                    "name": "VIP CE3"
                },
                {
                    "sectionId": 408,
                    "name": "VIP CE4"
                },
                {
                    "sectionId": 409,
                    "name": "VIP CE5"
                },
                {
                    "sectionId": 410,
                    "name": "VIP CE6"
                },
                {
                    "sectionId": 411,
                    "name": "VIP CE7"
                }
            ]
        },
        {
            "categoryId": 67,
            "name": "MAIN STAND EXECUTIVE",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 412,
                    "name": "M1"
                },
                {
                    "sectionId": 413,
                    "name": "M2"
                },
                {
                    "sectionId": 414,
                    "name": "M3"
                },
                {
                    "sectionId": 415,
                    "name": "M4"
                },
                {
                    "sectionId": 416,
                    "name": "M5"
                },
                {
                    "sectionId": 417,
                    "name": "M6"
                },
                {
                    "sectionId": 418,
                    "name": "M7"
                },
                {
                    "sectionId": 419,
                    "name": "M8"
                },
                {
                    "sectionId": 420,
                    "name": "M9"
                },
                {
                    "sectionId": 421,
                    "name": "VIP L11"
                },
                {
                    "sectionId": 422,
                    "name": "VIP L12"
                },
                {
                    "sectionId": 3736,
                    "name": "VIP L15"
                },
                {
                    "sectionId": 3737,
                    "name": "VIP L16"
                },
                {
                    "sectionId": 3738,
                    "name": "VIP L13"
                },
                {
                    "sectionId": 3739,
                    "name": "VIP L14"
                }
            ]
        },
        {
            "categoryId": 69,
            "name": "ANFIELD ROAD MIDDLE TIER HOSPITALITY",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 9168,
                    "name": "BLOCK AM8"
                },
                {
                    "sectionId": 423,
                    "name": "BLOCK AM5"
                },
                {
                    "sectionId": 424,
                    "name": "BLOCK AM6"
                },
                {
                    "sectionId": 425,
                    "name": "BLOCK AM7"
                },
                {
                    "sectionId": 426,
                    "name": "BLOCK AM1"
                },
                {
                    "sectionId": 427,
                    "name": "BLOCK AM2"
                },
                {
                    "sectionId": 428,
                    "name": "BLOCK AM3"
                },
                {
                    "sectionId": 429,
                    "name": "BLOCK AM4"
                }
            ]
        },
       /* {
            "categoryId": 952,
            "name": "VILLAGE OFFSITE HOSPITALITY",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 3740,
                    "name": "VIP CE2"
                },
                {
                    "sectionId": 3741,
                    "name": "VIP CE8"
                }
            ]
        },*/
        /*{
            "categoryId": 1159,
            "name": "EXECUTIVE BOX",
            "sectionMandatory": false,
            "sections": []
        },*/
        {
            "categoryId": 1974,
            "name": "CENTENARY CLUB HOSPITALITY",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 9579,
                    "name": "VIP - BLOCK CE3"
                },
                {
                    "sectionId": 9580,
                    "name": "VIP - BLOCK CE4"
                },
                {
                    "sectionId": 9689,
                    "name": "VIP - BLOCK CE5"
                },
                {
                    "sectionId": 9690,
                    "name": "VIP - BLOCK CE6"
                }
            ]
        },
        /*{
            "categoryId": 2152,
            "name": "THE BOOTROOM SHORTSIDE HOSPITALITY",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 12947,
                    "name": "AU4"
                }
            ]
        },*/
        {
            "categoryId": 2153,
            "name": "ANFIELD ROAD UPPER OFFSITE HOSPITALITY",
            "sectionMandatory": false,
            "sections": []
        },
/*        {
            "categoryId": 2154,
            "name": "THE SANDON - SHORTSIDE OFFSITE HOSPITALITY",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 2155,
            "name": "THE VENUE - SHORTSIDE UPPER OFFSITE HOSPITALITY",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 2156,
            "name": "AINTREE RACECOURSE - SHORTSIDE OFFSITE HOSPITALITY",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 2157,
            "name": "CROWNE PLAZA - SHORTSIDE UPPER OFFSITE HOSPITALITY",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 2158,
            "name": "HILTON HOTEL - SHORTSIDE UPPER OFFSITE HOSPITALITY",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 2159,
            "name": "ISLA GLADSTONE - SHORTSIDE OFFSITE HOSPITALITY",
            "sectionMandatory": false,
            "sections": []
        },*/
        {
            "categoryId": 2672,
            "name": "THE DUGOUT HOSPITALITY",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 17531,
                    "name": "BLOCK M1"
                },
                {
                    "sectionId": 17532,
                    "name": "BLOCK M2"
                },
                {
                    "sectionId": 17533,
                    "name": "BLOCK M3"
                },
                {
                    "sectionId": 17534,
                    "name": "BLOCK M7"
                },
                {
                    "sectionId": 17535,
                    "name": "BLOCK M8"
                },
                {
                    "sectionId": 17536,
                    "name": "BLOCK M9"
                }
            ]
        },
        {
            "categoryId": 2673,
            "name": "BEAUTIFUL GAME HOSPITALITY",
            "sectionMandatory": true,
            "sections": [
                {
                    "sectionId": 17537,
                    "name": "BLOCK M4"
                }
            ]
        },
        {
            "categoryId": 2674,
            "name": "CHEMISTRY LOUNGE HOSPITALITY",
            "sectionMandatory": true,
            "sections": [
                {
                    "sectionId": 17538,
                    "name": "BLOCK M6"
                }
            ]
        },
        /*{
            "categoryId": 2675,
            "name": "CODE LOUNGE HOSPITALITY",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 17539,
                    "name": "BLOCK L11"
                },
                {
                    "sectionId": 17540,
                    "name": "BLOCK L12"
                }
            ]
        },*/
        {
            "categoryId": 2676,
            "name": "BEAT LOUNGE HOSPITALITY",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 17541,
                    "name": "BLOCK L15"
                },
                {
                    "sectionId": 17542,
                    "name": "BLOCK L16"
                }
            ]
        },
        {
            "categoryId": 9307,
            "name": "REDS BAR HOSPITALITY",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 11436,
            "name": "BRODIES LOUNGE",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 48909,
                    "name": "BLOCK AM1"
                },
                {
                    "sectionId": 48910,
                    "name": "BLOCK AM2"
                },
                {
                    "sectionId": 48911,
                    "name": "BLOCK AM3"
                },
                {
                    "sectionId": 48912,
                    "name": "BLOCK AM4"
                },
                {
                    "sectionId": 48913,
                    "name": "BLOCK AM5"
                },
                {
                    "sectionId": 48914,
                    "name": "BLOCK AM6"
                },
                {
                    "sectionId": 48915,
                    "name": "BLOCK AM7"
                },
                {
                    "sectionId": 48916,
                    "name": "BLOCK AM8"
                }
            ]
        }
    ],
    palaceStadium:
        [
            {
                "categoryId": 192,
                "name": "SHORTSIDE",
                "sectionMandatory": false,
                "sections": []
            },
            {
                "categoryId": 193,
                "name": "LONGSIDE",
                "sectionMandatory": false,
                "sections": []
            },
            {
                "categoryId": 194,
                "name": "ARTHUR WAIT STAND",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 1111,
                        "name": "U"
                    },
                    {
                        "sectionId": 1112,
                        "name": "V"
                    },
                    {
                        "sectionId": 1113,
                        "name": "W"
                    },
                    {
                        "sectionId": 1114,
                        "name": "X"
                    },
                    {
                        "sectionId": 1115,
                        "name": "Y"
                    },
                    {
                        "sectionId": 1116,
                        "name": "Z"
                    }
                ]
            },
            {
                "categoryId": 195,
                "name": "MAIN STAND",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 1117,
                        "name": "A"
                    },
                    {
                        "sectionId": 1118,
                        "name": "B"
                    },
                    {
                        "sectionId": 1119,
                        "name": "C"
                    },
                    {
                        "sectionId": 1120,
                        "name": "D"
                    },
                    {
                        "sectionId": 1121,
                        "name": "E"
                    },
                    {
                        "sectionId": 1122,
                        "name": "F"
                    },
                    {
                        "sectionId": 1123,
                        "name": "G"
                    },
                    {
                        "sectionId": 1124,
                        "name": "H"
                    },
                    {
                        "sectionId": 1125,
                        "name": "J"
                    }
                ]
            },
            {
                "categoryId": 197,
                "name": "HOLMESDALE ROAD UPPER TIER",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 1126,
                        "name": "K"
                    },
                    {
                        "sectionId": 1127,
                        "name": "L"
                    },
                    {
                        "sectionId": 1128,
                        "name": "M"
                    },
                    {
                        "sectionId": 1129,
                        "name": "N"
                    },
                    {
                        "sectionId": 1130,
                        "name": "P"
                    },
                    {
                        "sectionId": 1131,
                        "name": "Q"
                    },
                    {
                        "sectionId": 1132,
                        "name": "R"
                    },
                    {
                        "sectionId": 1133,
                        "name": "S"
                    }
                ]
            },
            {
                "categoryId": 198,
                "name": "HOLMESDALE ROAD LOWER TIER",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 1134,
                        "name": "A"
                    },
                    {
                        "sectionId": 1135,
                        "name": "B"
                    },
                    {
                        "sectionId": 1136,
                        "name": "C"
                    },
                    {
                        "sectionId": 1137,
                        "name": "D"
                    },
                    {
                        "sectionId": 1138,
                        "name": "E"
                    },
                    {
                        "sectionId": 1139,
                        "name": "F"
                    },
                    {
                        "sectionId": 1140,
                        "name": "G"
                    },
                    {
                        "sectionId": 1141,
                        "name": "H"
                    },
                    {
                        "sectionId": 1142,
                        "name": "J"
                    }
                ]
            },
            {
                "categoryId": 199,
                "name": "WHITEHORSE LANE STAND",
                "sectionMandatory": false,
                "sections": []
            },
            /*{
                "categoryId": 200,
                "name": "AWAY SECTION",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 1108,
                        "name": "R"
                    },
                    {
                        "sectionId": 1109,
                        "name": "S"
                    },
                    {
                        "sectionId": 1110,
                        "name": "T"
                    }
                ]
            },*/
            {
                "categoryId": 201,
                "name": "PREMIUM SEATS",
                "sectionMandatory": false,
                "sections": [
                    {
                        "sectionId": 1104,
                        "name": "EXECUTIVE BOXES"
                    },
                    {
                        "sectionId": 1105,
                        "name": "LEGENDS RESTAURANT"
                    },
                    {
                        "sectionId": 1106,
                        "name": "SPERONI'S RESTAURANT"
                    },
                    {
                        "sectionId": 1107,
                        "name": "2010 CLUB"
                    },
                    {
                        "sectionId": 4232,
                        "name": "DIRECTORS' AREA"
                    }
                ]
            }
        ],
    fulhamStadium: [
        {
            "categoryId": 690,
            "name": "SHORTSIDE",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 693,
            "name": "HAMMERSMITH END",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 5666,
                    "name": "BLOCK H1"
                },
                {
                    "sectionId": 5667,
                    "name": "BLOCK H2"
                },
                {
                    "sectionId": 5668,
                    "name": "BLOCK H3"
                },
                {
                    "sectionId": 5669,
                    "name": "BLOCK H4"
                },
                {
                    "sectionId": 5670,
                    "name": "BLOCK H5"
                },
                {
                    "sectionId": 5671,
                    "name": "BLOCK H6"
                },
                {
                    "sectionId": 5672,
                    "name": "BLOCK H7"
                },
                {
                    "sectionId": 5673,
                    "name": "BLOCK H8"
                }
            ]
        },
        {
            "categoryId": 694,
            "name": "PUTNEY END",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 5674,
                    "name": "BLOCK P1"
                },
                {
                    "sectionId": 5675,
                    "name": "BLOCK P2"
                },
                {
                    "sectionId": 5676,
                    "name": "BLOCK P3"
                },
                {
                    "sectionId": 5677,
                    "name": "BLOCK P4"
                },
                {
                    "sectionId": 5678,
                    "name": "BLOCK P5"
                }
            ]
        },
        /*{
            "categoryId": 696,
            "name": "AWAY SECTION",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 5679,
                    "name": "BLOCK P5"
                },
                {
                    "sectionId": 5680,
                    "name": "BLOCK P6"
                },
                {
                    "sectionId": 5681,
                    "name": "BLOCK P7"
                }
            ]
        },*/
        {
            "categoryId": 697,
            "name": "VIP - HOSPITALITY",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 20607,
                    "name": "MATCHDAY PLUS"
                }
            ]
        },
        {
            "categoryId": 1200,
            "name": "LONGSIDE UPPER",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 1201,
            "name": "LONGSIDE LOWER",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 1202,
            "name": "JOHNNY HAYNES STAND UPPER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 5682,
                    "name": "BLOCK A"
                },
                {
                    "sectionId": 5683,
                    "name": "BLOCK B"
                },
                {
                    "sectionId": 5684,
                    "name": "BLOCK C"
                },
                {
                    "sectionId": 5685,
                    "name": "BLOCK D"
                },
                {
                    "sectionId": 5686,
                    "name": "BLOCK E"
                },
                {
                    "sectionId": 5687,
                    "name": "BLOCK F"
                },
                {
                    "sectionId": 5688,
                    "name": "BLOCK G"
                },
                {
                    "sectionId": 5689,
                    "name": "BLOCK H"
                },
                {
                    "sectionId": 5690,
                    "name": "BLOCK J"
                },
                {
                    "sectionId": 5691,
                    "name": "BLOCK K"
                }
            ]
        },
        {
            "categoryId": 1203,
            "name": "JOHNNY HAYNES STAND LOWER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 5692,
                    "name": "BLOCK AL"
                },
                {
                    "sectionId": 5693,
                    "name": "BLOCK BL"
                },
                {
                    "sectionId": 5694,
                    "name": "BLOCK CL"
                },
                {
                    "sectionId": 5695,
                    "name": "BLOCK DL"
                },
                {
                    "sectionId": 5696,
                    "name": "BLOCK EL"
                },
                {
                    "sectionId": 5697,
                    "name": "BLOCK FL"
                },
                {
                    "sectionId": 5698,
                    "name": "BLOCK GL"
                },
                {
                    "sectionId": 5699,
                    "name": "BLOCK HL"
                },
                {
                    "sectionId": 5700,
                    "name": "BLOCK JL"
                },
                {
                    "sectionId": 5701,
                    "name": "BLOCK KL"
                }
            ]
        },
        {
            "categoryId": 1204,
            "name": "RIVERSIDE STAND UPPER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 5702,
                    "name": "BLOCK R11"
                },
                {
                    "sectionId": 5703,
                    "name": "BLOCK R12"
                },
                {
                    "sectionId": 29097,
                    "name": "BLOCK R13"
                },
                {
                    "sectionId": 29098,
                    "name": "BLOCK R14"
                },
                {
                    "sectionId": 29099,
                    "name": "BLOCK R15"
                },
                {
                    "sectionId": 29100,
                    "name": "BLOCK R16"
                },
                {
                    "sectionId": 29101,
                    "name": "BLOCK R23"
                },
                {
                    "sectionId": 29102,
                    "name": "BLOCK R26"
                },
                {
                    "sectionId": 29103,
                    "name": "BLOCK R24"
                },
                {
                    "sectionId": 29104,
                    "name": "BLOCK R25"
                },
                {
                    "sectionId": 29105,
                    "name": "BLOCK R34"
                },
                {
                    "sectionId": 29106,
                    "name": "BLOCK R35"
                },
                {
                    "sectionId": 8212,
                    "name": "BLOCK R17"
                },
                {
                    "sectionId": 8213,
                    "name": "BLOCK R18"
                }
            ]
        },
        {
            "categoryId": 1205,
            "name": "RIVERSIDE STAND LOWER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 5704,
                    "name": "BLOCK R01"
                },
                {
                    "sectionId": 5705,
                    "name": "BLOCK R02"
                },
                {
                    "sectionId": 5706,
                    "name": "BLOCK R03"
                },
                {
                    "sectionId": 5707,
                    "name": "BLOCK R04"
                },
                {
                    "sectionId": 5708,
                    "name": "BLOCK R05"
                },
                {
                    "sectionId": 5709,
                    "name": "BLOCK R06"
                },
                {
                    "sectionId": 5710,
                    "name": "BLOCK R07"
                },
                {
                    "sectionId": 5711,
                    "name": "BLOCK R08"
                }
            ]
        },
        {
            "categoryId": 8565,
            "name": "THE DUGOUT HOSPITALITY",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 31441,
                    "name": "R04"
                },
                {
                    "sectionId": 31442,
                    "name": "R05"
                },
                {
                    "sectionId": 31443,
                    "name": "R06"
                },
                {
                    "sectionId": 31444,
                    "name": "R03"
                }
            ]
        },
        {
            "categoryId": 11438,
            "name": "MATCHDAY PLUS HOSPITALITY",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 48920,
                    "name": "BLOCK R26"
                }
            ]
        }
    ],
    chelseaStadium: [
        {
            "categoryId": 22,
            "name": "MATTHEW HARDING UPPER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 270,
                    "name": "U08"
                },
                {
                    "sectionId": 271,
                    "name": "U09"
                },
                {
                    "sectionId": 272,
                    "name": "U10"
                },
                {
                    "sectionId": 273,
                    "name": "U11"
                },
                {
                    "sectionId": 274,
                    "name": "U12"
                },
                {
                    "sectionId": 275,
                    "name": "U13"
                },
                {
                    "sectionId": 276,
                    "name": "U14"
                },
                {
                    "sectionId": 277,
                    "name": "U15"
                },
                {
                    "sectionId": 278,
                    "name": "U16"
                },
                {
                    "sectionId": 279,
                    "name": "U17"
                }
            ]
        },
        {
            "categoryId": 23,
            "name": "MATTHEW HARDING LOWER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 281,
                    "name": "L08"
                },
                {
                    "sectionId": 282,
                    "name": "L09"
                },
                {
                    "sectionId": 283,
                    "name": "L10"
                },
                {
                    "sectionId": 284,
                    "name": "L11"
                },
                {
                    "sectionId": 285,
                    "name": "L12"
                },
                {
                    "sectionId": 286,
                    "name": "L13"
                },
                {
                    "sectionId": 287,
                    "name": "L14"
                },
                {
                    "sectionId": 288,
                    "name": "L15"
                },
                {
                    "sectionId": 289,
                    "name": "L16"
                }
            ]
        },
        {
            "categoryId": 25,
            "name": "SHED END UPPER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 290,
                    "name": "SU4"
                },
                {
                    "sectionId": 291,
                    "name": "SU5"
                },
                {
                    "sectionId": 292,
                    "name": "SU6"
                },
                {
                    "sectionId": 293,
                    "name": "SU7"
                },
                {
                    "sectionId": 3743,
                    "name": "SU8"
                }
            ]
        },
        {
            "categoryId": 26,
            "name": "SHED END LOWER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 3744,
                    "name": "SL8"
                },
                {
                    "sectionId": 294,
                    "name": "SL4"
                },
                {
                    "sectionId": 295,
                    "name": "SL5"
                },
                {
                    "sectionId": 296,
                    "name": "SL6"
                },
                {
                    "sectionId": 297,
                    "name": "SL7"
                }
            ]
        },
        {
            "categoryId": 28,
            "name": "SHORTSIDE UPPER",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 29,
            "name": "SHORTSIDE LOWER",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 31,
            "name": "LONGSIDE UPPER",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 32,
            "name": "LONGSIDE LOWER",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 34,
            "name": "WESTVIEW",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 298,
                    "name": "WU1"
                },
                {
                    "sectionId": 299,
                    "name": "WU2"
                },
                {
                    "sectionId": 300,
                    "name": "WU3"
                },
                {
                    "sectionId": 301,
                    "name": "WU4"
                },
                {
                    "sectionId": 302,
                    "name": "WU5"
                },
                {
                    "sectionId": 303,
                    "name": "WU6"
                },
                {
                    "sectionId": 304,
                    "name": "WU7"
                },
                {
                    "sectionId": 305,
                    "name": "WU8"
                }
            ]
        },
        {
            "categoryId": 35,
            "name": "WEST STAND LOWER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 306,
                    "name": "WL1"
                },
                {
                    "sectionId": 307,
                    "name": "WL2"
                },
                {
                    "sectionId": 308,
                    "name": "WL3"
                },
                {
                    "sectionId": 309,
                    "name": "WL4"
                },
                {
                    "sectionId": 310,
                    "name": "WL5"
                },
                {
                    "sectionId": 311,
                    "name": "WL6"
                },
                {
                    "sectionId": 312,
                    "name": "WL7"
                },
                {
                    "sectionId": 313,
                    "name": "WL8"
                }
            ]
        },
        {
            "categoryId": 37,
            "name": "EAST STAND UPPER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 314,
                    "name": "EU1"
                },
                {
                    "sectionId": 315,
                    "name": "EU3"
                },
                {
                    "sectionId": 316,
                    "name": "EU5"
                },
                {
                    "sectionId": 317,
                    "name": "EU7"
                }
            ]
        },
        {
            "categoryId": 38,
            "name": "EAST STAND LOWER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 321,
                    "name": "ELS4"
                },
                {
                    "sectionId": 322,
                    "name": "ELN6"
                }
            ]
        },
        /*{
            "categoryId": 39,
            "name": "AWAY SECTION",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 40,
            "name": "AWAY SECTION UPPER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 324,
                    "name": "SU1"
                },
                {
                    "sectionId": 325,
                    "name": "SU2"
                },
                {
                    "sectionId": 326,
                    "name": "SU3"
                }
            ]
        },
        {
            "categoryId": 41,
            "name": "AWAY SECTION LOWER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 327,
                    "name": "SL1"
                },
                {
                    "sectionId": 328,
                    "name": "SL2"
                },
                {
                    "sectionId": 329,
                    "name": "SL3"
                }
            ]
        },*/
        {
            "categoryId": 42,
            "name": "LONGSIDE HOSPITALITY",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 43,
            "name": "HOSPITALITY EAST STAND MIDDLE TIER",
            "sectionMandatory": true,
            "sections": [
                {
                    "sectionId": 797,
                    "name": "CAPTAINS"
                },
                {
                    "sectionId": 798,
                    "name": "CANOVILLE"
                },
                /*{
                    "sectionId": 799,
                    "name": "CANALETTOS"
                },*/
                {
                    "sectionId": 800,
                    "name": "EXECUTIVE CLUB"
                },
                /*{
                    "sectionId": 801,
                    "name": "OSSIES"
                },*/
                {
                    "sectionId": 802,
                    "name": "CHAMPIONS"
                },
                {
                    "sectionId": 803,
                    "name": "MANAGER'S BAR"
                }
            ]
        },
        {
            "categoryId": 44,
            "name": "HOSPITALITY WEST STAND MIDDLE TIER",
            "sectionMandatory": true,
            "sections": [
               /* {
                    "sectionId": 804,
                    "name": "TAMBLING"
                },
                {
                    "sectionId": 805,
                    "name": "CLARKE"
                },
                {
                    "sectionId": 806,
                    "name": "HARRIS"
                },
                {
                    "sectionId": 807,
                    "name": "DRAKES"
                },
                {
                    "sectionId": 808,
                    "name": "BONETTI"
                },
                {
                    "sectionId": 809,
                    "name": "HOLLINS"
                },
                {
                    "sectionId": 810,
                    "name": "MILLENIUM SUITES"
                },*/
                {
                    "sectionId": 6961,
                    "name": "UTB"
                }
            ]
        },
        {
            "categoryId": 45,
            "name": "HOSPITALITY WEST STAND UPPER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 4231,
                    "name": "VIP - WU3"
                },
                {
                    "sectionId": 791,
                    "name": "VIP - WU1"
                },
                {
                    "sectionId": 792,
                    "name": "VIP - WU2"
                },
                {
                    "sectionId": 793,
                    "name": "VIP - WU8"
                }
            ]
        },
        {
            "categoryId": 46,
            "name": "HOSPITALITY WEST STAND LOWER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 794,
                    "name": "VIP - WL1"
                },
                {
                    "sectionId": 795,
                    "name": "VIP - WL2"
                },
                {
                    "sectionId": 796,
                    "name": "VIP - WL8"
                }
            ]
        },
        {
            "categoryId": 1160,
            "name": "EAST STAND MIDDLE (SEAT ONLY)",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 5643,
                    "name": "CAPTAINS"
                },
                {
                    "sectionId": 5644,
                    "name": "CANOVILLE"
                },
                {
                    "sectionId": 5645,
                    "name": "CHAMPIONS"
                },
                {
                    "sectionId": 5646,
                    "name": "MANAGER'S BAR"
                }
            ]
        },
        {
            "categoryId": 2754,
            "name": "EAST STAND EXECUTIVE BOX",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 7657,
            "name": "Rose & Ball (OFFSITE HOSPITALITY)",
            "sectionMandatory": true,
            "sections": [
                {
                    "sectionId": 29400,
                    "name": "WEST STAND LOWER"
                },
                {
                    "sectionId": 29401,
                    "name": "EAST STAND UPPER"
                },
                {
                    "sectionId": 29402,
                    "name": "WL1"
                },
                {
                    "sectionId": 29403,
                    "name": "WL2"
                },
                {
                    "sectionId": 29404,
                    "name": "WL3"
                },
                {
                    "sectionId": 29405,
                    "name": "WL4"
                },
                {
                    "sectionId": 29406,
                    "name": "WL5"
                },
                {
                    "sectionId": 29407,
                    "name": "WL6"
                },
                {
                    "sectionId": 29408,
                    "name": "WL7"
                },
                {
                    "sectionId": 29409,
                    "name": "WL8"
                },
                {
                    "sectionId": 29410,
                    "name": "EU1"
                },
                {
                    "sectionId": 29411,
                    "name": "EU3"
                },
                {
                    "sectionId": 29412,
                    "name": "EU5"
                },
                {
                    "sectionId": 29413,
                    "name": "EU7"
                }
            ]
        },
        {
            "categoryId": 7658,
            "name": "WEST STAND EXECUTIVE BOX",
            "sectionMandatory": false,
            "sections": []
        },
        {
            "categoryId": 7901,
            "name": "The Museum (OFFSITE HOSPITALITY)",
            "sectionMandatory": true,
            "sections": [
                {
                    "sectionId": 29704,
                    "name": "WEST STAND UPPER"
                },
                {
                    "sectionId": 29705,
                    "name": "WU6"
                },
                {
                    "sectionId": 29706,
                    "name": "WU7"
                }
            ]
        },
        {
            "categoryId": 11441,
            "name": "BLUES DINING HOSPITALITY ",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 48926,
                    "name": "WL1"
                }
            ]
        }
    ],
    budapestfinal: [
        {
            "categoryId": 9784,
            "name": "HOSPITALITY",
            "sectionMandatory": true,
            "sections": [
                {
                    "sectionId": 43809,
                    "name": "PRESTIGE"
                },
                {
                    "sectionId": 43810,
                    "name": "PRESTIGE - OUTSIDE"
                },
                {
                    "sectionId": 43811,
                    "name": "PRESTIGE - OUTSIDE THROUGH GLASS VIEW"
                },
                {
                    "sectionId": 43812,
                    "name": "SKY CLUB"
                },
                {
                    "sectionId": 43813,
                    "name": "PRESTIGE - SERVED DINNER"
                }
            ]
        },
        {
            "categoryId": 11466,
            "name": "CATEGORY 1 NEUTRAL",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 49751,
                    "name": "135"
                },
                {
                    "sectionId": 49754,
                    "name": "104"
                },
                {
                    "sectionId": 49755,
                    "name": "237"
                },
                {
                    "sectionId": 49756,
                    "name": "337"
                },
                {
                    "sectionId": 49757,
                    "name": "301"
                },
                {
                    "sectionId": 49758,
                    "name": "302"
                },
                {
                    "sectionId": 49759,
                    "name": "303"
                },
                {
                    "sectionId": 49760,
                    "name": "304"
                },
                {
                    "sectionId": 49761,
                    "name": "338"
                },
                {
                    "sectionId": 49762,
                    "name": "339"
                },
                {
                    "sectionId": 49763,
                    "name": "340"
                },
                {
                    "sectionId": 49765,
                    "name": "123"
                },
                {
                    "sectionId": 49766,
                    "name": "224"
                },
                {
                    "sectionId": 49767,
                    "name": "324"
                },
                {
                    "sectionId": 49768,
                    "name": "116"
                },
                {
                    "sectionId": 49770,
                    "name": "217"
                },
                {
                    "sectionId": 49771,
                    "name": "317"
                },
                {
                    "sectionId": 49772,
                    "name": "318"
                },
                {
                    "sectionId": 49773,
                    "name": "319"
                },
                {
                    "sectionId": 49774,
                    "name": "320"
                },
                {
                    "sectionId": 49776,
                    "name": "321"
                },
                {
                    "sectionId": 49777,
                    "name": "322"
                },
                {
                    "sectionId": 49778,
                    "name": "323"
                },
                {
                    "sectionId": 49779,
                    "name": "218"
                },
                {
                    "sectionId": 49780,
                    "name": "219"
                },
                {
                    "sectionId": 49781,
                    "name": "220"
                },
                {
                    "sectionId": 49782,
                    "name": "221"
                },
                {
                    "sectionId": 49783,
                    "name": "222"
                },
                {
                    "sectionId": 49784,
                    "name": "223"
                },
                {
                    "sectionId": 49785,
                    "name": "201"
                },
                {
                    "sectionId": 49786,
                    "name": "202"
                },
                {
                    "sectionId": 49787,
                    "name": "203"
                },
                {
                    "sectionId": 49788,
                    "name": "204"
                },
                {
                    "sectionId": 49789,
                    "name": "238"
                },
                {
                    "sectionId": 49790,
                    "name": "239"
                },
                {
                    "sectionId": 49791,
                    "name": "240"
                }
            ]
        },
        {
            "categoryId": 11467,
            "name": "CATEGORY 2 NEUTRAL",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 49828,
                    "name": "133"
                },
                {
                    "sectionId": 49829,
                    "name": "134"
                },
                {
                    "sectionId": 49830,
                    "name": "235"
                },
                {
                    "sectionId": 49831,
                    "name": "236"
                },
                {
                    "sectionId": 49832,
                    "name": "335"
                },
                {
                    "sectionId": 49833,
                    "name": "336"
                },
                {
                    "sectionId": 49834,
                    "name": "337"
                },
                {
                    "sectionId": 49835,
                    "name": "338"
                },
                {
                    "sectionId": 49836,
                    "name": "339"
                },
                {
                    "sectionId": 49837,
                    "name": "340"
                },
                {
                    "sectionId": 49838,
                    "name": "301"
                },
                {
                    "sectionId": 49839,
                    "name": "302"
                },
                {
                    "sectionId": 49840,
                    "name": "303"
                },
                {
                    "sectionId": 49841,
                    "name": "304"
                },
                {
                    "sectionId": 49842,
                    "name": "305"
                },
                {
                    "sectionId": 49843,
                    "name": "306"
                },
                {
                    "sectionId": 49844,
                    "name": "307"
                },
                {
                    "sectionId": 49845,
                    "name": "106"
                },
                {
                    "sectionId": 49846,
                    "name": "105"
                },
                {
                    "sectionId": 49847,
                    "name": "205"
                },
                {
                    "sectionId": 49848,
                    "name": "206"
                },
                {
                    "sectionId": 49849,
                    "name": "207"
                },
                {
                    "sectionId": 49850,
                    "name": "125"
                },
                {
                    "sectionId": 49851,
                    "name": "126"
                },
                {
                    "sectionId": 49852,
                    "name": "226"
                },
                {
                    "sectionId": 49853,
                    "name": "227"
                },
                {
                    "sectionId": 49854,
                    "name": "326"
                },
                {
                    "sectionId": 49855,
                    "name": "327"
                },
                {
                    "sectionId": 49856,
                    "name": "325"
                },
                {
                    "sectionId": 49857,
                    "name": "324"
                },
                {
                    "sectionId": 49858,
                    "name": "124"
                },
                {
                    "sectionId": 49859,
                    "name": "225"
                },
                {
                    "sectionId": 49860,
                    "name": "113"
                },
                {
                    "sectionId": 49861,
                    "name": "114"
                },
                {
                    "sectionId": 49862,
                    "name": "115"
                },
                {
                    "sectionId": 49863,
                    "name": "214"
                },
                {
                    "sectionId": 49864,
                    "name": "215"
                },
                {
                    "sectionId": 49865,
                    "name": "216"
                },
                {
                    "sectionId": 49866,
                    "name": "314"
                },
                {
                    "sectionId": 49867,
                    "name": "315"
                },
                {
                    "sectionId": 49868,
                    "name": "316"
                },
                {
                    "sectionId": 49869,
                    "name": "317"
                },
                {
                    "sectionId": 49870,
                    "name": "318"
                },
                {
                    "sectionId": 49871,
                    "name": "319"
                },
                {
                    "sectionId": 49872,
                    "name": "320"
                },
                {
                    "sectionId": 49873,
                    "name": "321"
                },
                {
                    "sectionId": 49874,
                    "name": "322"
                },
                {
                    "sectionId": 49875,
                    "name": "323"
                },
                {
                    "sectionId": 49882,
                    "name": "234"
                },
                {
                    "sectionId": 49883,
                    "name": "334"
                },
                {
                    "sectionId": 56238,
                    "name": "217"
                },
                {
                    "sectionId": 57215,
                    "name": "116"
                },
                {
                    "sectionId": 57218,
                    "name": "104"
                },
                {
                    "sectionId": 57220,
                    "name": "123"
                },
                {
                    "sectionId": 57223,
                    "name": "135"
                }
            ]
        },
        {
            "categoryId": 11468,
            "name": "CATEGORY 3 NEUTRAL",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 49804,
                    "name": "228"
                },
                {
                    "sectionId": 49805,
                    "name": "328"
                },
                {
                    "sectionId": 49806,
                    "name": "329"
                },
                {
                    "sectionId": 49807,
                    "name": "330"
                },
                {
                    "sectionId": 49808,
                    "name": "331"
                },
                {
                    "sectionId": 49809,
                    "name": "332"
                },
                {
                    "sectionId": 49810,
                    "name": "333"
                },
                {
                    "sectionId": 49811,
                    "name": "229"
                },
                {
                    "sectionId": 49812,
                    "name": "230"
                },
                {
                    "sectionId": 49813,
                    "name": "231"
                },
                {
                    "sectionId": 49814,
                    "name": "232"
                },
                {
                    "sectionId": 49815,
                    "name": "233"
                },
                {
                    "sectionId": 49816,
                    "name": "213"
                },
                {
                    "sectionId": 49817,
                    "name": "212"
                },
                {
                    "sectionId": 49818,
                    "name": "211"
                },
                {
                    "sectionId": 49819,
                    "name": "210"
                },
                {
                    "sectionId": 49820,
                    "name": "209"
                },
                {
                    "sectionId": 49821,
                    "name": "208"
                },
                {
                    "sectionId": 49822,
                    "name": "308"
                },
                {
                    "sectionId": 49823,
                    "name": "309"
                },
                {
                    "sectionId": 49824,
                    "name": "310"
                },
                {
                    "sectionId": 49825,
                    "name": "312"
                },
                {
                    "sectionId": 49826,
                    "name": "311"
                },
                {
                    "sectionId": 49827,
                    "name": "313"
                }
            ]
        },
        {
            "categoryId": 11469,
            "name": "FANS FIRST ARSENAL",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 49798,
                    "name": "107"
                },
                {
                    "sectionId": 49799,
                    "name": "108"
                },
                {
                    "sectionId": 49800,
                    "name": "109"
                },
                {
                    "sectionId": 49801,
                    "name": "110"
                },
                {
                    "sectionId": 49802,
                    "name": "111"
                },
                {
                    "sectionId": 49803,
                    "name": "112"
                }
            ]
        },
        {
            "categoryId": 11478,
            "name": "PRIME SEATS",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 49876,
                    "name": "103"
                },
                {
                    "sectionId": 49877,
                    "name": "136"
                },
                {
                    "sectionId": 49878,
                    "name": "117"
                },
                {
                    "sectionId": 49879,
                    "name": "120"
                },
                {
                    "sectionId": 49880,
                    "name": "121"
                },
                {
                    "sectionId": 49881,
                    "name": "122"
                },
                {
                    "sectionId": 49745,
                    "name": "137"
                },
                {
                    "sectionId": 49746,
                    "name": "138"
                },
                {
                    "sectionId": 49747,
                    "name": "101"
                },
                {
                    "sectionId": 49748,
                    "name": "102"
                },
                {
                    "sectionId": 49749,
                    "name": "118"
                },
                {
                    "sectionId": 49750,
                    "name": "119"
                }
            ]
        },
        {
            "categoryId": 12898,
            "name": "FANS FIRST PSG",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 53784,
                    "name": "127"
                },
                {
                    "sectionId": 53785,
                    "name": "128"
                },
                {
                    "sectionId": 53786,
                    "name": "129"
                },
                {
                    "sectionId": 53787,
                    "name": "130"
                },
                {
                    "sectionId": 53788,
                    "name": "131"
                },
                {
                    "sectionId": 53789,
                    "name": "132"
                }
            ]
        },
        {
            "categoryId": 12928,
            "name": "CATEGORY 1 ARSENAL",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 54138,
                    "name": "201"
                },
                {
                    "sectionId": 54139,
                    "name": "202"
                },
                {
                    "sectionId": 54140,
                    "name": "203"
                },
                {
                    "sectionId": 54141,
                    "name": "204"
                },
                {
                    "sectionId": 54142,
                    "name": "104"
                },
                {
                    "sectionId": 54143,
                    "name": "301"
                },
                {
                    "sectionId": 54144,
                    "name": "302"
                },
                {
                    "sectionId": 54145,
                    "name": "303"
                },
                {
                    "sectionId": 54146,
                    "name": "304"
                },
                {
                    "sectionId": 54147,
                    "name": "116"
                },
                {
                    "sectionId": 54148,
                    "name": "217"
                },
                {
                    "sectionId": 54149,
                    "name": "218"
                },
                {
                    "sectionId": 54150,
                    "name": "219"
                },
                {
                    "sectionId": 54151,
                    "name": "220"
                },
                {
                    "sectionId": 54152,
                    "name": "317"
                },
                {
                    "sectionId": 54153,
                    "name": "318"
                },
                {
                    "sectionId": 54154,
                    "name": "319"
                },
                {
                    "sectionId": 54155,
                    "name": "320"
                }
            ]
        },
        {
            "categoryId": 12929,
            "name": "CATEGORY 2 ARSENAL",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 54156,
                    "name": "105"
                },
                {
                    "sectionId": 54157,
                    "name": "106"
                },
                {
                    "sectionId": 54158,
                    "name": "205"
                },
                {
                    "sectionId": 54159,
                    "name": "206"
                },
                {
                    "sectionId": 54160,
                    "name": "207"
                },
                {
                    "sectionId": 54161,
                    "name": "301"
                },
                {
                    "sectionId": 54162,
                    "name": "302"
                },
                {
                    "sectionId": 54163,
                    "name": "303"
                },
                {
                    "sectionId": 54164,
                    "name": "304"
                },
                {
                    "sectionId": 54165,
                    "name": "305"
                },
                {
                    "sectionId": 54166,
                    "name": "306"
                },
                {
                    "sectionId": 54167,
                    "name": "307"
                },
                {
                    "sectionId": 54168,
                    "name": "113"
                },
                {
                    "sectionId": 54169,
                    "name": "114"
                },
                {
                    "sectionId": 54170,
                    "name": "115"
                },
                {
                    "sectionId": 54171,
                    "name": "214"
                },
                {
                    "sectionId": 54172,
                    "name": "215"
                },
                {
                    "sectionId": 54173,
                    "name": "216"
                },
                {
                    "sectionId": 54174,
                    "name": "314"
                },
                {
                    "sectionId": 54175,
                    "name": "315"
                },
                {
                    "sectionId": 54176,
                    "name": "316"
                },
                {
                    "sectionId": 54177,
                    "name": "317"
                },
                {
                    "sectionId": 54178,
                    "name": "318"
                },
                {
                    "sectionId": 54179,
                    "name": "319"
                },
                {
                    "sectionId": 54180,
                    "name": "320"
                },
                {
                    "sectionId": 57219,
                    "name": "104"
                },
                {
                    "sectionId": 57216,
                    "name": "116"
                },
                {
                    "sectionId": 56239,
                    "name": "217"
                }
            ]
        },
        {
            "categoryId": 12930,
            "name": "CATEGORY 3 ARSENAL",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 54181,
                    "name": "208"
                },
                {
                    "sectionId": 54182,
                    "name": "209"
                },
                {
                    "sectionId": 54183,
                    "name": "210"
                },
                {
                    "sectionId": 54184,
                    "name": "211"
                },
                {
                    "sectionId": 54185,
                    "name": "212"
                },
                {
                    "sectionId": 54186,
                    "name": "213"
                },
                {
                    "sectionId": 54187,
                    "name": "308"
                },
                {
                    "sectionId": 54188,
                    "name": "309"
                },
                {
                    "sectionId": 54189,
                    "name": "310"
                },
                {
                    "sectionId": 54190,
                    "name": "311"
                },
                {
                    "sectionId": 54191,
                    "name": "312"
                },
                {
                    "sectionId": 54192,
                    "name": "313"
                }
            ]
        },
        {
            "categoryId": 12931,
            "name": "CATEGORY 1 PSG",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 54193,
                    "name": "135"
                },
                {
                    "sectionId": 54194,
                    "name": "237"
                },
                {
                    "sectionId": 54195,
                    "name": "238"
                },
                {
                    "sectionId": 54196,
                    "name": "239"
                },
                {
                    "sectionId": 54197,
                    "name": "240"
                },
                {
                    "sectionId": 54198,
                    "name": "337"
                },
                {
                    "sectionId": 54199,
                    "name": "338"
                },
                {
                    "sectionId": 54200,
                    "name": "339"
                },
                {
                    "sectionId": 54201,
                    "name": "340"
                },
                {
                    "sectionId": 54202,
                    "name": "123"
                },
                {
                    "sectionId": 54203,
                    "name": "221"
                },
                {
                    "sectionId": 54204,
                    "name": "222"
                },
                {
                    "sectionId": 54205,
                    "name": "223"
                },
                {
                    "sectionId": 54206,
                    "name": "224"
                },
                {
                    "sectionId": 54207,
                    "name": "321"
                },
                {
                    "sectionId": 54208,
                    "name": "322"
                },
                {
                    "sectionId": 54209,
                    "name": "323"
                },
                {
                    "sectionId": 54210,
                    "name": "324"
                }
            ]
        },
        {
            "categoryId": 12932,
            "name": "CATEGORY 2 PSG",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 54211,
                    "name": "133"
                },
                {
                    "sectionId": 54212,
                    "name": "134"
                },
                {
                    "sectionId": 54213,
                    "name": "234"
                },
                {
                    "sectionId": 54214,
                    "name": "235"
                },
                {
                    "sectionId": 54215,
                    "name": "236"
                },
                {
                    "sectionId": 54216,
                    "name": "334"
                },
                {
                    "sectionId": 54217,
                    "name": "335"
                },
                {
                    "sectionId": 54218,
                    "name": "336"
                },
                {
                    "sectionId": 54219,
                    "name": "337"
                },
                {
                    "sectionId": 54220,
                    "name": "338"
                },
                {
                    "sectionId": 54221,
                    "name": "339"
                },
                {
                    "sectionId": 54222,
                    "name": "340"
                },
                {
                    "sectionId": 54223,
                    "name": "124"
                },
                {
                    "sectionId": 54224,
                    "name": "125"
                },
                {
                    "sectionId": 54225,
                    "name": "126"
                },
                {
                    "sectionId": 54226,
                    "name": "225"
                },
                {
                    "sectionId": 54227,
                    "name": "226"
                },
                {
                    "sectionId": 54228,
                    "name": "227"
                },
                {
                    "sectionId": 54229,
                    "name": "321"
                },
                {
                    "sectionId": 54230,
                    "name": "322"
                },
                {
                    "sectionId": 54231,
                    "name": "323"
                },
                {
                    "sectionId": 54232,
                    "name": "324"
                },
                {
                    "sectionId": 54233,
                    "name": "325"
                },
                {
                    "sectionId": 54234,
                    "name": "326"
                },
                {
                    "sectionId": 54235,
                    "name": "327"
                },
                {
                    "sectionId": 57221,
                    "name": "123"
                },
                {
                    "sectionId": 57222,
                    "name": "135"
                }
            ]
        },
        {
            "categoryId": 12933,
            "name": "CATEGORY 3 PSG",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 54236,
                    "name": "228"
                },
                {
                    "sectionId": 54237,
                    "name": "229"
                },
                {
                    "sectionId": 54238,
                    "name": "230"
                },
                {
                    "sectionId": 54239,
                    "name": "231"
                },
                {
                    "sectionId": 54240,
                    "name": "232"
                },
                {
                    "sectionId": 54241,
                    "name": "233"
                },
                {
                    "sectionId": 54242,
                    "name": "328"
                },
                {
                    "sectionId": 54243,
                    "name": "329"
                },
                {
                    "sectionId": 54244,
                    "name": "330"
                },
                {
                    "sectionId": 54245,
                    "name": "331"
                },
                {
                    "sectionId": 54246,
                    "name": "332"
                },
                {
                    "sectionId": 54247,
                    "name": "333"
                }
            ]
        }
    ],
    tottenhamStadium: [
        {
            "categoryId": 145,
            "name": "NORTH STAND UPPER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 812,
                    "name": "510"
                },
                {
                    "sectionId": 813,
                    "name": "511"
                },
                {
                    "sectionId": 814,
                    "name": "512"
                },
                {
                    "sectionId": 815,
                    "name": "513"
                },
                {
                    "sectionId": 816,
                    "name": "514"
                },
                {
                    "sectionId": 817,
                    "name": "515"
                },
                {
                    "sectionId": 818,
                    "name": "516"
                },
                {
                    "sectionId": 819,
                    "name": "517"
                },
                {
                    "sectionId": 820,
                    "name": "518"
                },
                {
                    "sectionId": 821,
                    "name": "519"
                },
                {
                    "sectionId": 822,
                    "name": "520"
                }
            ]
        },
        {
            "categoryId": 146,
            "name": "NORTH STAND MIDDLE TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 823,
                    "name": "416"
                },
                {
                    "sectionId": 824,
                    "name": "417"
                },
                {
                    "sectionId": 825,
                    "name": "418"
                },
                {
                    "sectionId": 826,
                    "name": "419"
                },
                {
                    "sectionId": 827,
                    "name": "420"
                },
                {
                    "sectionId": 828,
                    "name": "421"
                },
                {
                    "sectionId": 829,
                    "name": "422"
                },
                {
                    "sectionId": 830,
                    "name": "423"
                },
                {
                    "sectionId": 831,
                    "name": "424"
                }
            ]
        },
        {
            "categoryId": 147,
            "name": "NORTH STAND LOWER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 832,
                    "name": "109"
                },
                {
                    "sectionId": 833,
                    "name": "110"
                },
                {
                    "sectionId": 834,
                    "name": "111"
                },
                {
                    "sectionId": 835,
                    "name": "112"
                },
                {
                    "sectionId": 836,
                    "name": "113"
                },
                /*{
                    "sectionId": 837,
                    "name": "233"
                },
                {
                    "sectionId": 838,
                    "name": "234"
                },
                {
                    "sectionId": 839,
                    "name": "235"
                }*/
            ]
        },
        {
            "categoryId": 148,
            "name": "SOUTH STAND",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 840,
                    "name": "248"
                },
                {
                    "sectionId": 841,
                    "name": "249"
                },
                {
                    "sectionId": 842,
                    "name": "250"
                },
                {
                    "sectionId": 843,
                    "name": "251"
                },
                {
                    "sectionId": 844,
                    "name": "252"
                },
                {
                    "sectionId": 845,
                    "name": "254"
                },
                {
                    "sectionId": 846,
                    "name": "256"
                },
                {
                    "sectionId": 847,
                    "name": "257"
                },
                {
                    "sectionId": 848,
                    "name": "258"
                },
                {
                    "sectionId": 849,
                    "name": "259"
                },
                {
                    "sectionId": 850,
                    "name": "260"
                },
                {
                    "sectionId": 851,
                    "name": "322"
                },
                {
                    "sectionId": 852,
                    "name": "323"
                },
                {
                    "sectionId": 853,
                    "name": "451"
                },
                {
                    "sectionId": 854,
                    "name": "452"
                },
                {
                    "sectionId": 855,
                    "name": "453"
                },
                {
                    "sectionId": 856,
                    "name": "324"
                },
                {
                    "sectionId": 857,
                    "name": "325"
                }
            ]
        },
        {
            "categoryId": 150,
            "name": "LONGSIDE UPPER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 858,
                    "name": "521"
                },
                {
                    "sectionId": 859,
                    "name": "522"
                },
                {
                    "sectionId": 860,
                    "name": "523"
                },
                {
                    "sectionId": 861,
                    "name": "524"
                },
                {
                    "sectionId": 862,
                    "name": "525"
                },
                {
                    "sectionId": 863,
                    "name": "526"
                },
                {
                    "sectionId": 864,
                    "name": "527"
                },
                {
                    "sectionId": 865,
                    "name": "528"
                },
                {
                    "sectionId": 866,
                    "name": "529"
                },
                {
                    "sectionId": 867,
                    "name": "530"
                },
                {
                    "sectionId": 868,
                    "name": "501"
                },
                {
                    "sectionId": 869,
                    "name": "502"
                },
                {
                    "sectionId": 870,
                    "name": "503"
                },
                {
                    "sectionId": 871,
                    "name": "504"
                },
                {
                    "sectionId": 872,
                    "name": "505"
                },
                {
                    "sectionId": 873,
                    "name": "506"
                },
                {
                    "sectionId": 874,
                    "name": "507"
                },
                {
                    "sectionId": 875,
                    "name": "508"
                },
                {
                    "sectionId": 876,
                    "name": "509"
                }
            ]
        },
        {
            "categoryId": 151,
            "name": "LONGSIDE LOWER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 1061,
                    "name": "101"
                },
                {
                    "sectionId": 1062,
                    "name": "102"
                },
                {
                    "sectionId": 1063,
                    "name": "103"
                },
                {
                    "sectionId": 1064,
                    "name": "104"
                },
                {
                    "sectionId": 1065,
                    "name": "105"
                },
                {
                    "sectionId": 1067,
                    "name": "107"
                },
                {
                    "sectionId": 1068,
                    "name": "108"
                },
                {
                    "sectionId": 1069,
                    "name": "119"
                },
                {
                    "sectionId": 1070,
                    "name": "122"
                },
                {
                    "sectionId": 1071,
                    "name": "123"
                },
                {
                    "sectionId": 1072,
                    "name": "124"
                }
            ]
        },
        {
            "categoryId": 153,
            "name": "PREMIUM SEATS UPPER TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 877,
                    "name": "801"
                },
                {
                    "sectionId": 878,
                    "name": "802"
                }
            ]
        },
        {
            "categoryId": 154,
            "name": "PREMIUM SEATS MIDDLE TIER",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 879,
                    "name": "301"
                },
                {
                    "sectionId": 880,
                    "name": "302"
                },
                {
                    "sectionId": 881,
                    "name": "303"
                },
                /*{
                    "sectionId": 882,
                    "name": "304"
                },
                {
                    "sectionId": 883,
                    "name": "305"
                },
                {
                    "sectionId": 884,
                    "name": "306"
                },*/
                {
                    "sectionId": 885,
                    "name": "307"
                },
                {
                    "sectionId": 886,
                    "name": "308"
                },
                {
                    "sectionId": 887,
                    "name": "309"
                },
                {
                    "sectionId": 888,
                    "name": "310"
                },
                {
                    "sectionId": 889,
                    "name": "311"
                },
                {
                    "sectionId": 890,
                    "name": "312"
                },
                {
                    "sectionId": 891,
                    "name": "313"
                },
                {
                    "sectionId": 892,
                    "name": "314"
                },
                {
                    "sectionId": 893,
                    "name": "315"
                },
                /*{
                    "sectionId": 894,
                    "name": "316"
                },
                {
                    "sectionId": 895,
                    "name": "317"
                },
                {
                    "sectionId": 896,
                    "name": "318"
                },
                {
                    "sectionId": 897,
                    "name": "319"
                },
                {
                    "sectionId": 898,
                    "name": "320"
                },
                {
                    "sectionId": 899,
                    "name": "321"
                },
                {
                    "sectionId": 900,
                    "name": "401"
                },
                {
                    "sectionId": 901,
                    "name": "402"
                },
                {
                    "sectionId": 902,
                    "name": "403"
                },
                {
                    "sectionId": 903,
                    "name": "404"
                },
                {
                    "sectionId": 904,
                    "name": "405"
                },
                {
                    "sectionId": 905,
                    "name": "406"
                },
                {
                    "sectionId": 906,
                    "name": "407"
                },
                {
                    "sectionId": 907,
                    "name": "408"
                },
                {
                    "sectionId": 908,
                    "name": "409"
                },
                {
                    "sectionId": 909,
                    "name": "410"
                },
                {
                    "sectionId": 910,
                    "name": "411"
                },
                {
                    "sectionId": 911,
                    "name": "412"
                },
                {
                    "sectionId": 912,
                    "name": "413"
                },
                {
                    "sectionId": 913,
                    "name": "414"
                },
                {
                    "sectionId": 914,
                    "name": "415"
                },
                {
                    "sectionId": 915,
                    "name": "426"
                },
                {
                    "sectionId": 916,
                    "name": "427"
                },
                {
                    "sectionId": 917,
                    "name": "428"
                },
                {
                    "sectionId": 918,
                    "name": "429"
                },
                {
                    "sectionId": 919,
                    "name": "430"
                },
                {
                    "sectionId": 920,
                    "name": "431"
                },
                {
                    "sectionId": 921,
                    "name": "432"
                },
                {
                    "sectionId": 922,
                    "name": "433"
                },
                {
                    "sectionId": 923,
                    "name": "434"
                },
                {
                    "sectionId": 924,
                    "name": "435"
                },
                {
                    "sectionId": 925,
                    "name": "436"
                },
                {
                    "sectionId": 926,
                    "name": "437"
                },
                {
                    "sectionId": 927,
                    "name": "438"
                },
                {
                    "sectionId": 928,
                    "name": "439"
                },
                {
                    "sectionId": 929,
                    "name": "441"
                },
                {
                    "sectionId": 930,
                    "name": "442"
                },
                {
                    "sectionId": 931,
                    "name": "443"
                },
                {
                    "sectionId": 932,
                    "name": "444"
                },
                {
                    "sectionId": 933,
                    "name": "445"
                },
                {
                    "sectionId": 934,
                    "name": "446"
                },
                {
                    "sectionId": 935,
                    "name": "447"
                },
                {
                    "sectionId": 936,
                    "name": "448"
                },
                {
                    "sectionId": 937,
                    "name": "449"
                },
                {
                    "sectionId": 938,
                    "name": "450"
                }*/
            ]
        },
        {
            "categoryId": 155,
            "name": "PREMIUM SEATS LOWER TIER",
            "sectionMandatory": false,
            "sections": [
                /*{
                    "sectionId": 939,
                    "name": "001"
                },*/
                {
                    "sectionId": 940,
                    "name": "002"
                },
                {
                    "sectionId": 941,
                    "name": "003"
                },
              /*  {
                    "sectionId": 942,
                    "name": "201"
                },
                {
                    "sectionId": 943,
                    "name": "202"
                },
                {
                    "sectionId": 944,
                    "name": "203"
                },
                {
                    "sectionId": 945,
                    "name": "204"
                },
                {
                    "sectionId": 946,
                    "name": "205"
                },
                {
                    "sectionId": 947,
                    "name": "206"
                },
                {
                    "sectionId": 948,
                    "name": "207"
                },
                {
                    "sectionId": 949,
                    "name": "208"
                },
                {
                    "sectionId": 950,
                    "name": "209"
                },
                {
                    "sectionId": 951,
                    "name": "210"
                },
                {
                    "sectionId": 952,
                    "name": "211"
                },*/
                {
                    "sectionId": 953,
                    "name": "212"
                },
               /* {
                    "sectionId": 954,
                    "name": "214"
                },
                {
                    "sectionId": 955,
                    "name": "215"
                },
                {
                    "sectionId": 956,
                    "name": "216"
                },
                {
                    "sectionId": 957,
                    "name": "217"
                },
                {
                    "sectionId": 958,
                    "name": "218"
                },
                {
                    "sectionId": 959,
                    "name": "219"
                },
                {
                    "sectionId": 960,
                    "name": "220"
                },
                {
                    "sectionId": 961,
                    "name": "221"
                },
                {
                    "sectionId": 962,
                    "name": "222"
                },
                {
                    "sectionId": 963,
                    "name": "223"
                },
                {
                    "sectionId": 964,
                    "name": "224"
                },
                {
                    "sectionId": 965,
                    "name": "225"
                },
                {
                    "sectionId": 966,
                    "name": "226"
                },
                {
                    "sectionId": 967,
                    "name": "227"
                },
                {
                    "sectionId": 968,
                    "name": "228"
                },
                {
                    "sectionId": 969,
                    "name": "229"
                },
                {
                    "sectionId": 970,
                    "name": "230"
                },
                {
                    "sectionId": 971,
                    "name": "231"
                },
                {
                    "sectionId": 972,
                    "name": "232"
                },*/
                {
                    "sectionId": 973,
                    "name": "236"
                },
                {
                    "sectionId": 974,
                    "name": "237"
                },
                {
                    "sectionId": 975,
                    "name": "238"
                },
                {
                    "sectionId": 976,
                    "name": "239"
                },
                {
                    "sectionId": 979,
                    "name": "242"
                },
               /* {
                    "sectionId": 980,
                    "name": "243"
                },*/
                {
                    "sectionId": 981,
                    "name": "244"
                },
               /* {
                    "sectionId": 977,
                    "name": "240"
                },
                {
                    "sectionId": 978,
                    "name": "241"
                },

                {
                    "sectionId": 982,
                    "name": "245"
                },
                {
                    "sectionId": 983,
                    "name": "246"
                },
                {
                    "sectionId": 984,
                    "name": "247"
                }*/
            ]
        },
        /*{
            "categoryId": 156,
            "name": "AWAY SECTION",
            "sectionMandatory": false,
            "sections": [
                {
                    "sectionId": 985,
                    "name": "114"
                },
                {
                    "sectionId": 986,
                    "name": "115"
                },
                {
                    "sectionId": 987,
                    "name": "116"
                },
                {
                    "sectionId": 988,
                    "name": "117"
                },
                {
                    "sectionId": 989,
                    "name": "118"
      l         }
            ]
        }*/
    ]
}