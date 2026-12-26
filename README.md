# SG GST 9% & ++ Bill Calc (`sg-cdc-gst`)

**Target Live App**: https://peterkuo.github.io/sg-cdc-gst/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable Singapore (`SG` region only) calculator for **9% GST** inclusive/exclusive conversions, dining **10% service charge + 9% GST (`++` = 19.9%)** bill splitting with optional CDC / voucher offsets, and **FY2026 U-Save / GSTV Cash / CDC Vouchers** household tier reference.

> **Disclaimer**: For local estimation reference only — not official tax, financial, or legal advice. Constants reflect 2025–2026 Singapore official rates (IRAS 9% GST, 10% Service Charge + 9% GST compounded at `1.10 × 1.09 = 1.199`, MOF FY2026 GSTV U-Save & Cash tiers, and CDC Vouchers 2026).

## Features

- **`++` Dining Bill Splitter**: Calculates exact 10% service charge + 9% GST (`+19.9%` effective uplift), `+9%` GST-only, or `Nett` bills in both forward (`Menu price → Total`) and reverse (`Receipt total → Menu base`) directions, with pax splitting (`1–50`) and optional CDC/voucher offset.
- **9% GST Converter**: Instant bidirectional GST-exclusive ↔ GST-inclusive conversion with exact cent reconciliation (`Excl + GST = Incl`).
- **U-Save · GSTV · CDC Reference (2025–2026)**: Interactive lookup by HDB flat type (`1–2 Rm` through `Exec/Multi-Gen` or `Private`), Assessable Income (`≤ S$39,000`), and Annual Value (`≤ S$21,000` / `S$21,001–S$31,000` / `> S$31,000`) covering FY2026 U-Save (`S$570 / S$510 / S$450 / S$390 / S$330`), GSTV Cash (`S$850 / S$450 / S$0`), and CDC Vouchers 2026 (`S$300` Jan + `S$500` Jun = `S$800`).
- **100% Local & Offline**: All preferences and inputs stay in browser `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Languages**: Supports English (`en`) and Simplified Chinese (`zh-CN`, matching `zh-SG` / `zh-Hans`) per `(A)`-class region-specific Beta rules (`SG`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/sg-cdc-gst/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
