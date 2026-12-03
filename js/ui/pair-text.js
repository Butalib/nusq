/**
 * Map a selected word between the raw input and the converted body.
 */

const PAIR_MARK = /[\u200E\u200F\u202A-\u202E\u2066-\u2069]/;

export function isWordChar(ch) {
  return Boolean(ch) && !/[\s.,،;؛:!?؟()[\]{}"'«»…\\/]/.test(ch);
}

export function wordRangeAt(text, index) {
  let cursor = index;
  if (cursor > 0 && !isWordChar(text[cursor])) cursor -= 1;
  if (!isWordChar(text[cursor])) return null;
  let start = cursor;
  let end = cursor + 1;
  while (start > 0 && isWordChar(text[start - 1])) start -= 1;
  while (end < text.length && isWordChar(text[end])) end += 1;
  return { start, end };
}

export function isWholeWord(text, start, end) {
  const before = start === 0 || !isWordChar(text[start - 1]);
  const after = end >= text.length || !isWordChar(text[end]);
  return before && after;
}

export function stripWithMap(raw) {
  let text = '';
  const toClean = new Array(raw.length + 1);
  for (let i = 0; i < raw.length; i += 1) {
    toClean[i] = text.length;
    if (!PAIR_MARK.test(raw[i])) text += raw[i];
  }
  toClean[raw.length] = text.length;
  return { text, toClean };
}

function reverseLines(text) {
  return text
    .split('\n')
    .map((line) => [...line].reverse().join(''))
    .join('\n');
}

function reverseCaret(text, index) {
  let lineStart = 0;
  while (lineStart <= text.length) {
    const newline = text.indexOf('\n', lineStart);
    const lineEnd = newline === -1 ? text.length : newline;
    if (index <= lineEnd) return lineStart + (lineEnd - index);
    lineStart = lineEnd + 1;
    if (newline === -1) break;
  }
  return text.length;
}

export function reverseRange(text, start, end) {
  const from = reverseCaret(text, start);
  const to = reverseCaret(text, end);
  return { start: Math.min(from, to), end: Math.max(from, to) };
}

export function cleanIndexToRaw(toClean, cleanIndex) {
  for (let i = 0; i < toClean.length; i += 1) {
    if (toClean[i] >= cleanIndex) return i;
  }
  return Math.max(0, toClean.length - 1);
}

export function bodyOf(raw, mode) {
  const cleaned = stripWithMap(raw);
  if (mode !== 'force-reverse') return { ...cleaned, body: cleaned.text };
  return { ...cleaned, body: reverseLines(cleaned.text) };
}

export function locate(text, needle, occurrence, wholeWord) {
  if (!needle) return null;
  let from = 0;
  let seen = 0;
  while (from <= text.length) {
    const at = text.indexOf(needle, from);
    if (at < 0) return null;
    const fits = !wholeWord || isWholeWord(text, at, at + needle.length);
    if (fits && seen === occurrence) return { start: at, end: at + needle.length };
    if (fits) seen += 1;
    from = at + Math.max(needle.length, 1);
  }
  return null;
}

export function countBefore(text, needle, start, wholeWord) {
  let count = 0;
  let from = 0;
  while (from < start) {
    const at = text.indexOf(needle, from);
    if (at < 0 || at >= start) break;
    if (!wholeWord || isWholeWord(text, at, at + needle.length)) count += 1;
    from = at + Math.max(needle.length, 1);
  }
  return count;
}

export function spanFromCaret(text, start, end) {
  if (start === end) return wordRangeAt(text, start);
  const from = Math.min(start, end);
  const to = Math.max(start, end);
  if (!text.slice(from, to).trim() || to - from > 200) return null;
  return { start: from, end: to };
}

export function needleOf(text, start, end) {
  const slice = text.slice(start, end).replace(/[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, '');
  if (!slice.trim() || slice.trim().length > 200) return '';
  return slice;
}
