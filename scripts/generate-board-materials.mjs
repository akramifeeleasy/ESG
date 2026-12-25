/*
 * Generates the board materials for Madar ESG:
 *   docs/Madar-ESG-Introduction.docx   (board introduction document)
 *   docs/Madar-ESG-Board-Deck.pptx     (10-slide board presentation)
 *
 * Run from a folder that has `docx` and `pptxgenjs` installed:
 *   OUT_DIR=<project>/docs node generate-board-materials.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import PptxGenJS from 'pptxgenjs';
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
      bullet('پنج نوع گزارش قابل پیش‌نمایش، چاپ و تبدیل به PDF و خروجی JSON', 'گزارش‌دهی'),
      bullet('کتابخانه دانش دوزبانه شامل ۱۳ موضوع، ۱۳ درخواست داده و ۱۱ اقدام استاندارد', 'دارایی دانشی'),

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
      para('برای هر مشتری یک فضای اختصاصی با هفت بخش ساخته می‌شود: نمای کلی، مادی‌بودن، ذی‌نفعان، شکاف انطباق، داده‌ها و شواهد، برنامه اقدام و گزارش‌ها. کارت هر مشتری در صفحه «مشتریان» حلقه آمادگی، مرحله فعلی و آمار کلیدی را نشان می‌دهد.'),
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
      para('پنج نوع گزارش از داده واقعی پروژه ساخته می‌شود: گزارش جامع ESG، خلاصه مدیریتی، گزارش مادی‌بودن، گزارش شکاف انطباق و گزارش پیشرفت داده‌ها. هر گزارش پیش‌نمایش قابل چاپ (PDF مرورگر) دارد، در تاریخچه ذخیره می‌شود و خروجی JSON آن نیز قابل دریافت است. نام و برند دفتر مشاوره در سرصفحه گزارش درج می‌شود.'),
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
      bullet('داشبورد، پنج گام کاری، هفت بخش فضای کاری مشتری، کتابخانه، متدولوژی و تنظیمات', 'دامنه محصول'),
      bullet('داده نمونه با ۶ مشتری، ۱۳ موضوع، ۱۳ درخواست داده و ۱۱ اقدام', 'داده نمونه'),
      bullet('ذخیره‌سازی محلی در مرورگر (localStorage)؛ مناسب ارزیابی و استفاده تک‌کاربره', 'ذخیره‌سازی'),
      bullet('پنج نوع گزارش، پیش‌نمایش، چاپ/PDF و خروجی JSON', 'خروجی‌ها'),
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
/*  PPTX — ارائه ۱۰ اسلایدی برای هیئت مدیره                             */
/* ================================================================== */

const C = {
  bg: 'F4F1E9', card: 'FFFEFA', ink: '15261F', muted: '67736D', line: 'E8E3D7',
  b950: '0D2C23', b900: '103A2D', b800: '154B3A', b700: '1B614A', b600: '227A5C', b500: '2F9873',
  b100: 'DFF1E8', b50: 'EEF8F3', gold: 'C9943E', goldDark: '946118', goldSoft: 'FBF0DA',
  blue: '3B6FA8', blueSoft: 'E9F1FA', purple: '6B5AA6', red: 'BF4637', white: 'FFFFFF', pale: '9FB8AD',
};
const FONT = 'Tahoma';
const pptx = new PptxGenJS();
pptx.defineLayout({ name: 'WIDE', width: 13.333, height: 7.5 });
pptx.layout = 'WIDE';
pptx.author = 'Madar ESG';
pptx.company = 'Madar ESG';
pptx.title = 'مدار ESG — ارائه به هیئت مدیره';
pptx.subject = 'معرفی پلتفرم مدیریت پروژه‌های مشاوره پایداری';

const TXT = (s, text, o) => s.addText(text, { fontFace: FONT, rtlMode: true, align: 'right', color: C.ink, margin: 0, valign: 'top', ...o });

function card(s, x, y, w, h, o = {}) {
  s.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h, rectRadius: o.radius ?? 0.1,
    fill: { color: o.fill ?? C.card },
    line: { color: o.line ?? C.line, width: o.lineWidth ?? 1 },
  });
}

function header(s, n, eyebrow, title, titleSize = 27) {
  TXT(s, eyebrow, { x: 0.7, y: 0.38, w: 11.93, h: 0.3, fontSize: 12.5, bold: true, color: C.goldDark });
  TXT(s, title, { x: 0.7, y: 0.68, w: 11.93, h: 0.72, fontSize: titleSize, bold: true, color: C.b950, valign: 'middle' });
  s.addShape(pptx.ShapeType.rect, { x: 11.9, y: 1.47, w: 0.73, h: 0.05, fill: { color: C.gold }, line: { color: C.gold, width: 0.5 } });
  TXT(s, 'مدار ESG  ·  ارائه به هیئت مدیره', { x: 7.9, y: 7.1, w: 4.73, h: 0.24, fontSize: 9, color: C.muted });
  TXT(s, faNum(n), { x: 0.7, y: 7.1, w: 0.8, h: 0.24, fontSize: 9, color: C.muted, align: 'left', rtlMode: false });
}

function newSlide(bg = C.bg) {
  const s = pptx.addSlide();
  s.background = { color: bg };
  return s;
}

