/*
 * Madar ESG — board deck builder.
 * Builds a 17-slide deck in Persian (RTL) and English (LTR, mirrored layout).
 * Used by scripts/generate-board-materials.mjs.
 */
import fs from 'node:fs';
import path from 'node:path';

const W = 13.333;
const FONT = 'Tahoma';
const PALETTE = {
  bg: 'F4F1E9', card: 'FFFEFA', ink: '15261F', muted: '67736D', line: 'E8E3D7',
  b950: '0D2C23', b900: '103A2D', b800: '154B3A', b700: '1B614A', b600: '227A5C', b500: '2F9873',
  b100: 'DFF1E8', b50: 'EEF8F3', gold: 'C9943E', goldDark: '946118', goldSoft: 'FBF0DA',
  blue: '3B6FA8', blueSoft: 'E9F1FA', purple: '6B5AA6', red: 'BF4637', white: 'FFFFFF', pale: '9FB8AD',
};

export async function buildDecks({ PptxGenJS, outDir, assetsDir, faNum }) {
  const written = [];
  for (const lang of ['fa', 'en']) {
    const pptx = makeDeck(PptxGenJS, PALETTE, FONT, lang, assetsDir, faNum);
    const file = path.join(outDir, `Madar-ESG-Board-Deck-${lang.toUpperCase()}.pptx`);
    await pptx.writeFile({ fileName: file });
    written.push(file);
  }
  return written;
}

