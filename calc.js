'use strict';

// sg-cdc-gst compatibility & domain adapter backed by compiled calculator-kit v1.1.0.
// Single source of truth: calc-descriptor.js (compiled from tools/calculator-kit/descriptor.json)
// executed via calc-kit.js (BigInt exact minor-unit DAG runtime).

const _kit = typeof CalculatorKit !== 'undefined' ? CalculatorKit : require('./calc-kit.js');
const _desc = typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : require('./calc-descriptor.js');
const _engine = _kit.createCalculatorEngine(_desc);

const LAW_META = Object.freeze({
  region: _desc.LAW_META.region,
  jurisdiction: _desc.LAW_META.jurisdiction,
  taxYear: _desc.LAW_META.taxYear,
  effectiveFrom: _desc.LAW_META.effectiveFrom,
  effectiveTo: _desc.LAW_META.effectiveTo,
  reviewDue: _desc.LAW_META.reviewDue,
  authority: _desc.LAW_META.authority,
  officialUrl: _desc.LAW_META.officialUrl,
  checkedAt: _desc.LAW_META.checkedAt,
  timeZone: _desc.LAW_META.timeZone
});

const GST_RATE = 0.09;
const SERVICE_CHARGE_RATE = 0.10;
const PLUS_PLUS_MULTIPLIER = 1.199;
const MAX_AMOUNT = 100000000;

const _sgParams = _desc.params.sg2026;
const USAVE_FY2026 = Object.freeze(
  Object.fromEntries(
    Object.entries(_sgParams.uSaveFy2026).map(([k, v]) => [
      k,
      Object.freeze({ annual: Number(v.annual), fy2025Max: Number(v.fy2025Max) })
    ])
  )
);