/* ---------------- Slide 1 — Cover ---------------- */
{
  const s = newSlide(C.b950);
  // decorative rings and E / S / G circles (left side)
  s.addShape(pptx.ShapeType.ellipse, { x: 0.28, y: 0.78, w: 6.05, h: 6.05, fill: { color: C.b950, transparency: 100 }, line: { color: C.b700, width: 1.2 } });
  s.addShape(pptx.ShapeType.ellipse, { x: 0.9, y: 1.4, w: 4.8, h: 4.8, fill: { color: C.b950, transparency: 100 }, line: { color: C.b800, width: 0.75, transparency: 30 } });

  const circles = [
    { x: 2.28, y: 1.62, fill: C.b600, letter: 'E', label: 'محیط‌زیست' },
    { x: 3.33, y: 3.42, fill: C.gold, letter: 'S', label: 'اجتماع' },
    { x: 1.23, y: 3.42, fill: C.blue, letter: 'G', label: 'حاکمیت' },
  ];
  for (const c of circles) {
    s.addShape(pptx.ShapeType.ellipse, { x: c.x, y: c.y, w: 2.0, h: 2.0, fill: { color: c.fill }, line: { color: c.fill, width: 1 } });
    s.addText(c.letter, { x: c.x, y: c.y + 0.22, w: 2.0, h: 0.8, fontFace: 'Georgia', fontSize: 34, bold: true, color: C.white, align: 'center', valign: 'middle', margin: 0, rtlMode: false });
    TXT(s, c.label, { x: c.x, y: c.y + 1.08, w: 2.0, h: 0.38, fontSize: 12, align: 'center', color: C.white, bold: true });
  }

  // right-side copy
  TXT(s, 'ارائه به هیئت مدیره', { x: 10.7, y: 0.72, w: 1.95, h: 0.36, fontSize: 11.5, bold: true, color: C.gold, align: 'center', valign: 'middle', shape: pptx.ShapeType.roundRect, rectRadius: 0.18, fill: { color: C.b900 }, line: { color: C.gold, width: 0.75 } });
  TXT(s, 'مدار ESG', { x: 6.2, y: 1.75, w: 6.4, h: 1.15, fontSize: 56, bold: true, color: C.white, valign: 'middle' });
  TXT(s, 'سامانه یکپارچه مدیریت پروژه‌های مشاوره پایداری', { x: 6.2, y: 2.98, w: 6.45, h: 0.5, fontSize: 16.5, bold: true, color: C.b100 });
  TXT(s, 'از دامنه و مادی‌بودن تا داده، اقدام و گزارش؛ همه در یک فضای کاری', { x: 6.2, y: 3.56, w: 6.45, h: 0.5, fontSize: 12.5, color: C.pale });
  s.addShape(pptx.ShapeType.rect, { x: 11.25, y: 4.32, w: 1.35, h: 0.05, fill: { color: C.gold }, line: { color: C.gold, width: 0.5 } });
  TXT(s, 'نسخه ۱.۰   |   دی ۱۴۰۵', { x: 6.2, y: 4.58, w: 6.4, h: 0.36, fontSize: 14, bold: true, color: C.white });
  TXT(s, 'محرمانه — برای بررسی داخلی هیئت مدیره', { x: 6.2, y: 5.02, w: 6.4, h: 0.32, fontSize: 11.5, color: C.pale });
  s.addNotes('معرفی مدار ESG، پلتفرم مدیریت پروژه‌های مشاوره پایداری. هدف این ارائه: نشان دادن مسئله، راه‌حل، ارزش و تصمیم‌های مورد نیاز از هیئت مدیره.');
}

/* ---------------- Slide 2 — Problem ---------------- */
{
  const s = newSlide();
  header(s, 2, 'مسئله', 'چرا ESG یک اولویت مدیریتی شده است؟');
  const items = [
    { t: 'فشار مقررات', d: 'گزارش‌دهی پایداری از یک انتخاب به یک الزام تبدیل شده است: CSRD در اروپا، استانداردهای ISSB در سطح بین‌الملل و الزامات بازار سرمایه.' },
    { t: 'فشار سرمایه‌گذاران و مشتریان', d: 'بانک‌ها، مشتریان صنعتی و زنجیره ارزش برای تأمین مالی و همکاری، داده و شواهد ESG می‌خواهند.' },
    { t: 'فرصت رقابتی', d: 'شرکت‌هایی که زودتر آماده شوند، در مناقصه‌ها، تأمین مالی و دسترسی به بازارهای صادراتی دست برتر دارند.' },
  ];
  items.forEach((it, i) => {
    const x = 0.65 + (2 - i) * 4.1;
    card(s, x, 1.82, 3.85, 3.15);
    s.addShape(pptx.ShapeType.rect, { x: x + 3.1, y: 1.82, w: 0.75, h: 0.07, fill: { color: C.gold }, line: { color: C.gold, width: 0.5 } });
    TXT(s, faNum('0' + (i + 1)), { x: x + 0.28, y: 2.05, w: 0.6, h: 0.32, fontSize: 13, bold: true, color: C.goldDark, align: 'left', rtlMode: false });
    TXT(s, it.t, { x: x + 0.28, y: 2.42, w: 3.29, h: 0.7, fontSize: 16.5, bold: true, color: C.b950, valign: 'middle' });
    TXT(s, it.d, { x: x + 0.28, y: 3.2, w: 3.29, h: 1.55, fontSize: 12.5, color: C.muted, lineSpacingMultiple: 1.3 });
  });
  s.addShape(pptx.ShapeType.roundRect, { x: 0.65, y: 5.32, w: 12.03, h: 1.35, rectRadius: 0.1, fill: { color: C.b950 }, line: { color: C.b950, width: 1 } });
  TXT(s, 'چالش امروز دفتر مشاوره: داده‌ها در فایل و ایمیل پراکنده‌اند، هر پروژه از صفر شروع می‌شود و تصویر واحدی از وضعیت مشتریان وجود ندارد.', { x: 1.0, y: 5.47, w: 11.35, h: 1.05, fontSize: 15.5, bold: true, color: C.white, valign: 'middle', lineSpacingMultiple: 1.25 });
  s.addNotes('سه نیروی اصلی بازار: مقررات، سرمایه‌گذاران و مشتریان، و رقابت. در پایین اسلاید، مسئله اصلی دفتر مشاوره را برجسته کنید: پراکندگی داده و نبود نمای واحد.');
}

