'use strict';

// Singapore 2025-2026 Official Statutory Constants:
// - GST: 9% (effective 1 Jan 2024, unchanged 2025-2026; IRAS)
// - Dining '++': 10% Service Charge + 9% GST on (Subtotal + Service Charge) = 1.10 * 1.09 = 1.199 (+19.9%)
// - GSTV U-Save FY2026 (Apr 2026 - Jan 2027): $570 (1-2 Rm), $510 (3-Rm), $450 (4-Rm), $390 (5-Rm), $330 (Exec/Multi-Gen)
// - GSTV Cash (Aug 2025/2026): AI <= $39,000; AV <= $21k -> $850, AV $21k-$31k -> $450, AV > $31k -> $0
// - CDC Vouchers 2026: $300 (Jan 2026) + $500 (Jun 2026) = $800 total (50% Heartland/Hawkers + 50% Supermarkets)

const GST_RATE = 0.09;
const SERVICE_CHARGE_RATE = 0.10;
const PLUS_PLUS_MULTIPLIER = 1.199;
const MAX_AMOUNT = 100000000;

const USAVE_FY2026 = Object.freeze({
  '1-2': Object.freeze({ annual: 570, fy2025Max: 760 }),
  '3': Object.freeze({ annual: 510, fy2025Max: 680 }),
  '4': Object.freeze({ annual: 450, fy2025Max: 600 }),
  '5': Object.freeze({ annual: 390, fy2025Max: 520 }),
  'exec': Object.freeze({ annual: 330, fy2025Max: 440 }),
  'private': Object.freeze({ annual: 0, fy2025Max: 0 })
});

const CDC_VOUCHERS_2026 = Object.freeze({
  jan: 300,
  jun: 500,
  total: 800,
  hawkerShare: 400,
  supermarketShare: 400
});

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  activeTab: 'bill',
  chargeMode: 'plusplus',
  billDirection: 'forward',
  billAmount: 60,
  pax: 2,
  voucherOffset: 0,
  gstDirection: 'excl_to_incl',
  gstAmount: 100,
  flatType: '4',
  incomeTier: 'under39k',
  avTier: 'le21k'
});

function roundCents(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n === 0) return 0;
  return Math.round((n + Math.sign(n) * 1e-9) * 100) / 100;
}

function clampAmount(value, fallback = 0) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return roundCents(Math.min(MAX_AMOUNT, Math.max(0, n)));
}

function clampPax(value) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return DEFAULT_STATE.pax;
  return Math.min(50, Math.max(1, n));
}

function normalizeState(raw = {}) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const activeTab = ['bill', 'gst', 'tiers'].includes(obj.activeTab) ? obj.activeTab : DEFAULT_STATE.activeTab;
  const chargeMode = ['plusplus', 'gst_only', 'nett'].includes(obj.chargeMode) ? obj.chargeMode : DEFAULT_STATE.chargeMode;
  const billDirection = ['forward', 'reverse'].includes(obj.billDirection) ? obj.billDirection : DEFAULT_STATE.billDirection;
  const gstDirection = ['excl_to_incl', 'incl_to_excl'].includes(obj.gstDirection) ? obj.gstDirection : DEFAULT_STATE.gstDirection;
  const flatType = Object.hasOwn(USAVE_FY2026, obj.flatType) ? obj.flatType : DEFAULT_STATE.flatType;
  const incomeTier = ['under39k', 'over39k'].includes(obj.incomeTier) ? obj.incomeTier : DEFAULT_STATE.incomeTier;
  const avTier = ['le21k', '21to31k', 'gt31k'].includes(obj.avTier) ? obj.avTier : DEFAULT_STATE.avTier;

  return {
    schemaVersion: 1,
    activeTab,
    chargeMode,
    billDirection,
    billAmount: clampAmount(obj.billAmount, DEFAULT_STATE.billAmount),
    pax: clampPax(obj.pax),
    voucherOffset: clampAmount(obj.voucherOffset, DEFAULT_STATE.voucherOffset),
    gstDirection,
    gstAmount: clampAmount(obj.gstAmount, DEFAULT_STATE.gstAmount),
    flatType,
    incomeTier,
    avTier
  };
}

