import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const { messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const calc = createRequire(import.meta.url)('../calc.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A)-class SG-only en + zh-CN languages, complete labels and primary language fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'zh-CN']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], lang + ' ' + field);
  }
  assert.equal(detectLanguage(['zh-CN', 'en-SG']), 'zh-CN');
  assert.equal(detectLanguage(['zh-SG', 'en']), 'zh-CN');
  assert.equal(detectLanguage(['zh-Hans', 'en']), 'zh-CN');
  assert.equal(detectLanguage(['en-SG', 'zh-CN']), 'en');
  assert.equal(detectLanguage(['zh-TW', 'zh-CN']), 'en');
  assert.equal(detectLanguage(['zh-HK', 'zh-CN']), 'en');
  assert.equal(detectLanguage(['ja-JP', 'zh-CN']), 'en');
  assert.equal(detectLanguage([], 'zh-SG'), 'zh-CN');
});

test('Singapore 9% GST, dining ++ (19.9%), and FY2026 U-Save / GSTV / CDC accuracy', () => {
  // 9% GST inclusive/exclusive
  const excl100 = calc.computeGstConversion({ amount: 100, direction: 'excl_to_incl' });
  assert.equal(excl100.exclusive, 100);
  assert.equal(excl100.gst, 9);
  assert.equal(excl100.inclusive, 109);

  const incl109 = calc.computeGstConversion({ amount: 109, direction: 'incl_to_excl' });
  assert.equal(incl109.exclusive, 100);
  assert.equal(incl109.gst, 9);
  assert.equal(incl109.inclusive, 109);

  // Boundary: $0 and tiny cents reconciliation
  const gstZero = calc.computeGstConversion({ amount: 0, direction: 'incl_to_excl' });
  assert.deepEqual([gstZero.exclusive, gstZero.gst, gstZero.inclusive], [0, 0, 0]);
  const gstOdd = calc.computeGstConversion({ amount: 37.55, direction: 'incl_to_excl' });
  assert.equal(calc.roundCents(gstOdd.exclusive + gstOdd.gst), gstOdd.inclusive);

  // Dining '++' (10% SC + 9% GST on Subtotal+SC = 19.9%)
  const pp100 = calc.computeDiningBill({ amount: 100, chargeMode: 'plusplus', direction: 'forward', pax: 1 });
  assert.equal(pp100.base, 100);
  assert.equal(pp100.serviceCharge, 10);
  assert.equal(pp100.subtotalWithSc, 110);
  assert.equal(pp100.gst, 9.9);
  assert.equal(pp100.total, 119.9);
  assert.equal(pp100.effectivePct, 19.9);

  // Reverse dining '++' reconciliation ($119.90 -> $100.00)
  const rev119 = calc.computeDiningBill({ amount: 119.9, chargeMode: 'plusplus', direction: 'reverse', pax: 2 });
  assert.equal(rev119.base, 100);
  assert.equal(rev119.serviceCharge, 10);
  assert.equal(rev119.gst, 9.9);
  assert.equal(rev119.perPax, 59.95);

  // Voucher offset capped at total, pax clamped 1..50
  const offsetCap = calc.computeDiningBill({ amount: 10, chargeMode: 'nett', pax: 0, voucherOffset: 99 });
  assert.equal(offsetCap.pax, 1);
  assert.equal(offsetCap.appliedOffset, 10);
  assert.equal(offsetCap.payable, 0);

  // FY2026 U-Save + GSTV Cash + CDC Vouchers 2026
  const hdb4 = calc.computeSupportTiers({ flatType: '4', incomeTier: 'under39k', avTier: 'le21k' });
  assert.equal(hdb4.uSaveAnnual, 450);
  assert.equal(hdb4.gstvCash, 850);
  assert.equal(hdb4.cdcTotal, 800);
  assert.equal(hdb4.totalHouseholdEstimate, 2100);

  const overCap = calc.computeSupportTiers({ flatType: 'private', incomeTier: 'over39k', avTier: 'le21k' });
  assert.equal(overCap.uSaveAnnual, 0);
  assert.equal(overCap.gstvCash, 0);
  assert.equal(overCap.totalHouseholdEstimate, 800);
});

