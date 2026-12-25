/*
 * Generates the board materials for Madar ESG:
 *   docs/Madar-ESG-Introduction.docx   (board introduction document, Persian)
 *   docs/Madar-ESG-Board-Deck-FA.pptx  (17-slide board presentation, Persian)
 *   docs/Madar-ESG-Board-Deck-EN.pptx  (17-slide board presentation, English)
 *
 * Run from a folder that has `docx` and `pptxgenjs` installed:
 *   OUT_DIR=<project>/docs node generate-board-materials.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PptxGenJS from 'pptxgenjs';
import { buildDecks } from './deck-builder.mjs';
import {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  WidthType, AlignmentType, ShadingType, BorderStyle, VerticalAlign, PageBreak, Footer,
} from 'docx';

const OUT = process.env.OUT_DIR || path.resolve('docs');
fs.mkdirSync(OUT, { recursive: true });

const faNum = (v) => String(v).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

/* ================================================================== */
/*  DOCX — سند معرفی برای هیئت مدیره                                    */
/* ================================================================== */

const D = {
  ink: '15261F', brand: '154B3A', brand2: '227A5C', brandDark: '0D2C23',
  muted: '67736D', gold: '946118', line: 'D6CFBD', soft: 'EEF8F3', goldSoft: 'FBF0DA',
};
const DF = 'Tahoma';

const run = (text, o = {}) => new TextRun({ text, rightToLeft: true, font: DF, size: 22, color: D.ink, ...o });
const para = (text, o = {}) => new Paragraph({
  bidirectional: true, alignment: AlignmentType.RIGHT,
  spacing: o.spacing || { after: 130, line: 310 },
  children: [run(text, o.run)],
});
const lead = (title, text) => new Paragraph({
  bidirectional: true, alignment: AlignmentType.RIGHT,
  spacing: { after: 110, line: 310 },
  children: [run(title + ': ', { bold: true, size: 22, color: D.brand }), run(text, { size: 22 })],
});
const bullet = (text, title) => new Paragraph({
  bidirectional: true, alignment: AlignmentType.RIGHT, bullet: { level: 0 },
  spacing: { after: 70, line: 300 },
  children: title ? [run(title + ': ', { bold: true, color: D.brand }), run(text)] : [run(text)],
});
const h1 = (text) => new Paragraph({
  bidirectional: true, alignment: AlignmentType.RIGHT, keepNext: true,
  spacing: { before: 340, after: 130 },
  children: [run(text, { bold: true, size: 34, color: D.brand })],
});
const h2 = (text) => new Paragraph({
  bidirectional: true, alignment: AlignmentType.RIGHT, keepNext: true,
  spacing: { before: 220, after: 80 },
  children: [run(text, { bold: true, size: 25, color: D.brand2 })],
});

const thin = { style: BorderStyle.SINGLE, size: 4, color: D.line };
const tableBorders = { top: thin, bottom: thin, left: thin, right: thin, insideHorizontal: thin, insideVertical: thin };

function cell(text, width, header = false) {
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    shading: header ? { type: ShadingType.CLEAR, fill: D.brand, color: 'auto' } : { type: ShadingType.CLEAR, fill: 'FFFEFA', color: 'auto' },
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 90, bottom: 90, left: 130, right: 130 },
    children: [new Paragraph({
      bidirectional: true, alignment: AlignmentType.RIGHT, spacing: { after: 0, line: 280 },
      children: [run(text, { bold: header, color: header ? 'FFFFFF' : D.ink, size: 20 })],
    })],
  });
}

function table(headers, rows, widths) {
  const total = widths.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: total, type: WidthType.DXA },
    columnWidths: widths,
    visuallyRightToLeft: true,
    borders: tableBorders,
    rows: [
      new TableRow({ tableHeader: true, children: headers.map((h, i) => cell(h, widths[i], true)) }),
      ...rows.map((r) => new TableRow({ children: r.map((c, i) => cell(c, widths[i])) })),
    ],
  });
}

