const puppeteer = require('puppeteer');
const fs = require('fs');

(async () => {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });

    console.log('Navigating...');
    await page.goto('https://cartaoeditavel.lovable.app/', { waitUntil: 'networkidle2' });

    console.log('Scrolling vigorously everywhere...');
    await page.evaluate(async () => {
        // Find the main scrollable element or try scrolling both window and document.body
        const scrollContainers = [window, document.scrollingElement, document.body, ...document.querySelectorAll('div')];

        await new Promise((resolve) => {
            let ticks = 0;
            const timer = setInterval(() => {
                const distance = 500;
                for (let el of scrollContainers) {
                    if (el && el.scrollBy) {
                        try { el.scrollBy(0, distance); } catch (e) { }
                    }
                }
                ticks++;
                if (ticks > 20) { // scroll 20 times * 500px = 10000px down max
                    clearInterval(timer);
                    resolve();
                }
            }, 250);
        });
    });

    console.log('Waiting for network idle to ensure models render...');
    await new Promise(r => setTimeout(r, 5000));

    let html = await page.evaluate(() => document.documentElement.outerHTML);
    html = '<!DOCTYPE html>\n' + html;

    // Replacements
    html = html.replace(/MontaFácil™/g, 'Lembrancinhas Lucrativas');
    html = html.replace(/MontaFácil/g, 'Lembrancinhas Lucrativas');
    html = html.replace(/"\/assets\//g, '"https://cartaoeditavel.lovable.app/assets/');

    // Fix the JS and CSS imports to point locally
    html = html.replace(
        /"https:\/\/cartaoeditavel\.lovable\.app\/assets\/index-([a-zA-Z0-9_\-]+)\.js"/g,
        '"./assets/index-$1.js"'
    );
    html = html.replace(
        /"https:\/\/cartaoeditavel\.lovable\.app\/assets\/index-([a-zA-Z0-9_\-]+)\.css"/g,
        '"./assets/index-$1.css"'
    );

    // Add carousel autoplay at the end of body
    const autoplayScript = `
    <script>
        setInterval(() => {
            const nextBtn = document.querySelector('button[aria-label="Próximo"]');
            if (nextBtn) {
                nextBtn.click();
            }
        }, 5000);
    </script>
</body>`;
    html = html.replace('</body>', autoplayScript);

    fs.writeFileSync('index.html', html, 'utf8');
    console.log('Done!');

    await browser.close();
})();
