/**
 * Draggable divider between the input and output panels.
 */

const SPLIT_MIN = 0.22;
const SPLIT_MAX = 0.78;
const SPLIT_DEFAULT = 0.5;

export function clampSplit(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) return SPLIT_DEFAULT;
  return Math.min(SPLIT_MAX, Math.max(SPLIT_MIN, value));
}

export function installSplitter(ctx) {
  ctx.clampSplit = clampSplit;

  function workspaceIsRtl() {
    return getComputedStyle(ctx.els.workspace).direction === 'rtl';
  }

  function panelsAreStacked() {
    return getComputedStyle(ctx.els.splitter).display === 'none';
  }

  function splitFromClientX(clientX) {
    const rect = ctx.els.workspace.getBoundingClientRect();
    const grip = ctx.els.splitter.getBoundingClientRect();
    const track = rect.width - grip.width;
    if (track <= 0) return ctx.state.split;
    const fromStart = workspaceIsRtl() ? rect.right - clientX : clientX - rect.left;
    return clampSplit((fromStart - grip.width / 2) / track);
  }

  function applySplit(ratio) {
    const split = clampSplit(ratio);
    ctx.state.split = split;
    ctx.els.workspace.style.setProperty('--split-a', `${split}fr`);
    ctx.els.workspace.style.setProperty('--split-b', `${1 - split}fr`);
    ctx.els.splitter?.setAttribute('aria-valuenow', String(Math.round(split * 100)));
  }

  function resetSplit() {
    applySplit(SPLIT_DEFAULT);
    ctx.persist();
  }

  function splitAfterKey(key, step) {
    if (key === 'Home') return SPLIT_MIN;
    if (key === 'End') return SPLIT_MAX;
    const growsStart = workspaceIsRtl() ? key === 'ArrowLeft' : key === 'ArrowRight';
    return ctx.state.split + (growsStart ? step : -step);
  }

  function onSplitterKey(event) {
    if (panelsAreStacked()) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      resetSplit();
      return;
    }
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    applySplit(splitAfterKey(event.key, event.shiftKey ? 0.08 : 0.03));
    ctx.persist();
  }

  function beginSplitDrag(event) {
    if (event.button !== 0 || panelsAreStacked()) return;
    ctx.els.splitter.classList.add('is-dragging');
    document.body.classList.add('is-resizing-split');
    applySplit(splitFromClientX(event.clientX));
    try {
      ctx.els.splitter.setPointerCapture(event.pointerId);
    } catch {
      /* pointer already released */
    }
    event.preventDefault();
  }

  function moveSplitDrag(event) {
    if (!ctx.els.splitter.classList.contains('is-dragging')) return;
    applySplit(splitFromClientX(event.clientX));
  }

  function endSplitDrag(event) {
    if (!ctx.els.splitter.classList.contains('is-dragging')) return;
    ctx.els.splitter.classList.remove('is-dragging');
    document.body.classList.remove('is-resizing-split');
    if (ctx.els.splitter.hasPointerCapture(event.pointerId)) {
      ctx.els.splitter.releasePointerCapture(event.pointerId);
    }
    ctx.persist();
  }

  ctx.bindWorkspaceSplitter = function bindWorkspaceSplitter() {
    const splitter = ctx.els.splitter;
    if (!splitter || !ctx.els.workspace) return;
    applySplit(ctx.state.split);
    splitter.addEventListener('pointerdown', beginSplitDrag);
    splitter.addEventListener('pointermove', moveSplitDrag);
    splitter.addEventListener('pointerup', endSplitDrag);
    splitter.addEventListener('pointercancel', endSplitDrag);
    splitter.addEventListener('dblclick', resetSplit);
    splitter.addEventListener('keydown', onSplitterKey);
  };
}