/* ---------------- Slide 3 — Five steps ---------------- */
{
  const s = newSlide();
  header(s, 3, 'راه‌حل', 'مدار ESG: یک مسیر پنج‌گامی از دامنه تا گزارش');
  const steps = [
    ['دامنه و ذینفعان', 'تعریف صنعت، مرزهای گزارش‌دهی و ذی‌نفعان کلیدی'],
    ['مادی‌بودن دوطرفه', 'امتیاز تأثیر و مالی، ماتریس زنده و آستانه قابل تنظیم'],
    ['شکاف انطباق', 'چک‌لیست GRI، ISSB، CSRD و SASB با وضعیت هر الزام'],
    ['داده و شواهد', 'درخواست داده با مسئول، مهلت، مقدار و شاهد'],
    ['اقدام و گزارش', 'کانبان اقدام‌ها، گزارش‌های آماده و خروجی PDF و JSON'],
  ];
  steps.forEach((st, i) => {
    const x = 0.65 + (4 - i) * 2.445;
    card(s, x, 1.85, 2.25, 3.3);
    s.addShape(pptx.ShapeType.ellipse, { x: x + 1.55, y: 2.05, w: 0.46, h: 0.46, fill: { color: C.b600 }, line: { color: C.b600, width: 0.5 } });
    TXT(s, faNum(i + 1), { x: x + 1.55, y: 2.05, w: 0.46, h: 0.46, fontSize: 14, bold: true, color: C.white, align: 'center', valign: 'middle', rtlMode: false });
    TXT(s, st[0], { x: x + 0.2, y: 2.68, w: 1.85, h: 0.7, fontSize: 14.5, bold: true, color: C.b950, valign: 'middle' });
    s.addShape(pptx.ShapeType.rect, { x: x + 1.55, y: 3.45, w: 0.5, h: 0.035, fill: { color: C.gold }, line: { color: C.gold, width: 0.5 } });
    TXT(s, st[1], { x: x + 0.2, y: 3.62, w: 1.85, h: 1.35, fontSize: 11.5, color: C.muted, lineSpacingMultiple: 1.3 });
  });
  s.addShape(pptx.ShapeType.roundRect, { x: 0.65, y: 5.42, w: 12.03, h: 1.12, rectRadius: 0.1, fill: { color: C.b50 }, line: { color: C.b100, width: 1 } });
  TXT(s, 'خروجی هر گام، ورودی گام بعد است؛ پیشرفت پروژه و امتیاز آمادگی مشتری به‌صورت خودکار از داده واقعی محاسبه می‌شود.', { x: 1.0, y: 5.54, w: 11.35, h: 0.88, fontSize: 14.5, bold: true, color: C.b800, valign: 'middle' });
  s.addNotes('پنج گام را از راست به چپ معرفی کنید: ۱) دامنه و ذینفعان، ۲) مادی‌بودن دوطرفه، ۳) شکاف انطباق، ۴) داده و شواهد، ۵) اقدام و گزارش. تأکید کنید که گام‌ها به هم متصل‌اند و داده دوباره ثبت نمی‌شود.');
}

/* ---------------- Slide 4 — Capabilities ---------------- */
{
  const s = newSlide();
  header(s, 4, 'قابلیت‌ها', 'یک فضای کاری کامل برای هر مشتری');
  const feats = [
    ['داشبورد پرتفوی', 'نمای واحد از همه مشتریان، آمادگی، مهلت‌ها، هشدارها و فعالیت اخیر'],
    ['مادی‌بودن دوطرفه', 'ماتریس تعاملی تأثیر و مالی با آستانه قابل تنظیم و فهرست اولویت‌ها'],
    ['ذی‌نفعان', 'ماتریس قدرت–علاقه، گروه‌های ذی‌نفع و پیگیری وضعیت مشارکت'],
    ['شکاف انطباق', 'چهار چارچوب جهانی، ۳۲ الزام و درصد پوشش محاسبه‌شده'],
    ['داده و شواهد', 'مسئول، مهلت، مقدار، شاهد و وضعیت روشن برای هر درخواست داده'],
    ['اقدام و گزارش', 'کانبان سه‌ستونه اقدام‌ها و پنج نوع گزارش با پیش‌نمایش و PDF'],
  ];
  feats.forEach((f, idx) => {
    const col = idx % 3, row = Math.floor(idx / 3);
    const x = 0.65 + (2 - col) * 4.09;
    const y = row === 0 ? 1.82 : 4.02;
    card(s, x, y, 3.85, 2.05);
    s.addShape(pptx.ShapeType.roundRect, { x: x + 3.33, y: y + 0.26, w: 0.24, h: 0.24, rectRadius: 0.05, fill: { color: [C.b600, C.gold, C.blue][col] }, line: { color: [C.b600, C.gold, C.blue][col], width: 0.5 } });
    TXT(s, f[0], { x: x + 0.28, y: y + 0.6, w: 3.29, h: 0.42, fontSize: 16, bold: true, color: C.b950 });
    TXT(s, f[1], { x: x + 0.28, y: y + 1.08, w: 3.29, h: 0.85, fontSize: 12, color: C.muted, lineSpacingMultiple: 1.3 });
  });
  s.addNotes('شش قابلیت اصلی را مرور کنید. هر کارت یک نیاز روزمره مشاور را پوشش می‌دهد. کتابخانه دانش، گزارش‌ها و دوزبانگی در اسلایدهای بعدی توضیح داده می‌شوند.');
}

