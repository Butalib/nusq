/**
 * Runtime SEO helpers: absolute URLs, Open Graph sync, JSON-LD.
 * Update SITE_ORIGIN after you deploy to your real domain.
 */

import { I18n } from './i18n.js';

const Seo = (() => {
  const SITE_ORIGIN = 'https://nusq.app';

  function origin() {
    try {
      if (location.protocol.startsWith('http')) {
        return `${location.origin}${location.pathname.replace(/\/[^/]*$/, '/')}`;
      }
    } catch {
      /* ignore */
    }
    return `${SITE_ORIGIN}/`;
  }

  function abs(path) {
    const base = origin();
    if (!path) return base;
    if (/^https?:\/\//i.test(path)) return path;
    return new URL(path.replace(/^\//, ''), base).href;
  }

  function setMeta(attr, key, value) {
    if (!value) return;
    let el = document.head.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', value);
  }

  function setLink(rel, href, extra = {}) {
    let el = document.head.querySelector(`link[rel="${rel}"]${extra.hreflang ? `[hreflang="${extra.hreflang}"]` : ''}`);
    if (!el) {
      el = document.createElement('link');
      el.setAttribute('rel', rel);
      if (extra.hreflang) el.setAttribute('hreflang', extra.hreflang);
      document.head.appendChild(el);
    }
    el.setAttribute('href', href);
  }

  function faqEntities() {
    const locale = I18n.getLocale();
    const items =
      locale === 'en'
        ? [
          {
            q: 'What does nusq do?',
              a: 'nusq fixes LTR/RTL text direction for mixed Arabic and English content, isolates code and URLs, and renders Markdown the way AI agents write it.',
          },
          {
            q: 'Is nusq a translator?',
            a: 'No. It does not translate. It repairs bidirectional direction, Unicode marks, and formatting preview only.',
          },
          {
            q: 'How do I fix jumbled Arabic text in WhatsApp or Word?',
            a: 'Paste the text, choose RTL, enable mixed-run isolation, optionally add RLM marks, then copy or save the result.',
          },
          {
            q: 'Does my text leave the browser?',
            a: 'No. Conversion runs locally in your browser. Nothing is uploaded to a server.',
          },
        ]
        : [
          {
            q: 'إيه وظيفة نُسق؟',
            a: 'نُسق يصلح اتجاه النص LTR/RTL للمحتوى المختلط عربي/إنجليزي، يعزل الكود والروابط، ويعرض Markdown  ',
          },
          {
            q: 'هل نُسق أداة ترجمة؟',
            a: 'لا. لا يترجم النص. دوره إصلاح الاتجاه وعلامات اليونيكود ومعاينة التنسيق فقط.',
          },
          {
            q: 'كيف أصلّح النص العربي الملبّك في واتساب أو وورد؟',
            a: 'الصق النص، اختر RTL، فعّل عزل المقاطع المختلطة، وأضف علامة RLM عند الحاجة، ثم انسخ أو احفظ الناتج.',
          },
          {
            q: 'هل النص بيخرج من المتصفح؟',
            a: 'لا. التحويل يتم محليًا داخل متصفحك بدون رفع لأي سيرفر.',
          },
        ];

    return items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    }));
  }

  function buildGraph() {
    const locale = I18n.getLocale();
    const url = abs('');
    const name = locale === 'en' ? 'nusq' : 'نُسق';
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': `${url}#website`,
          url,
          name,
          inLanguage: locale === 'en' ? 'en' : 'ar',
          potentialAction: {
            '@type': 'Action',
            name: locale === 'en' ? 'Convert text direction' : 'تحويل اتجاه النص',
            target: url,
          },
        },
        {
          '@type': 'WebApplication',
          '@id': `${url}#app`,
          name,
          url,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Any',
          browserRequirements: 'Requires JavaScript',
          inLanguage: ['ar', 'en'],
          isAccessibleForFree: true,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
          description: I18n.t('metaDescription'),
          image: abs('assets/og-image.jpg'),
          featureList: I18n.t('seoFeatureList'),
        },
        {
          '@type': 'FAQPage',
          '@id': `${url}#faq`,
          mainEntity: faqEntities(),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: name,
              item: url,
            },
          ],
        },
      ],
    };
  }

  function syncJsonLd() {
    let el = document.getElementById('seo-jsonld');
    if (!el) {
      el = document.createElement('script');
      el.type = 'application/ld+json';
      el.id = 'seo-jsonld';
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(buildGraph());
  }

  function sync() {
    const locale = I18n.getLocale();
    const url = abs('');
    const title = I18n.t('pageTitle');
    const description = I18n.t('metaDescription');
    const keywords = I18n.t('metaKeywords');
    const image = abs('assets/og-image.jpg');

    document.title = title;
    setMeta('name', 'description', description);
    setMeta('name', 'keywords', keywords);
    setMeta('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    setMeta('name', 'googlebot', 'index, follow');
    setMeta('name', 'author', locale === 'en' ? 'nusq' : 'نُسق');
    const resolvedTheme =
      document.documentElement.getAttribute('data-theme') === 'dark'
        ? 'dark'
        : 'light';
    setMeta('name', 'theme-color', resolvedTheme === 'dark' ? '#121a18' : '#0c6e5f');
    setMeta('name', 'color-scheme', 'light dark');
    setMeta('name', 'application-name', locale === 'en' ? 'nusq' : 'نُسق');
    setMeta('name', 'apple-mobile-web-app-title', locale === 'en' ? 'nusq' : 'نُسق');
    setMeta('name', 'format-detection', 'telephone=no');

    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:site_name', locale === 'en' ? 'nusq' : 'نُسق');
    setMeta('property', 'og:locale', locale === 'en' ? 'en_US' : 'ar_AR');
    setMeta('property', 'og:locale:alternate', locale === 'en' ? 'ar_AR' : 'en_US');
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:image', image);
    setMeta('property', 'og:image:alt', I18n.t('ogImageAlt'));
    setMeta('property', 'og:image:type', 'image/jpeg');
    setMeta('property', 'og:image:width', '1536');
    setMeta('property', 'og:image:height', '1024');

    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', image);
    setMeta('name', 'twitter:image:alt', I18n.t('ogImageAlt'));

    setLink('canonical', url);
    setLink('alternate', `${url}?lang=ar`, { hreflang: 'ar' });
    setLink('alternate', `${url}?lang=en`, { hreflang: 'en' });
    setLink('alternate', url, { hreflang: 'x-default' });

    syncJsonLd();
  }

  return { SITE_ORIGIN, origin, abs, sync };
})();

export { Seo };
