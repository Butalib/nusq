/**
 * Copy, save, format menu, and moving the output back into the input.
 */

import { Bidi, I18n, NusqExport } from '../services/index.js';

export const EXPORT_FORMATS = new Set(['md', 'txt', 'pdf', 'docx']);

export function installExportActions(ctx) {
  ctx.exportFormats = EXPORT_FORMATS;

  ctx.clearAll = function clearAll() {
    ctx.els.input.value = '';
    ctx.state.previewDirty = false;
    ctx.refresh();
    ctx.els.input.focus();
    ctx.showToast(I18n.t('toastCleared'));
  };

  ctx.copyOutput = async function copyOutput() {
    const text = ctx.els.output.value;
    if (!text) {
      ctx.showToast(I18n.t('toastEmptyCopy'));
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      ctx.showToast(I18n.t('toastCopied'));
    } catch {
      ctx.els.output.focus();
      ctx.els.output.select();
      document.execCommand('copy');
      ctx.showToast(I18n.t('toastCopied'));
    }
  };

  ctx.saveFile = async function saveFile() {
    const format = ctx.state.exportFormat;
    const text = ctx.els.output.value;
    if (!text) {
      ctx.showToast(I18n.t('toastEmptySave'));
      return;
    }
    try {
      const saved = await exportByFormat(ctx, format, text);
      if (saved === false) return;
      ctx.showToast(I18n.t('toastSaved'));
    } catch {
      ctx.showToast(I18n.t('toastExportFailed'));
    }
  };

  ctx.swapPanels = function swapPanels() {
    ctx.els.input.value = Bidi.stripMarks(ctx.els.output.value);
    ctx.refresh();
    ctx.showToast(I18n.t('toastSwapped'));
  };

  ctx.bindFormatPicker = function bindFormatPicker() {
    if (!ctx.els.btnFormat || !ctx.els.formatMenu) return;
    ctx.els.btnFormat.addEventListener('click', (event) => {
      event.stopPropagation();
      setFormatMenuOpen(ctx, ctx.els.formatMenu.hidden);
    });
    ctx.els.formatMenu.addEventListener('click', (event) => chooseFormat(ctx, event));
    document.addEventListener('click', (event) => {
      if (!ctx.els.formatPicker?.contains(event.target)) setFormatMenuOpen(ctx, false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') setFormatMenuOpen(ctx, false);
    });
    syncFormatUI(ctx);
  };
}

function outputDir(ctx) {
  const badge = ctx.els.outputDirBadge?.textContent?.trim().toLowerCase();
  if (badge === 'ltr' || badge === 'rtl') return badge;
  return ctx.state.target === 'ltr' ? 'ltr' : 'rtl';
}

async function exportByFormat(ctx, format, text) {
  if (format === 'txt') return NusqExport.exportTxt(text);
  if (format === 'md') return NusqExport.exportMd(text);
  if (format === 'pdf') return NusqExport.exportPdf(ctx.els.preview, outputDir(ctx), text);
  if (format === 'docx') return NusqExport.exportDocx(text, outputDir(ctx));
  return false;
}

function setFormatMenuOpen(ctx, open) {
  if (!ctx.els.formatMenu || !ctx.els.btnFormat) return;
  ctx.els.formatMenu.hidden = !open;
  ctx.els.btnFormat.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function syncFormatUI(ctx) {
  if (ctx.els.formatLabel) ctx.els.formatLabel.textContent = ctx.state.exportFormat;
  ctx.els.formatMenu?.querySelectorAll('[data-format]').forEach((item) => {
    item.setAttribute(
      'aria-selected',
      item.dataset.format === ctx.state.exportFormat ? 'true' : 'false'
    );
  });
}

function chooseFormat(ctx, event) {
  const item = event.target.closest('[data-format]');
  if (!item || !ctx.els.formatMenu.contains(item)) return;
  if (!EXPORT_FORMATS.has(item.dataset.format)) return;
  ctx.state.exportFormat = item.dataset.format;
  syncFormatUI(ctx);
  ctx.persist();
  setFormatMenuOpen(ctx, false);
}