/* ---------------- Slide 5 — Readiness model ---------------- */
{
  const s = newSlide();
  header(s, 5, 'سنجش پیشرفت', 'آمادگی هر مشتری با یک عدد قابل دفاع سنجیده می‌شود');
  card(s, 0.65, 1.85, 5.75, 4.0);
  TXT(s, 'وزن ابعاد در امتیاز آمادگی', { x: 0.95, y: 2.05, w: 5.15, h: 0.36, fontSize: 14.5, bold: true, color: C.b950 });
  const bars = [
    ['اعتبارسنجی مادی‌بودن', 30, C.b600],
    ['پوشش شکاف انطباق', 25, C.gold],
    ['کامل بودن داده', 30, C.blue],
    ['پیشرفت اقدامات', 15, C.purple],
  ];
  bars.forEach((b, i) => {
    const y = 2.62 + i * 0.78;
    TXT(s, b[0], { x: 0.95, y, w: 3.9, h: 0.3, fontSize: 12.5, bold: true, color: C.ink });
    TXT(s, faNum(b[1]) + '٪', { x: 5.15, y, w: 0.95, h: 0.3, fontSize: 12.5, bold: true, color: b[2], align: 'left', rtlMode: false });
    s.addShape(pptx.ShapeType.roundRect, { x: 0.95, y: y + 0.36, w: 5.15, h: 0.16, rectRadius: 0.08, fill: { color: C.line }, line: { color: C.line, width: 0.5 } });
    s.addShape(pptx.ShapeType.roundRect, { x: 0.95, y: y + 0.36, w: 5.15 * (b[1] / 30), h: 0.16, rectRadius: 0.08, fill: { color: b[2] }, line: { color: b[2], width: 0.5 } });
  });
  s.addText([
    { text: 'آمادگی، میانگین وزنی چهار بُعد است و برای هر مشتری و برای کل پرتفوی محاسبه می‌شود.', options: { bullet: { code: '2022' }, breakLine: true } },
    { text: 'آستانه مادی‌بودن قابل تنظیم است؛ موضوعات بالای آستانه «مادی» شمرده می‌شوند.', options: { bullet: { code: '2022' }, breakLine: true } },
    { text: 'وضعیت هر درخواست داده و وجود شاهد، در «کامل بودن داده» اثر مستقیم دارد.', options: { bullet: { code: '2022' }, breakLine: true } },
    { text: 'اقدامات عقب‌افتاده در داشبورد، اعلان‌ها و گزارش‌ها برجسته می‌شوند.', options: { bullet: { code: '2022' }, breakLine: true } },
    { text: 'تفکیک ابعاد نشان می‌دهد گلوگاه هر پروژه کجاست: مادی‌بودن، شکاف، داده یا اجرا.', options: { bullet: { code: '2022' }, breakLine: true } },
  ], { x: 6.75, y: 1.95, w: 5.93, h: 3.8, fontFace: FONT, rtlMode: true, align: 'right', color: C.ink, fontSize: 14, valign: 'top', margin: 0, paraSpaceAfter: 14, lineSpacingMultiple: 1.25 });
  s.addNotes('مدل آمادگی: ۳۰٪ اعتبارسنجی مادی‌بودن، ۲۵٪ پوشش شکاف، ۳۰٪ کامل بودن داده و ۱۵٪ پیشرفت اقدامات. این عدد به مدیران امکان مقایسه سریع پروژه‌ها و تشخیص گلوگاه را می‌دهد.');
}

