// src/api.js - WORKING 2025 VERSION
import { Actor } from 'apify';
import { extractFinancial } from './utils.js';
import { CheerioCrawler } from 'crawlee';
import { createServer } from 'http';
import fs from 'fs';
import path from 'path';

Actor.main(async () => {
  // Serve dashboard
  const server = createServer(async (req, res) => {
    if (req.url === '/' || req.url === '/dashboard') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(fs.readFileSync(path.join(process.cwd(), 'src/dashboard.html')));
      return;
    }

    if (req.url === '/api/scrape' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', async () => {
        try {
          const { url } = JSON.parse(body);
          const result = { companyName: 'Unknown', usdMillions: 0, raw: '' };

          const crawler = new CheerioCrawler({
            maxRequestsPerCrawl: 1,
            async requestHandler({ $ }) {
              const title = $('title').text();
              const text = $('body').text();
              const financial = extractFinancial(text);
              result.companyName = title.split('|')[0].split('-')[0].split('–')[0].trim();
              result.usdMillions = financial.usdMillions;
              result.raw = financial.raw || 'Not found';
            }
          });

          await crawler.run([url]);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(result));
        } catch (err) {
          res.writeHead(500);
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    res.writeHead(404);
    res.end('Not found');
  });

  const port = process.env.PORT || 8000;
  server.listen(port, () => {
    console.log(`Dashboard running at http://localhost:${port}`);
    console.log("Open this link in your browser!");
  });

  await new Promise(() => {}); // Keep actor alive
});