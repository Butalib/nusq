/**
 * Entry for نسق. Wires the page and leaves each behavior in js/ui.
 */

import { I18n, Seo } from './services/index.js';
import { installChrome } from './ui/chrome.js';
import { installExportActions } from './ui/export-actions.js';
import { installPairHighlight } from './ui/pair-highlight.js';
import { installSplitter } from './ui/splitter.js';
import { installStorage } from './ui/storage.js';
import { installTheme } from './ui/theme.js';
import { installWorkspace } from './ui/workspace.js';

const $ = (id) => document.getElementById(id);

const els = {
  input: $('inputText'),
  output: $('outputText'),
  preview: $('formattedPreview'),
  modeGroup: $('modeGroup'),
  targetGroup: $('targetGroup'),
  marksSelect: $('marksSelect'),
  perLine: $('perLine'),
  isolateMixed: $('isolateMixed'),
  softFormat: $('softFormat'),
  viewTabs: $('viewTabs'),
  rawPanel: $('rawPanel'),
  previewPanel: $('previewPanel'),
  btnClear: $('btnClear'),
  btnCopy: $('btnCopy'),
  btnSave: $('btnSave'),
  btnSwap: $('btnSwap'),
  btnFormat: $('btnFormat'),
  formatMenu: $('formatMenu'),
  formatPicker: $('formatPicker'),
  formatLabel: $('formatLabel'),
  btnLang: $('btnLang'),
  btnTheme: $('btnTheme'),
  btnBackTop: $('btnBackTop'),
  toast: $('toast'),
  statLtr: $('statLtr'),
  statRtl: $('statRtl'),
  statNeutral: $('statNeutral'),
  statDetected: $('statDetected'),
  statChars: $('statChars'),
  outputDirBadge: $('outputDirBadge'),
  workspace: $('workspace'),
  splitter: $('workspaceSplitter'),
  inputMirror: $('inputMirror'),
  outputMirror: $('outputMirror'),
};

const state = {
  mode: 'auto',
  target: 'rtl',
  view: 'preview',
  locale: 'ar',
  theme: 'system',
  previewDirty: false,
  exportFormat: 'md',
  split: 0.5,
};

const ctx = { els, state, seo: Seo };

installTheme(ctx);
installSplitter(ctx);
installExportActions(ctx);
installWorkspace(ctx);
installPairHighlight(ctx);
installChrome(ctx);
installStorage(ctx);

function bindSegmented(group, onChange) {
  group.addEventListener('click', (event) => {
    const button = event.target.closest('[data-value]');
    if (!button || !group.contains(button)) return;
    onChange(button.dataset.value);
  });
}

function init() {
  ctx.restore();
  ctx.applyTheme();
  ctx.bindSystemThemeListener();
  I18n.setLocale(state.locale);
  I18n.apply(document);
  Seo.sync();
  ctx.syncLangQuery();
  ctx.initMarksSelect();

  if (els.marksSelect.dataset.pending) {
    els.marksSelect.value = els.marksSelect.dataset.pending;
    delete els.marksSelect.dataset.pending;
  }

  ctx.setSegmentedActive(els.modeGroup, state.mode);
  ctx.setSegmentedActive(els.targetGroup, state.target);
  ctx.setView(state.view);

  const recomputeFromInput = () => {
    state.previewDirty = false;
    ctx.refresh();
  };

  bindSegmented(els.modeGroup, (value) => {
    state.mode = value;
    ctx.setSegmentedActive(els.modeGroup, value);
    recomputeFromInput();
  });

  bindSegmented(els.targetGroup, (value) => {
    state.target = value;
    ctx.setSegmentedActive(els.targetGroup, value);
    recomputeFromInput();
  });

  bindSegmented(els.viewTabs, (value) => {
    ctx.setView(value);
    ctx.persist();
  });

  els.input.addEventListener('input', recomputeFromInput);
  els.marksSelect.addEventListener('change', recomputeFromInput);
  els.perLine.addEventListener('change', recomputeFromInput);
  els.isolateMixed.addEventListener('change', recomputeFromInput);
  els.softFormat?.addEventListener('change', recomputeFromInput);

  els.btnClear.addEventListener('click', ctx.clearAll);
  els.btnCopy.addEventListener('click', ctx.copyOutput);
  ctx.bindFormatPicker();
  els.btnSave?.addEventListener('click', () => {
    void ctx.saveFile();
  });
  els.btnSwap.addEventListener('click', ctx.swapPanels);
  els.btnLang.addEventListener('click', ctx.toggleLocale);
  els.btnTheme?.addEventListener('click', ctx.toggleTheme);
  ctx.bindEditablePreview();
  ctx.bindBackTop();
  ctx.bindWorkspaceSplitter();
  ctx.bindPairHighlight();

  const yearEl = $('footerYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  ctx.refresh();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