function computeDiningBill(input = {}) {
  const chargeMode = ['plusplus', 'gst_only', 'nett'].includes(input.chargeMode) ? input.chargeMode : 'plusplus';
  const direction = input.direction === 'reverse' ? 'reverse' : 'forward';
  const amount = clampAmount(input.amount, 0);
  const pax = clampPax(input.pax);
  const rawOffset = clampAmount(input.voucherOffset, 0);

  let base = 0;
  let serviceCharge = 0;
  let subtotalWithSc = 0;
  let gst = 0;
  let total = 0;

  if (chargeMode === 'plusplus') {
    if (direction === 'forward') {
      base = amount;
      serviceCharge = roundCents(base * SERVICE_CHARGE_RATE);
      subtotalWithSc = roundCents(base + serviceCharge);
      gst = roundCents(subtotalWithSc * GST_RATE);
      total = roundCents(subtotalWithSc + gst);
    } else {
      total = amount;
      base = roundCents(total / PLUS_PLUS_MULTIPLIER);
      serviceCharge = roundCents(base * SERVICE_CHARGE_RATE);
      subtotalWithSc = roundCents(base + serviceCharge);
      gst = roundCents(total - subtotalWithSc);
    }
  } else if (chargeMode === 'gst_only') {
    if (direction === 'forward') {
      base = amount;
      serviceCharge = 0;
      subtotalWithSc = base;
      gst = roundCents(base * GST_RATE);
      total = roundCents(base + gst);
    } else {
      total = amount;
      base = roundCents(total / (1 + GST_RATE));
      serviceCharge = 0;
      subtotalWithSc = base;
      gst = roundCents(total - base);
    }
  } else {
    base = amount;
    serviceCharge = 0;
    subtotalWithSc = base;
    gst = 0;
    total = base;
  }

  const appliedOffset = roundCents(Math.min(total, rawOffset));
  const payable = roundCents(total - appliedOffset);
  const perPax = roundCents(payable / pax);
  const nominalPct = chargeMode === 'plusplus' ? 19.9 : chargeMode === 'gst_only' ? 9.0 : 0;
  const effectivePct = base > 0 ? roundCents(((total - base) / base) * 100) : nominalPct;

  return {
    chargeMode,
    direction,
    base,
    serviceCharge,
    subtotalWithSc,
    gst,
    total,
    appliedOffset,
    payable,
    pax,
    perPax,
    nominalPct,
    effectivePct
  };
}

function computeGstConversion(input = {}) {
  const direction = input.direction === 'incl_to_excl' ? 'incl_to_excl' : 'excl_to_incl';
  const amount = clampAmount(input.amount, 0);
  const rate = GST_RATE;

  let exclusive = 0;
  let gst = 0;
  let inclusive = 0;

  if (direction === 'excl_to_incl') {
    exclusive = amount;
    gst = roundCents(exclusive * rate);
    inclusive = roundCents(exclusive + gst);
  } else {
    inclusive = amount;
    exclusive = roundCents(inclusive / (1 + rate));
    gst = roundCents(inclusive - exclusive);
  }

  return {
    direction,
    rate,
    ratePct: 9,
    exclusive,
    gst,
    inclusive
  };
}

function computeSupportTiers(input = {}) {
  const flatType = Object.hasOwn(USAVE_FY2026, input.flatType) ? input.flatType : '4';
  const incomeTier = input.incomeTier === 'over39k' ? 'over39k' : 'under39k';
  const avTier = ['le21k', '21to31k', 'gt31k'].includes(input.avTier) ? input.avTier : 'le21k';

  const uSaveInfo = USAVE_FY2026[flatType];
  const uSaveAnnual = uSaveInfo.annual;
  const uSaveQuarterlyAvg = roundCents(uSaveAnnual / 4);

  let gstvCash = 0;
  if (incomeTier === 'under39k') {
    if (avTier === 'le21k') gstvCash = 850;
    else if (avTier === '21to31k') gstvCash = 450;
  }

  const cdcTotal = CDC_VOUCHERS_2026.total;
  const totalHouseholdEstimate = uSaveAnnual + gstvCash + cdcTotal;

  return {
    flatType,
    incomeTier,
    avTier,
    uSaveAnnual,
    uSaveQuarterlyAvg,
    uSaveFy2025Max: uSaveInfo.fy2025Max,
    gstvCash,
    cdcJan: CDC_VOUCHERS_2026.jan,
    cdcJun: CDC_VOUCHERS_2026.jun,
    cdcTotal,
    totalHouseholdEstimate
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    GST_RATE,
    SERVICE_CHARGE_RATE,
    PLUS_PLUS_MULTIPLIER,
    USAVE_FY2026,
    CDC_VOUCHERS_2026,
    DEFAULT_STATE,
    roundCents,
    normalizeState,
    computeDiningBill,
    computeGstConversion,
    computeSupportTiers
  };
}