test('one portable file with same version, full license, and exact external link whitelist', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.match(read('version.js').trim(), /^const RELEASE = 'v(?:\d{3}|[1-9]\d{3,})';$/);
  assert.ok(html.includes(read('version.js').trim()));
  const stripped = html
    .replace(/<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer" data-text="moreApps">[^<]*<\/a>/g, '')
    .replace(/<a id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"]*" target="_blank" rel="noopener noreferrer" data-text="feedback">[^<]*<\/a>/g, '');
  assert.doesNotMatch(stripped, /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=sg-cdc-gst&amp;lang=en"/);
  assert.match(read('index.html'), /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="share"[\s\S]*?id="moreApps"[\s\S]*?<\/dialog>/);
  assert.doesNotMatch(read('index.html').replace(/<dialog\b[\s\S]*?<\/dialog>/, ''), /id="moreApps"|https:\/\/peterkuo\.github\.io\/webApps\//);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline\.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), { document: {
    addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
    getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
  } });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true, window: { caches: {} }, navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: { match: async (url, options) => {
        assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
        return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
      } },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = { registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting() {}, clients: { claim() {} } };
  runInNewContext(read('sw.js'), { self, Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); } });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and reloads only when dialog is open', async () => {
  for (const dialogOpen of [true, false]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = { update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} } };
    const document = { documentElement: { lang: 'en' }, visibilityState: 'visible',
      getElementById: id => elements[id],
      querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: dialogOpen } : null };
    const active = { postMessage(message, [port]) {
      assert.equal(message, 'check-and-update');
      checks++;
      port.postMessage(10);
    } };
    const navigator = { standalone: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } };
    runInNewContext(read('site.js'), { document, navigator, messages, RELEASE: 'v009',
      matchLanguage: () => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ } });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.en.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, dialogOpen ? 1 : 0);
    assert.equal(elements.updateStatus.textContent, messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names cover all 18 languages', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.deepEqual(Object.keys(names).sort(),
    'en zh-TW zh-CN ja ko es pt fr de it ru tr ar hi bn id vi th'.split(' ').sort());
  validateDirectoryNames(names, 'sg-cdc-gst');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), { self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); } });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=zh-CN'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/sg-cdc-gst/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=zh-CN&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/sg-cdc-gst/');
    assert.equal(u.searchParams.get('t'), 'sg-cdc-gst');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///sg-cdc-gst/index.html', 'http://localhost/sg-cdc-gst/',
    'https://example.org/sg-cdc-gst/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
        'pastLoading', 'pastEmpty', 'pastUnavailable']) assert.ok(t[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|indexedDB|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/localStorage\.\w+\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:sg-cdc-gst:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html + 'fetch(url)', version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html + 'localStorage.clear()', version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});

test('SG-CDC-GST-P2-001 exact integer-cent split preserves sum across 1..50 pax', () => {
  const rev3 = calc.computeDiningBill({ amount: 119.9, chargeMode: 'plusplus', direction: 'reverse', pax: 3 });
  assert.deepEqual(rev3.split, [39.97, 39.97, 39.96]);
  assert.equal(Math.round(rev3.split.reduce((s, v) => s + v, 0) * 100), 11990);

  const disc3 = calc.computeDiningBill({ amount: 100, chargeMode: 'plusplus', direction: 'forward', pax: 3, voucherOffset: 10 });
  assert.equal(disc3.payable, 109.9);
  assert.deepEqual(disc3.split, [36.64, 36.63, 36.63]);
  assert.equal(Math.round(disc3.split.reduce((s, v) => s + v, 0) * 100), 10990);

  const fwd4 = calc.computeDiningBill({ amount: 100, chargeMode: 'plusplus', direction: 'forward', pax: 4 });
  assert.deepEqual(fwd4.split, [29.98, 29.98, 29.97, 29.97]);
  assert.equal(Math.round(fwd4.split.reduce((s, v) => s + v, 0) * 100), 11990);

  for (let pax = 1; pax <= 50; pax++) {
    const r = calc.computeDiningBill({ amount: 88.88, chargeMode: 'plusplus', direction: 'forward', pax, voucherOffset: 5 });
    assert.equal(r.split.length, pax);
    assert.equal(r.split.reduce((s, v) => s + Math.round(v * 100), 0), Math.round(r.payable * 100));
  }
});