/* ---------------- Slide 6 — Standards & benchmarks ---------------- */
{
  const s = newSlide();
  header(s, 6, 'استانداردها و بنچمارک', 'مبتنی بر استانداردهای جهانی و شش محصول مرجع');

  TXT(s, 'چارچوب‌های پوشش‌داده‌شده', { x: 6.95, y: 1.72, w: 5.73, h: 0.32, fontSize: 14, bold: true, color: C.b950 });
  const fws = [
    ['GRI', 'گزارش تأثیر بر اقتصاد، محیط‌زیست و مردم', C.b600],
    ['IFRS S1/S2', 'افشای پایداری و اقلیمی برای سرمایه‌گذاران', C.blue],
    ['CSRD / ESRS', 'مادی‌بودن دوگانه و زنجیره ارزش', C.purple],
    ['SASB', 'موضوعات مادی مختص هر صنعت', C.goldDark],
  ];
  fws.forEach((f, i) => {
    const y = 2.12 + i * 0.95;
    card(s, 6.95, y, 5.73, 0.82);
    s.addShape(pptx.ShapeType.rect, { x: 12.63, y: y, w: 0.05, h: 0.82, fill: { color: f[2] }, line: { color: f[2], width: 0.5 } });
    TXT(s, f[0], { x: 10.55, y: y + 0.1, w: 1.95, h: 0.62, fontSize: 14, bold: true, color: f[2], valign: 'middle' });
    TXT(s, f[1], { x: 7.1, y: y + 0.1, w: 3.4, h: 0.62, fontSize: 11, color: C.muted, valign: 'middle', lineSpacingMultiple: 1.15 });
  });
  TXT(s, '۸ الزام در چک‌لیست هر چارچوب؛ جمعاً ۳۲ الزام با وضعیت و درصد پوشش', { x: 6.95, y: 6.0, w: 5.73, h: 0.3, fontSize: 11, bold: true, color: C.b700 });

  TXT(s, 'شش بنچمارک بین‌المللی', { x: 0.65, y: 1.72, w: 6.05, h: 0.32, fontSize: 14, bold: true, color: C.b950 });
  const benches = [
    ['Ascend ESG', 'فرانسه'],
    ['Sami Pro', 'فرانسه'],
    ['Simplii · 7 Centre', 'بین‌المللی'],
    ['Materiality Master', 'بین‌المللی'],
    ['EnvWay', 'اروپا'],
    ['i-ESG', 'بین‌المللی'],
  ];
  benches.forEach((b, i) => {
    const y = 2.12 + i * 0.63;
    card(s, 0.65, y, 6.05, 0.54, { radius: 0.08 });
    TXT(s, faNum(i + 1), { x: 5.95, y: y + 0.09, w: 0.45, h: 0.36, fontSize: 12.5, bold: true, color: C.goldDark, align: 'center', valign: 'middle', rtlMode: false });
    TXT(s, b[0], { x: 1.85, y: y + 0.09, w: 4.0, h: 0.36, fontSize: 12.5, bold: true, color: C.b950, valign: 'middle' });
    TXT(s, b[1], { x: 0.8, y: y + 0.09, w: 1.0, h: 0.36, fontSize: 10.5, color: C.muted, valign: 'middle', align: 'left' });
  });
  TXT(s, 'منبع و شرح اقتباس هر بنچمارک در صفحه «متدولوژی و بنچمارک» داخل اپ موجود است.', { x: 0.65, y: 6.0, w: 6.05, h: 0.3, fontSize: 11, color: C.muted });
  s.addNotes('چهار چارچوب GRI، ISSB، CSRD و SASB پوشش داده شده‌اند و برای هر کدام هشت الزام در چک‌لیست وجود دارد. طراحی اپ از تجربه شش محصول مرجع خارجی اقتباس شده است.');
}

