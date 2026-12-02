/**
 * Soft-format plain (non-Markdown) text into light Markdown for preview only.
 */

const PlainText = (() => {
  const MD_SIGNAL =
    /(^|\n)\s{0,3}(#{1,6}\s|```|[>*+]\s|\d+[.)]\s|\|.+\||-{3,}\s*$|\*{3,}\s*$|_{3,}\s*$)/m;

  const SECTION_RE =
    /^(?:المرحلة|الفصل|الوحدة|القسم|المحور|الأسبوع|Phase|Module|Section|Part|Week|Unit)(?=\s|$|[:：\d٠-٩])/i;

  const META_RE =
    /^\d+\s*(?:موضوع|موضوعات|درس|دروس|قسم|أقسام|topics?|lessons?|items?|units?)(?=\s|$)/i;

  const BULLET_RE = /^[•●▪◦·]\s+(.+)$/;
  const DASH_BULLET_RE = /^[–—]\s+(.+)$/;

  function looksLikeMarkdown(text) {
    const sample = String(text ?? '');
    if (!sample.trim()) return false;
    if (MD_SIGNAL.test(sample)) return true;
    if (/\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\[[^\]]+\]\([^)]+\)/.test(sample)) {
      return true;
    }
    return false;
  }

  function isSectionHeading(line) {
    return SECTION_RE.test(line) && line.length <= 120;
  }

  function isMetaLine(line) {
    return META_RE.test(line) && line.length <= 40;
  }

  function isBulletLine(line) {
    return BULLET_RE.test(line) || DASH_BULLET_RE.test(line);
  }

  function isTitleLine(line) {
    if (line.length < 3 || line.length > 90) return false;
    if (/[.!?؟…]$/.test(line)) return false;
    if (isSectionHeading(line) || isMetaLine(line) || isBulletLine(line)) {
      return false;
    }
    if (/[:：]/.test(line)) return true;
    const words = line.split(/\s+/).filter(Boolean);
    return words.length <= 10;
  }

  function formatBullet(line) {
    const bullet = line.match(BULLET_RE) || line.match(DASH_BULLET_RE);
    return `- ${bullet[1].trim()}`;
  }

  function formatLine(line, isFirstContent) {
    const trimmed = line.trim();
    if (!trimmed) return '';
    if (isSectionHeading(trimmed)) return `## ${trimmed}`;
    if (isMetaLine(trimmed)) return `*${trimmed}*`;
    if (isBulletLine(trimmed)) return formatBullet(trimmed);
    if (isFirstContent && isTitleLine(trimmed)) return `# ${trimmed}`;
    if (isTitleLine(trimmed)) return `### ${trimmed}`;
    return trimmed;
  }

  function softFormatToMarkdown(text) {
    const lines = String(text).replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    let seenContent = false;

    for (const line of lines) {
      if (!line.trim()) {
        out.push('');
        continue;
      }
      const formatted = formatLine(line, !seenContent);
      seenContent = true;
      out.push(formatted);
    }

    return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  function prepareForPreview(text) {
    const source = String(text ?? '');
    if (!source.trim()) return source;
    if (looksLikeMarkdown(source)) return source;
    return softFormatToMarkdown(source);
  }

  return { looksLikeMarkdown, prepareForPreview, softFormatToMarkdown };
})();

export { PlainText };
