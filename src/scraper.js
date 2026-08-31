// src/scraper.js - Pure scraping (run this for data)
import { Actor } from 'apify';
import { CheerioCrawler } from 'crawlee';
import fs from 'fs';

const results = [];

const crawler = new CheerioCrawler({
    maxConcurrency: 10,
    async requestHandler({ $, request }) {
        const url = request.loadedUrl || request.url;
        const text = $('body').text();

        // Use your upgraded extractFinancial function
        const financial = extractFinancial(text);
        if (financial.usdMillions >= 50) {
            const title = $('title').text();
            const name = title.split('|')[0].split('-')[0].split('–')[0].trim();

            results.push({
                companyName: name || 'Unknown',
                estimatedAumUsdMillions: financial.usdMillions,
                rawText: financial.raw || 'Not disclosed',
                website: url,
                scrapedAt: new Date().toISOString()
            });
            console.log(`Found → ${name} | $${financial.usdMillions.toLocaleString()}M`);
        }
    }
});

// Import your upgraded function
import { extractFinancial } from './utils.js';

const sources = [
    "https://www.blackrock.com/us/individual/about-us",
    "https://investor.vanguard.com/about-us",
    "https://www.aboutschwab.com/who-we-are",
    "https://institutional.fidelity.com/app/home",
    "https://am.jpmorgan.com/us/en/asset-management/adv/about-us/"
];

await Actor.main(async () => {
    console.log("Scraping top US wealth managers...\n");
    await crawler.run(sources);

    const unique = results.filter((v, i, a) => 
        a.findIndex(t => t.companyName === v.companyName) === i
    );

    fs.writeFileSync('results.json', JSON.stringify(unique, null, 2));
    fs.writeFileSync('results.csv', [
        "Company Name,AUM (USD Millions),Raw Text,Website,Scraped At",
        ...unique.map(r => `"${r.companyName}","${r.estimatedAumUsdMillions}","${(r.rawText||'').replace(/"/g,'""')}","${r.website}","${r.scrapedAt}"`)
    ].join('\n'));

    console.log(`\nSUCCESS! Found ${unique.length} firms!`);
    console.log("results.csv created → open in Excel!");
});