/* ---------------- Slide 7 — Bilingual ---------------- */
{
  const s = newSlide();
  header(s, 7, 'دوزبانگی', 'فارسیِ روان برای تیم شما، انگلیسی برای مشتریان بین‌المللی');

  TXT(s, 'فارسی  ⇄  English', { x: 5.5, y: 1.62, w: 2.33, h: 0.36, fontSize: 11.5, bold: true, color: C.goldDark, align: 'center', valign: 'middle', shape: pptx.ShapeType.roundRect, rectRadius: 0.18, fill: { color: C.goldSoft }, line: { color: C.gold, width: 0.75 } });

  // Right mock — Persian RTL
  card(s, 6.85, 2.12, 5.83, 2.75);
  s.addShape(pptx.ShapeType.rect, { x: 6.85, y: 2.12, w: 5.83, h: 0.42, fill: { color: C.b950 }, line: { color: C.b950, width: 0.5 } });
  TXT(s, 'داشبورد مشاوره', { x: 9.0, y: 2.17, w: 3.45, h: 0.32, fontSize: 11.5, bold: true, color: C.white, valign: 'middle' });
  s.addShape(pptx.ShapeType.ellipse, { x: 7.08, y: 2.27, w: 0.12, h: 0.12, fill: { color: C.gold }, line: { color: C.gold, width: 0.5 } });
  s.addShape(pptx.ShapeType.ellipse, { x: 7.26, y: 2.27, w: 0.12, h: 0.12, fill: { color: C.b500 }, line: { color: C.b500, width: 0.5 } });
  s.addShape(pptx.ShapeType.ellipse, { x: 7.44, y: 2.27, w: 0.12, h: 0.12, fill: { color: C.line }, line: { color: C.line, width: 0.5 } });
  card(s, 7.08, 2.72, 1.72, 0.86, { fill: C.b50, line: C.b100, radius: 0.08 });
  TXT(s, 'آمادگی پرتفوی', { x: 7.14, y: 2.8, w: 1.6, h: 0.26, fontSize: 9.5, color: C.muted });
  TXT(s, '۶۸٪', { x: 7.14, y: 3.06, w: 1.6, h: 0.4, fontSize: 19, bold: true, color: C.b700 });
  card(s, 8.92, 2.72, 1.72, 0.86, { fill: C.goldSoft, line: C.goldSoft, radius: 0.08 });
  TXT(s, 'مهلت‌های نزدیک', { x: 8.98, y: 2.8, w: 1.6, h: 0.26, fontSize: 9.5, color: C.muted });
  TXT(s, '۲ مشتری', { x: 8.98, y: 3.06, w: 1.6, h: 0.4, fontSize: 17, bold: true, color: C.goldDark });
  card(s, 10.76, 2.72, 1.72, 0.86, { fill: 'FBEAE6', line: 'FBEAE6', radius: 0.08 });
  TXT(s, 'اقدامات عقب‌افتاده', { x: 10.82, y: 2.8, w: 1.6, h: 0.26, fontSize: 9.5, color: C.muted });
  TXT(s, '۳ اقدام', { x: 10.82, y: 3.06, w: 1.6, h: 0.4, fontSize: 17, bold: true, color: C.red });
  TXT(s, 'ماتریس مادی‌بودن  ·  شکاف انطباق  ·  داده و شواهد  ·  برنامه اقدام  ·  گزارش‌ها', { x: 7.08, y: 3.78, w: 5.37, h: 0.5, fontSize: 10.5, color: C.muted, valign: 'middle' });
  s.addShape(pptx.ShapeType.roundRect, { x: 10.9, y: 4.32, w: 1.55, h: 0.34, rectRadius: 0.16, fill: { color: C.b600 }, line: { color: C.b600, width: 0.5 } });
  TXT(s, 'راست‌به‌چپ', { x: 10.9, y: 4.34, w: 1.55, h: 0.3, fontSize: 10, bold: true, color: C.white, align: 'center', valign: 'middle' });

  // Left mock — English LTR
  card(s, 0.65, 2.12, 5.83, 2.75);
  s.addShape(pptx.ShapeType.rect, { x: 0.65, y: 2.12, w: 5.83, h: 0.42, fill: { color: C.b950 }, line: { color: C.b950, width: 0.5 } });
  s.addText('Advisory dashboard', { x: 0.88, y: 2.17, w: 3.45, h: 0.32, fontFace: FONT, fontSize: 11.5, bold: true, color: C.white, valign: 'middle', align: 'left', margin: 0 });
  card(s, 0.88, 2.72, 1.72, 0.86, { fill: C.b50, line: C.b100, radius: 0.08 });
  s.addText('Portfolio readiness', { x: 0.98, y: 2.8, w: 1.55, h: 0.26, fontFace: FONT, fontSize: 9, color: C.muted, margin: 0, align: 'left' });
  s.addText('68%', { x: 0.98, y: 3.04, w: 1.55, h: 0.42, fontFace: FONT, fontSize: 19, bold: true, color: C.b700, margin: 0, align: 'left' });
  card(s, 2.72, 2.72, 1.72, 0.86, { fill: C.goldSoft, line: C.goldSoft, radius: 0.08 });
  s.addText('Upcoming deadlines', { x: 2.82, y: 2.8, w: 1.55, h: 0.26, fontFace: FONT, fontSize: 9, color: C.muted, margin: 0, align: 'left' });
  s.addText('2 clients', { x: 2.82, y: 3.06, w: 1.55, h: 0.4, fontFace: FONT, fontSize: 17, bold: true, color: C.goldDark, margin: 0, align: 'left' });
  card(s, 4.56, 2.72, 1.72, 0.86, { fill: 'FBEAE6', line: 'FBEAE6', radius: 0.08 });
  s.addText('Overdue actions', { x: 4.66, y: 2.8, w: 1.55, h: 0.26, fontFace: FONT, fontSize: 9, color: C.muted, margin: 0, align: 'left' });
  s.addText('3 actions', { x: 4.66, y: 3.06, w: 1.55, h: 0.4, fontFace: FONT, fontSize: 17, bold: true, color: C.red, margin: 0, align: 'left' });
  s.addText('Materiality matrix  ·  Gap assessment  ·  Data & evidence  ·  Action plan  ·  Reports', { x: 0.88, y: 3.78, w: 5.37, h: 0.5, fontFace: FONT, fontSize: 10, color: C.muted, valign: 'middle', margin: 0, align: 'left' });
  s.addShape(pptx.ShapeType.roundRect, { x: 0.88, y: 4.32, w: 1.55, h: 0.34, rectRadius: 0.16, fill: { color: C.blue }, line: { color: C.blue, width: 0.5 } });
  s.addText('LTR', { x: 0.88, y: 4.34, w: 1.55, h: 0.3, fontFace: FONT, fontSize: 10, bold: true, color: C.white, align: 'center', valign: 'middle', margin: 0 });

  const feats = [
    ['یک کلیک برای تغییر زبان', 'کل رابط، اعداد و تاریخ‌ها هم‌زمان عوض می‌شوند.'],
    ['بدون نصب، روی هر دستگاه', 'نسخه وب روی مرورگر کامپیوتر و موبایل کار می‌کند.'],
    ['محتوای استاندارد دوزبانه', 'کتابخانه موضوعات و اقدام‌ها به هر دو زبان آماده است.'],
  ];
  feats.forEach((f, i) => {
    const x = 0.65 + (2 - i) * 4.09;
    card(s, x, 5.12, 3.85, 1.5);
    TXT(s, f[0], { x: x + 0.24, y: 5.28, w: 3.37, h: 0.34, fontSize: 13.5, bold: true, color: C.b950 });
    TXT(s, f[1], { x: x + 0.24, y: 5.68, w: 3.37, h: 0.78, fontSize: 11, color: C.muted, lineSpacingMultiple: 1.25 });
  });
  s.addNotes('زبان اصلی اپ فارسی و راست‌به‌چپ است. با یک کلیک به انگلیسی و چپ‌به‌راست تغییر می‌کند. اپ تحت وب است و روی موبایل هم چیدمان واکنش‌گرا دارد.');
}

