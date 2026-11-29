#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const [input, output] = process.argv.slice(2);

if (!input) {
  console.error('Usage: node scripts/shoot.js <file-or-url> <output.png>');
  process.exit(1);
}

const destination = output || 'output/passes/pass.png';
const resolvedDestination = path.resolve(destination);
fs.mkdirSync(path.dirname(resolvedDestination), { recursive: true });

const target = /^https?:\/\//i.test(input)
  ? input
  : new URL(`file://${path.resolve(input).replace(/\\/g, '/')}`).href;

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({
  viewport: { width: 1440, height: 1100 },
  deviceScaleFactor: 2,
  colorScheme: 'dark',
});

await page.goto(target, { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(1200);
await page.screenshot({ path: resolvedDestination, fullPage: false });

await browser.close();
console.log(`Captured screenshot to ${resolvedDestination}`);
