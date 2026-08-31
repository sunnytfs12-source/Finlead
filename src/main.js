// src/main.js - Choose scraper or dashboard
import { Actor } from 'apify';

const mode = process.env.MODE || 'scrape';

if (mode === 'dashboard') {
    await import('./api.js');  // Launch dashboard
} else {
    await import('./scraper.js');  // Run scraper
}