/* ---------------- Slide 8 — Value ---------------- */
{
  const s = newSlide();
  header(s, 8, 'ارزش', 'ارزش پیشنهادی برای دفتر مشاوره و هیئت مدیره');
  const vals = [
    ['کارایی', 'هر داده یک بار ثبت می‌شود و در همه بخش‌ها و گزارش‌ها استفاده می‌شود؛ دوباره‌کاری حذف می‌شود.'],
    ['کیفیت یکنواخت', 'یک چارچوب واحد و کتابخانه استاندارد برای همه مشتریان؛ کیفیت به فرد وابسته نیست.'],
    ['مدیریت ریسک', 'نمای زنده از مهلت‌ها، شکاف‌ها و اقدامات عقب‌افتاده برای تصمیم به‌موقع.'],
    ['رشد ظرفیت', 'هر مشاور پروژه‌های بیشتری را هم‌زمان پیش می‌برد و دانش دفتر ماندگار می‌شود.'],
  ];
  vals.forEach((v, i) => {
    const x = 0.65 + (3 - i) * 3.04;
    card(s, x, 1.85, 2.9, 3.0);
    s.addShape(pptx.ShapeType.rect, { x: x + 2.15, y: 1.85, w: 0.75, h: 0.07, fill: { color: C.gold }, line: { color: C.gold, width: 0.5 } });
    TXT(s, faNum('0' + (i + 1)), { x: x + 0.24, y: 2.02, w: 0.6, h: 0.3, fontSize: 12.5, bold: true, color: C.goldDark, align: 'left', rtlMode: false });
    TXT(s, v[0], { x: x + 0.24, y: 2.38, w: 2.42, h: 0.5, fontSize: 16, bold: true, color: C.b950, valign: 'middle' });
    TXT(s, v[1], { x: x + 0.24, y: 2.98, w: 2.42, h: 1.7, fontSize: 11.5, color: C.muted, lineSpacingMultiple: 1.35 });
  });
  s.addShape(pptx.ShapeType.roundRect, { x: 0.65, y: 5.1, w: 12.03, h: 1.55, rectRadius: 0.1, fill: { color: C.b950 }, line: { color: C.b950, width: 1 } });
  TXT(s, 'دارایی دانشی دفتر: کتابخانه موضوعات، اقدام‌ها و درخواست‌های داده استاندارد', { x: 1.0, y: 5.28, w: 11.33, h: 0.4, fontSize: 15.5, bold: true, color: C.white });
  TXT(s, 'گزارش‌ها با نام و برند دفتر مشاوره تولید می‌شوند و آماده ارائه به مشتری و حسابرس هستند.', { x: 1.0, y: 5.76, w: 11.33, h: 0.6, fontSize: 12.5, color: C.b100, lineSpacingMultiple: 1.25 });
  s.addNotes('ارزش را در چهار محور ارائه کنید: کارایی، کیفیت یکنواخت، مدیریت ریسک و رشد ظرفیت. سپس بر دارایی دانشی دفتر و برند مشاور در گزارش‌ها تأکید کنید.');
}

/* ---------------- Slide 9 — Roadmap ---------------- */
{
  const s = newSlide();
  header(s, 9, 'نقشه راه', 'از نسخه ۱ تا محصول تیمی: مسیر پیش رو');
  const phases = [
    { badge: 'امروز', time: 'نسخه ۱ — آماده استفاده', badgeFill: C.b600, items: ['وب‌اپ کامل با هفت ماژول مشتری', 'گزارش PDF و JSON', 'کتابخانه دانش دوزبانه'] },
    { badge: 'فاز ۱', time: '۱ تا ۲ ماه', badgeFill: C.gold, items: ['بک‌اند ابری و پایگاه داده', 'ورود کاربر و نقش‌ها', 'پشتیبان‌گیری خودکار'] },
    { badge: 'فاز ۲', time: '۲ تا ۴ ماه', badgeFill: C.blue, items: ['پورتال اختصاصی مشتری', 'گردش تأیید و امضای شواهد', 'اعلان و ایمیل خودکار'] },
    { badge: 'فاز ۳', time: '۴ تا ۶ ماه', badgeFill: C.purple, items: ['دستیار خلاصه و کنترل کیفیت', 'اتصال به ERP و سامانه‌های سنجش', 'خروجی iXBRL برای CSRD'] },
  ];
  phases.forEach((ph, i) => {
    const x = 0.65 + (3 - i) * 3.04;
    card(s, x, 1.92, 2.9, 3.32);
    TXT(s, ph.badge, { x: x + 1.85, y: 2.1, w: 0.85, h: 0.32, fontSize: 10.5, bold: true, color: C.white, align: 'center', valign: 'middle', shape: pptx.ShapeType.roundRect, rectRadius: 0.16, fill: { color: ph.badgeFill }, line: { color: ph.badgeFill, width: 0.5 } });
    TXT(s, ph.time, { x: x + 0.24, y: 2.55, w: 2.42, h: 0.42, fontSize: 13.5, bold: true, color: C.b950, valign: 'middle' });
    s.addShape(pptx.ShapeType.rect, { x: x + 2.0, y: 3.03, w: 0.66, h: 0.035, fill: { color: C.gold }, line: { color: C.gold, width: 0.5 } });
    ph.items.forEach((t, k) => {
      const iy = 3.2 + k * 0.62;
      s.addShape(pptx.ShapeType.ellipse, { x: x + 2.5, y: iy + 0.13, w: 0.08, h: 0.08, fill: { color: ph.badgeFill }, line: { color: ph.badgeFill, width: 0.5 } });
      TXT(s, t, { x: x + 0.2, y: iy, w: 2.22, h: 0.56, fontSize: 11.5, color: C.muted, lineSpacingMultiple: 1.15 });
    });
  });
  TXT(s, 'زمان‌بندی تخمینی است و به منابع تیم و تصویب هیئت مدیره بستگی دارد.', { x: 0.65, y: 5.52, w: 12.03, h: 0.36, fontSize: 12, color: C.muted });
  s.addNotes('وضعیت امروز: نسخه ۱ کامل و قابل استفاده است. برای استفاده تیمی، فاز ۱ (بک‌اند، ورود کاربر، پشتیبان‌گیری) پیشنهاد می‌شود. فازهای ۲ و ۳ ارزش افزوده و تمایز محصول هستند.');
}