const spacer = (after = 120) => new Paragraph({ bidirectional: true, spacing: { after, line: 200 }, children: [run('')] });

const doc = new Document({
  creator: 'Madar ESG',
  title: 'مدار ESG — سند معرفی برای هیئت مدیره',
  description: 'معرفی پلتفرم مشاوره پایداری مدار ESG',
  styles: { default: { document: { run: { font: DF, size: 22, rightToLeft: true } } } },
  sections: [{
    properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          bidirectional: true, alignment: AlignmentType.CENTER,
          children: [run('مدار ESG  |  سند معرفی برای هیئت مدیره  |  محرمانه', { size: 16, color: D.muted })],
        })],
      }),
    },
    children: [
      /* ---------------- Cover ---------------- */
      spacer(1500),
      new Paragraph({ bidirectional: true, alignment: AlignmentType.RIGHT, spacing: { after: 60 }, children: [run('مدار ESG', { size: 72, bold: true, color: D.brand })] }),
      new Paragraph({ bidirectional: true, alignment: AlignmentType.RIGHT, spacing: { after: 240 }, children: [run('Madar ESG', { size: 26, bold: true, color: D.gold, rightToLeft: false })] }),
      new Paragraph({ bidirectional: true, alignment: AlignmentType.RIGHT, spacing: { after: 120 }, children: [run('سامانه یکپارچه مدیریت پروژه‌های مشاوره پایداری', { size: 32, bold: true, color: D.ink })] }),
      new Paragraph({ bidirectional: true, alignment: AlignmentType.RIGHT, spacing: { after: 500 }, children: [run('از دامنه و مادی‌بودن تا داده، اقدام و گزارش؛ همه در یک فضای کاری', { size: 24, color: D.muted })] }),
      new Paragraph({ bidirectional: true, spacing: { after: 420 }, border: { bottom: { style: BorderStyle.SINGLE, size: 18, color: 'C9943E', space: 4 } }, children: [run('')] }),
      para('سند معرفی برای هیئت مدیره', { run: { bold: true, size: 28, color: D.brand }, spacing: { after: 100, line: 320 } }),
      para('نسخه ۱.۰  |  دی ۱۴۰۵ (دسامبر ۲۰۲۶)', { run: { size: 22, color: D.muted }, spacing: { after: 60, line: 300 } }),
      para('تهیه‌شده توسط تیم توسعه مدار ESG', { run: { size: 20, color: D.muted }, spacing: { after: 60, line: 300 } }),
      para('محرمانه — برای بررسی داخلی هیئت مدیره', { run: { size: 20, color: D.gold }, spacing: { after: 60, line: 300 } }),
      new Paragraph({ children: [new PageBreak()] }),

      /* ---------------- 1. Executive summary ---------------- */
      h1('۱. خلاصه اجرایی'),
      para('مدار ESG یک پلتفرم تحت‌وب برای دفاتر مشاوره پایداری است که کل چرخه پروژه‌های مشاوره ESG را در یک فضای کاری منسجم گرد می‌آورد: از تعیین دامنه و ذی‌نفعان تا ارزیابی مادی‌بودن دوطرفه، سنجش شکاف انطباق، جمع‌آوری داده و شواهد، برنامه اقدام و در نهایت تولید گزارش.'),
      para('رابط اصلی اپ فارسی و راست‌به‌چپ است و با یک کلیک به انگلیسی و چپ‌به‌راست تغییر می‌کند. همه محاسبات، هشدارها، نمودارها و گزارش‌ها از داده واقعی پروژه استخراج می‌شوند و امتیاز آمادگی هر مشتری به‌صورت خودکار محاسبه می‌شود.'),
      h2('آنچه امروز آماده است'),
      bullet('پنج گام کاری به‌هم‌پیوسته در یک فضای کاری اختصاصی برای هر مشتری', 'گردش کار'),
      bullet('داشبورد پرتفوی با شاخص‌های کلیدی، سلامت پرتفوی، مهلت‌های نزدیک و اقدامات نیازمند توجه', 'نمای مدیریتی'),
      bullet('چک‌لیست شکاف انطباق برای GRI، IFRS S1/S2، CSRD/ESRS و SASB (۳۲ الزام)', 'انطباق با استانداردها'),
      bullet('شش نوع گزارش قابل پیش‌نمایش، چاپ و تبدیل به PDF و خروجی JSON (شامل گزارش پایداری GRI)', 'گزارش‌دهی'),
      bullet('کتابخانه دانش دوزبانه شامل ۱۳ موضوع، ۱۷ درخواست داده و ۱۱ اقدام استاندارد', 'دارایی دانشی'),
      bullet('ریسک‌ریجستر، لاگ تعامل ذی‌نفعان و تنظیمات گزارش‌دهی (دامنه، بسامد، اطمینان‌بخشی، نشان و جایزه ESG)', 'مدیریت ریسک و گزارش‌دهی'),

      /* ---------------- 2. Problem ---------------- */
      h1('۲. مسئله: چرا به مدار ESG نیاز داریم؟'),
      para('دفاتر مشاوره پایداری امروز با پروژه‌هایی روبه‌رو هستند که داده‌هایشان در فایل‌های صفحه‌گسترده، ایمیل و پیام‌رسان پراکنده است. هر پروژه تقریباً از صفر شروع می‌شود، کیفیت خروجی به تجربه افراد وابسته است و تصویر واحدی از وضعیت همه مشتریان وجود ندارد.'),
      spacer(60),
      table(['چالش امروز', 'پیامد برای دفتر مشاوره'], [
        ['داده‌ها در فایل و ایمیل پراکنده‌اند', 'دوباره‌کاری، خطا و از دست رفتن دانش پروژه'],
        ['هر پروژه از صفر شروع می‌شود', 'زمانبر بودن و یکنواخت نبودن کیفیت خروجی'],
        ['نبود نمای واحد از پرتفوی مشتریان', 'تصمیم‌گیری دیرهنگام درباره مهلت‌ها و ریسک‌ها'],
        ['پیچیدگی و تغییر مستمر استانداردها', 'ریسک نقص در گزارش و از دست دادن اعتبار نزد مشتری'],
        ['وابستگی به افراد کلیدی', 'ریسک سازمانی با جابه‌جایی کارکنان'],
      ], [4200, 5438]),
      spacer(),

      /* ---------------- 3. Solution ---------------- */
      h1('۳. راه‌حل: مدار ESG چیست؟'),
      para('مدار ESG فرایند اخذ ESG را در پنج گام منسجم سازمان می‌دهد. هر گام در فضای کاری همان مشتری انجام می‌شود و خروجی آن، ورودی گام بعد است. مشاور در هر لحظه می‌بیند پروژه در کدام مرحله است، چه داده‌ای کم است و چه اقدامی عقب افتاده است.'),
      spacer(60),
      table(['گام', 'عنوان', 'خروجی کلیدی'], [
        ['۱', 'دامنه و ذینفعان', 'تعریف صنعت، مرزهای گزارش‌دهی و ماتریس قدرت–علاقه ذی‌نفعان'],
        ['۲', 'مادی‌بودن دوطرفه', 'امتیاز تأثیر و امتیاز مالی برای هر موضوع و ماتریس زنده با آستانه قابل تنظیم'],
        ['۳', 'شکاف انطباق', 'وضعیت هر الزام در چهار چارچوب و درصد پوشش شکاف'],
        ['۴', 'داده و شواهد', 'درخواست داده با مسئول، مهلت، مقدار، شاهد و وضعیت روشن'],
        ['۵', 'اقدام و گزارش', 'کانبان اقدام‌ها با پیشرفت خودکار و گزارش آماده ارائه'],
      ], [900, 2600, 6138]),
      spacer(),

      /* ---------------- 4. Capabilities ---------------- */
      h1('۴. قابلیت‌های کلیدی'),
      h2('داشبورد مشاوره'),
      para('داشبورد، نمای فرماندهی دفتر مشاوره است: تعداد مشتریان فعال، میانگین آمادگی پرتفوی، پروژه‌های نزدیک به مهلت، اقدامات عقب‌افتاده، نمودار قیف مراحل تحویل و آخرین فعالیت‌های تیم. هشدارهای فوری در نوار بالای اپ نمایش داده می‌شوند.'),
      h2('فضای کاری مشتری'),
      para('برای هر مشتری یک فضای اختصاصی با هشت بخش ساخته می‌شود: نمای کلی، مادی‌بودن، ذی‌نفعان، شکاف انطباق، داده‌ها و شواهد، برنامه اقدام، ریسک‌ها و گزارش‌ها. کارت هر مشتری در صفحه «مشتریان» حلقه آمادگی، مرحله فعلی و آمار کلیدی را نشان می‌دهد.'),
      h2('مادی‌بودن دوطرفه'),
      para('مشاور برای هر موضوع، امتیاز تأثیر (بر محیط‌زیست و جامعه) و امتیاز مالی (بر کسب‌وکار) را ثبت می‌کند. ماتریس تعاملی، موضوعات مادی را از موضوعات غیرمادی جدا می‌کند و آستانه آن قابل تنظیم است. موضوعات از کتابخانه آماده اضافه می‌شوند یا به‌صورت سفارشی تعریف می‌شوند.'),
      h2('ذی‌نفعان'),
      para('گروه‌های ذی‌نفع روی ماتریس قدرت–علاقه جای می‌گیرند و وضعیت مشارکت هر گروه (شناسایی‌شده، در حال تعامل، تعامل‌شده) پیگیری می‌شود.'),
      h2('شکاف انطباق'),
      para('چک‌لیست تاشو برای چهار چارچوب GRI، IFRS S1/S2 (ISSB)، CSRD/ESRS و SASB با هشت الزام برای هر چارچوب. هر الزام یکی از سه وضعیت «پوشش داده نشده»، «در حال انجام» یا «پوشش داده شده» را دارد و درصد پوشش شکاف به‌صورت خودکار محاسبه می‌شود.'),
      h2('داده‌ها و شواهد'),
      para('هر قلم داده یک درخواست مشخص با مسئول، مهلت، واحد، مقدار، شاهد و وضعیت است. مشاور می‌تواند وضعیت را درون‌خطی تغییر دهد، درخواست اضافه یا ویرایش کند و پیشرفت جمع‌آوری داده را ببیند.'),
      h2('برنامه اقدام'),
      para('اقدامات در یک کانبان سه‌ستونه (برنامه‌ریزی‌شده، در حال انجام، انجام‌شده) مدیریت می‌شوند. پیشرفت هر اقدام با جابه‌جایی بین ستون‌ها به‌روز می‌شود، اقدامات عقب‌افتاده مشخص می‌شوند و مسئول و مهلت هر اقدام ثبت می‌شود.'),
      h2('گزارش‌ها'),
      para('شش نوع گزارش از داده واقعی پروژه ساخته می‌شود: گزارش جامع ESG، خلاصه مدیریتی، گزارش مادی‌بودن، گزارش شکاف انطباق، گزارش پیشرفت داده‌ها و گزارش پایداری GRI. هر گزارش پیش‌نمایش قابل چاپ (PDF مرورگر) دارد، در تاریخچه ذخیره می‌شود و خروجی JSON آن نیز قابل دریافت است. نام و برند دفتر مشاوره در سرصفحه گزارش درج می‌شود.'),
      h2('کتابخانه دانش'),
      para('موضوعات مادی، درخواست‌های داده و اقدامات استاندارد به دو زبان در کتابخانه نگهداری می‌شوند و با یک کلیک به هر پروژه اضافه می‌شوند. این کتابخانه سرمایه دانشی دفتر است و با گذر زمان غنی‌تر می‌شود.'),
      h2('متدولوژی و بنچمارک'),
      para('صفحه «متدولوژی و بنچمارک» مستندات روش کار، استانداردها و شش محصول مرجع خارجی را با لینک منبع و توضیح اقتباس نمایش می‌دهد.'),
      h2('دوزبانگی'),
      para('زبان پیش‌فرض فارسی و چیدمان راست‌به‌چپ است. با یک کلیک همه عناصر رابط، اعداد و تاریخ‌ها به انگلیسی و چیدمان چپ‌به‌راست تغییر می‌کنند. محتوای کتابخانه و متن گزارش‌های نمونه به هر دو زبان آماده است.'),

      /* ---------------- 5. Readiness model ---------------- */
      h1('۵. مدل سنجش آمادگی'),
      para('امتیاز آمادگی هر مشتری از صفر تا ۱۰۰ است و از چهار بُعد با وزن‌های زیر محاسبه می‌شود. همین مدل برای کل پرتفوی نیز به‌صورت میانگین به کار می‌رود.'),
      spacer(60),
      table(['بُعد', 'وزن', 'منبع محاسبه'], [
        ['اعتبارسنجی مادی‌بودن', '۳۰٪', 'سهم موضوعات مادی که وضعیت «اعتبارسنجی‌شده» دارند'],
        ['پوشش شکاف انطباق', '۲۵٪', 'میانگین پوشش الزامات در چارچوب‌های فعال'],
        ['کامل بودن داده', '۳۰٪', 'وضعیت درخواست‌های داده و وجود شاهد برای اقلام ارسال‌شده'],
        ['پیشرفت اقدامات', '۱۵٪', 'میانگین پیشرفت اقدامات برنامه اقدام'],
      ], [2900, 1100, 5638]),
      spacer(),
      para('این مدل به مدیران اجازه می‌دهد وضعیت هر پروژه را با یک عدد مقایسه کنند، گلوگاه اصلی را ببینند و پیشرفت را در طول زمان پیگیری کنند. آستانه مادی‌بودن نیز قابل تنظیم است؛ موضوعات بالای آستانه «مادی» شمرده می‌شوند.'),

      /* ---------------- 6. Standards & benchmarks ---------------- */
      h1('۶. استانداردهای جهانی و بنچمارک'),
      para('طراحی مدار ESG بر پایه چهار چارچوب اصلی گزارش‌دهی پایداری و مقایسه با شش محصول مرجع بین‌المللی شکل گرفته است.'),
      h2('چارچوب‌های پوشش‌داده‌شده'),
      spacer(40),
      table(['چارچوب', 'تمرکز', 'الزام در چک‌لیست'], [
        ['GRI', 'گزارش تأثیر بر اقتصاد، محیط‌زیست و مردم برای طیف گسترده ذی‌نفعان', '۸'],
        ['IFRS S1 و S2 (ISSB)', 'افشای اطلاعات پایداری و اقلیمی برای سرمایه‌گذاران', '۸'],
        ['CSRD / ESRS', 'مادی‌بودن دوگانه و زنجیره ارزش در گزارش‌دهی اروپا', '۸'],
        ['SASB', 'موضوعات مادی مختص هر صنعت برای سرمایه‌گذاران', '۸'],
      ], [2500, 6038, 1100]),
      spacer(),
      h2('بنچمارک‌های بین‌المللی'),
      para('شش محصول مرجع بررسی و عناصر مفید آنها در مدار ESG اقتباس شده است:'),
      spacer(40),
      table(['محصول', 'منطقه', 'آنچه اقتباس شد'], [
        ['Harnest · Ascend ESG', 'فرانسه', 'فضای اختصاصی مشتری، ماتریس مادی‌بودن زنده، گزارش از داده واقعی'],
        ['Sami Pro', 'فرانسه', 'امتیاز تأثیر و مالی، مسئول هر داده، رهگیری شواهد، برنامه اقدام'],
        ['Simplii · 7 Centre', 'بین‌المللی', 'پورتفوی چندمشتری، کتابخانه قابل استفاده مجدد، برند دفتر در گزارش'],
        ['Materiality Master', 'بین‌المللی', 'پشتیبانی هم‌زمان از چند چارچوب و مادی‌بودن دوگانه'],
        ['EnvWay', 'اروپا', 'یک مجموعه داده برای چند چارچوب، وضعیت شواهد، ردیابی تغییرات'],
        ['i-ESG', 'بین‌المللی', 'بانک موضوعات آماده، ماتریس ذی‌نفعان، ماتریس اولویت خودکار'],
      ], [2500, 1200, 5938]),

      /* ---------------- 7. Value ---------------- */
      h1('۷. ارزش برای دفتر مشاوره و هیئت مدیره'),
      spacer(40),
      lead('کارایی', 'هر داده یک بار ثبت می‌شود و در همه بخش‌ها و گزارش‌ها استفاده می‌شود. دوباره‌کاری و کپی‌کاری بین فایل‌ها حذف می‌شود و چرخه تهیه گزارش کوتاه‌تر می‌شود.'),
      lead('کیفیت یکنواخت', 'همه پروژه‌ها از یک چارچوب واحد و کتابخانه استاندارد پیروی می‌کنند. کیفیت خروجی به تجربه فردی وابسته نیست و حسابرس و مشتری شواهد ساختاریافته می‌بینند.'),
      lead('مدیریت ریسک', 'مهلت‌ها، شکاف‌ها و اقدامات عقب‌افتاده به‌صورت زنده نمایش داده می‌شوند. مدیر پروژه پیش از تبدیل شدن تأخیر به بحران، آن را می‌بیند.'),
      lead('رشد ظرفیت', 'هر مشاور می‌تواند پروژه‌های بیشتری را هم‌زمان پیش ببرد. سربار هماهنگی و پیگیری دستی کاهش می‌یابد و دفتر بدون افزایش متناسب نیروی انسانی، ظرفیت خدمات خود را بالا می‌برد.'),
      lead('دارایی دانشی', 'کتابخانه موضوعات، درخواست‌های داده و اقدامات استاندارد، دانش دفتر را از افراد به سامانه منتقل می‌کند و با هر پروژه غنی‌تر می‌شود.'),
      lead('تجربه مشتری', 'مشتری پیشرفت کار، درخواست‌های داده و گزارش‌ها را شفاف می‌بیند و گزارش نهایی با برند دفتر مشاوره ارائه می‌شود.'),

      /* ---------------- 8. Current status ---------------- */
      h1('۸. وضعیت فعلی محصول'),
      para('نسخه ۱ مدار ESG به‌صورت یک وب‌اپ کامل ساخته شده و قابل استفاده است. این نسخه روی Cloudflare Pages مستقر شده و کد آن در مخزن GitHub نگهداری می‌شود.'),
      bullet('وب‌اپ واکنش‌گرا و بدون نیاز به نصب، برای کامپیوتر و موبایل', 'فناوری'),
      bullet('داشبورد، پنج گام کاری، هشت بخش فضای کاری مشتری، کتابخانه، متدولوژی و تنظیمات', 'دامنه محصول'),
      bullet('داده نمونه با ۶ مشتری، ۱۳ موضوع، ۱۷ درخواست داده و ۱۱ اقدام', 'داده نمونه'),
      bullet('ذخیره‌سازی محلی در مرورگر (localStorage)؛ مناسب ارزیابی و استفاده تک‌کاربره', 'ذخیره‌سازی'),
      bullet('شش نوع گزارش، پیش‌نمایش، چاپ/PDF و خروجی JSON (شامل گزارش پایداری GRI)', 'خروجی‌ها'),
      bullet('تغییر زبان فارسی/انگلیسی با یک کلیک', 'دوزبانگی'),

      /* ---------------- 9. Roadmap ---------------- */
      h1('۹. نقشه راه'),
      para('برای استفاده تیمی و تجاری، مسیر توسعه در سه فاز پیشنهاد می‌شود:'),
      spacer(60),
      table(['فاز', 'زمان تخمینی', 'خروجی‌ها'], [
        ['نسخه ۱ (انجام‌شده)', 'امروز', 'وب‌اپ کامل، گزارش‌ها، کتابخانه دانش، دوزبانگی'],
        ['فاز ۱', '۱ تا ۲ ماه', 'بک‌اند ابری و پایگاه داده، ورود کاربر و نقش‌ها، پشتیبان‌گیری خودکار'],
        ['فاز ۲', '۲ تا ۴ ماه', 'پورتال اختصاصی مشتری، گردش تأیید و امضای شواهد، اعلان و ایمیل خودکار'],
        ['فاز ۳', '۴ تا ۶ ماه', 'دستیار هوشمند برای خلاصه‌سازی و کنترل کیفیت، اتصال به ERP و سامانه‌های سنجش، خروجی iXBRL'],
      ], [2300, 1400, 5938]),
      spacer(),
      para('زمان‌بندی تخمینی است و به منابع تیم و تصویب هیئت مدیره بستگی دارد.'),

      /* ---------------- 10. Decisions ---------------- */
      h1('۱۰. تصمیم‌های پیشنهادی برای هیئت مدیره'),
      spacer(40),
      new Paragraph({ bidirectional: true, alignment: AlignmentType.RIGHT, spacing: { after: 120, line: 310 }, children: [run('۱. ', { bold: true, color: D.gold, size: 24 }), run('تصویب مدار ESG به‌عنوان سامانه استاندارد دفتر برای مدیریت پروژه‌های مشاوره پایداری.', { size: 23 })] }),
      new Paragraph({ bidirectional: true, alignment: AlignmentType.RIGHT, spacing: { after: 120, line: 310 }, children: [run('۲. ', { bold: true, color: D.gold, size: 24 }), run('تخصیص بودجه فاز ۱ برای بک‌اند ابری، ورود کاربر و نقش‌ها، و پشتیبان‌گیری خودکار.', { size: 23 })] }),
      new Paragraph({ bidirectional: true, alignment: AlignmentType.RIGHT, spacing: { after: 120, line: 310 }, children: [run('۳. ', { bold: true, color: D.gold, size: 24 }), run('تعیین مالک محصول و برنامه معرفی به مشتریان منتخب برای دریافت بازخورد.', { size: 23 })] }),
      spacer(),
      h1('جمع‌بندی'),
      para('مدار ESG فرایند اخذ ESG را از مجموعه‌ای از فایل‌ها و پیگیری‌های دستی، به یک مسیر شفاف و قابل اندازه‌گیری تبدیل می‌کند. نسخه اولیه آماده است؛ با تصویب هیئت مدیره و اجرای فاز اول، مدار ESG به سامانه استاندارد دفتر برای همه پروژه‌های پایداری تبدیل می‌شود.'),

      /* ---------------- Back cover ---------------- */
      new Paragraph({ children: [new PageBreak()] }),
      spacer(1700),
      new Paragraph({ bidirectional: true, alignment: AlignmentType.CENTER, spacing: { after: 180 }, children: [run('مدار ESG', { size: 56, bold: true, color: D.brand })] }),
      new Paragraph({ bidirectional: true, alignment: AlignmentType.CENTER, spacing: { after: 420 }, children: [run('از داده تا گزارش، در یک مسیر منسجم.', { size: 28, color: D.ink })] }),
      new Paragraph({ bidirectional: true, alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [run('از توجه شما سپاسگزاریم.', { size: 24, color: D.muted })] }),
      new Paragraph({ bidirectional: true, alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [run('ارائه به هیئت مدیره  |  دی ۱۴۰۵', { size: 20, color: D.gold })] }),
    ],
  }],
});

const buf = await Packer.toBuffer(doc);
fs.writeFileSync(path.join(OUT, 'Madar-ESG-Introduction.docx'), buf);

/* ================================================================== */
/*  PPTX — ارائه هیئت مدیره در دو زبان (فارسی و انگلیسی)               */
/* ================================================================== */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const deckFiles = await buildDecks({
  PptxGenJS,
  outDir: OUT,
  assetsDir: path.join(HERE, 'assets'),
  faNum,
});

console.log('Wrote:');
console.log(' -', path.join(OUT, 'Madar-ESG-Introduction.docx'));
for (const f of deckFiles) console.log(' -', f);
