import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function takeScreenshots() {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();

  // Create screenshots directory
  const screenshotDir = path.join(__dirname, 'screenshots');
  if (!fs.existsSync(screenshotDir)) {
    fs.mkdirSync(screenshotDir, { recursive: true });
  }

  // Collect console errors
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
    }
  });

  // Test at 1440px width
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('file://' + __dirname + '/index.html', { waitUntil: 'networkidle0', timeout: 30000 });

  // Wait for Three.js particles to render
  await new Promise(r => setTimeout(r, 2000));

  await page.screenshot({ path: path.join(screenshotDir, 'desktop-1440px.png'), fullPage: true });
  console.log('Desktop screenshot saved');

  // Check for horizontal overflow
  const overflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth;
  });
  console.log('Desktop horizontal overflow:', overflow);

  // Test at 390px width (mobile)
  await page.setViewport({ width: 390, height: 844 });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(screenshotDir, 'mobile-390px.png'), fullPage: true });
  console.log('Mobile screenshot saved');

  const mobileOverflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth;
  });
  console.log('Mobile horizontal overflow:', mobileOverflow);

  // Check particle canvas renders
  const canvasCheck = await page.evaluate(() => {
    const canvas = document.querySelector('#bg');
    if (!canvas) return 'Canvas not found';
    const ctx = canvas.getContext('webgl') || canvas.getContext('2d');
    return canvas.width + 'x' + canvas.height + ' | WebGL: ' + !!canvas.getContext('webgl');
  });
  console.log('Canvas status:', canvasCheck);

  // Print any console errors
  if (errors.length > 0) {
    console.log('Console errors:', errors);
  } else {
    console.log('No console errors');
  }

  await browser.close();
}

takeScreenshots().catch(console.error);