/**
 * UI locale dictionary for نسق (site chrome only — not user content).
 */

const I18n = (() => {
  const dictionaries = {
    ar: {
      pageTitle:
        'نُسق | محوّل اتجاه النص LTR RTL أونلاين مع معاينة Markdown',
      metaDescription:
        'محوّل اتجاه النص من LTR إلى RTL مجانًا. أصلح النص العربي الملبّك مع الإنجليزي، عزل الكود والروابط، وعلامات يونيكود، ومعاينة Markdown كما يكتبها وكلاء الذكاء الاصطناعي — بدون رفع للسيرفر.',
      metaKeywords:
        'محول اتجاه النص, LTR RTL, RTL عربي, إصلاح النص المختلط, تنسيق Markdown, RLM, LRM, نص عربي إنجليزي, BiDi, واتساب عربي مقلوب, محول RTL أونلاين, نُسق, nusq',
      ogImageAlt: 'نُسق — محوّل اتجاه النص وتنسيق Markdown',
      seoFeatureList:
        'تحويل LTR/RTL, اكتشاف تلقائي, علامات يونيكود, عزل المقاطع المختلطة, معاينة Markdown, نسخ وحفظ',
      brandTag: 'اتجاه النص · التنسيق Markdown',
      headerNote: 'إصلاح خلط عربي/إنجليزي مع الإبقاء على تنسيق كما هو',
      langToggle: 'EN',
      langToggleTitle: 'Switch to English',
      headerActionsAria: 'لغة ومظهر',
      themeToggleTitle: 'تبديل المظهر',
      configAria: 'إعدادات التحويل',
      modeLabel: 'نوع التحويل',
      modeAuto: 'اكتشاف تلقائي',
      modeForce: 'عكس إجباري',
      targetLabel: 'الاتجاه المستهدف',
      marksLabel: 'علامات يونيكود',
      perLine: 'تطبيق العلامات لكل سطر',
      isolateMixed: 'عزل المقاطع المختلطة (إصلاح التلخبط)',
      softFormat: 'تنسيق تلقائي للنص العادي',
      softFormatTitle: 'يعمل فقط على النص العادي بدون Markdown',
      inputTitle: 'النص الأصلي',
      resizePanels: 'تغيير عرض اللوحتين',
      resizePanelsTitle: 'اسحب يمين أو شمال لتغيير العرض. نقرة مزدوجة ترجع للنصف.',
      clear: 'مسح',
      clearTitle: 'مسح',
      inputPlaceholder: 'الصق هنا نص أو أي نص مختلط عربي/إنجليزي…',
      outputTitle: 'الناتج',
      viewAria: 'طريقة العرض',
      viewPreview: 'معاينة منسّقة',
      viewRaw: 'نص خام',
      statsAria: 'إحصائيات النص',
      statNeutral: 'محايد',
      statDetected: 'الاتجاه:',
      statChars: 'الحروف:',
      swap: 'نقل للناتج ← إدخال',
      save: 'حفظ',
      formatSelectAria: 'صيغة الحفظ',
      exportTxt: 'نص (.txt)',
      exportMd: 'Markdown (.md)',
      exportPdf: 'PDF (.pdf)',
      exportDocx: 'Word (.docx)',
      toastExportFailed: 'تعذّر التصدير. حاول مرة أخرى.',
      copy: 'نسخ',
      footer:
        'يحافظ على ترتيب النص، يعزل الكود والروابط داخل السياق العربي، ويعرض Markdown كما يكتبه.',
      footerRights: 'جميع الحقوق محفوظة',
      footerDeveloped: 'تم التطوير بواسطة',
      backToTop: 'للأعلى',
      toastCleared: 'تم المسح',
      toastCopied: 'تم النسخ',
      toastSaved: 'تم الحفظ',
      toastEmptyCopy: 'لا يوجد نص للنسخ',
      toastEmptySave: 'لا يوجد نص للحفظ',
      toastSwapped: 'نُقل الناتج إلى الإدخال',
      previewEmpty: 'المعاينة المنسّقة ستظهر هنا…',
      markNone: 'بدون علامات',
      seoGuideTitle: 'محوّل اتجاه النص LTR/RTL مع تنسيق Markdown',
      seoGuideLead:
        'نُسق أداة مجانية في المتصفح لإصلاح اتجاه الكتابة في النصوص المختلطة عربي/إنجليزي، مع الحفاظ على تنسيق الوكلاء (عناوين، قوائم، كود، جداول) وعرضه بشكل قابل للقراءة.',
      seoFeat1Title: 'إصلاح التلخبط BiDi',
      seoFeat1Body:
        'يعزل المقاطع الإنجليزية والكود والروابط داخل السياق العربي حتى لا ينقلب الترقيم أو تتكسر الجمل.',
      seoFeat2Title: 'معاينة Markdown حقيقية',
      seoFeat2Body:
        'يعرض الناتج منسّقًا كما يكتبه — لا رموز خام فقط — مع اتجاه صحيح لكل فقرة.',
      seoFeat3Title: 'علامات يونيكود جاهزة للنسخ',
      seoFeat3Body:
        'أضف RLM أو RLE أو عوازل الاتجاه قبل اللصق في واتساب أو وورد أو أي محرر يفقد الاتجاه.',
      seoFeat4Title: 'خصوصية كاملة',
      seoFeat4Body:
        'كل المعالجة محلية في متصفحك. لا حساب، لا رفع ملفات، ولا تتبع لمحتوى النص.',
      seoHowTitle: 'كيف تستخدم نُسق؟',
      seoHow1: 'الصق النص المختلط أو مخرجات في خانة النص الأصلي.',
      seoHow2: 'اختر الاتجاه (RTL للعربية) وفعّل عزل المقاطع المختلطة.',
      seoHow3: 'راجع المعاينة المنسّقة، ثم انسخ أو احفظ الملف.',
      seoFaqTitle: 'أسئلة شائعة',
      seoFaq1Q: 'إيه وظيفة نُسق؟',
      seoFaq1A:
        'يصلح اتجاه النص LTR/RTL للمحتوى المختلط، يعزل الكود والروابط، ويعرض Markdown  ',
      seoFaq2Q: 'هل نُسق أداة ترجمة؟',
      seoFaq2A:
        'لا. لا يترجم النص. دوره إصلاح الاتجاه وعلامات اليونيكود ومعاينة التنسيق فقط.',
      seoFaq3Q: 'كيف أصلّح النص العربي الملبّك في واتساب أو وورد؟',
      seoFaq3A:
        'الصق النص، اختر RTL، فعّل عزل المقاطع المختلطة، وأضف RLM عند الحاجة، ثم انسخ الناتج.',
      seoFaq4Q: 'هل النص بيخرج من المتصفح؟',
      seoFaq4A: 'لا. التحويل يتم محليًا داخل متصفحك بدون رفع لأي سيرفر.',
    },
    en: {
      pageTitle:
        'nusq | Free LTR RTL Text Direction Converter & Markdown Preview',
      metaDescription:
        'Free online LTR/RTL text direction converter. Fix jumbled Arabic/English text, isolate code and URLs, add Unicode marks, and preview Markdown   — fully private in your browser.',
      metaKeywords:
        'text direction converter, LTR RTL, RTL Arabic, mixed text fix, Markdown preview, RLM, LRM, Arabic English BiDi, WhatsApp reversed Arabic, online RTL converter, nusq',
      ogImageAlt: 'nusq — text direction converter and Markdown formatter',
      seoFeatureList:
        'LTR/RTL conversion, auto detect, Unicode marks, mixed-run isolation, Markdown preview, copy and save',
      brandTag: 'Text direction · Markdown formatting',
      headerNote:
        'Fix mixed Arabic/English jumble while keeping agent formatting intact',
      langToggle: 'AR',
      langToggleTitle: 'التبديل إلى العربية',
      headerActionsAria: 'Language and appearance',
      themeToggleTitle: 'Toggle appearance',
      configAria: 'Conversion settings',
      modeLabel: 'Conversion type',
      modeAuto: 'Auto detect',
      modeForce: 'Force reverse',
      targetLabel: 'Target direction',
      marksLabel: 'Unicode marks',
      perLine: 'Apply marks per line',
      isolateMixed: 'Isolate mixed runs (fix jumble)',
      softFormat: 'Auto-format plain text',
      softFormatTitle: 'Only applies to plain text without Markdown',
      inputTitle: 'Input text',
      resizePanels: 'Resize the panels',
      resizePanelsTitle: 'Drag left or right to resize. Double-click to reset.',
      clear: 'Clear',
      clearTitle: 'Clear',
      inputPlaceholder: 'Paste agent text or mixed Arabic/English content…',
      outputTitle: 'Output',
      viewAria: 'Display mode',
      viewPreview: 'Formatted preview',
      viewRaw: 'Raw text',
      statsAria: 'Text statistics',
      statNeutral: 'Neutral',
      statDetected: 'Detected:',
      statChars: 'Characters:',
      swap: 'Move output → input',
      save: 'Save',
      formatSelectAria: 'Save format',
      exportTxt: 'Text (.txt)',
      exportMd: 'Markdown (.md)',
      exportPdf: 'PDF (.pdf)',
      exportDocx: 'Word (.docx)',
      toastExportFailed: 'Export failed. Please try again.',
      copy: 'Copy',
      footer:
        'Keeps text order, isolates code and links inside Arabic context, and renders Markdown the way agents write it.',
      footerRights: 'All rights reserved',
      footerDeveloped: 'Developed by',
      backToTop: 'Back to top',
      toastCleared: 'Cleared',
      toastCopied: 'Copied',
      toastSaved: 'Saved',
      toastEmptyCopy: 'Nothing to copy',
      toastEmptySave: 'Nothing to save',
      toastSwapped: 'Output moved to input',
      previewEmpty: 'Formatted preview will appear here…',
      markNone: 'No marks',
      seoGuideTitle: 'LTR/RTL text direction converter with Markdown preview',
      seoGuideLead:
        'nusq is a free browser tool that repairs writing direction in mixed Arabic/English text while preserving agent formatting (headings, lists, code, tables) in a readable preview.',
      seoFeat1Title: 'BiDi jumble fix',
      seoFeat1Body:
        'Isolates English runs, code, and URLs inside Arabic context so punctuation and sentence flow stay intact.',
      seoFeat2Title: 'Real Markdown preview',
      seoFeat2Body:
        'Renders headings, lists, tables, and code as agents write them — not raw symbols only — with correct per-block direction.',
      seoFeat3Title: 'Unicode marks for paste targets',
      seoFeat3Body:
        'Add RLM, RLE, or direction isolates before pasting into WhatsApp, Word, or editors that drop direction.',
      seoFeat4Title: 'Private by design',
      seoFeat4Body:
        'Everything runs locally in your browser. No account, no uploads, and no content tracking.',
      seoHowTitle: 'How to use nusq',
      seoHow1: 'Paste mixed text or agent output into the input box.',
      seoHow2: 'Pick a direction (RTL for Arabic) and enable mixed-run isolation.',
      seoHow3: 'Review the formatted preview, then copy or save the file.',
      seoFaqTitle: 'Frequently asked questions',
      seoFaq1Q: 'What does nusq do?',
      seoFaq1A:
        'It fixes LTR/RTL direction for mixed content, isolates code and URLs, and renders Markdown  .',
      seoFaq2Q: 'Is nusq a translator?',
      seoFaq2A:
        'No. It does not translate. It only repairs direction, Unicode marks, and formatting preview.',
      seoFaq3Q: 'How do I fix jumbled Arabic in WhatsApp or Word?',
      seoFaq3A:
        'Paste the text, choose RTL, enable mixed-run isolation, add RLM if needed, then copy the result.',
      seoFaq4Q: 'Does my text leave the browser?',
      seoFaq4A:
        'No. Conversion runs locally in your browser with nothing uploaded to a server.',
    },
  };

  let locale = 'ar';

  function t(key) {
    const dict = dictionaries[locale] || dictionaries.ar;
    return dict[key] ?? dictionaries.ar[key] ?? key;
  }

  function getLocale() {
    return locale;
  }

  function setLocale(next) {
    locale = next === 'en' ? 'en' : 'ar';
    return locale;
  }

  function apply(root = document) {
    const html = document.documentElement;
    // Keep page layout fixed (RTL chrome). Locale only swaps UI copy.
    html.lang = locale;
    html.dir = 'rtl';
    html.setAttribute('data-locale', locale);

    document.title = t('pageTitle');
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', t('metaDescription'));

    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (!key) return;
      el.textContent = t(key);
    });

    root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (!key) return;
      el.setAttribute('placeholder', t(key));
    });

    root.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (!key) return;
      el.setAttribute('title', t(key));
    });

    root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      if (!key) return;
      el.setAttribute('aria-label', t(key));
    });

  }

  return { t, getLocale, setLocale, apply, dictionaries };
})();

export { I18n };