test('LAW_META, reviewDue banner check, and cross-year ruleSet guard (R130/R196)', () => {
  assert.equal(calc.LAW_META.region, 'SG');
  assert.equal(calc.LAW_META.taxYear, 2026);
  assert.equal(calc.LAW_META.effectiveFrom, '2026-01-01');
  assert.equal(calc.LAW_META.reviewDue, '2027-01-15');
  assert.ok(calc.LAW_META.authority && calc.LAW_META.officialUrl.startsWith('https://'));
  assert.equal(calc.checkReviewDue(new Date('2027-01-01T04:00:00Z')).due, false);
  assert.equal(calc.checkReviewDue(new Date('2027-01-15T04:00:00Z')).due, false);
  assert.equal(calc.checkReviewDue(new Date('2027-01-16T04:00:00Z')).due, true);

  const outOfWindow = calc.evaluateKit({ flatType: '4' }, { evaluationDate: '2027-01-01' });
  assert.equal(outOfWindow.actionsAllowed, false);
  assert.equal(outOfWindow.status, 'notApplicable');
});

test('LAW-SPEC 5 spot checks and eligibility boundaries via calculator-kit', () => {
  const c1 = calc.computeSupportTiers({ isSingaporeCitizen: true, age: 30, assessableIncomeSgd: 30000, homeAnnualValueSgd: 15000, propertiesOwned: 1, flatType: '4' });
  assert.equal(c1.gstvCash, 850);
  const c2 = calc.computeSupportTiers({ isSingaporeCitizen: true, age: 30, assessableIncomeSgd: 39000, homeAnnualValueSgd: 25000, propertiesOwned: 1 });
  assert.equal(c2.gstvCash, 450);
  const c3 = calc.computeSupportTiers({ isSingaporeCitizen: true, age: 30, assessableIncomeSgd: 40000, homeAnnualValueSgd: 15000, propertiesOwned: 1 });
  assert.equal(c3.gstvCash, 0);
  const c4 = calc.computeSupportTiers({ isSingaporeCitizen: true, age: 30, assessableIncomeSgd: 25000, homeAnnualValueSgd: 35000, propertiesOwned: 1 });
  assert.equal(c4.gstvCash, 0);
  const c5 = calc.computeSupportTiers({ isSingaporeCitizen: true, age: 20, assessableIncomeSgd: 50000, homeAnnualValueSgd: 40000, propertiesOwned: 2 });
  assert.equal(c5.gstvCash, 0);
  assert.equal(c5.cdcTotal, 800);
  const nonCitizen = calc.computeSupportTiers({ isSingaporeCitizen: false, age: 35, assessableIncomeSgd: 10000, homeAnnualValueSgd: 10000, propertiesOwned: 0 });
  assert.equal(nonCitizen.gstvCash, 0);
  assert.equal(nonCitizen.cdcTotal, 0);
});

test('calc-kit.js and calc-descriptor.js are bundled in index.html, sw.js, and offline.html', () => {
  const page = read('index.html');
  const sw = read('sw.js');
  const offline = read('offline.html');
  for (const asset of ['./calc-kit.js', './calc-descriptor.js']) {
    assert.ok(page.includes(`src="${asset}"`), `index.html missing ${asset}`);
    assert.ok(sw.includes(`'${asset}'`), `sw.js missing ${asset}`);
  }
  assert.ok(offline.includes('CalculatorKit') && offline.includes('CalculatorDescriptor'));
});

test('state.v1 schema normalization is lossless and resilient on corrupt input', () => {
  const v1Sample = {
    schemaVersion: 1,
    activeTab: 'gst',
    chargeMode: 'gst_only',
    billDirection: 'reverse',
    billAmount: 119.9,
    pax: 3,
    voucherOffset: 10,
    gstDirection: 'incl_to_excl',
    gstAmount: 37.55,
    flatType: '3',
    incomeTier: 'under39k',
    avTier: '21to31k'
  };
  const roundTripped = calc.normalizeState(JSON.parse(JSON.stringify(v1Sample)));
  assert.deepEqual(roundTripped, v1Sample);
  assert.deepEqual(calc.normalizeState(null), calc.DEFAULT_STATE);
  assert.deepEqual(calc.normalizeState({ billAmount: -5, pax: 999, flatType: 'invalid' }), {
    ...calc.DEFAULT_STATE,
    billAmount: 0,
    pax: 50
  });
});