function makeDeck(PptxGenJS, C, FONT, L, assetsDir, faNum) {
  const fa = L === 'fa';
  const T = (a, b) => (fa ? a : b);
  const N = (v) => (fa ? faNum(v) : String(v));

  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: 'WIDE', width: W, height: 7.5 });
  pptx.layout = 'WIDE';
  pptx.author = 'Madar ESG';
  pptx.company = 'Madar ESG';
  pptx.title = T('مدار ESG — ارائه به هیئت مدیره', 'Madar ESG — Board presentation');
  pptx.subject = T('معرفی پلتفرم مدیریت پروژه‌های مشاوره پایداری', 'Introduction to the ESG advisory engagement platform');
  pptx.lang = fa ? 'fa-IR' : 'en-US';

  const mx = (x, w) => (fa ? x : W - x - w);
  const addShape = (s, type, x, y, w, h, o = {}) => s.addShape(type, { x: mx(x, w), y, w, h, ...o });

  const rect = (s, x, y, w, h, color, o = {}) => addShape(s, pptx.ShapeType.rect, x, y, w, h, {
    fill: { color, transparency: o.transparency ?? 0 },
    line: { color: o.line ?? color, width: o.lineWidth ?? 0.5, transparency: o.transparency ?? 0 },
  });

  const ell = (s, x, y, w, h, fill, line = fill, lw = 0.5, o = {}) => addShape(s, pptx.ShapeType.ellipse, x, y, w, h, {
    fill: { color: fill, transparency: o.fillTransparency ?? 0 },
    line: { color: line, width: lw, transparency: o.lineTransparency ?? 0 },
  });

  const rr = (s, x, y, w, h, o = {}) => addShape(s, pptx.ShapeType.roundRect, x, y, w, h, {
    rectRadius: o.radius ?? 0.1,
    fill: { color: o.fill ?? C.card, transparency: o.fillTransparency ?? 0 },
    line: { color: o.line ?? C.line, width: o.lineWidth ?? 1, transparency: o.lineTransparency ?? 0 },
  });
  const card = (s, x, y, w, h, o = {}) => rr(s, x, y, w, h, o);

  function TXT(s, text, o = {}) {
    const { rtl, ...rest } = o;
    const isRtl = rtl ?? fa;
    const align = rest.align ?? (isRtl ? 'right' : 'left');
    return s.addText(text, {
      fontFace: FONT, rtlMode: isRtl, color: C.ink, margin: 0, valign: 'top',
      ...rest, x: mx(rest.x, rest.w), align,
    });
  }

  function newSlide(bg = C.bg) {
    const s = pptx.addSlide();
    s.background = { color: bg };
    return s;
  }

  function center(s, text, x, y, w, h, o = {}) {
    return s.addText(text, { fontFace: FONT, rtlMode: !!o.rtl, align: 'center', valign: 'middle', margin: 0, ...o, x: mx(x, w), y, w, h });
  }

  function header(s, n, eyebrow, title, titleSize = 27) {
    TXT(s, eyebrow, { x: 0.7, y: 0.38, w: 11.93, h: 0.3, fontSize: 12.5, bold: true, color: C.goldDark });
    TXT(s, title, { x: 0.7, y: 0.68, w: 11.93, h: 0.72, fontSize: titleSize, bold: true, color: C.b950, valign: 'middle' });
    rect(s, 11.9, 1.47, 0.73, 0.05, C.gold);
    TXT(s, T('مدار ESG  ·  ارائه به هیئت مدیره', 'Madar ESG  ·  Board presentation'), { x: 7.9, y: 7.1, w: 4.73, h: 0.24, fontSize: 9, color: C.muted });
    TXT(s, N(n), { x: 0.7, y: 7.1, w: 0.8, h: 0.24, fontSize: 9, color: C.muted, align: fa ? 'left' : 'right', rtl: false });
  }

  const numChip = (s, x, y, d, label, fill, fontSize = 14) => {
    ell(s, x, y, d, d, fill, fill);
    center(s, label, x, y, d, d, { fontSize, bold: true, color: C.white });
  };

  const pill = (s, text, x, y, w, h, o = {}) => TXT(s, text, {
    x, y, w, h, shape: pptx.ShapeType.roundRect, rectRadius: h / 2, valign: 'middle',
    align: 'center', fill: { color: o.fill ?? C.b600 }, line: { color: o.line ?? o.fill ?? C.b600, width: 0.5 },
    fontSize: o.fontSize ?? 10.5, bold: true, color: o.color ?? C.white, margin: 0,
  });

  /* ====================== Slide 1 — Cover ====================== */
  {
    const s = newSlide(C.b950);
    ell(s, 0.28, 0.78, 6.05, 6.05, C.b950, C.b700, 1.2, { fillTransparency: 100 });
    ell(s, 0.9, 1.4, 4.8, 4.8, C.b950, C.b800, 0.75, { fillTransparency: 100, lineTransparency: 30 });
    const circles = [
      { x: 2.28, y: 1.62, fill: C.b600, letter: 'E', label: T('محیط‌زیست', 'Environment') },
      { x: 3.33, y: 3.42, fill: C.gold, letter: 'S', label: T('اجتماع', 'Social') },
      { x: 1.23, y: 3.42, fill: C.blue, letter: 'G', label: T('حاکمیت', 'Governance') },
    ];
    for (const c of circles) {
      ell(s, c.x, c.y, 2.0, 2.0, c.fill, c.fill, 1);
      s.addText(c.letter, { x: mx(c.x, 2.0), y: c.y + 0.22, w: 2.0, h: 0.8, fontFace: 'Georgia', fontSize: 34, bold: true, color: C.white, align: 'center', valign: 'middle', margin: 0, rtlMode: false });
      TXT(s, c.label, { x: c.x, y: c.y + 1.08, w: 2.0, h: 0.38, fontSize: 12, align: 'center', color: C.white, bold: true });
    }
    TXT(s, T('ارائه به هیئت مدیره', 'Board presentation'), { x: 10.45, y: 0.72, w: 2.2, h: 0.36, fontSize: 11.5, bold: true, color: C.gold, align: 'center', valign: 'middle', shape: pptx.ShapeType.roundRect, rectRadius: 0.18, fill: { color: C.b900 }, line: { color: C.gold, width: 0.75 } });
    TXT(s, T('مدار ESG', 'Madar ESG'), { x: 6.2, y: 1.75, w: 6.4, h: 1.15, fontSize: 54, bold: true, color: C.white, valign: 'middle' });
    TXT(s, T('سامانه یکپارچه مدیریت پروژه‌های مشاوره پایداری', 'An integrated platform for ESG advisory engagements'), { x: 6.2, y: 2.98, w: 6.48, h: 0.5, fontSize: 16.5, bold: true, color: C.b100 });
    TXT(s, T('از دامنه و مادی‌بودن تا داده، اقدام و گزارش؛ همه در یک فضای کاری', 'From scope and materiality to data, action and reporting — in one workspace'), { x: 6.2, y: 3.56, w: 6.45, h: 0.5, fontSize: 12.5, color: C.pale });
    rect(s, 11.25, 4.32, 1.35, 0.05, C.gold);
    TXT(s, T('نسخه ۱.۰   |   دی ۱۴۰۵', 'Version 1.0   |   December 2026'), { x: 6.2, y: 4.58, w: 6.4, h: 0.36, fontSize: 14, bold: true, color: C.white });
    TXT(s, T('محرمانه — برای بررسی داخلی هیئت مدیره', 'Confidential — for internal board review'), { x: 6.2, y: 5.02, w: 6.4, h: 0.32, fontSize: 11.5, color: C.pale });
    s.addNotes(T('معرفی مدار ESG، پلتفرم مدیریت پروژه‌های مشاوره پایداری. هدف این ارائه: نشان دادن مسئله، راه‌حل، ارزش و تصمیم‌های مورد نیاز از هیئت مدیره.',
      'Introducing Madar ESG, a platform for managing ESG advisory engagements. The goal of this presentation is to show the problem, the solution, the value and the decisions needed from the board.'));
  }

  /* ====================== Slide 2 — Agenda ====================== */
  {
    const s = newSlide();
    header(s, 2, T('دستور جلسه', 'Agenda'), T('آنچه در این ارائه می‌بینید', 'What this presentation covers'));
    const parts = [
      { t: T('چرا حالا؟', 'Why now'), items: [T('فشار مقررات، سرمایه‌گذاران و مشتریان', 'Pressure from regulation, investors and customers'), T('هزینه وضعیت فعلی برای دفتر مشاوره', 'The cost of the status quo for the firm')] },
      { t: T('راه‌حل', 'The solution'), items: [T('مسیر پنج‌گامی از دامنه تا گزارش', 'A five-step path from scope to report'), T('شش قابلیت اصلی و فضای کاری مشتری', 'Six core capabilities and the client workspace')] },
      { t: T('اعتبار روش', 'Why it holds up'), items: [T('استانداردهای GRI، ISSB، CSRD و SASB', 'GRI, ISSB, CSRD and SASB standards'), T('مدل آمادگی، دوزبانگی و امنیت داده', 'Readiness model, bilingual use and data security')] },
      { t: T('مسیر پیش رو', 'The way forward'), items: [T('ارزش، سنجه‌های موفقیت و نقشه راه', 'Value, success measures and roadmap'), T('ریسک‌ها و تصمیم‌های پیشنهادی', 'Risks and requested decisions')] },
    ];
    parts.forEach((p, i) => {
      const x = 0.65 + (3 - i) * 3.04;
      card(s, x, 1.85, 2.9, 3.55);
      rect(s, x + 2.15, 1.85, 0.75, 0.07, C.gold);
      TXT(s, N('0' + (i + 1)), { x: x + 0.24, y: 2.02, w: 0.7, h: 0.3, fontSize: 12.5, bold: true, color: C.goldDark, align: 'left', rtl: false });
      TXT(s, p.t, { x: x + 0.24, y: 2.38, w: 2.42, h: 0.5, fontSize: 16, bold: true, color: C.b950, valign: 'middle' });
      p.items.forEach((it, k) => {
        ell(s, x + 2.62, 3.06 + k * 1.0, 0.09, 0.09, C.b600, C.b600);
        TXT(s, it, { x: x + 0.24, y: 2.98 + k * 1.0, w: 2.3, h: 0.85, fontSize: 11.5, color: C.muted, lineSpacingMultiple: 1.3 });
      });
    });
    rr(s, 0.65, 5.62, 12.03, 0.95, { radius: 0.1, fill: C.b50, line: C.b100, lineWidth: 1 });
    TXT(s, T('زمان پیشنهادی: ۲۰ دقیقه ارائه و ۱۵ دقیقه پرسش و پاسخ', 'Suggested timing: 20 minutes presentation and 15 minutes Q&A'), { x: 1.0, y: 5.62, w: 11.33, h: 0.95, fontSize: 14.5, bold: true, color: C.b800, valign: 'middle' });
    s.addNotes(T('مسیر ارائه را در چهار بخش معرفی کنید: چرا حالا، راه‌حل، اعتبار روش و مسیر پیش رو. در پایان، سه تصمیم مشخص از هیئت مدیره خواسته می‌شود.',
      'Walk through the four parts: why now, the solution, why it holds up, and the way forward. At the end, three specific decisions are requested from the board.'));
  }

  /* ====================== Slide 3 — Problem ====================== */
  {
    const s = newSlide();
    header(s, 3, T('مسئله', 'The problem'), T('چرا ESG یک اولویت مدیریتی شده است؟', 'Why ESG has become a management priority'));
    const items = [
      { t: T('فشار مقررات', 'Regulatory pressure'), d: T('گزارش‌دهی پایداری از یک انتخاب به یک الزام تبدیل شده است: CSRD در اروپا، استانداردهای ISSB در سطح بین‌الملل و الزامات بازار سرمایه.', 'Sustainability reporting has moved from a choice to a requirement: CSRD in Europe, ISSB standards globally and capital-market rules.') },
      { t: T('فشار سرمایه‌گذاران و مشتریان', 'Investor and customer pressure'), d: T('بانک‌ها، مشتریان صنعتی و زنجیره ارزش برای تأمین مالی و همکاری، داده و شواهد ESG می‌خواهند.', 'Banks, industrial customers and value chains ask for ESG data and evidence before funding and partnership.') },
      { t: T('فرصت رقابتی', 'Competitive advantage'), d: T('شرکت‌هایی که زودتر آماده شوند، در مناقصه‌ها، تأمین مالی و دسترسی به بازارهای صادراتی دست برتر دارند.', 'Companies that prepare early win tenders, financing and access to export markets.') },
    ];
    items.forEach((it, i) => {
      const x = 0.65 + (2 - i) * 4.1;
      card(s, x, 1.82, 3.85, 3.15);
      rect(s, x + 3.1, 1.82, 0.75, 0.07, C.gold);
      TXT(s, N('0' + (i + 1)), { x: x + 0.28, y: 2.05, w: 0.6, h: 0.32, fontSize: 13, bold: true, color: C.goldDark, align: 'left', rtl: false });
      TXT(s, it.t, { x: x + 0.28, y: 2.42, w: 3.29, h: 0.7, fontSize: 16.5, bold: true, color: C.b950, valign: 'middle' });
      TXT(s, it.d, { x: x + 0.28, y: 3.2, w: 3.29, h: 1.55, fontSize: 12.5, color: C.muted, lineSpacingMultiple: 1.3 });
    });
    rr(s, 0.65, 5.32, 12.03, 1.35, { radius: 0.1, fill: C.b950, line: C.b950, lineWidth: 1 });
    TXT(s, T('چالش امروز دفتر مشاوره: داده‌ها در فایل و ایمیل پراکنده‌اند، هر پروژه از صفر شروع می‌شود و تصویر واحدی از وضعیت مشتریان وجود ندارد.', 'The advisory firm\'s challenge today: data is scattered across files and email, every engagement starts from zero, and there is no single view of client status.'), { x: 1.0, y: 5.47, w: 11.35, h: 1.05, fontSize: 15.5, bold: true, color: C.white, valign: 'middle', lineSpacingMultiple: 1.25 });
    s.addNotes(T('سه نیروی اصلی بازار: مقررات، سرمایه‌گذاران و مشتریان، و رقابت. در پایین اسلاید، مسئله اصلی دفتر مشاوره را برجسته کنید: پراکندگی داده و نبود نمای واحد.',
      'Three market forces: regulation, investors and customers, and competition. The bottom bar highlights the firm\'s core problem: scattered data and no single view.'));
  }

  /* ====================== Slide 4 — Cost of the status quo ====================== */
  {
    const s = newSlide();
    header(s, 4, T('وضعیت فعلی', 'Status quo'), T('هزینه کار دستی: دانش پراکنده، تصمیم دیرهنگام', 'The cost of manual work: scattered knowledge, late decisions'), 25);
    const rows = [
      [T('داده‌ها', 'Data'), T('پراکنده در فایل، ایمیل و پیام‌رسان', 'Scattered across files, email and chat'), T('یک منبع واحد در فضای هر مشتری', 'One source of truth in each client workspace')],
      [T('شروع هر پروژه', 'Starting an engagement'), T('از صفر؛ قالب هر مشاور متفاوت', 'From zero; every consultant uses a different template'), T('کتابخانه آماده موضوع، داده و اقدام', 'A ready library of topics, data requests and actions')],
      [T('سنجش پیشرفت', 'Measuring progress'), T('برداشت شخصی و گزارش‌های موردی', 'Personal judgement and ad-hoc updates'), T('امتیاز آمادگی وزنی برای هر مشتری و پرتفوی', 'Weighted readiness score per client and portfolio')],
      [T('جمع‌آوری شواهد', 'Collecting evidence'), T('پیگیری دستی با ایمیل و تماس', 'Manual follow-up by email and phone'), T('درخواست داده با مسئول، مهلت و وضعیت شاهد', 'Data requests with owner, due date and evidence status')],
      [T('تهیه گزارش', 'Preparing reports'), T('بازسازی دستی برای هر مشتری', 'Rebuilt by hand for every client'), T('پیش‌نمایش زنده و خروجی PDF با برند مشاور', 'Live preview and PDF output under the firm\'s brand')],
    ];
    const col = (x, title, fill, ink, key) => {
      const w = x === 6.85 ? 5.83 : 6.05;
      TXT(s, title, { x, y: 1.74, w, h: 0.48, shape: pptx.ShapeType.roundRect, rectRadius: 0.08, fill: { color: fill }, line: { color: fill, width: 0.75 }, fontSize: 13, bold: true, color: ink, valign: 'middle', margin: 12 });
      rows.forEach((r, i) => {
        const y = 2.34 + i * 0.83;
        card(s, x, y, w, 0.72, { radius: 0.08, fill: key === 'today' ? C.card : C.b50, line: key === 'today' ? C.line : C.b100, lineWidth: 0.75 });
        TXT(s, r[0], { x: x + 0.2, y: y + 0.06, w: w - 0.4, h: 0.27, fontSize: 11.5, bold: true, color: key === 'today' ? C.b950 : C.b800 });
        TXT(s, r[key === 'today' ? 1 : 2], { x: x + 0.2, y: y + 0.34, w: w - 0.4, h: 0.3, fontSize: 10, color: C.muted });
      });
    };
    col(0.65, T('با مدار ESG', 'With Madar ESG'), C.b800, C.white, 'after');
    col(6.85, T('وضعیت امروز', 'Today\'s way'), 'E7E1D3', C.ink, 'today');
    s.addNotes(T('چالش‌های امروز را با وضعیت مطلوب مقایسه کنید. تمرکز روی پنج نقطه است: داده‌ها، شروع پروژه، سنجش پیشرفت، جمع‌آوری شواهد و تهیه گزارش. هر ردیف سمت چپ، پاسخ مدار ESG به همان مشکل است.',
      'Contrast today\'s problems with the target state: data, starting an engagement, measuring progress, collecting evidence and preparing reports. Each row on the left is Madar ESG\'s answer to the same problem.'));
  }

  /* ====================== Slide 5 — Five steps ====================== */
  {
    const s = newSlide();
    header(s, 5, T('راه‌حل', 'The solution'), T('مدار ESG: یک مسیر پنج‌گامی از دامنه تا گزارش', 'Madar ESG: a five-step path from scope to report'));
    const steps = [
      [T('دامنه و ذینفعان', 'Scope & stakeholders'), T('تعریف صنعت، مرزهای گزارش‌دهی و ذینفعان کلیدی', 'Industry, reporting boundaries and key stakeholders')],
      [T('مادی‌بودن دوطرفه', 'Double materiality'), T('امتیاز تأثیر و مالی، ماتریس زنده و آستانه قابل تنظیم', 'Impact and financial scores, live matrix, adjustable threshold')],
      [T('شکاف انطباق', 'Compliance gap'), T('چک‌لیست GRI، ISSB، CSRD و SASB با وضعیت هر الزام', 'GRI, ISSB, CSRD and SASB checklists with status per requirement')],
      [T('داده و شواهد', 'Data & evidence'), T('درخواست داده با مسئول، مهلت، مقدار و شاهد', 'Data requests with owner, due date, value and evidence')],
      [T('اقدام و گزارش', 'Action & reporting'), T('کانبان اقدام‌ها، گزارش‌های آماده و خروجی PDF و JSON', 'Action kanban, ready reports and PDF/JSON output')],
    ];
    steps.forEach((st, i) => {
      const x = 0.65 + (4 - i) * 2.445;
      card(s, x, 1.85, 2.25, 3.3);
      numChip(s, x + 1.55, 2.05, 0.46, N(i + 1), C.b600);
      TXT(s, st[0], { x: x + 0.2, y: 2.68, w: 1.85, h: 0.7, fontSize: 14.5, bold: true, color: C.b950, valign: 'middle' });
      rect(s, x + 1.55, 3.45, 0.5, 0.035, C.gold);
      TXT(s, st[1], { x: x + 0.2, y: 3.62, w: 1.85, h: 1.35, fontSize: 11.5, color: C.muted, lineSpacingMultiple: 1.3 });
    });
    rr(s, 0.65, 5.42, 12.03, 1.12, { radius: 0.1, fill: C.b50, line: C.b100, lineWidth: 1 });
    TXT(s, T('خروجی هر گام، ورودی گام بعد است؛ پیشرفت پروژه و امتیاز آمادگی مشتری به‌صورت خودکار از داده واقعی محاسبه می‌شود.', 'The output of each step feeds the next; project progress and client readiness are calculated automatically from real data.'), { x: 1.0, y: 5.54, w: 11.35, h: 0.88, fontSize: 14.5, bold: true, color: C.b800, valign: 'middle' });
    s.addNotes(T('پنج گام را از راست به چپ معرفی کنید: دامنه و ذینفعان، مادی‌بودن دوطرفه، شکاف انطباق، داده و شواهد، اقدام و گزارش. تأکید کنید که گام‌ها به هم متصل‌اند و داده دوباره ثبت نمی‌شود.',
      'Present the five steps from right to left: scope and stakeholders, double materiality, compliance gap, data and evidence, action and reporting. Emphasise that the steps are connected and data is never entered twice.'));
  }

  /* ====================== Slide 6 — Capabilities ====================== */
  {
    const s = newSlide();
    header(s, 6, T('قابلیت‌ها', 'Capabilities'), T('یک فضای کاری کامل برای هر مشتری', 'A complete workspace for every client'));
    const feats = [
      [T('داشبورد پرتفوی', 'Portfolio dashboard'), T('نمای واحد از همه مشتریان، آمادگی، مهلت‌ها، هشدارها و فعالیت اخیر', 'One view of all clients, readiness, deadlines, alerts and recent activity')],
      [T('مادی‌بودن دوطرفه', 'Double materiality'), T('ماتریس تعاملی تأثیر و مالی با آستانه قابل تنظیم و فهرست اولویت‌ها', 'Interactive impact–financial matrix with an adjustable threshold and priority list')],
      [T('ذی‌نفعان', 'Stakeholders'), T('ماتریس قدرت–علاقه، گروه‌های ذی‌نفع و پیگیری وضعیت مشارکت', 'Power–interest matrix, stakeholder groups and engagement tracking')],
      [T('شکاف انطباق', 'Compliance gap'), T('چهار چارچوب جهانی، ۳۲ الزام و درصد پوشش محاسبه‌شده', 'Four global frameworks, 32 requirements and a calculated coverage rate')],
      [T('داده و شواهد', 'Data & evidence'), T('مسئول، مهلت، مقدار، شاهد و وضعیت روشن برای هر درخواست داده', 'Owner, due date, value, evidence and clear status for every data request')],
             [T('اقدام و گزارش', 'Action & reporting'), T('کانبان سه‌ستونه اقدام‌ها و شش نوع گزارش با پیش‌نمایش و PDF', 'Three-column action kanban and six report types with preview and PDF')],
    ];
    feats.forEach((f, idx) => {
      const c = idx % 3, row = Math.floor(idx / 3);
      const x = 0.65 + (2 - c) * 4.09;
      const y = row === 0 ? 1.82 : 4.02;
      card(s, x, y, 3.85, 2.05);
      const accent = [C.b600, C.gold, C.blue][c];
      rr(s, x + 3.33, y + 0.26, 0.24, 0.24, { radius: 0.05, fill: accent, line: accent, lineWidth: 0.5 });
      TXT(s, f[0], { x: x + 0.28, y: y + 0.6, w: 3.29, h: 0.42, fontSize: 16, bold: true, color: C.b950 });
      TXT(s, f[1], { x: x + 0.28, y: y + 1.08, w: 3.29, h: 0.85, fontSize: 12, color: C.muted, lineSpacingMultiple: 1.3 });
    });
    s.addNotes(T('شش قابلیت اصلی را مرور کنید. هر کارت یک نیاز روزمره مشاور را پوشش می‌دهد. فضای کاری مشتری، کتابخانه دانش و دوزبانگی در اسلایدهای بعدی توضیح داده می‌شوند.',
      'Review the six core capabilities. Each card covers a daily need of the consultant. The client workspace, knowledge library and bilingual use are covered in later slides.'));
  }

  /* ====================== Slide 7 — Inside the workspace ====================== */
  {
    const s = newSlide();
    header(s, 7, T('درون محصول', 'Inside the product'), T('فضای کاری هر مشتری: هفت ماژول به‌هم‌پیوسته', 'Each client workspace: seven connected modules'), 26);
    card(s, 0.65, 1.62, 7.52, 4.41);
    const shot = path.join(assetsDir, `app-dashboard-${L}.png`);
    if (fs.existsSync(shot)) {
      s.addImage({ path: shot, x: mx(0.71, 7.4), y: 1.68, w: 7.4, h: 4.29 });
    } else {
      rr(s, 0.71, 1.68, 7.4, 4.29, { radius: 0.06, fill: C.b50, line: C.b100, lineWidth: 0.75 });
      TXT(s, 'Madar ESG', { x: 0.71, y: 1.68, w: 7.4, h: 4.29, fontSize: 24, bold: true, color: C.b800, align: 'center', valign: 'middle' });
    }
    TXT(s, T('هفت ماژول', 'Seven modules'), { x: 8.35, y: 1.62, w: 4.33, h: 0.3, fontSize: 12.5, bold: true, color: C.goldDark });
    const mods = [
      [T('نمای کلی', 'Overview'), T('شاخص‌های کلیدی، مهلت‌ها و فعالیت اخیر', 'Key figures, deadlines and recent activity')],
      [T('مادی‌بودن', 'Materiality'), T('ماتریس تعاملی تأثیر و مالی با آستانه', 'Interactive impact–financial matrix with a threshold')],
      [T('ذی‌نفعان', 'Stakeholders'), T('ماتریس قدرت–علاقه و وضعیت مشارکت', 'Power–interest matrix and engagement status')],
      [T('شکاف انطباق', 'Compliance gap'), T('چک‌لیست چهار چارچوب و وضعیت هر الزام', 'Checklists for four frameworks, status per requirement')],
      [T('داده و شواهد', 'Data & evidence'), T('مسئول، مهلت، مقدار و شاهد هر درخواست', 'Owner, due date, value and evidence per request')],
      [T('برنامه اقدام', 'Action plan'), T('کانبان سه‌ستونه با پیشرفت خودکار', 'Three-column kanban with automatic progress')],
      [T('گزارش‌ها', 'Reports'), T('پیش‌نمایش، PDF و خروجی JSON', 'Preview, PDF and JSON export')],
    ];
    mods.forEach((m, i) => {
      const y = 1.98 + i * 0.6;
      TXT(s, `${N(i + 1)}. ${m[0]}`, { x: 8.35, y, w: 4.33, h: 0.26, fontSize: 11.5, bold: true, color: C.b950 });
      TXT(s, m[1], { x: 8.35, y: y + 0.255, w: 4.33, h: 0.28, fontSize: 9.5, color: C.muted });
    });
    rr(s, 0.65, 6.14, 12.03, 0.58, { radius: 0.08, fill: C.b50, line: C.b100, lineWidth: 1 });
    TXT(s, T('تصویر واقعی داشبورد نسخه ۱ (رابط فارسی)؛ با یک کلیک به نمای انگلیسی می‌رود.', 'Actual dashboard of version 1 (English interface); one click switches to the Persian view.'), { x: 1.0, y: 6.14, w: 11.33, h: 0.58, fontSize: 12, bold: true, color: C.b800, valign: 'middle' });
    s.addNotes(T('این تصویر، نمای واقعی محصول است، نه ماکاپ. هفت ماژول فضای کاری هر مشتری را نام ببرید و بگویید داده‌ها بین ماژول‌ها مشترک‌اند و دوباره وارد نمی‌شوند.',
      'This is the real product, not a mock-up. Name the seven modules of the client workspace and note that data is shared between modules and never entered twice.'));
  }

  /* ====================== Slide 8 — Readiness model ====================== */
  {
    const s = newSlide();
    header(s, 8, T('سنجش پیشرفت', 'Progress measurement'), T('آمادگی هر مشتری با یک عدد قابل دفاع سنجیده می‌شود', 'Client readiness is measured by one defensible number'));
    card(s, 0.65, 1.85, 5.75, 4.0);
    TXT(s, T('وزن ابعاد در امتیاز آمادگی', 'Dimension weights in the readiness score'), { x: 0.95, y: 2.05, w: 5.15, h: 0.36, fontSize: 14.5, bold: true, color: C.b950 });
    const bars = [
      [T('اعتبارسنجی مادی‌بودن', 'Materiality validation'), 30, C.b600],
      [T('پوشش شکاف انطباق', 'Compliance gap coverage'), 25, C.gold],
      [T('کامل بودن داده', 'Data completeness'), 30, C.blue],
      [T('پیشرفت اقدامات', 'Action progress'), 15, C.purple],
    ];
    bars.forEach((b, i) => {
      const y = 2.62 + i * 0.78;
      TXT(s, b[0], { x: 0.95, y, w: 3.9, h: 0.3, fontSize: 12.5, bold: true, color: C.ink });
      TXT(s, N(b[1]) + T('٪', '%'), { x: 5.15, y, w: 0.95, h: 0.3, fontSize: 12.5, bold: true, color: b[2], align: 'left', rtl: false });
      rr(s, 0.95, y + 0.36, 5.15, 0.16, { radius: 0.08, fill: C.line, line: C.line, lineWidth: 0.5 });
      rr(s, 0.95, y + 0.36, 5.15 * (b[1] / 30), 0.16, { radius: 0.08, fill: b[2], line: b[2], lineWidth: 0.5 });
    });
    const bl = [
      T('آمادگی، میانگین وزنی چهار بُعد است و برای هر مشتری و برای کل پرتفوی محاسبه می‌شود.', 'Readiness is the weighted average of four dimensions, calculated per client and for the whole portfolio.'),
      T('آستانه مادی‌بودن قابل تنظیم است؛ موضوعات بالای آستانه «مادی» شمرده می‌شوند.', 'The materiality threshold is adjustable; topics above it count as material.'),
      T('وضعیت هر درخواست داده و وجود شاهد، در «کامل بودن داده» اثر مستقیم دارد.', 'The status of every data request and the presence of evidence directly affect data completeness.'),
      T('اقدامات عقب‌افتاده در داشبورد، اعلان‌ها و گزارش‌ها برجسته می‌شوند.', 'Overdue actions are highlighted in the dashboard, alerts and reports.'),
      T('تفکیک ابعاد نشان می‌دهد گلوگاه هر پروژه کجاست: مادی‌بودن، شکاف، داده یا اجرا.', 'The breakdown shows where each project is blocked: materiality, gap, data or execution.'),
    ].map((txt) => ({ text: txt, options: { bullet: { code: '2022' }, breakLine: true } }));
    s.addText(bl, { x: mx(6.75, 5.93), y: 1.95, w: 5.93, h: 3.8, fontFace: FONT, rtlMode: fa, align: fa ? 'right' : 'left', color: C.ink, fontSize: 14, valign: 'top', margin: 0, paraSpaceAfter: 14, lineSpacingMultiple: 1.25 });
    s.addNotes(T('مدل آمادگی: ۳۰٪ اعتبارسنجی مادی‌بودن، ۲۵٪ پوشش شکاف، ۳۰٪ کامل بودن داده و ۱۵٪ پیشرفت اقدامات. این عدد به مدیران امکان مقایسه سریع پروژه‌ها و تشخیص گلوگاه را می‌دهد.',
      'Readiness model: 30% materiality validation, 25% gap coverage, 30% data completeness and 15% action progress. The score lets managers compare engagements quickly and see where each one is blocked.'));
  }

  /* ====================== Slide 9 — Standards & benchmarks ====================== */
  {
    const s = newSlide();
    header(s, 9, T('استانداردها و بنچمارک', 'Standards and benchmarks'), T('مبتنی بر استانداردهای جهانی و شش محصول مرجع', 'Built on global standards and six reference products'), 26);

    TXT(s, T('چارچوب‌های پوشش‌داده‌شده', 'Frameworks covered'), { x: 6.95, y: 1.72, w: 5.73, h: 0.32, fontSize: 14, bold: true, color: C.b950 });
    const fws = [
      ['GRI', T('گزارش تأثیر بر اقتصاد، محیط‌زیست و مردم', 'Reporting impact on the economy, environment and people'), C.b600],
      ['IFRS S1/S2', T('افشای پایداری و اقلیمی برای سرمایه‌گذاران', 'Sustainability and climate disclosure for investors'), C.blue],
      ['CSRD / ESRS', T('مادی‌بودن دوگانه و زنجیره ارزش', 'Double materiality and the value chain'), C.purple],
      ['SASB', T('موضوعات مادی مختص هر صنعت', 'Industry-specific material topics'), C.goldDark],
    ];
    fws.forEach((f, i) => {
      const y = 2.12 + i * 0.95;
      card(s, 6.95, y, 5.73, 0.82);
      rect(s, 12.63, y, 0.05, 0.82, f[2]);
      TXT(s, f[0], { x: 10.55, y: y + 0.1, w: 1.95, h: 0.62, fontSize: 14, bold: true, color: f[2], valign: 'middle', rtl: false });
      TXT(s, f[1], { x: 7.1, y: y + 0.1, w: 3.4, h: 0.62, fontSize: 11, color: C.muted, valign: 'middle', lineSpacingMultiple: 1.15 });
    });
    TXT(s, T('۸ الزام در چک‌لیست هر چارچوب؛ جمعاً ۳۲ الزام با وضعیت و درصد پوشش', '8 requirements per framework checklist; 32 in total with status and coverage'), { x: 6.95, y: 6.0, w: 5.73, h: 0.3, fontSize: 11, bold: true, color: C.b700 });

    TXT(s, T('شش بنچمارک بین‌المللی', 'Six international benchmarks'), { x: 0.65, y: 1.72, w: 6.05, h: 0.32, fontSize: 14, bold: true, color: C.b950 });
    const benches = [
      ['Ascend ESG', T('فرانسه', 'France')],
      ['Sami Pro', T('فرانسه', 'France')],
      ['Simplii · 7 Centre', T('بین‌المللی', 'International')],
      ['Materiality Master', T('بین‌المللی', 'International')],
      ['EnvWay', T('اروپا', 'Europe')],
      ['i-ESG', T('بین‌المللی', 'International')],
    ];
    benches.forEach((b, i) => {
      const y = 2.12 + i * 0.63;
      card(s, 0.65, y, 6.05, 0.54, { radius: 0.08 });
      TXT(s, N(i + 1), { x: 5.95, y: y + 0.09, w: 0.45, h: 0.36, fontSize: 12.5, bold: true, color: C.goldDark, align: 'center', valign: 'middle', rtl: false });
      TXT(s, b[0], { x: 1.85, y: y + 0.09, w: 4.0, h: 0.36, fontSize: 12.5, bold: true, color: C.b950, valign: 'middle', rtl: false });
      TXT(s, b[1], { x: 0.8, y: y + 0.09, w: 1.0, h: 0.36, fontSize: 10.5, color: C.muted, valign: 'middle', align: fa ? 'left' : 'right' });
    });
    TXT(s, T('منبع و شرح اقتباس هر بنچمارک در صفحه «متدولوژی و بنچمارک» داخل اپ موجود است.', 'The source and adaptation note for each benchmark is on the "Methodology & benchmarks" page in the app.'), { x: 0.65, y: 6.0, w: 6.05, h: 0.3, fontSize: 11, color: C.muted });
    s.addNotes(T('چهار چارچوب GRI، ISSB، CSRD و SASB پوشش داده شده‌اند و برای هر کدام هشت الزام در چک‌لیست وجود دارد. طراحی اپ از تجربه شش محصول مرجع خارجی اقتباس شده است.',
      'Four frameworks are covered — GRI, ISSB, CSRD and SASB — with eight checklist requirements for each. The design adapts lessons from six international reference products.'));
  }

  /* ====================== Slide 10 — Bilingual ====================== */
  {
    const s = newSlide();
    header(s, 10, T('دوزبانگی', 'Bilingual by design'), T('فارسیِ روان برای تیم شما، انگلیسی برای مشتریان بین‌المللی', 'Persian for your team, English for international clients'), 25);
    pill(s, T('فارسی  ⇄  English', 'English  ⇄  فارسی'), 5.5, 1.62, 2.33, 0.36, { fill: C.goldSoft, line: C.gold, color: C.goldDark, fontSize: 11.5 });

    const mock = (x, lang) => {
      const f = lang === 'fa';
      const M = (a, b) => (f ? a : b);
      const y = 2.12;
      const raw = (text, o) => s.addText(text, { fontFace: FONT, margin: 0, valign: 'top', color: C.ink, rtlMode: f, align: f ? 'right' : 'left', ...o });
      s.addShape(pptx.ShapeType.roundRect, { x, y, w: 5.83, h: 2.75, rectRadius: 0.1, fill: { color: C.card }, line: { color: C.line, width: 1 } });
      s.addShape(pptx.ShapeType.rect, { x, y, w: 5.83, h: 0.42, fill: { color: C.b950 }, line: { color: C.b950, width: 0.5 } });
      raw(M('داشبورد مشاوره', 'Advisory dashboard'), { x: x + 0.82, y: y + 0.05, w: 4.8, h: 0.32, fontSize: 11.5, bold: true, color: C.white, valign: 'middle' });
      [C.gold, C.b500, C.line].forEach((cc, k) => s.addShape(pptx.ShapeType.ellipse, { x: x + 0.23 + k * 0.18, y: y + 0.15, w: 0.12, h: 0.12, fill: { color: cc }, line: { color: cc, width: 0.5 } }));
      const tiles = [
        [C.b50, C.b100, M('آمادگی پرتفوی', 'Portfolio readiness'), M('۶۸٪', '68%'), C.b700, 19],
        [C.goldSoft, C.goldSoft, M('مهلت‌های نزدیک', 'Upcoming deadlines'), M('۲ مشتری', '2 clients'), C.goldDark, 17],
        ['FBEAE6', 'FBEAE6', M('اقدامات عقب‌افتاده', 'Overdue actions'), M('۳ اقدام', '3 actions'), C.red, 17],
      ];
      tiles.forEach((t, k) => {
        const tx = x + 0.23 + k * 1.84;
        s.addShape(pptx.ShapeType.roundRect, { x: tx, y: y + 0.6, w: 1.72, h: 0.86, rectRadius: 0.08, fill: { color: t[0] }, line: { color: t[1], width: 1 } });
        raw(t[2], { x: tx + 0.08, y: y + 0.68, w: 1.56, h: 0.26, fontSize: f ? 9.5 : 9, color: C.muted });
        raw(t[3], { x: tx + 0.08, y: y + 0.94, w: 1.56, h: 0.4, fontSize: t[5], bold: true, color: t[4] });
      });
      raw(M('ماتریس مادی‌بودن  ·  شکاف انطباق  ·  داده و شواهد  ·  برنامه اقدام  ·  ریسک‌ها  ·  گزارش‌ها', 'Materiality matrix  ·  Gap assessment  ·  Data & evidence  ·  Action plan  ·  Risks  ·  Reports'), { x: x + 0.23, y: y + 1.66, w: 5.37, h: 0.5, fontSize: f ? 10.5 : 10, color: C.muted, valign: 'middle' });
      s.addText(f ? 'راست‌به‌چپ' : 'LTR', { fontFace: FONT, rtlMode: false, align: 'center', valign: 'middle', margin: 0, x: x + 4.05, y: y + 2.2, w: 1.55, h: 0.34, fontSize: 10, bold: true, color: C.white, shape: pptx.ShapeType.roundRect, rectRadius: 0.17, fill: { color: f ? C.b600 : C.blue }, line: { color: f ? C.b600 : C.blue, width: 0.5 } });
    };
    mock(fa ? 6.85 : 0.65, 'fa');
    mock(fa ? 0.65 : 6.85, 'en');

    const feats = [
      [T('یک کلیک برای تغییر زبان', 'One click to switch language'), T('کل رابط، اعداد و تاریخ‌ها هم‌زمان عوض می‌شوند.', 'The whole interface, numbers and dates switch at once.')],
      [T('بدون نصب، روی هر دستگاه', 'No install, any device'), T('نسخه وب روی مرورگر کامپیوتر و موبایل کار می‌کند.', 'The web app runs in desktop and mobile browsers.')],
      [T('محتوای استاندارد دوزبانه', 'Bilingual standard content'), T('کتابخانه موضوعات و اقدام‌ها به هر دو زبان آماده است.', 'The library of topics and actions is ready in both languages.')],
    ];
    feats.forEach((f, i) => {
      const x = 0.65 + (2 - i) * 4.09;
      card(s, x, 5.12, 3.85, 1.5);
      TXT(s, f[0], { x: x + 0.24, y: 5.28, w: 3.37, h: 0.34, fontSize: 13.5, bold: true, color: C.b950 });
      TXT(s, f[1], { x: x + 0.24, y: 5.68, w: 3.37, h: 0.78, fontSize: 11, color: C.muted, lineSpacingMultiple: 1.25 });
    });
    s.addNotes(T('زبان اصلی اپ فارسی و راست‌به‌چپ است. با یک کلیک به انگلیسی و چپ‌به‌راست تغییر می‌کند. اپ تحت وب است و روی موبایل هم چیدمان واکنش‌گرا دارد.',
      'The default language is Persian, right to left. One click switches to English, left to right. The app is web-based and responsive on mobile.'));
  }

  /* ====================== Slide 11 — Data & security ====================== */
  {
    const s = newSlide();
    header(s, 11, T('داده و امنیت', 'Data and security'), T('داده مشتری در اختیار دفتر می‌ماند', 'Client data stays in the firm\'s hands'));
    const cols = [
      { t: T('امروز — نسخه ۱', 'Today — version 1'), fill: C.b50, line: C.b100, ink: C.b800, items: [T('ذخیره‌سازی محلی در مرورگر همان دستگاه (localStorage)', 'Stored locally in the browser on the same device (localStorage)'), T('هیچ داده‌ای به سرور ارسال نمی‌شود', 'No data is sent to a server'), T('خروجی کامل JSON برای پشتیبان‌گیری و انتقال', 'Full JSON export for backup and transfer')] },
      { t: T('گام بعد — فاز ۱', 'Next — phase 1'), fill: C.goldSoft, line: C.gold, ink: C.goldDark, items: [T('بک‌اند ابری و پایگاه داده', 'Cloud backend and database'), T('ورود کاربر و نقش‌های دسترسی', 'User sign-in and access roles'), T('پشتیبان‌گیری خودکار', 'Automatic backups')] },
      { t: T('اصول حاکم', 'Guiding principles'), fill: C.card, line: C.line, ink: C.b950, items: [T('مالکیت داده نزد دفتر و مشتری باقی می‌ماند', 'Data ownership stays with the firm and its client'), T('دسترسی بر پایه نقش و اصل حداقل دسترسی', 'Role-based access on a least-privilege basis'), T('امکان استقرار اختصاصی در فازهای بعد', 'Option of dedicated deployment in later phases')] },
    ];
    cols.forEach((c, i) => {
      const x = 0.65 + (2 - i) * 4.09;
      card(s, x, 1.85, 3.85, 3.5, { fill: c.fill, line: c.line });
      numChip(s, x + 3.15, 2.08, 0.44, N(i + 1), c.ink === C.b950 ? C.b600 : c.ink, 13);
      TXT(s, c.t, { x: x + 0.26, y: 2.12, w: 2.8, h: 0.4, fontSize: 14.5, bold: true, color: c.ink, valign: 'middle' });
      const items = c.items.map((txt) => ({ text: txt, options: { bullet: { code: '2022' }, breakLine: true } }));
      s.addText(items, { x: mx(x + 0.26, 3.33), y: 2.7, w: 3.33, h: 2.45, fontFace: FONT, rtlMode: fa, align: fa ? 'right' : 'left', color: C.ink, fontSize: 12, valign: 'top', margin: 0, paraSpaceAfter: 10, lineSpacingMultiple: 1.3 });
    });
    rr(s, 0.65, 5.62, 12.03, 0.95, { radius: 0.1, fill: C.b950, line: C.b950, lineWidth: 1 });
    TXT(s, T('معماری فازبندی‌شده: نسخه ۱ برای ارزیابی و استفاده تک‌کاربره؛ فاز ۱ برای استفاده تیمی با ورود کاربر، نقش‌ها و پشتیبان‌گیری.', 'Phased architecture: version 1 for evaluation and single-user work; phase 1 for team use with sign-in, roles and backups.'), { x: 1.0, y: 5.62, w: 11.33, h: 0.95, fontSize: 14, bold: true, color: C.white, valign: 'middle' });
    s.addNotes(T('شفاف باشید: در نسخه ۱ داده‌ها فقط روی همان دستگاه ذخیره می‌شوند و به سرور نمی‌روند. فاز ۱ بک‌اند ابری، ورود کاربر، نقش‌ها و پشتیبان‌گیری را اضافه می‌کند. مالکیت داده نزد دفتر و مشتری می‌ماند.',
      'Be clear: in version 1 data is stored only on the same device and never sent to a server. Phase 1 adds a cloud backend, sign-in, roles and backups. Data ownership stays with the firm and its client.'));
  }

  /* ====================== Slide 12 — Value ====================== */
  {
    const s = newSlide();
    header(s, 12, T('ارزش', 'Value'), T('ارزش پیشنهادی برای دفتر مشاوره و هیئت مدیره', 'Value for the advisory firm and the board'));
    const vals = [
      [T('کارایی', 'Efficiency'), T('هر داده یک بار ثبت می‌شود و در همه بخش‌ها و گزارش‌ها استفاده می‌شود؛ دوباره‌کاری حذف می‌شود.', 'Data is entered once and used across all sections and reports; duplicate work disappears.')],
      [T('کیفیت یکنواخت', 'Consistent quality'), T('یک چارچوب واحد و کتابخانه استاندارد برای همه مشتریان؛ کیفیت به فرد وابسته نیست.', 'One framework and one standard library for every client; quality does not depend on one person.')],
      [T('مدیریت ریسک', 'Risk management'), T('نمای زنده از مهلت‌ها، شکاف‌ها و اقدامات عقب‌افتاده برای تصمیم به‌موقع.', 'A live view of deadlines, gaps and overdue actions for timely decisions.')],
      [T('رشد ظرفیت', 'Capacity growth'), T('هر مشاور پروژه‌های بیشتری را هم‌زمان پیش می‌برد و دانش دفتر ماندگار می‌شود.', 'Each consultant runs more engagements at once, and the firm\'s knowledge stays in the system.')],
    ];
    vals.forEach((v, i) => {
      const x = 0.65 + (3 - i) * 3.04;
      card(s, x, 1.85, 2.9, 3.0);
      rect(s, x + 2.15, 1.85, 0.75, 0.07, C.gold);
      TXT(s, N('0' + (i + 1)), { x: x + 0.24, y: 2.02, w: 0.6, h: 0.3, fontSize: 12.5, bold: true, color: C.goldDark, align: 'left', rtl: false });
      TXT(s, v[0], { x: x + 0.24, y: 2.38, w: 2.42, h: 0.5, fontSize: 16, bold: true, color: C.b950, valign: 'middle' });
      TXT(s, v[1], { x: x + 0.24, y: 2.98, w: 2.42, h: 1.7, fontSize: 11.5, color: C.muted, lineSpacingMultiple: 1.35 });
    });
    rr(s, 0.65, 5.1, 12.03, 1.55, { radius: 0.1, fill: C.b950, line: C.b950, lineWidth: 1 });
    TXT(s, T('دارایی دانشی دفتر: کتابخانه موضوعات، اقدام‌ها و درخواست‌های داده استاندارد', 'The firm\'s knowledge asset: a library of standard topics, actions and data requests'), { x: 1.0, y: 5.28, w: 11.33, h: 0.4, fontSize: 15.5, bold: true, color: C.white });
    TXT(s, T('گزارش‌ها با نام و برند دفتر مشاوره تولید می‌شوند و آماده ارائه به مشتری و حسابرس هستند.', 'Reports are produced under the advisory firm\'s brand and are ready for clients and auditors.'), { x: 1.0, y: 5.76, w: 11.33, h: 0.6, fontSize: 12.5, color: C.b100, lineSpacingMultiple: 1.25 });
    s.addNotes(T('ارزش را در چهار محور ارائه کنید: کارایی، کیفیت یکنواخت، مدیریت ریسک و رشد ظرفیت. سپس بر دارایی دانشی دفتر و برند مشاور در گزارش‌ها تأکید کنید.',
      'Present value in four areas: efficiency, consistent quality, risk management and capacity growth. Then emphasise the firm\'s knowledge asset and its brand in client reports.'));
  }

  /* ====================== Slide 13 — Success measures ====================== */
  {
    const s = newSlide();
    header(s, 13, T('سنجش موفقیت', 'Measuring success'), T('پنج سنجه برای پایلوت؛ هدف پس از ثبت مقدار پایه تعیین می‌شود', 'Five pilot measures; targets are set after the baseline is recorded'), 24);
    const measures = [
      [T('زمان آماده‌سازی هر گزارش مشتری', 'Time to prepare each client report'), T('زمان ثبت‌شده از شروع تا تحویل گزارش در پایلوت', 'Recorded time from start to report delivery during the pilot')],
      [T('ظرفیت مشتری هم‌زمان برای هر مشاور', 'Concurrent clients per consultant'), T('میانگین تعداد پروژه‌های فعال هر مشاور', 'Average number of active engagements per consultant')],
      [T('پوشش الزامات در اولین ارزیابی', 'Requirement coverage at first assessment'), T('درصد میانگین پوشش شکاف در چهار چارچوب', 'Average gap coverage across the four frameworks')],
      [T('شواهد تأییدشده در مهلت', 'Evidence validated on time'), T('سهم درخواست‌های داده با شاهد تأییدشده پیش از مهلت', 'Share of data requests with evidence validated before the due date')],
      [T('گزارش‌های بدون بازکاری اساسی', 'Reports delivered without major rework'), T('سهم گزارش‌های تحویل‌شده که بازنویسی اساسی نداشتند', 'Share of delivered reports that needed no major rewrite')],
    ];
    measures.forEach((m, i) => {
      const y = 1.82 + i * 0.84;
      card(s, 0.65, y, 12.03, 0.72);
      numChip(s, 0.88, y + 0.13, 0.46, N(i + 1), C.b600, 13);
      TXT(s, m[0], { x: 6.45, y, w: 5.95, h: 0.72, fontSize: 13.5, bold: true, color: C.b950, valign: 'middle' });
      TXT(s, m[1], { x: 1.55, y, w: 4.7, h: 0.72, fontSize: 10.5, color: C.muted, valign: 'middle' });
    });
    rr(s, 0.65, 6.12, 12.03, 0.6, { radius: 0.08, fill: C.b50, line: C.b100, lineWidth: 1 });
    TXT(s, T('مقدار پایه در دو هفته نخست پایلوت ثبت می‌شود و سپس هدف کمی با تصویب هیئت مدیره تعیین می‌شود.', 'The baseline is recorded in the first two weeks of the pilot; numeric targets are then agreed with the board.'), { x: 1.0, y: 6.12, w: 11.33, h: 0.6, fontSize: 12, bold: true, color: C.b800, valign: 'middle' });
    s.addNotes(T('پنج سنجه پیشنهادی برای پایلوت را معرفی کنید. عدد پایه در دو هفته اول اندازه‌گیری می‌شود و بعد هدف کمی با هیئت مدیره توافق می‌شود؛ از این‌که عدد بی‌پشتوانه وعده ندهیم.',
      'Introduce the five proposed pilot measures. The baseline is measured in the first two weeks; numeric targets are then agreed with the board, so no unsupported numbers are promised.'));
  }

  /* ====================== Slide 14 — Roadmap ====================== */
  {
    const s = newSlide();
    header(s, 14, T('نقشه راه', 'Roadmap'), T('از نسخه ۱ تا محصول تیمی: مسیر پیش رو', 'From version 1 to a team product: the road ahead'));
    const phases = [
      { badge: T('امروز', 'Today'), time: T('نسخه ۱ — آماده استفاده', 'Version 1 — ready to use'), fill: C.b600, items: [T('وب‌اپ کامل با هفت ماژول مشتری', 'Complete web app with seven client modules'), T('گزارش PDF و JSON', 'PDF and JSON reports'), T('کتابخانه دانش دوزبانه', 'Bilingual knowledge library')] },
      { badge: T('فاز ۱', 'Phase 1'), time: T('۱ تا ۲ ماه', '1–2 months'), fill: C.gold, items: [T('بک‌اند ابری و پایگاه داده', 'Cloud backend and database'), T('ورود کاربر و نقش‌ها', 'User sign-in and roles'), T('پشتیبان‌گیری خودکار', 'Automatic backups')] },
      { badge: T('فاز ۲', 'Phase 2'), time: T('۲ تا ۴ ماه', '2–4 months'), fill: C.blue, items: [T('پورتال اختصاصی مشتری', 'Dedicated client portal'), T('گردش تأیید و امضای شواهد', 'Evidence sign-off flow'), T('اعلان و ایمیل خودکار', 'Automated notifications')] },
      { badge: T('فاز ۳', 'Phase 3'), time: T('۴ تا ۶ ماه', '4–6 months'), fill: C.purple, items: [T('دستیار خلاصه و کنترل کیفیت', 'AI summaries and QA checks'), T('اتصال به ERP و سامانه‌های سنجش', 'ERP and metering connectors'), T('خروجی iXBRL برای CSRD', 'iXBRL output for CSRD')] },
    ];
    phases.forEach((ph, i) => {
      const x = 0.65 + (3 - i) * 3.04;
      card(s, x, 1.92, 2.9, 3.32);
      pill(s, ph.badge, x + 1.8, 2.1, 0.92, 0.32, { fill: ph.fill, fontSize: 10.5 });
      TXT(s, ph.time, { x: x + 0.24, y: 2.55, w: 2.42, h: 0.42, fontSize: 13.5, bold: true, color: C.b950, valign: 'middle' });
      rect(s, x + 2.0, 3.03, 0.66, 0.035, C.gold);
      ph.items.forEach((t, k) => {
        const iy = 3.2 + k * 0.62;
        ell(s, x + 2.5, iy + 0.12, 0.08, 0.08, ph.fill, ph.fill);
        TXT(s, t, { x: x + 0.2, y: iy, w: 2.22, h: 0.56, fontSize: 11.5, color: C.muted, lineSpacingMultiple: 1.15 });
      });
    });
    TXT(s, T('زمان‌بندی تخمینی است و به منابع تیم و تصویب هیئت مدیره بستگی دارد.', 'The timing is an estimate and depends on team resources and board approval.'), { x: 0.65, y: 5.52, w: 12.03, h: 0.36, fontSize: 12, color: C.muted });
    s.addNotes(T('وضعیت امروز: نسخه ۱ کامل و قابل استفاده است. برای استفاده تیمی، فاز ۱ (بک‌اند، ورود کاربر، پشتیبان‌گیری) پیشنهاد می‌شود. فازهای ۲ و ۳ ارزش افزوده و تمایز محصول هستند.',
      'Today: version 1 is complete and usable. For team use, phase 1 is proposed — backend, sign-in and backups. Phases 2 and 3 add further value and differentiation.'));
  }

  /* ====================== Slide 15 — Risks ====================== */
  {
    const s = newSlide();
    header(s, 15, T('ریسک‌ها', 'Risks'), T('ریسک‌های اصلی و راهکار کاهش آن‌ها', 'Main risks and how we reduce them'));
    const rows = [
      [T('پذیرش پایین در تیم مشاوره', 'Low adoption by the advisory team'), T('آموزش گام‌به‌گام، رابط فارسی، کتابخانه آماده و پایلوت با دو مشاور پیشرو', 'Step-by-step training, Persian interface, ready library and a pilot with two lead consultants')],
      [T('کیفیت و کامل بودن داده مشتری', 'Client data quality and completeness'), T('درخواست داده استاندارد با مسئول و مهلت؛ نمایش وضعیت شاهد در داشبورد', 'Standard data requests with owner and due date; evidence status shown in the dashboard')],
      [T('تغییر مستمر استانداردها', 'Continuous changes in standards'), T('چک‌لیست‌ها و کتابخانه به‌روزرسانی‌پذیر؛ محتوای استاندارد متمرکز در یک جا', 'Updatable checklists and library; standard content kept in one central place')],
      [T('امنیت و وابستگی به زیرساخت ابری', 'Security and cloud dependency'), T('معماری فازبندی‌شده، ورود کاربر و نقش‌ها، پشتیبان‌گیری خودکار و امکان استقرار اختصاصی', 'Phased architecture, sign-in and roles, automatic backups and a dedicated deployment option')],
      [T('نبود مالک مشخص محصول', 'No clear product owner'), T('تعیین مالک محصول و برنامه معرفی به مشتریان منتخب (تصمیم سوم)', 'Appoint a product owner and a pilot plan for selected clients (decision three)')],
    ];
    const head = (x, w, text, fill) => TXT(s, text, { x, y: 1.76, w, h: 0.44, shape: pptx.ShapeType.roundRect, rectRadius: 0.08, fill: { color: fill }, line: { color: fill, width: 0.75 }, fontSize: 12.5, bold: true, color: C.white, valign: 'middle', margin: 12 });
    head(6.95, 5.73, T('ریسک', 'Risk'), C.b900);
    head(0.65, 6.05, T('راهکار کاهش', 'Mitigation'), C.b700);
    rows.forEach((r, i) => {
      const y = 2.32 + i * 0.76;
      TXT(s, r[0], { x: 6.95, y, w: 5.73, h: 0.68, shape: pptx.ShapeType.roundRect, rectRadius: 0.08, fill: { color: C.card }, line: { color: C.line, width: 0.75 }, fontSize: 12.5, bold: true, color: C.b950, valign: 'middle', margin: 12, lineSpacingMultiple: 1.1 });
      TXT(s, r[1], { x: 0.65, y, w: 6.05, h: 0.68, shape: pptx.ShapeType.roundRect, rectRadius: 0.08, fill: { color: C.b50 }, line: { color: C.b100, width: 0.75 }, fontSize: 11.5, color: C.ink, valign: 'middle', margin: 12, lineSpacingMultiple: 1.1 });
    });
    s.addNotes(T('هر ریسک را با راهکار کاهش آن کنار هم بگذارید. دو ریسک کلیدی برای تصمیم امروز: پذیرش تیم و نبود مالک محصول. مالک محصول و پایلوت با دو مشاور پیشرو، هر دو را پوشش می‌دهد.',
      'Pair each risk with its mitigation. Two risks matter most for today\'s decision: team adoption and the missing product owner. A named owner and a pilot with two lead consultants address both.'));
  }

  /* ====================== Slide 16 — Decisions ====================== */
  {
    const s = newSlide(C.b950);
    ell(s, -1.6, 4.4, 4.6, 4.6, C.b900, C.b900, 0.75, { fillTransparency: 40 });
    TXT(s, T('جمع‌بندی', 'Summary'), { x: 0.7, y: 0.5, w: 6, h: 0.3, fontSize: 12.5, bold: true, color: C.gold });
    TXT(s, T('تصمیم‌های پیشنهادی برای هیئت مدیره', 'Decisions requested from the board'), { x: 0.7, y: 0.82, w: 11.93, h: 0.72, fontSize: 27, bold: true, color: C.white, valign: 'middle' });
    rect(s, 11.9, 1.62, 0.73, 0.05, C.gold);
    const decisions = [
      T('تصویب مدار ESG به‌عنوان سامانه استاندارد دفتر برای مدیریت پروژه‌های مشاوره پایداری.', 'Approve Madar ESG as the firm\'s standard system for managing ESG advisory engagements.'),
      T('تخصیص بودجه فاز ۱: بک‌اند ابری، ورود کاربر، نقش‌ها و پشتیبان‌گیری خودکار.', 'Fund phase 1: cloud backend, user sign-in, roles and automatic backups.'),
      T('تعیین مالک محصول و برنامه معرفی به مشتریان منتخب برای دریافت بازخورد.', 'Appoint a product owner and a plan to pilot with selected clients for feedback.'),
    ];
    decisions.forEach((d, i) => {
      const y = 1.95 + i * 1.14;
      rr(s, 0.7, y, 11.93, 0.96, { radius: 0.1, fill: C.b900, line: C.b700, lineWidth: 1 });
      numChip(s, 11.65, y + 0.21, 0.54, N(i + 1), C.gold, 16);
      TXT(s, d, { x: 1.1, y: y + 0.08, w: 10.3, h: 0.8, fontSize: 15, bold: true, color: C.white, valign: 'middle' });
    });
    TXT(s, T('مدار ESG — از داده تا گزارش، در یک مسیر منسجم.', 'Madar ESG — from data to report, in one coherent path.'), { x: 0.7, y: 5.62, w: 11.93, h: 0.5, fontSize: 20, bold: true, color: C.gold, align: 'center' });
    TXT(s, T('از توجه شما سپاسگزاریم.', 'Thank you for your attention.'), { x: 0.7, y: 6.14, w: 11.93, h: 0.36, fontSize: 13, color: C.b100, align: 'center' });
    TXT(s, T('مدار ESG  ·  ارائه به هیئت مدیره', 'Madar ESG  ·  Board presentation'), { x: 7.9, y: 7.1, w: 4.73, h: 0.24, fontSize: 9, color: '6F8C80' });
    TXT(s, N(16), { x: 0.7, y: 7.1, w: 0.8, h: 0.24, fontSize: 9, color: '6F8C80', align: fa ? 'left' : 'right', rtl: false });
    s.addNotes(T('سه تصمیم را بخواهید: تصویب محصول به‌عنوان سامانه استاندارد دفتر، تخصیص بودجه فاز ۱ برای استفاده تیمی، و تعیین مالک محصول و برنامه معرفی به مشتریان. سپس جلسه را برای پرسش و پاسخ باز بگذارید.',
      'Ask for three decisions: approve the product as the firm\'s standard system, fund phase 1 for team use, and appoint a product owner with a client pilot plan. Then open the floor for questions.'));
  }

  /* ====================== Slide 17 — Closing ====================== */
  {
    const s = newSlide(C.b950);
    ell(s, 9.0, -1.8, 5.6, 5.6, C.b900, C.b900, 0.75, { fillTransparency: 45 });
    ell(s, -1.4, 5.1, 3.8, 3.8, C.b900, C.b900, 0.75, { fillTransparency: 50 });
    pill(s, T('پرسش و پاسخ', 'Questions and discussion'), 5.37, 1.75, 2.6, 0.38, { fill: C.b900, line: C.gold, color: C.gold, fontSize: 11.5 });
    TXT(s, T('از توجه شما سپاسگزاریم.', 'Thank you.'), { x: 0.7, y: 2.55, w: 11.93, h: 1.0, fontSize: 40, bold: true, color: C.white, align: 'center', valign: 'middle' });
    TXT(s, T('مدار ESG — از داده تا گزارش، در یک مسیر منسجم.', 'Madar ESG — from data to report, in one coherent path.'), { x: 0.7, y: 3.72, w: 11.93, h: 0.5, fontSize: 19, bold: true, color: C.gold, align: 'center' });
    rr(s, 3.4, 4.62, 6.53, 0.62, { radius: 0.12, fill: C.b900, line: C.b700, lineWidth: 1 });
    TXT(s, T('نسخه نمایشی: app-madar-esg.pages.dev', 'Live demo: app-madar-esg.pages.dev'), { x: 3.4, y: 4.62, w: 6.53, h: 0.62, fontSize: 14, bold: true, color: C.b100, align: 'center', valign: 'middle', rtl: false });
    TXT(s, T('مشاوران پایداری مدار  ·  دی ۱۴۰۵', 'Madar Sustainability Advisors  ·  December 2026'), { x: 0.7, y: 5.62, w: 11.93, h: 0.4, fontSize: 12.5, color: C.pale, align: 'center' });
    TXT(s, T('مدار ESG  ·  ارائه به هیئت مدیره', 'Madar ESG  ·  Board presentation'), { x: 7.9, y: 7.1, w: 4.73, h: 0.24, fontSize: 9, color: '6F8C80' });
    TXT(s, N(17), { x: 0.7, y: 7.1, w: 0.8, h: 0.24, fontSize: 9, color: '6F8C80', align: fa ? 'left' : 'right', rtl: false });
    s.addNotes(T('با یادآوری نسخه نمایشی و دعوت به پرسش، جلسه را ببندید. لینک نسخه نمایشی روی همین اسلاید در دسترس است.',
      'Close by pointing to the live demo and inviting questions. The demo link is on this slide.'));
  }

  return pptx;
}
