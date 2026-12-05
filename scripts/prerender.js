// Prerender SPA routes to static HTML after `vite build`.
// Serves ./dist locally, renders each route in headless Chrome and writes
// dist/<route>/index.html so crawlers see real content and per-page meta.
// Locally uses system Chrome (CHROME_PATH); on Vercel uses @sparticuz/chromium.
import http from 'http';
import fs from 'fs';
import path from 'path';
import puppeteer from 'puppeteer-core';

const DIST = path.resolve('./dist');
const PORT = 41730;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.md': 'text/markdown; charset=utf-8',
};

const routes = ['/', '/about', '/services', '/kensho-one', '/blogs', '/contact',
  '/social-media-marketing', '/branding-media-production', '/web-development-seo', '/digital-marketing-ads'];
const blogDir = './src/content/blogs';
if (fs.existsSync(blogDir)) {
  for (const file of fs.readdirSync(blogDir)) {
    if (file.endsWith('.md')) routes.push(`/blogs/${file.replace(/\.md$/, '')}`);
  }
}

const serve = (req, res) => {
  let pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (pathname.startsWith('/api/')) {
    res.writeHead(404);
    return res.end('not found');
  }
  let file = path.join(DIST, pathname);
  if (!file.startsWith(DIST)) {
    res.writeHead(403);
    return res.end('forbidden');
  }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) file = path.join(DIST, 'index.html'); // SPA fallback
  res.writeHead(200, { 'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
};

const launchBrowser = async () => {
  if (process.env.VERCEL) {
    const chromium = (await import('@sparticuz/chromium')).default;
    return puppeteer.launch({
      args: chromium.args,
      executablePath: await chromium.executablePath(),
      headless: 'shell',
    });
  }
  return puppeteer.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    headless: 'shell',
  });
};

const run = async () => {
  const server = http.createServer(serve);
  await new Promise((resolve) => server.listen(PORT, '127.0.0.1', resolve));

  const browser = await launchBrowser();
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  for (const route of routes) {
    const url = `http://127.0.0.1:${PORT}${route}`;
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForSelector('#root h1, #root h2, #root [class]', { timeout: 30000 }).catch(() => {});
    await new Promise((r) => setTimeout(r, 2500)); // let lazy chunks, SEO tags and animations settle

    const html = await page.content();
    const info = await page.evaluate(() => ({
      title: document.title,
      textLength: (document.body.innerText || '').trim().length,
    }));

    const outDir = route === '/' ? DIST : path.join(DIST, route.replace(/^\//, ''));
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), html);
    console.log(`prerendered ${route} -> title="${info.title}" text=${info.textLength} chars`);
  }

  await browser.close();
  server.close();
};

run().catch((err) => {
  console.error('prerender failed:', err);
  process.exit(1);
});