/* ---------------- Slide 10 — Decisions ---------------- */
{
  const s = newSlide(C.b950);
  s.addShape(pptx.ShapeType.ellipse, { x: -1.6, y: 4.4, w: 4.6, h: 4.6, fill: { color: C.b900, transparency: 40 }, line: { color: C.b900, width: 0.75 } });
  TXT(s, 'جمع‌بندی', { x: 0.7, y: 0.5, w: 6, h: 0.3, fontSize: 12.5, bold: true, color: C.gold });
  TXT(s, 'تصمیم‌های پیشنهادی برای هیئت مدیره', { x: 0.7, y: 0.82, w: 11.93, h: 0.72, fontSize: 27, bold: true, color: C.white, valign: 'middle' });
  s.addShape(pptx.ShapeType.rect, { x: 11.9, y: 1.62, w: 0.73, h: 0.05, fill: { color: C.gold }, line: { color: C.gold, width: 0.5 } });

  const decisions = [
    'تصویب مدار ESG به‌عنوان سامانه استاندارد دفتر برای مدیریت پروژه‌های مشاوره پایداری.',
    'تخصیص بودجه فاز ۱: بک‌اند ابری، ورود کاربر، نقش‌ها و پشتیبان‌گیری خودکار.',
    'تعیین مالک محصول و برنامه معرفی به مشتریان منتخب برای دریافت بازخورد.',
  ];
  decisions.forEach((d, i) => {
    const y = 1.95 + i * 1.14;
    s.addShape(pptx.ShapeType.roundRect, { x: 0.7, y, w: 11.93, h: 0.96, rectRadius: 0.1, fill: { color: C.b900 }, line: { color: C.b700, width: 1 } });
    s.addShape(pptx.ShapeType.ellipse, { x: 11.65, y: y + 0.21, w: 0.54, h: 0.54, fill: { color: C.gold }, line: { color: C.gold, width: 0.5 } });
    TXT(s, faNum(i + 1), { x: 11.65, y: y + 0.21, w: 0.54, h: 0.54, fontSize: 16, bold: true, color: C.b950, align: 'center', valign: 'middle', rtlMode: false });
    TXT(s, d, { x: 1.1, y: y + 0.1, w: 10.3, h: 0.76, fontSize: 15.5, bold: true, color: C.white, valign: 'middle' });
  });

  TXT(s, 'مدار ESG — از داده تا گزارش، در یک مسیر منسجم.', { x: 0.7, y: 5.62, w: 11.93, h: 0.5, fontSize: 20, bold: true, color: C.gold, align: 'center' });
  TXT(s, 'از توجه شما سپاسگزاریم.', { x: 0.7, y: 6.14, w: 11.93, h: 0.36, fontSize: 13, color: C.b100, align: 'center' });
  TXT(s, 'مدار ESG  ·  ارائه به هیئت مدیره', { x: 7.9, y: 7.1, w: 4.73, h: 0.24, fontSize: 9, color: '6F8C80' });
  TXT(s, faNum(10), { x: 0.7, y: 7.1, w: 0.8, h: 0.24, fontSize: 9, color: '6F8C80', align: 'left', rtlMode: false });
  s.addNotes('سه تصمیم را بخواهید: تصویب محصول به‌عنوان سامانه استاندارد دفتر، تخصیص بودجه فاز ۱ برای استفاده تیمی، و تعیین مالک محصول و برنامه معرفی به مشتریان. سپس جلسه را برای پرسش و پاسخ باز بگذارید.');
}

await pptx.writeFile({ fileName: path.join(OUT, 'Madar-ESG-Board-Deck.pptx') });

console.log('Wrote:');
console.log(' -', path.join(OUT, 'Madar-ESG-Introduction.docx'));
console.log(' -', path.join(OUT, 'Madar-ESG-Board-Deck.pptx'));
