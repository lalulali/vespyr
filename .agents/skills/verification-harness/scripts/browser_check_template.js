#!/usr/bin/env node
/**
 * browser_check_template.js — S10 browser verification template (Playwright).
 *
 * Captures console errors, failed network requests, horizontal overflow at
 * 375px (phone) and 1280px (desktop), and screenshots across states.
 *
 * Fails closed: exits 2 if playwright is not installed or URL is missing.
 * Exit 0 = pass, 1 = defects detected, 2 = check could not run.
 */
'use strict';

const fs = require('fs');
const path = require('path');

function parseArgs(argv) {
  const opts = { url: null, outDir: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--url' && argv[i + 1]) opts.url = argv[++i];
    else if (a === '--out' && argv[i + 1]) opts.outDir = argv[++i];
    else throw new Error(`Unknown or incomplete option: ${a}`);
  }
  if (!opts.url) throw new Error('Usage: node browser_check_template.js --url <http-or-file-url> [--out <screenshot-dir>]');
  return opts;
}

async function run() {
  const opts = parseArgs(process.argv.slice(2));
  let playwright;
  try {
    playwright = require('playwright');
  } catch (e) {
    console.error(`browser_check_template: playwright not installed (${e.message}). Install playwright or run via browser tooling; refusing to report pass.`);
    process.exitCode = 2;
    return;
  }

  const outDir = opts.outDir ? path.resolve(opts.outDir) : null;
  if (outDir) fs.mkdirSync(outDir, { recursive: true });

  const browser = await playwright.chromium.launch();
  const consoleErrors = [];
  const failedRequests = [];
  const defects = [];

  try {
    for (const vp of [{ name: 'phone', width: 375, height: 812 }, { name: 'desktop', width: 1280, height: 800 }]) {
      const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(`[${vp.name}] ${msg.text()}`);
      });
      page.on('requestfailed', (req) => {
        failedRequests.push(`[${vp.name}] ${req.url()} (${req.failure()?.errorText || 'failed'})`);
      });
      await page.goto(opts.url, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      if (overflow) defects.push(`[${vp.name}] horizontal overflow detected at ${vp.width}px`);
      if (outDir) await page.screenshot({ path: path.join(outDir, `${vp.name}-initial.png`), fullPage: true });
      await page.close();
    }
  } finally {
    await browser.close();
  }

  const report = {
    url: opts.url,
    consoleErrors,
    failedRequests,
    defects,
    pass: consoleErrors.length === 0 && failedRequests.length === 0 && defects.length === 0,
  };
  fs.writeSync(1, JSON.stringify(report, null, 2) + '\n');
  process.exitCode = report.pass ? 0 : 1;
}

if (require.main === module) {
  run().catch((e) => {
    console.error(`browser_check_template: ${e.message}`);
    process.exitCode = 2;
  });
}

module.exports = { parseArgs };
