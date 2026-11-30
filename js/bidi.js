/**
 * Bidirectional text detection, Unicode marks, and conversion.
 */

const Bidi = (() => {
  const MARKS = {
    none: { open: '', close: '', label: 'بدون علامات' },
    lrm: { open: '\u200E', close: '', label: 'LRM' },
    rlm: { open: '\u200F', close: '', label: 'RLM' },
    lre: { open: '\u202A', close: '\u202C', label: 'LRE … PDF' },
    rle: { open: '\u202B', close: '\u202C', label: 'RLE … PDF' },
    lro: { open: '\u202D', close: '\u202C', label: 'LRO … PDF' },
    rlo: { open: '\u202E', close: '\u202C', label: 'RLO … PDF' },
    lri: { open: '\u2066', close: '\u2069', label: 'LRI … PDI' },
    rli: { open: '\u2067', close: '\u2069', label: 'RLI … PDI' },
    fsi: { open: '\u2068', close: '\u2069', label: 'FSI … PDI' },
  };

  const STRIP_MARKS =
    /[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

  /** Strong LTR letters / numbers that establish direction */
  const LTR_CHAR =
    /[A-Za-z\u00C0-\u024F\u1E00-\u1EFF0-9]/;
  /** Arabic, Hebrew, Syriac, Thaana, Arabic Supplement… */
  const RTL_CHAR =
    /[\u0590-\u05FF\u0600-\u06FF\u0700-\u074F\u0750-\u077F\u08A0-\u08FF\uFB1D-\uFB4F\uFB50-\uFDFF\uFE70-\uFEFF]/;
  const LTR_RE = new RegExp(LTR_CHAR.source, 'g');
  const RTL_RE = new RegExp(RTL_CHAR.source, 'g');

  function stripMarks(text) {
    return String(text ?? '').replace(STRIP_MARKS, '');
  }

  function analyze(text) {
    const clean = stripMarks(text);
    const ltr = (clean.match(LTR_RE) || []).length;
    const rtl = (clean.match(RTL_RE) || []).length;
    const total = [...clean].length;
    const neutral = Math.max(0, total - ltr - rtl);
    let detected = 'neutral';
    if (rtl > ltr) detected = 'rtl';
    else if (ltr > rtl) detected = 'ltr';
    else if (rtl > 0) detected = 'rtl';
    else if (ltr > 0) detected = 'ltr';
    return { ltr, rtl, neutral, total, detected };
  }

  function firstStrongDirection(text) {
    for (const ch of stripMarks(text)) {
      if (RTL_CHAR.test(ch)) return 'rtl';
      if (LTR_CHAR.test(ch)) return 'ltr';
    }
    return 'neutral';
  }

  function resolveDirection(target, text) {
    if (target === 'ltr' || target === 'rtl') return target;
    const first = firstStrongDirection(text);
    if (first !== 'neutral') return first;
    const detected = analyze(text).detected;
    return detected === 'neutral' ? 'ltr' : detected;
  }

  function reverseString(text) {
    return [...text].reverse().join('');
  }

  /**
   * Isolate LTR/RTL runs for paste targets (chat, Word, etc.).
   * Skips Markdown structure so headings/lists/fences stay intact.
   */
  function isolateMixedRuns(text, baseDir) {
    if (!text) return text;
    const isolateLtr = baseDir === 'rtl';
    const open = isolateLtr ? '\u2066' : '\u2067'; // LRI or RLI
    const close = '\u2069'; // PDI

    const fences = [];
    let protectedText = text.replace(/```[\s\S]*?```/g, (m) => {
      fences.push(m);
      return `\u0000FENCE${fences.length - 1}\u0000`;
    });

    const inlines = [];
    protectedText = protectedText.replace(/`[^`\n]+`/g, (m) => {
      inlines.push(m);
      return `\u0000INLINE${inlines.length - 1}\u0000`;
    });

    const lines = protectedText.split('\n');
    const out = lines.map((line) => {
      // Leave structural markdown lines mostly alone except inline code tokens
      if (/^\s{0,3}(#{1,6}\s|[-*+]\s|\d+[.)]\s|>\s|---+$|\*\*\*+$)/.test(line)) {
        return line.replace(/\u0000INLINE(\d+)\u0000/g, (_, i) => {
          return `${'\u2066'}${inlines[Number(i)]}${'\u2069'}`;
        });
      }

      const runRe = isolateLtr
        ? /[A-Za-z][A-Za-z0-9 ._/\-:#@+?=|&%*]*/
        : /[\u0590-\u08FF\uFB1D-\uFEFF]+(?:\s+[\u0590-\u08FF\uFB1D-\uFEFF]+)*/;

      let next = line.replace(runRe, (run) => {
        if (run.trim().length < 2) return run;
        return `${open}${run}${close}`;
      });

      next = next.replace(/\u0000INLINE(\d+)\u0000/g, (_, i) => {
        return `${'\u2066'}${inlines[Number(i)]}${'\u2069'}`;
      });
      return next;
    });

    protectedText = out.join('\n');
    protectedText = protectedText.replace(/\u0000FENCE(\d+)\u0000/g, (_, i) => {
      // Keep fences unmarked in structure; wrap only for LTR paste clarity
      return fences[Number(i)];
    });

    return protectedText;
  }

  function wrapMarks(text, markKey, perLine) {
    const mark = MARKS[markKey] || MARKS.none;
    if (!mark.open && !mark.close) return text;

    if (perLine) {
      return text
        .split('\n')
        .map((line) => {
          if (!line.trim()) return line;
          return `${mark.open}${line}${mark.close}`;
        })
        .join('\n');
    }
    return `${mark.open}${text}${mark.close}`;
  }

  /**
   * @param {string} input
   * @param {{
   *   mode: 'auto' | 'force-reverse',
   *   target: 'ltr' | 'rtl' | 'auto',
   *   marks: keyof typeof MARKS,
   *   perLine: boolean,
   *   isolateMixed: boolean
   * }} options
   */
  function convert(input, options) {
    const raw = String(input ?? '');
    const cleaned = stripMarks(raw);
    const stats = analyze(cleaned);
    const direction = resolveDirection(options.target, cleaned);

    let body = cleaned;
    if (options.mode === 'force-reverse') {
      body = perLineReverse(body);
    }

    // Preview always uses clean Markdown (no Unicode isolates)
    const previewSource = body;

    let forCopy = body;
    if (options.isolateMixed) {
      forCopy = isolateMixedRuns(forCopy, direction);
    }

    const output = wrapMarks(forCopy, options.marks, options.perLine);

    return {
      output,
      direction,
      stats,
      previewSource,
    };
  }

  function perLineReverse(text) {
    return text
      .split('\n')
      .map((line) => reverseString(line))
      .join('\n');
  }

  return {
    MARKS,
    stripMarks,
    analyze,
    firstStrongDirection,
    resolveDirection,
    convert,
  };
})();

window.Bidi = Bidi;
