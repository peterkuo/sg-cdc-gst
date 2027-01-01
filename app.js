'use strict';

const el = id => document.getElementById(id);
const storageKey = 'sg-cdc-gst.language';
const stateKey = 'sg-cdc-gst.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeState(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return normalizeState(parsed);
  } catch {
    return normalizeState(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

function formatSgd(amount, decimals = 2) {
  const n = Number(amount) || 0;
  return 'S$' + n.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function splitText(res, plain = false) {
  const list = Array.isArray(res.split) && res.split.length ? res.split : [res.perPax];
  const first = list[0];
  const count = list.filter(value => value === first).length;
  const fmt = plain ? formatPlainSgd : formatSgd;
  return count === list.length
    ? fmt(first)
    : fmt(first) + ' × ' + count + ' + ' + fmt(list[count]) + ' × ' + (list.length - count);
}

function renderLawReviewBanner(t) {
  const banner = el('lawReviewBanner');
  if (!banner) return;
  const notice = typeof checkReviewDue === 'function' ? checkReviewDue() : { due: false };
  if (!notice.due) {
    banner.hidden = true;
    return;
  }
  banner.hidden = false;
  banner.textContent = (t.lawReviewDue || 'Rates from {year} passed review date {due}. Verify official sources.')
    .replace('{year}', String(LAW_META.taxYear))
    .replace('{due}', String(LAW_META.reviewDue));
}

function formatPlainSgd(amount, decimals = 2) {
  const n = Number(amount) || 0;
  return n.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'sg-cdc-gst', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const code = currentLang();
    const t = messages[code];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function renderTierTable(t) {
  const tbody = el('tierTableBody');
  if (!tbody) return;
  const rows = [
    { key: '1-2', label: t.flat12 },
    { key: '3', label: t.flat3 },
    { key: '4', label: t.flat4 },
    { key: '5', label: t.flat5 },
    { key: 'exec', label: t.flatExec }
  ];
  tbody.replaceChildren();
  for (const r of rows) {
    const info = USAVE_FY2026[r.key];
    const tr = document.createElement('tr');
    if (r.key === state.flatType) tr.className = 'active-row';
    const td1 = document.createElement('td');
    td1.textContent = r.label;
    const td2 = document.createElement('td');
    td2.textContent = formatSgd(info.annual, 0);
    const td3 = document.createElement('td');
    td3.textContent = formatSgd(info.annual / 4, 2);
    tr.append(td1, td2, td3);
    tbody.append(tr);
  }
}

function render() {
  const code = currentLang();
  const t = messages[code];
  renderLawReviewBanner(t);

  el('tabBill').setAttribute('aria-selected', String(state.activeTab === 'bill'));
  el('tabGst').setAttribute('aria-selected', String(state.activeTab === 'gst'));
  el('tabTiers').setAttribute('aria-selected', String(state.activeTab === 'tiers'));

  el('billPanel').hidden = state.activeTab !== 'bill';
  el('gstPanel').hidden = state.activeTab !== 'gst';
  el('tiersPanel').hidden = state.activeTab !== 'tiers';

  if (state.activeTab === 'bill') {
    const res = computeDiningBill({
      amount: state.billAmount,
      chargeMode: state.chargeMode,
      direction: state.billDirection,
      pax: state.pax,
      voucherOffset: state.voucherOffset
    });

    const pillText = res.chargeMode === 'plusplus'
      ? t.pillPlusPlus
      : res.chargeMode === 'gst_only'
        ? t.pillGstOnly
        : t.pillNett;
    el('statusPill').textContent = pillText;
    el('heroLabel').textContent = res.pax > 1
      ? t.heroBillPerPax.replace('{n}', String(res.pax))
      : t.heroBillSingle;
    el('heroValue').textContent = splitText(res);
    el('heroSub').textContent = res.appliedOffset > 0
      ? t.heroBillSubOffset
          .replace('{offset}', formatPlainSgd(res.appliedOffset))
          .replace('{total}', formatPlainSgd(res.total))
      : t.heroBillSub
          .replace('{total}', formatPlainSgd(res.total))
          .replace('{pct}', res.nominalPct.toFixed(1));

    el('billAmountLabel').textContent = state.billDirection === 'reverse'
      ? t.billAmountReverseLabel
      : t.billAmountLabel;

    el('bdBase').textContent = formatSgd(res.base);
    el('bdSc').textContent = formatSgd(res.serviceCharge);
    el('bdGst').textContent = formatSgd(res.gst);
    el('bdTotal').textContent = formatSgd(res.payable);

    for (const btn of document.querySelectorAll('[data-charge]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.charge === state.chargeMode));
    }
    for (const btn of document.querySelectorAll('[data-bill-dir]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.billDir === state.billDirection));
    }
    for (const btn of document.querySelectorAll('[data-bill-preset]')) {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.billPreset) === state.billAmount));
    }
    for (const btn of document.querySelectorAll('[data-pax-preset]')) {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.paxPreset) === state.pax));
    }
    for (const btn of document.querySelectorAll('[data-voucher-preset]')) {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.voucherPreset) === state.voucherOffset));
    }

    if (document.activeElement !== el('billAmount')) el('billAmount').value = String(state.billAmount);
    if (document.activeElement !== el('paxInput')) el('paxInput').value = String(state.pax);
    if (document.activeElement !== el('voucherInput')) el('voucherInput').value = String(state.voucherOffset);
  } else if (state.activeTab === 'gst') {
    const res = computeGstConversion({
      amount: state.gstAmount,
      direction: state.gstDirection
    });

    el('statusPill').textContent = t.pillGstRate;
    el('heroLabel').textContent = res.direction === 'excl_to_incl' ? t.heroGstIncl : t.heroGstExcl;
    el('heroValue').textContent = formatSgd(res.direction === 'excl_to_incl' ? res.inclusive : res.exclusive);
    el('heroSub').textContent = t.heroGstSub
      .replace('{gst}', formatPlainSgd(res.gst))
      .replace('{excl}', formatPlainSgd(res.exclusive))
      .replace('{incl}', formatPlainSgd(res.inclusive));

    el('gstAmountLabel').textContent = state.gstDirection === 'incl_to_excl'
      ? t.gstAmountInclLabel
      : t.gstAmountExclLabel;

    el('bdGstExcl').textContent = formatSgd(res.exclusive);
    el('bdGstTax').textContent = formatSgd(res.gst);
    el('bdGstIncl').textContent = formatSgd(res.inclusive);

    for (const btn of document.querySelectorAll('[data-gst-dir]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.gstDir === state.gstDirection));
    }
    for (const btn of document.querySelectorAll('[data-gst-preset]')) {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.gstPreset) === state.gstAmount));
    }
    if (document.activeElement !== el('gstAmount')) el('gstAmount').value = String(state.gstAmount);
  } else {
    const res = computeSupportTiers({
      flatType: state.flatType,
      incomeTier: state.incomeTier,
      avTier: state.avTier
    });
    const flatLabelMap = {
      '1-2': t.flat12,
      '3': t.flat3,
      '4': t.flat4,
      '5': t.flat5,
      'exec': t.flatExec,
      'private': t.flatPrivate
    };

    el('statusPill').textContent = flatLabelMap[state.flatType] || t.flat4;
    el('heroLabel').textContent = t.heroTiersLabel;
    el('heroValue').textContent = formatSgd(res.totalHouseholdEstimate, 0);
    el('heroSub').textContent = t.heroTiersSub
      .replace('{usave}', formatPlainSgd(res.uSaveAnnual, 0))
      .replace('{cash}', formatPlainSgd(res.gstvCash, 0))
      .replace('{cdc}', formatPlainSgd(res.cdcTotal, 0));

    el('tierUSaveAmt').textContent = formatSgd(res.uSaveAnnual, 0);
    el('tierUSaveDesc').textContent = res.uSaveAnnual > 0
      ? t.tierUSaveDetail
          .replace('{q}', formatPlainSgd(res.uSaveQuarterlyAvg, 2))
          .replace('{ap}', formatPlainSgd(res.uSaveFy2025Max, 0))
      : t.tierUSavePrivate;
    el('tierCashAmt').textContent = formatSgd(res.gstvCash, 0);
    el('tierCdcAmt').textContent = formatSgd(res.cdcTotal, 0);

    for (const btn of document.querySelectorAll('[data-flat]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.flat === state.flatType));
    }
    for (const btn of document.querySelectorAll('[data-income]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.income === state.incomeTier));
    }
    for (const btn of document.querySelectorAll('[data-av]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.av === state.avTier));
    }

    renderTierTable(t);
  }
}

// Mode tab switching
for (const btn of document.querySelectorAll('[data-tab]')) {
  btn.onclick = () => {
    state = normalizeState({ ...state, activeTab: btn.dataset.tab });
    saveState();
    render();
  };
}

// Bill split controls
for (const btn of document.querySelectorAll('[data-charge]')) {
  btn.onclick = () => {
    state = normalizeState({ ...state, chargeMode: btn.dataset.charge });
    saveState();
    render();
  };
}
for (const btn of document.querySelectorAll('[data-bill-dir]')) {
  btn.onclick = () => {
    state = normalizeState({ ...state, billDirection: btn.dataset.billDir });
    saveState();
    render();
  };
}
for (const btn of document.querySelectorAll('[data-bill-preset]')) {
  btn.onclick = () => {
    state = normalizeState({ ...state, billAmount: Number(btn.dataset.billPreset) });
    saveState();
    render();
  };
}
for (const btn of document.querySelectorAll('[data-pax-preset]')) {
  btn.onclick = () => {
    state = normalizeState({ ...state, pax: Number(btn.dataset.paxPreset) });
    saveState();
    render();
  };
}
for (const btn of document.querySelectorAll('[data-voucher-preset]')) {
  btn.onclick = () => {
    state = normalizeState({ ...state, voucherOffset: Number(btn.dataset.voucherPreset) });
    saveState();
    render();
  };
}

el('billDown').onclick = () => {
  state = normalizeState({ ...state, billAmount: Math.max(0, state.billAmount - 10) });
  saveState();
  render();
};
el('billUp').onclick = () => {
  state = normalizeState({ ...state, billAmount: state.billAmount + 10 });
  saveState();
  render();
};
el('billAmount').oninput = () => {
  const v = Number(el('billAmount').value);
  if (Number.isFinite(v) && v >= 0) {
    state = normalizeState({ ...state, billAmount: v });
    saveState();
    render();
  }
};
el('billAmount').onblur = () => { el('billAmount').value = String(state.billAmount); };

el('paxDown').onclick = () => {
  state = normalizeState({ ...state, pax: Math.max(1, state.pax - 1) });
  saveState();
  render();
};
el('paxUp').onclick = () => {
  state = normalizeState({ ...state, pax: Math.min(50, state.pax + 1) });
  saveState();
  render();
};
el('paxInput').oninput = () => {
  const v = Number(el('paxInput').value);
  if (Number.isFinite(v) && v >= 1) {
    state = normalizeState({ ...state, pax: v });
    saveState();
    render();
  }
};
el('paxInput').onblur = () => { el('paxInput').value = String(state.pax); };

el('voucherDown').onclick = () => {
  state = normalizeState({ ...state, voucherOffset: Math.max(0, state.voucherOffset - 5) });
  saveState();
  render();
};
el('voucherUp').onclick = () => {
  state = normalizeState({ ...state, voucherOffset: state.voucherOffset + 5 });
  saveState();
  render();
};
el('voucherInput').oninput = () => {
  const v = Number(el('voucherInput').value);
  if (Number.isFinite(v) && v >= 0) {
    state = normalizeState({ ...state, voucherOffset: v });
    saveState();
    render();
  }
};
el('voucherInput').onblur = () => { el('voucherInput').value = String(state.voucherOffset); };

// 9% GST controls
for (const btn of document.querySelectorAll('[data-gst-dir]')) {
  btn.onclick = () => {
    state = normalizeState({ ...state, gstDirection: btn.dataset.gstDir });
    saveState();
    render();
  };
}
for (const btn of document.querySelectorAll('[data-gst-preset]')) {
  btn.onclick = () => {
    state = normalizeState({ ...state, gstAmount: Number(btn.dataset.gstPreset) });
    saveState();
    render();
  };
}
el('gstDown').onclick = () => {
  state = normalizeState({ ...state, gstAmount: Math.max(0, state.gstAmount - 10) });
  saveState();
  render();
};
el('gstUp').onclick = () => {
  state = normalizeState({ ...state, gstAmount: state.gstAmount + 10 });
  saveState();
  render();
};
el('gstAmount').oninput = () => {
  const v = Number(el('gstAmount').value);
  if (Number.isFinite(v) && v >= 0) {
    state = normalizeState({ ...state, gstAmount: v });
    saveState();
    render();
  }
};
el('gstAmount').onblur = () => { el('gstAmount').value = String(state.gstAmount); };

// U-Save & GSTV controls
for (const btn of document.querySelectorAll('[data-flat]')) {
  btn.onclick = () => {
    state = normalizeState({ ...state, flatType: btn.dataset.flat });
    saveState();
    render();
  };
}
for (const btn of document.querySelectorAll('[data-income]')) {
  btn.onclick = () => {
    state = normalizeState({ ...state, incomeTier: btn.dataset.income });
    saveState();
    render();
  };
}
for (const btn of document.querySelectorAll('[data-av]')) {
  btn.onclick = () => {
    state = normalizeState({ ...state, avTier: btn.dataset.av });
    saveState();
    render();
  };
}

// Copy summary & Reset
el('copySummary').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  let text = '';
  if (state.activeTab === 'bill') {
    const res = computeDiningBill({
      amount: state.billAmount,
      chargeMode: state.chargeMode,
      direction: state.billDirection,
      pax: state.pax,
      voucherOffset: state.voucherOffset
    });
    const modeLabel = res.chargeMode === 'plusplus' ? t.pillPlusPlus : res.chargeMode === 'gst_only' ? t.pillGstOnly : t.pillNett;
    text = t.summaryBill
      .replace('{mode}', modeLabel)
      .replace('{base}', formatPlainSgd(res.base))
      .replace('{sc}', formatPlainSgd(res.serviceCharge))
      .replace('{gst}', formatPlainSgd(res.gst))
      .replace('{total}', formatPlainSgd(res.payable))
      .replace('{pax}', String(res.pax))
      .replace('{perPax}', splitText(res, true));
  } else if (state.activeTab === 'gst') {
    const res = computeGstConversion({
      amount: state.gstAmount,
      direction: state.gstDirection
    });
    const dirLabel = res.direction === 'excl_to_incl' ? t.gstDirExclToIncl : t.gstDirInclToExcl;
    text = t.summaryGst
      .replace('{dir}', dirLabel)
      .replace('{excl}', formatPlainSgd(res.exclusive))
      .replace('{gst}', formatPlainSgd(res.gst))
      .replace('{incl}', formatPlainSgd(res.inclusive));
  } else {
    const res = computeSupportTiers({
      flatType: state.flatType,
      incomeTier: state.incomeTier,
      avTier: state.avTier
    });
    const flatLabelMap = {
      '1-2': t.flat12, '3': t.flat3, '4': t.flat4,
      '5': t.flat5, 'exec': t.flatExec, 'private': t.flatPrivate
    };
    text = t.summaryTiers
      .replace('{flat}', flatLabelMap[state.flatType] || t.flat4)
      .replace('{usave}', formatPlainSgd(res.uSaveAnnual, 0))
      .replace('{cash}', formatPlainSgd(res.gstvCash, 0))
      .replace('{cdc}', formatPlainSgd(res.cdcTotal, 0))
      .replace('{total}', formatPlainSgd(res.totalHouseholdEstimate, 0));
  }

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t.copied : t.copyFallback);
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeState(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeState(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
