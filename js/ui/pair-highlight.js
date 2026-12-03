/**
 * Highlight the same word in the opposite panel.
 */

import {
  bodyOf,
  cleanIndexToRaw,
  countBefore,
  isWholeWord,
  locate,
  needleOf,
  reverseRange,
  spanFromCaret,
} from './pair-text.js';

export function installPairHighlight(ctx) {
  let pairFrame = 0;

  function collectText(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (node.parentElement?.closest('.md-empty')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const parts = [];
    let full = '';
    while (walker.nextNode()) {
      parts.push({ node: walker.currentNode, start: full.length });
      full += walker.currentNode.nodeValue;
    }
    return { full, parts };
  }

  function offsetInParts(parts, node, offset) {
    if (!node) return null;
    if (node.nodeType !== Node.TEXT_NODE) {
      const child = node.childNodes[Math.max(0, offset - 1)] || node.childNodes[offset];
      if (!child) return null;
      const atEnd = offset >= node.childNodes.length;
      return offsetInParts(parts, child, atEnd ? child.textContent.length : 0);
    }
    const part = parts.find((item) => item.node === node);
    if (!part) return null;
    return part.start + offset;
  }

  function rangeFromParts(parts, start, end) {
    let from = null;
    let to = null;
    for (const part of parts) {
      const partEnd = part.start + part.node.nodeValue.length;
      if (!from && start >= part.start && start <= partEnd) {
        from = { node: part.node, offset: start - part.start };
      }
      if (end >= part.start && end <= partEnd) {
        to = { node: part.node, offset: end - part.start };
      }
    }
    if (!from || !to) return null;
    const range = document.createRange();
    range.setStart(from.node, from.offset);
    range.setEnd(to.node, to.offset);
    return range;
  }

  function scrollRangeInto(container, range) {
    if (!container || container.offsetParent === null) return;
    const box = container.getBoundingClientRect();
    const hit = range.getBoundingClientRect();
    if (!hit.height && !hit.width) return;
    if (hit.top < box.top) container.scrollTop -= box.top - hit.top + 12;
    else if (hit.bottom > box.bottom) container.scrollTop += hit.bottom - box.bottom + 12;
  }

  function paintPreviewRange(range) {
    if (!window.CSS?.highlights || typeof Highlight !== 'function') return;
    if (!range) {
      CSS.highlights.delete('pair');
      return;
    }
    CSS.highlights.set('pair', new Highlight(range));
    scrollRangeInto(ctx.els.preview, range);
  }

  function alignMirror(textarea, mirror) {
    if (!textarea || !mirror) return;
    const style = getComputedStyle(textarea);
    const bar = Math.max(0, textarea.offsetWidth - textarea.clientWidth);
    const rtl = style.direction === 'rtl';
    const left = parseFloat(style.paddingLeft) || 0;
    const right = parseFloat(style.paddingRight) || 0;
    mirror.style.font = style.font;
    mirror.style.lineHeight = style.lineHeight;
    mirror.style.letterSpacing = style.letterSpacing;
    mirror.style.paddingTop = style.paddingTop;
    mirror.style.paddingBottom = style.paddingBottom;
    mirror.style.paddingLeft = `${left + (rtl ? bar : 0)}px`;
    mirror.style.paddingRight = `${right + (rtl ? 0 : bar)}px`;
    mirror.dir = textarea.dir || style.direction || 'ltr';
  }

  function revealTextarea(textarea, index) {
    const lineHeight = parseFloat(getComputedStyle(textarea).lineHeight) || 28;
    const line = textarea.value.slice(0, index).split('\n').length - 1;
    const top = line * lineHeight;
    const bottom = top + lineHeight;
    if (top < textarea.scrollTop) textarea.scrollTop = Math.max(0, top - 12);
    else if (bottom > textarea.scrollTop + textarea.clientHeight) {
      textarea.scrollTop = bottom - textarea.clientHeight + 12;
    }
  }

  function paintMirror(textarea, mirror, start, end) {
    if (!mirror) return;
    alignMirror(textarea, mirror);
    mirror.replaceChildren();
    if (start == null || end == null || start === end) return;
    const value = textarea.value;
    const mark = document.createElement('mark');
    mark.textContent = value.slice(start, end);
    mirror.append(value.slice(0, start), mark, value.slice(end));
    revealTextarea(textarea, start);
    mirror.scrollTop = textarea.scrollTop;
    mirror.scrollLeft = textarea.scrollLeft;
  }

  function clearMirror(mirror) {
    if (mirror) mirror.replaceChildren();
  }

  function syncMirrorScroll(textarea, mirror) {
    if (!mirror) return;
    mirror.scrollTop = textarea.scrollTop;
    mirror.scrollLeft = textarea.scrollLeft;
  }

  function showNeedle(root, needle, occurrence, wholeWord) {
    if (!root || !needle) {
      paintPreviewRange(null);
      return;
    }
    const collected = collectText(root);
    const hit =
      locate(collected.full, needle, occurrence, wholeWord) ||
      locate(collected.full, needle, 0, wholeWord);
    paintPreviewRange(hit ? rangeFromParts(collected.parts, hit.start, hit.end) : null);
  }

  function showNeedleInOutput(needle, occurrence, wholeWord) {
    if (!ctx.els.output || !needle) {
      clearMirror(ctx.els.outputMirror);
      return;
    }
    const hit =
      locate(ctx.els.output.value, needle, occurrence, wholeWord) ||
      locate(ctx.els.output.value, needle, 0, false);
    if (!hit) {
      clearMirror(ctx.els.outputMirror);
      return;
    }
    paintMirror(ctx.els.output, ctx.els.outputMirror, hit.start, hit.end);
  }

  function showNeedleInInput(needle, occurrence, wholeWord) {
    const mapped = bodyOf(ctx.els.input.value, ctx.state.mode);
    const hit =
      locate(mapped.body, needle, occurrence, wholeWord) ||
      locate(mapped.body, needle, 0, wholeWord);
    if (!hit) {
      clearMirror(ctx.els.inputMirror);
      return;
    }
    const source =
      ctx.state.mode === 'force-reverse' ? reverseRange(mapped.body, hit.start, hit.end) : hit;
    const rawStart = cleanIndexToRaw(mapped.toClean, source.start);
    const rawEnd = cleanIndexToRaw(mapped.toClean, source.end);
    paintMirror(ctx.els.input, ctx.els.inputMirror, rawStart, rawEnd);
  }

  function mirrorInputSelection() {
    const picked = spanFromCaret(
      ctx.els.input.value,
      ctx.els.input.selectionStart,
      ctx.els.input.selectionEnd
    );
    clearMirror(ctx.els.inputMirror);
    if (!picked) {
      paintPreviewRange(null);
      clearMirror(ctx.els.outputMirror);
      return;
    }
    const mapped = bodyOf(ctx.els.input.value, ctx.state.mode);
    let start = mapped.toClean[picked.start];
    let end = mapped.toClean[picked.end];
    if (ctx.state.mode === 'force-reverse') {
      const flipped = reverseRange(mapped.text, start, end);
      start = flipped.start;
      end = flipped.end;
    }
    const needle = needleOf(mapped.body, start, end);
    const wholeWord = isWholeWord(mapped.body, start, end);
    const occurrence = countBefore(mapped.body, needle, start, wholeWord);
    showNeedle(ctx.els.preview, needle, occurrence, wholeWord);
    showNeedleInOutput(needle, occurrence, wholeWord);
  }

  function mirrorPreviewSelection() {
    const selection = document.getSelection();
    if (!selection?.rangeCount || !ctx.els.preview.contains(selection.anchorNode)) return;
    const collected = collectText(ctx.els.preview);
    const anchor = offsetInParts(collected.parts, selection.anchorNode, selection.anchorOffset);
    const focus = offsetInParts(collected.parts, selection.focusNode, selection.focusOffset);
    if (anchor == null || focus == null) return;
    const picked = spanFromCaret(collected.full, anchor, focus);
    paintPreviewRange(null);
    clearMirror(ctx.els.outputMirror);
    if (!picked) {
      clearMirror(ctx.els.inputMirror);
      return;
    }
    const needle = needleOf(collected.full, picked.start, picked.end);
    const wholeWord = isWholeWord(collected.full, picked.start, picked.end);
    const occurrence = countBefore(collected.full, needle, picked.start, wholeWord);
    showNeedleInInput(needle, occurrence, wholeWord);
  }

  function mirrorOutputSelection() {
    const picked = spanFromCaret(
      ctx.els.output.value,
      ctx.els.output.selectionStart,
      ctx.els.output.selectionEnd
    );
    clearMirror(ctx.els.outputMirror);
    paintPreviewRange(null);
    if (!picked) {
      clearMirror(ctx.els.inputMirror);
      return;
    }
    const needle = needleOf(ctx.els.output.value, picked.start, picked.end);
    const wholeWord = isWholeWord(ctx.els.output.value, picked.start, picked.end);
    const occurrence = countBefore(ctx.els.output.value, needle, picked.start, wholeWord);
    showNeedleInInput(needle, occurrence, wholeWord);
  }

  function syncPairHighlight() {
    const active = document.activeElement;
    if (active === ctx.els.input) {
      mirrorInputSelection();
      return;
    }
    if (active === ctx.els.output) {
      mirrorOutputSelection();
      return;
    }
    const selection = document.getSelection();
    if (selection && ctx.els.preview?.contains(selection.anchorNode)) {
      mirrorPreviewSelection();
      return;
    }
    paintPreviewRange(null);
    clearMirror(ctx.els.inputMirror);
    clearMirror(ctx.els.outputMirror);
  }

  ctx.schedulePairSync = function schedulePairSync() {
    cancelAnimationFrame(pairFrame);
    pairFrame = requestAnimationFrame(syncPairHighlight);
  };

  ctx.bindPairHighlight = function bindPairHighlight() {
    document.addEventListener('selectionchange', ctx.schedulePairSync);
    ctx.els.input.addEventListener('scroll', () => {
      syncMirrorScroll(ctx.els.input, ctx.els.inputMirror);
    });
    ctx.els.output.addEventListener('scroll', () => {
      syncMirrorScroll(ctx.els.output, ctx.els.outputMirror);
    });
    window.addEventListener('resize', ctx.schedulePairSync);
  };
}
