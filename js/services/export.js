/**
 * Client-side export helpers for نسق (txt / md / pdf / docx).
 */

const NusqExport = (() => {
  const BRAND = 'نُسق';

  function extractTitle(text) {
    const lines = String(text || '')
      .replace(/\r\n/g, '\n')
      .split('\n');
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) continue;
      const heading = line.match(/^#{1,6}\s+(.+)$/);
      if (heading) return heading[1].trim();
      return line
        .replace(/^[-*+>\s]+/, '')
        .replace(/^`{1,3}|`{1,3}$/g, '')
        .trim();
    }
    return '';
  }

  function sanitizeFilenamePart(name) {
    return String(name || '')
      .replace(/[\u0000-\u001f<>:"/\\|?*]+/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/[. ]+$/g, '')
      .slice(0, 80);
  }

  function buildFilename(text, ext) {
    const title = sanitizeFilenamePart(extractTitle(text)) || 'export';
    return `${BRAND} - ${title}.${ext}`;
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportPlain(text, ext, mime) {
    const blob = new Blob([text], { type: `${mime};charset=utf-8` });
    downloadBlob(blob, buildFilename(text, ext));
  }

  function exportTxt(text) {
    exportPlain(text, 'txt', 'text/plain');
  }

  function exportMd(text) {
    exportPlain(text, 'md', 'text/markdown');
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[data-nusq-export="${src}"]`);
      if (existing) {
        if (existing.dataset.ready === '1') resolve();
        else existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error('script')), {
          once: true,
        });
        return;
      }
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.dataset.nusqExport = src;
      script.onload = () => {
        script.dataset.ready = '1';
        resolve();
      };
      script.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(script);
    });
  }

  async function ensureHtml2Pdf() {
    if (typeof window.html2pdf === 'function') return window.html2pdf;
    await loadScript(
      'https://cdn.jsdelivr.net/npm/html2pdf.js@0.10.2/dist/html2pdf.bundle.min.js'
    );
    if (typeof window.html2pdf !== 'function') {
      throw new Error('html2pdf unavailable');
    }
    return window.html2pdf;
  }

  async function exportPdf(previewEl, dir, text = '') {
    if (!previewEl) throw new Error('missing preview');
    const html2pdf = await ensureHtml2Pdf();
    const host = document.createElement('div');
    host.setAttribute('dir', dir === 'ltr' ? 'ltr' : 'rtl');
    host.style.cssText =
      'position:fixed;left:-10000px;top:0;width:794px;padding:28px 32px;background:#fff;color:#14221f;font:16px/1.6 "Readex Pro","Segoe UI",Tahoma,sans-serif;';
    const clone = previewEl.cloneNode(true);
    clone.style.cssText = 'overflow:visible;padding:0;min-height:0;';
    host.appendChild(clone);
    document.body.appendChild(host);

    const sourceText = text || previewEl.innerText || '';
    const filename = buildFilename(sourceText, 'pdf');
    try {
      await html2pdf()
        .set({
          margin: [10, 10, 10, 10],
          filename,
          image: { type: 'jpeg', quality: 0.96 },
          html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
          pagebreak: { mode: ['css', 'legacy'] },
        })
        .from(host)
        .save();
    } finally {
      host.remove();
    }
  }

  async function exportDocx(text, dir) {
    const mod = await import('https://cdn.jsdelivr.net/npm/docx@9.5.0/+esm');
    const { Document, Packer, Paragraph, TextRun, AlignmentType } = mod;
    const alignment =
      dir === 'ltr' ? AlignmentType.LEFT : AlignmentType.RIGHT;
    const lines = String(text).replace(/\r\n/g, '\n').split('\n');
    const children = lines.map(
      (line) =>
        new Paragraph({
          bidirectional: dir !== 'ltr',
          alignment,
          children: [
            new TextRun({
              text: line.length ? line : ' ',
              font: 'Arial',
              size: 22,
              rightToLeft: dir !== 'ltr',
            }),
          ],
        })
    );

    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              margins: { top: 720, right: 720, bottom: 720, left: 720 },
            },
          },
          children,
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    downloadBlob(blob, buildFilename(text, 'docx'));
  }

  return {
    exportTxt,
    exportMd,
    exportPdf,
    exportDocx,
    buildFilename,
    extractTitle,
  };
})();

export { NusqExport };
