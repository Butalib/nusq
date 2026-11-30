/**
 * Lightweight Markdown → HTML with BiDi-safe code / URL isolation.
 * Covers typical AI-agent output: headings, bold, lists, fences, tables, links.
 */

const Markdown = (() => {
  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function directionOf(text) {
    return Bidi.firstStrongDirection(text) === 'rtl' ? 'rtl' : 'ltr';
  }

  /** Stop URLs before whitespace, RTL letters, or angle brackets */
  const URL_RE =
    /https?:\/\/[A-Za-z0-9._~:/?#\[\]@!$&'()*+,;=%\-]+/;

  function inline(text) {
    const tokens = [];
    const keep = (html) => {
      tokens.push(html);
      return `\u0000T${tokens.length - 1}\u0000`;
    };

    let s = String(text);

    // Images ![alt](url)
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, url) =>
      keep(
        `<img src="${escapeHtml(url)}" alt="${escapeHtml(alt)}" class="md-img" loading="lazy" />`
      )
    );

    // Links [text](url)
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) =>
      keep(
        `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" dir="ltr">${escapeHtml(label)}</a>`
      )
    );

    // Inline code
    s = s.replace(/`([^`]+)`/g, (_, code) =>
      keep(`<code dir="ltr" class="md-code">${escapeHtml(code)}</code>`)
    );

    // Escape remaining text, then restore tokens and autolink
    s = escapeHtml(s);

    s = s.replace(URL_RE, (url) =>
      keep(
        `<a href="${url}" target="_blank" rel="noopener noreferrer" dir="ltr">${url}</a>`
      )
    );

    // Bold / italic / strike on escaped text (tokens protected)
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/__([^_]+)__/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
    s = s.replace(/(^|[^_])_([^_\n]+)_(?!_)/g, '$1<em>$2</em>');
    s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');

    s = s.replace(/\u0000T(\d+)\u0000/g, (_, i) => tokens[Number(i)]);
    return s;
  }

  function isTableSeparator(line) {
    return /^\s*\|?[\s:|-]+\|[\s:|-]+\|?\s*$/.test(line) && /---/.test(line);
  }

  function splitRow(line) {
    let row = line.trim();
    if (row.startsWith('|')) row = row.slice(1);
    if (row.endsWith('|')) row = row.slice(0, -1);
    return row.split('|').map((c) => c.trim());
  }

  function renderTable(headerLine, alignLine, bodyLines) {
    const headers = splitRow(headerLine);
    const aligns = splitRow(alignLine).map((cell) => {
      const left = cell.startsWith(':');
      const right = cell.endsWith(':');
      if (left && right) return 'center';
      if (right) return 'right';
      if (left) return 'left';
      return '';
    });

    const thead = headers
      .map((h, i) => {
        const align = aligns[i] ? ` style="text-align:${aligns[i]}"` : '';
        return `<th${align}>${inline(h)}</th>`;
      })
      .join('');

    const rows = bodyLines
      .map((line) => {
        const cells = splitRow(line);
        const tds = headers
          .map((_, i) => {
            const align = aligns[i] ? ` style="text-align:${aligns[i]}"` : '';
            return `<td${align}>${inline(cells[i] || '')}</td>`;
          })
          .join('');
        return `<tr>${tds}</tr>`;
      })
      .join('');

    return `<div class="md-table-wrap" dir="rtl"><table class="md-table"><thead><tr>${thead}</tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  function render(source, baseDir = 'auto') {
    const text = String(source ?? '').replace(/\r\n?/g, '\n');
    if (!text.trim()) {
      const empty =
        typeof I18n !== 'undefined'
          ? I18n.t('previewEmpty')
          : 'المعاينة المنسّقة ستظهر هنا…';
      return `<p class="md-empty">${empty}</p>`;
    }

    const lines = text.split('\n');
    const html = [];
    let i = 0;
    let inUl = false;
    let inOl = false;
    let para = [];

    const closeLists = () => {
      if (inUl) {
        html.push('</ul>');
        inUl = false;
      }
      if (inOl) {
        html.push('</ol>');
        inOl = false;
      }
    };

    const flushPara = () => {
      if (!para.length) return;
      const body = para.join('\n');
      const dir = baseDir === 'auto' ? directionOf(body) : baseDir;
      html.push(`<p dir="${dir}">${inline(body).replace(/\n/g, '<br />')}</p>`);
      para = [];
    };

    while (i < lines.length) {
      const line = lines[i];

      // Fenced code
      const fence = line.match(/^```(\w*)\s*$/);
      if (fence) {
        flushPara();
        closeLists();
        const lang = fence[1] || '';
        const chunk = [];
        i += 1;
        while (i < lines.length && !/^```\s*$/.test(lines[i])) {
          chunk.push(lines[i]);
          i += 1;
        }
        i += 1;
        html.push(
          `<pre class="md-pre" dir="ltr"><code class="language-${escapeHtml(
            lang
          )}">${escapeHtml(chunk.join('\n'))}</code></pre>`
        );
        continue;
      }

      // Table
      if (
        i + 1 < lines.length &&
        line.includes('|') &&
        isTableSeparator(lines[i + 1])
      ) {
        flushPara();
        closeLists();
        const headerLine = line;
        const alignLine = lines[i + 1];
        i += 2;
        const bodyLines = [];
        while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
          bodyLines.push(lines[i]);
          i += 1;
        }
        html.push(renderTable(headerLine, alignLine, bodyLines));
        continue;
      }

      // Heading
      const heading = line.match(/^(#{1,6})\s+(.+)$/);
      if (heading) {
        flushPara();
        closeLists();
        const level = heading[1].length;
        const content = heading[2];
        const dir = baseDir === 'auto' ? directionOf(content) : baseDir;
        html.push(
          `<h${level} dir="${dir}">${inline(content)}</h${level}>`
        );
        i += 1;
        continue;
      }

      // Horizontal rule
      if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
        flushPara();
        closeLists();
        html.push('<hr />');
        i += 1;
        continue;
      }

      // Blockquote
      if (/^>\s?/.test(line)) {
        flushPara();
        closeLists();
        const quote = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) {
          quote.push(lines[i].replace(/^>\s?/, ''));
          i += 1;
        }
        const body = quote.join('\n');
        const dir = baseDir === 'auto' ? directionOf(body) : baseDir;
        html.push(
          `<blockquote dir="${dir}">${inline(body).replace(/\n/g, '<br />')}</blockquote>`
        );
        continue;
      }

      // Unordered list
      const ul = line.match(/^[-*+]\s+(.+)$/);
      if (ul) {
        flushPara();
        if (inOl) {
          html.push('</ol>');
          inOl = false;
        }
        if (!inUl) {
          html.push('<ul>');
          inUl = true;
        }
        const dir = baseDir === 'auto' ? directionOf(ul[1]) : baseDir;
        html.push(`<li dir="${dir}">${inline(ul[1])}</li>`);
        i += 1;
        continue;
      }

      // Ordered list
      const ol = line.match(/^\d+[.)]\s+(.+)$/);
      if (ol) {
        flushPara();
        if (inUl) {
          html.push('</ul>');
          inUl = false;
        }
        if (!inOl) {
          html.push('<ol>');
          inOl = true;
        }
        const dir = baseDir === 'auto' ? directionOf(ol[1]) : baseDir;
        html.push(`<li dir="${dir}">${inline(ol[1])}</li>`);
        i += 1;
        continue;
      }

      // Blank line
      if (!line.trim()) {
        flushPara();
        closeLists();
        i += 1;
        continue;
      }

      closeLists();
      para.push(line);
      i += 1;
    }

    flushPara();
    closeLists();
    return html.join('\n');
  }

  return { render, escapeHtml };
})();

window.Markdown = Markdown;