const CDC_VOUCHERS_2026 = Object.freeze({
  jan: Number(_sgParams.cdcJanSgd),
  jun: Number(_sgParams.cdcJunSgd),
  total: Number(_sgParams.cdcJanSgd) + Number(_sgParams.cdcJunSgd),
  hawkerShare: Math.trunc((Number(_sgParams.cdcJanSgd) + Number(_sgParams.cdcJunSgd)) / 2),
  supermarketShare: Math.trunc((Number(_sgParams.cdcJanSgd) + Number(_sgParams.cdcJunSgd)) / 2)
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

function checkReviewDue(now = new Date()) {
  return _kit.checkLawReviewDue(LAW_META, now);
}

function roundCents(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n === 0) return 0;
  return Number(_kit.roundMajorNumberToMinorBigInt(n, 2, 'HALF_UP')) / 100;
}

function toFixedMoneyString(value, fallback = 0) {
  const clamped = clampAmount(value, fallback);
  const minor = _kit.roundMajorNumberToMinorBigInt(clamped, 2, 'HALF_UP');
  return _kit.formatMinorToDecimalString(minor, 2, '.');
}

function minorToMajor(bigVal) {
  return _kit.toSafeIntegerOrThrow(bigVal) / 100;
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

function evaluateKit(input = {}, options = {}) {
  return _engine.evaluate(input, options);
}

function computeDiningBill(input = {}) {
  const chargeMode = ['plusplus', 'gst_only', 'nett'].includes(input.chargeMode) ? input.chargeMode : 'plusplus';
  const direction = input.direction === 'reverse' ? 'reverse' : 'forward';
  const pax = clampPax(input.pax);

  const res = _engine.evaluate(
    {
      chargeMode,
      billDirection: direction,
      billAmount: toFixedMoneyString(input.amount, 0),
      pax: String(pax),
      voucherOffset: toFixedMoneyString(input.voucherOffset, 0)
    },
    input.evaluationDate ? { evaluationDate: input.evaluationDate } : {}
  );
  if (!res.actionsAllowed) {
    throw new Error(`Dining bill calculation blocked: ${res.reason}`);
  }
  const out = res.snapshot.outputs;
  const highCount = Number(out.splitHighCount);
  const highVal = minorToMajor(out.splitHighCents);
  const lowVal = minorToMajor(out.splitLowCents);
  const split = Array.from({ length: pax }, (_, index) => (index < highCount ? highVal : lowVal));

  return {
    chargeMode,
    direction,
    base: minorToMajor(out.billBase),
    serviceCharge: minorToMajor(out.billSc),
    subtotalWithSc: minorToMajor(out.billSubWithSc),
    gst: minorToMajor(out.billGst),
    total: minorToMajor(out.billTotal),
    appliedOffset: minorToMajor(out.appliedOffset),
    payable: minorToMajor(out.payable),
    pax,
    perPax: minorToMajor(out.perPax),
    split,
    nominalPct: _kit.toSafeIntegerOrThrow(out.billNominalPctBps) / 100,
    effectivePct: _kit.toSafeIntegerOrThrow(out.billEffectivePctBps) / 100,
    ruleSetId: res.ruleSetId
  };
}

function computeGstConversion(input = {}) {
  const direction = input.direction === 'incl_to_excl' ? 'incl_to_excl' : 'excl_to_incl';
  const res = _engine.evaluate(
    {
      gstDirection: direction,
      gstAmount: toFixedMoneyString(input.amount, 0)
    },
    input.evaluationDate ? { evaluationDate: input.evaluationDate } : {}
  );
  if (!res.actionsAllowed) {
    throw new Error(`GST conversion blocked: ${res.reason}`);
  }
  const out = res.snapshot.outputs;
  return {
    direction,
    rate: GST_RATE,
    ratePct: Number(_sgParams.gstPct),
    exclusive: minorToMajor(out.gstExclusive),
    gst: minorToMajor(out.gstTax),
    inclusive: minorToMajor(out.gstInclusive),
    ruleSetId: res.ruleSetId
  };
}

function computeSupportTiers(input = {}) {
  const flatType = Object.hasOwn(USAVE_FY2026, input.flatType) ? input.flatType : '4';
  const incomeTier = input.incomeTier === 'over39k' ? 'over39k' : 'under39k';
  const avTier = ['le21k', '21to31k', 'gt31k'].includes(input.avTier) ? input.avTier : 'le21k';
  const isSingaporeCitizen = input.isSingaporeCitizen !== undefined ? Boolean(input.isSingaporeCitizen) : true;
  const age = input.age !== undefined ? String(Math.round(Number(input.age))) : '30';
  const propertiesOwned = input.propertiesOwned !== undefined ? String(Math.round(Number(input.propertiesOwned))) : '1';
  const assessableIncomeSgd = input.assessableIncomeSgd !== undefined
    ? toFixedMoneyString(input.assessableIncomeSgd, 30000)
    : (incomeTier === 'over39k' ? '40000.00' : '30000.00');
  const homeAnnualValueSgd = input.homeAnnualValueSgd !== undefined
    ? toFixedMoneyString(input.homeAnnualValueSgd, 15000)
    : (avTier === 'le21k' ? '15000.00' : avTier === '21to31k' ? '25000.00' : '35000.00');

  const res = _engine.evaluate(
    {
      flatType,
      isSingaporeCitizen,
      age,
      propertiesOwned,
      assessableIncomeSgd,
      homeAnnualValueSgd
    },
    input.evaluationDate ? { evaluationDate: input.evaluationDate } : {}
  );
  if (!res.actionsAllowed) {
    throw new Error(`Support tier calculation blocked: ${res.reason}`);
  }
  const out = res.snapshot.outputs;
  return {
    flatType,
    incomeTier,
    avTier,
    uSaveAnnual: _kit.toSafeIntegerOrThrow(out.uSaveAnnualSgd),
    uSaveQuarterlyAvg: minorToMajor(out.uSaveQuarterlyAvg),
    uSaveFy2025Max: _kit.toSafeIntegerOrThrow(out.uSaveFy2025MaxSgd),
    gstvEligible: Boolean(out.gstvEligible),
    gstvCash: _kit.toSafeIntegerOrThrow(out.gstvCashSgd),
    cdcJan: _kit.toSafeIntegerOrThrow(out.cdcJanSgd),
    cdcJun: _kit.toSafeIntegerOrThrow(out.cdcJunSgd),
    cdcTotal: _kit.toSafeIntegerOrThrow(out.cdcHouseholdSgd),
    totalHouseholdEstimate: _kit.toSafeIntegerOrThrow(out.totalHouseholdEstimateSgd),
    ruleSetId: res.ruleSetId
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    GST_RATE,
    SERVICE_CHARGE_RATE,
    PLUS_PLUS_MULTIPLIER,
    USAVE_FY2026,
    CDC_VOUCHERS_2026,
    DEFAULT_STATE,
    checkReviewDue,
    roundCents,
    normalizeState,
    evaluateKit,
    computeDiningBill,
    computeGstConversion,
    computeSupportTiers
  };
}
