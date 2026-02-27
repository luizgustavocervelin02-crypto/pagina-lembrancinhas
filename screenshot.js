const puppeteer = require('puppeteer');

(async () => {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();

    page.on('request', req => console.log('REQ:', req.url()));
    page.on('requestfailed', req => console.log('FAILED REQ:', req.url(), req.failure()?.errorText));

    await page.setViewport({ width: 1280, height: 800 });
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle0' });

    await browser.close();
})();
