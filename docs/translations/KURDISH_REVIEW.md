# Kurdish translation review

> **2026-10-02: the owner approved every remaining row** in [`KURDISH_FULL_LIST.md`](./KURDISH_FULL_LIST.md) and the
> policy texts in [`KURDISH_POLICIES.md`](./KURDISH_POLICIES.md). Rows below still marked PENDING/AWAITING are
> history; they are all approved and live. New texts go through the same review before shipping.

**How to reply:** for each row, say **"approve"** or give your corrected wording (for Sorani, Badini,
or both). Nothing in the "Suggested" columns is live until you approve it; until then the Kurdish
pages show the Arabic text.

My confidence in each suggestion is marked: **●** fairly confident · **◐** please check carefully ·
**○** unsure (likely needs your wording).

## Batch 1 — ✅ APPROVED (2026-09-30)

Final wording as shipped. Rows the owner didn't correct were accepted as suggested. The brand is
written **بەهجە** in both Kurdish dialects (owner decision), so it was also applied to the footer line.

| # | Key | English | Sorani (ckb) | Badini (bdn) | Status |
|---|---|---|---|---|---|
| 1 | *(language switcher)* | Kurdish – Sorani / Badini | کوردی - سۆرانی | کوردی - بادینی | APPROVED |
| 2 | `common.brand` | Bahja | بەهجە | بەهجە | APPROVED (owner) |
| 3 | `common.language` | Language | زمان | زمان | APPROVED |
| 4 | `common.skipToContent` | Skip to content | پەرینەوە بۆ ناوەروک | چوون بو ناڤەروکێ | APPROVED (owner) |
| 5 | `home.preparingTitle` | The website is being prepared | ماڵپەرەکە ئامادە دەکرێت | مالپەر یێ دهێتە ئامادەکرن | APPROVED (owner) |
| 6 | `home.preparingBody` | Soon: carefully designed digital invitations for your occasions. | بەم زووانە: بانگهێشتنامەی دیجیتاڵی بە وردی دیزاینکراو بۆ بۆنەکانتان. | ب زیترین دەم: داخوازنامێن دیجیتالی یێن ب هووری هاتینە دیزاینکرن بۆ ئاهەنگێن هەوە. | APPROVED (Badini by owner) |
| 7 | `footer.rights` | © {year} Bahja. All rights reserved. | © {year} بەهجە. هەموو مافەکان پارێزراون. | © {year} بەهجە. هەمی ماف د پاراستینە. | APPROVED |
| 8 | `errors.notFoundTitle` | Page not found | پەرەکە نەدۆزرایەوە | لاپەر نەهاتە دیتن | APPROVED (owner) |
| 9 | `errors.notFoundBody` | The link may have changed or is no longer available. | لەوانەیە بەستەرەکە گۆڕابێت یان چیتر بەردەست نەبێت. | بەلکی لینک هاتبیتە گوهۆڕین یان ئێدی بەردەست نەبیت. | APPROVED |
| 10 | `errors.backHome` | Back to home | گەڕانەوە بۆ سەرەکی | زڤڕین بۆ لاپەرێ سەرەکی | APPROVED (Badini by owner) |
| 11 | `errors.genericTitle` | Something went wrong | هەڵەیەکی چاوەڕواننەکراو ڕوویدا | خەلەتیەکا نەچاڤەڕێکری چێبوو | APPROVED |
| 12 | `errors.tryAgain` | Try again | دووبارە هەوڵ بدەوە | دووبارە هەول بدە | APPROVED |

Glossary established by the owner (reuse in later batches):
- Brand: **بەهجە** (both dialects); Arabic **بهجه**.
- Badini "page": **لاپەر**; "occasions/celebrations": **ئاهەنگ**; "soon": **ب زیترین دەم**.
- Sorani "website": **ماڵپەر**; "page": **پەرە**.

## Batch 2 — currency switcher — ✅ APPROVED (2026-09-30)

Shown next to the language choice once you set an exchange rate in Admin → Website settings.

| # | Key | Arabic | English | Suggested Sorani (ckb) | Suggested Badini (bdn) | Conf. | Status |
|---|---|---|---|---|---|---|---|
| 13 | `common.currency` | العملة | Currency | دراو | دراڤ | ◐ | APPROVED (owner, 2026-09-30) |
| 14 | `common.currencyIqd` | دينار | IQD | دینار | دینار | ● | APPROVED (owner, 2026-09-30) |
| 15 | `common.currencyUsd` | دولار | USD | دۆلار | دۆلار | ● | APPROVED (owner, 2026-09-30) |
| 16 | `common.usdApproxNote` | الأسعار بالدولار تقريبية حسب سعر الصرف؛ يتم الدفع بالدينار العراقي. | USD prices are approximate at our exchange rate; payment is made in Iraqi dinars. | نرخەکان بە دۆلار نزیکەیین بەپێی نرخی ئاڵوگۆڕ؛ پارەدان بە دیناری عێراقی دەکرێت. | بهایێن ب دۆلاری نێزیکن ل دویڤ بهایێ گوهۆڕینێ؛ پارەدان ب دینارێ عیراقی دهێتە کرن. | ○ | APPROVED (owner, 2026-09-30) |

## Batch 3 — text inside invitations — ✅ APPROVED (2026-09-30)

Guests see these inside every theme when the invitation is in Kurdish. Until approved, Kurdish
invitations show the Arabic text.

| # | Key | Arabic | English | Suggested Sorani (ckb) | Suggested Badini (bdn) | Conf. | Status |
|---|---|---|---|---|---|---|---|
| 17 | `invitation.openInvitation` | افتح الدعوة | Open invitation | کردنەوەی بانگهێشتنامە | ڤەکرنا داخوازنامێ | ◐ | APPROVED (owner, 2026-09-30) |
| 18 | `invitation.musicPlay` | تشغيل الموسيقى | Play music | لێدانی مۆسیقا | لێدانا مۆزیکێ | ○ | APPROVED (owner, 2026-09-30) |
| 19 | `invitation.musicPause` | إيقاف الموسيقى | Pause music | وەستاندنی مۆسیقا | راوەستاندنا مۆزیکێ | ○ | APPROVED (owner, 2026-09-30) |
| 20 | `invitation.countdownDays` | يوم | days | ڕۆژ | ڕۆژ | ● | APPROVED (owner, 2026-09-30) |
| 21 | `invitation.countdownHours` | ساعة | hours | کاتژمێر | دەمژمێر | ◐ | APPROVED (owner, 2026-09-30) |
| 22 | `invitation.countdownMinutes` | دقيقة | minutes | خولەک | خولەک | ● | APPROVED (owner, 2026-09-30) |
| 23 | `invitation.countdownSeconds` | ثانية | seconds | چرکە | چرکە | ● | APPROVED (owner, 2026-09-30) |
| 24 | `invitation.eventStarted` | بدأت المناسبة | The celebration has begun | بۆنەکە دەستی پێکرد | ئاهەنگ دەست پێکر | ◐ | APPROVED (owner, 2026-09-30) |
| 25 | `invitation.openMap` | الموقع على الخريطة | Open in maps | شوێن لەسەر نەخشە | جهـ ل سەر نەخشەی | ◐ | APPROVED (owner, 2026-09-30) |
| 26 | `invitation.date` | التاريخ | Date | ڕێکەوت | دیرۆک | ◐ | APPROVED (owner, 2026-09-30) |
| 27 | `invitation.time` | الوقت | Time | کات | دەم | ◐ | APPROVED (owner, 2026-09-30) |
| 28 | `invitation.venue` | المكان | Venue | شوێن | جهـ | ◐ | APPROVED (owner, 2026-09-30) |
| 29 | `invitation.guestFormTitle` | تأكيد الحضور | Will you attend? | دڵنیاکردنەوەی ئامادەبوون | پشتڕاستکرنا ئامادەبوونێ | ◐ | APPROVED (owner, 2026-09-30) |
| 30 | `invitation.guestName` | الاسم | Your name | ناو | ناڤ | ● | APPROVED (owner, 2026-09-30) |
| 31 | `invitation.attendanceQuestion` | هل ستحضر؟ | Will you attend? | ئامادە دەبیت؟ | دێ ئامادە بی؟ | ◐ | APPROVED (owner, 2026-09-30) |
| 32 | `invitation.attending` | سأحضر | I'll attend | ئامادە دەبم | دێ ئامادە بم | ◐ | APPROVED (owner, 2026-09-30) |
| 33 | `invitation.notAttending` | لن أتمكن من الحضور | I can't attend | ناتوانم ئامادە بم | نەشێم ئامادە بم | ◐ | APPROVED (owner, 2026-09-30) |
| 34 | `invitation.message` | رسالة تهنئة | Congratulation message | نامەی پیرۆزبایی | نامەیا پیرۆزباهیێ | ◐ | APPROVED (owner, 2026-09-30) |
| 35 | `invitation.submit` | إرسال | Send | ناردن | هنارتن | ◐ | APPROVED (owner, 2026-09-30) |
| 36 | `invitation.sending` | جارٍ الإرسال… | Sending… | دەنێردرێت… | دهێتە هنارتن… | ◐ | APPROVED (owner, 2026-09-30) |
| 37 | `invitation.sent` | شكراً، تم إرسال ردّك. | Thank you, your response was sent. | سوپاس، وەڵامەکەت نێردرا. | سوپاس، بەرسڤا تە هاتە هنارتن. | ◐ | APPROVED (owner, 2026-09-30) |
| 38 | `invitation.sentPreview` | هذه معاينة، لذلك لم يُحفظ الرد. | This is a preview, so the response was not saved. | ئەمە پێشبینینە، بۆیە وەڵامەکە پاشەکەوت نەکرا. | ئەڤە پێشدیتنە، لەوما بەرسڤ نەهاتە پاراستن. | ○ | APPROVED (owner, 2026-09-30) |
| 39 | `invitation.errorRequired` | هذا الحقل مطلوب. | This field is required. | ئەم خانەیە پێویستە. | ئەڤ خانە پێدڤییە. | ◐ | APPROVED (owner, 2026-09-30) |
| 40 | `invitation.errorTooLong` | النص أطول من المسموح. | This text is too long. | دەقەکە لە ڕادەبەدەر درێژە. | نڤیسین ژ پێدڤی درێژترە. | ○ | APPROVED (owner, 2026-09-30) |
| 41 | `invitation.errorGeneric` | تعذّر الإرسال. حاول مرة أخرى. | Couldn't send. Please try again. | ناردن سەرکەوتوو نەبوو. دووبارە هەوڵ بدەوە. | هنارتن سەرنەکەفت. دووبارە هەول بدە. | ◐ | APPROVED (owner, 2026-09-30) |
| 42 | `invitation.previewRibbon` | معاينة | Preview | پێشبینین | پێشدیتن | ◐ | APPROVED (owner, 2026-09-30) |
| 43 | `invitation.sampleRibbon` | نموذج للعرض | Sample | نموونە | نموونە | ◐ | APPROVED (owner, 2026-09-30) |
| 44 | `invitation.renderError` | تعذّر عرض الدعوة حالياً. | The invitation can't be shown right now. | ئێستا ناتوانرێت بانگهێشتنامەکە پیشان بدرێت. | نوکە نەشێین داخوازنامێ نیشان بدەین. | ○ | APPROVED (owner, 2026-09-30) |
| 45 | `invitation.retry` | إعادة المحاولة | Try again | دووبارە هەوڵدانەوە | دووبارە هەول بدە | ◐ | APPROVED (owner, 2026-09-30) |

### Batch 3b — Badini calendar names (Badini only)

Sorani dates use the phone's built-in calendar data (for example "پێنجشەممە، ١٢ تشرینی دووەم ٢٠٢٦"),
so they need no translation. Badini has no built-in calendar data, so its month and weekday names come
from here. Please tell me which month names people in Duhok use on invitations: these Kurdish names,
or the Arabic-style ones.

| Key | Arabic | Suggested Badini | Conf. | Status |
|---|---|---|---|---|
| `invitation.months.m1` | كانون الثاني | کانوونا دووێ | ● | APPROVED (owner, 2026-09-30) |
| `invitation.months.m2` | شباط | شوبات | ● | APPROVED (owner, 2026-09-30) |
| `invitation.months.m3` | آذار | ئادار | ● | APPROVED (owner, 2026-09-30) |
| `invitation.months.m4` | نيسان | نیسان | ● | APPROVED (owner, 2026-09-30) |
| `invitation.months.m5` | أيار | گولان | ● | APPROVED (owner, 2026-09-30) |
| `invitation.months.m6` | حزيران | حزیران | ● | APPROVED (owner, 2026-09-30) |
| `invitation.months.m7` | تموز | تیرمەه | ● | APPROVED (owner, 2026-09-30) |
| `invitation.months.m8` | آب | تەباخ | ● | APPROVED (owner, 2026-09-30) |
| `invitation.months.m9` | أيلول | ئیلون | ● | APPROVED (owner, 2026-09-30) |
| `invitation.months.m10` | تشرين الأول | چریا ئێکێ | ● | APPROVED (owner, 2026-09-30) |
| `invitation.months.m11` | تشرين الثاني | چریا دووێ | ● | APPROVED (owner, 2026-09-30) |
| `invitation.months.m12` | كانون الأول | کانوونا ئێکێ | ● | APPROVED (owner, 2026-09-30) |
| `invitation.weekdays.d0` | الأحد | ئێک شەمب | ● | APPROVED (owner, 2026-09-30) |
| `invitation.weekdays.d1` | الاثنين | دوو شەمب | ● | APPROVED (owner, 2026-09-30) |
| `invitation.weekdays.d2` | الثلاثاء | سێ شەمب | ● | APPROVED (owner, 2026-09-30) |
| `invitation.weekdays.d3` | الأربعاء | چوار شەمب | ● | APPROVED (owner, 2026-09-30) |
| `invitation.weekdays.d4` | الخميس | پێنج شەمب | ● | APPROVED (owner, 2026-09-30) |
| `invitation.weekdays.d5` | الجمعة | خودبە | ● | APPROVED (owner, 2026-09-30) |
| `invitation.weekdays.d6` | السبت | شەمبی | ● | APPROVED (owner, 2026-09-30) |
| `invitation.am` | ص | ب.ن | ○ | APPROVED (owner, 2026-09-30) |
| `invitation.pm` | م | پ.ن | ○ | APPROVED (owner, 2026-09-30) |

### Batch 3c — sample names/text for theme previews

The storefront shows each theme filled with sample content in the visitor's language. For Kurdish, please
send sample names you like, for example a short pair (like ئازاد & ژیان) and a long pair, plus a family line,
a hall name and a short and a long invitation sentence. Until then the Arabic samples are shown.

## Batch 4 — preview expiry and the customer's receipt page — ✅ APPROVED (2026-09-30)

`{url}`, `{invoice}`, `{expires}` are filled in automatically; `\n` is a line break.

| Key | Arabic | English | Suggested Sorani (ckb) | Suggested Badini (bdn) | Conf. | Status |
|---|---|---|---|---|---|---|
| `invitation.previewExpired` | انتهت صلاحية رابط المعاينة. ارجعوا إلى صفحة الطلب لإنشاء معاينة جديدة. | This preview link has expired. Go back to your order to create a new preview. | بەستەری پێشبینین بەسەرچووە. بگەڕێنەوە بۆ داواکارییەکەتان بۆ دروستکردنی پێشبینینێکی نوێ. | لینکا پێشدیتنێ ب دوماهی هات. بزڤڕن بۆ داخوازیا خۆ بۆ چێکرنا پێشدیتنەکا نوو. | ○ | APPROVED (owner, 2026-09-30) |
| `receipt.title` | إيصال الطلب | Order receipt | پسوولەی داواکاری | پسوولا داخوازیێ | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.paidTitle` | تم الدفع بنجاح | Payment received | پارەدان بە سەرکەوتوویی ئەنجامدرا | پارەدان ب سەرکەفتیانە هاتە کرن | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.pendingTitle` | بانتظار الدفع | Awaiting payment | چاوەڕوانی پارەدان | ل هیڤیا پارەدانێ | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.orderNumber` | رقم الطلب | Order number | ژمارەی داواکاری | ژمارا داخوازیێ | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.invoiceNumber` | رقم الفاتورة | Invoice number | ژمارەی پسوولە | ژمارا پسوولێ | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.status` | الحالة | Status | دۆخ | رەوش | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.customer` | العميل | Customer | کڕیار | کڕیار | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.phone` | الهاتف | Phone | تەلەفۆن | تەلەفۆن | ● | APPROVED (owner, 2026-09-30) |
| `receipt.email` | البريد الإلكتروني | Email | ئیمەیڵ | ئیمەیل | ● | APPROVED (owner, 2026-09-30) |
| `receipt.theme` | التصميم | Theme | دیزاین | دیزاین | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.package` | الباقة | Package | پاکێج | پاکێج | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.amount` | المبلغ | Amount | بڕی پارە | بڕێ پارەی | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.amountNote` | جميع المدفوعات بالدينار العراقي. | All payments are in Iraqi dinars. | هەموو پارەدانەکان بە دیناری عێراقین. | هەمی پارەدان ب دینارێ عیراقینە. | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.purchaseDate` | تاريخ الطلب | Order date | بەرواری داواکاری | دیرۆکا داخوازیێ | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.paidDate` | تاريخ الدفع | Payment date | بەرواری پارەدان | دیرۆکا پارەدانێ | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.publishedAt` | تاريخ النشر | Published on | بەرواری بڵاوکردنەوە | دیرۆکا بەلاڤکرنێ | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.expiresAt` | متاحة حتى | Available until | بەردەستە تا | بەردەستە هەتا | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.invitationLink` | رابط دعوتكم | Your invitation link | بەستەری بانگهێشتنامەکەتان | لینکا داخوازناما هەوە | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.copyLink` | نسخ الرابط | Copy link | کۆپیکردنی بەستەر | کۆپیکرنا لینکێ | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.copied` | تم النسخ | Copied | کۆپی کرا | هاتە کۆپیکرن | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.shareWhatsApp` | مشاركة الدعوة على واتساب | Share the invitation on WhatsApp | هاوبەشکردنی بانگهێشتنامە لە واتسئاپ | پارڤەکرنا داخوازنامێ ل واتسئاپێ | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.saveWhatsApp` | حفظ التأكيد على واتساب | Save the confirmation on WhatsApp | پاشەکەوتکردنی پشتڕاستکردنەوە لە واتسئاپ | پاراستنا پشتڕاستکرنێ ل واتسئاپێ | ○ | APPROVED (owner, 2026-09-30) |
| `receipt.openInvitation` | فتح الدعوة | Open invitation | کردنەوەی بانگهێشتنامە | ڤەکرنا داخوازنامێ | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.print` | طباعة الإيصال | Print receipt | چاپکردنی پسوولە | چاپکرنا پسوولێ | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.corrections` | تحتاجون تصحيحاً في الدعوة؟ تواصلوا معنا وسنعدّلها لكم. | Need a correction in your invitation? Contact us and we'll fix it for you. | پێویستتان بە ڕاستکردنەوە هەیە لە بانگهێشتنامەکەدا؟ پەیوەندیمان پێوە بکەن و بۆتان ڕاستی دەکەینەوە. | پێدڤی ب راستکرنێ د داخوازنامێ دا هەیە؟ پەیوەندیێ ب مە بکەن و دێ بۆ هەوە راست کەین. | ○ | APPROVED (owner, 2026-09-30) |
| `receipt.keepLink` | احتفظوا برابط هذه الصفحة؛ فهو خاص بكم ويعرض إيصالكم في أي وقت. | Keep this page's link; it is private to you and shows your receipt any time. | بەستەری ئەم پەڕەیە پاشەکەوت بکەن؛ تایبەتە بە ئێوە و هەر کاتێک پسوولەکەتان پیشان دەدات. | لینکا ڤێ لاپەرێ بپارێزن؛ تایبەتە ب هەوە و هەر دەمەکێ پسوولا هەوە نیشان ددەت. | ○ | APPROVED (owner, 2026-09-30) |
| `receipt.shareText` | يسعدنا دعوتكم: {url} | You're invited: {url} | بانگهێشتن کراون: {url} | هوین داخوازکرینە: {url} | ○ | APPROVED (owner, 2026-09-30) |
| `receipt.confirmText` | تأكيد طلب بهجه\nرقم الفاتورة: {invoice}\nرابط الدعوة: {url}\nمتاحة حتى: {expires} | Bahja order confirmation\nInvoice: {invoice}\nInvitation link: {url}\nAvailable until: {expires} | پشتڕاستکردنەوەی داواکاری بەهجە\nژمارەی پسوولە: {invoice}\nبەستەری بانگهێشتنامە: {url}\nبەردەستە تا: {expires} | پشتڕاستکرنا داخوازیا بەهجە\nژمارا پسوولێ: {invoice}\nلینکا داخوازنامێ: {url}\nبەردەستە هەتا: {expires} | ○ | APPROVED (owner, 2026-09-30) |
| `receipt.notFound` | هذا الرابط غير صالح. | This link is not valid. | ئەم بەستەرە دروست نییە. | ئەڤ لینکە نە دروستە. | ◐ | APPROVED (owner, 2026-09-30) |
| `receipt.notPublishedYet` | ستظهر دعوتكم هنا فور تأكيد الدفع. | Your invitation will appear here as soon as payment is confirmed. | بانگهێشتنامەکەتان لێرە دەردەکەوێت هەر کە پارەدان پشتڕاست کرایەوە. | داخوازناما هەوە دێ ل ڤێرە دیار بیت هەر کو پارەدان هاتە پشتڕاستکرن. | ○ | APPROVED (owner, 2026-09-30) |
| `receipt.statuses.*` | بانتظار الدفع · مدفوع · ملغى · انتهت مهلة الدفع · مسترد | Awaiting payment · Paid · Cancelled · Payment window expired · Refunded | چاوەڕوانی پارەدان · پارەدراو · هەڵوەشێنراوە · کاتی پارەدان بەسەرچوو · گەڕێنراوەتەوە | ل هیڤیا پارەدانێ · پارە هاتیە دان · هاتیە هەلوەشاندن · دەمێ پارەدانێ ب دوماهی هات · هاتیە زڤڕاندن | ○ | APPROVED (owner, 2026-09-30) |

## Batch 5 — storefront navigation and homepage — ✅ APPROVED (2026-09-30, rows marked PENDING still need wording)

The homepage replaces the old "website is being prepared" page, so the approved `home.preparing*`
wording (batch 1, rows 5–6) is no longer shown.

| Key | Arabic | English | Suggested Sorani (ckb) | Suggested Badini (bdn) | Conf. | Status |
|---|---|---|---|---|---|---|
| `nav.home` | الرئيسية | Home | سەرەکی | سەرەکی | ● | APPROVED (owner, 2026-09-30) |
| `nav.themes` | التصاميم | Themes | دیزاینەکان | دیزاین | ◐ | APPROVED (owner, 2026-09-30) |
| `nav.occasions` | المناسبات | Occasions | بۆنەکان | بۆنە | ◐ | APPROVED (owner, 2026-09-30) |
| `nav.how` | كيف تعمل | How it works | چۆن کار دەکات | چاوا کار دکەت | ◐ | APPROVED (owner, 2026-09-30) |
| `nav.contact` | تواصل معنا | Contact us | پەیوەندیمان پێوە بکە | پەیوەندیێ ب مە بکە | ◐ | APPROVED (owner, 2026-09-30) |
| `nav.menu` | القائمة | Menu | لیست | لیست | ◐ | APPROVED (owner, 2026-09-30) |
| `nav.close` | إغلاق | Close | داخستن | گرتن | ◐ | APPROVED (owner, 2026-09-30) |
| `footer.tagline` | دعوات رقمية مختارة بعناية. | Carefully curated digital invitations. | بانگهێشتنامەی دیجیتاڵی بە وردی هەڵبژێردراو. | داخوازنامێن دیجیتالی یێن ب هووری هاتینە هەلبژارتن. | ◐ | APPROVED (owner, 2026-09-30) |
| `home.heroLine1` | دعوات صُممت | Invitations designed | بانگهێشتنامە دیزاینکراون | داخوازنامە هاتینە دیزاینکرن | ○ | APPROVED (owner, 2026-09-30) |
| `home.heroLine2` | للحظات لا تُنسى. | for unforgettable moments. | بۆ ساتە لەبیرنەکراوەکان. | بۆ دەمێن ژبیرنەبوونی. | ○ | APPROVED (owner, 2026-09-30) |
| `home.heroSubtitle` | تصاميم استثنائية لكل مناسبة. | Exceptional designs for every occasion. | دیزاینی نایاب بۆ هەموو بۆنەیەک. | دیزاینێن ناوازە بۆ هەمی بۆنان. | ◐ | APPROVED (owner, 2026-09-30) |
| `home.browse` | تصفّح التصاميم | Browse designs | سەیرکردنی دیزاینەکان | دیتنا دیزاینان | ◐ | APPROVED (owner, 2026-09-30) |
| `home.occasionsTitle` | اختر مناسبتك | Choose your occasion | بۆنەکەت هەڵبژێرە | بۆنا خۆ هەلبژێرە | ◐ | APPROVED (owner, 2026-09-30) |
| `home.themesTitle` | تصاميم مختارة | Featured designs | دیزاینە هەڵبژێردراوەکان | دیزاینێن هەلبژارتی | ◐ | APPROVED (owner, 2026-09-30) |
| `home.themesSubtitle` | كل تصميم مرسوم ومتحرك بعناية. اسحبوا لتتصفحوا المزيد. | Every design is drawn and animated with care. Swipe to see more. | هەر دیزاینێک بە وردی کێشراوە و جووڵەی پێدراوە. ڕایبکێشن بۆ بینینی زیاتر. | هەر دیزاینەک ب هووری هاتیە کێشان و لڤاندن. بکێشن بۆ دیتنا پتر. | ○ | APPROVED (owner, 2026-09-30) |
| `home.allThemes` | كل التصاميم | All designs | هەموو دیزاینەکان | هەمی دیزاین | ● | APPROVED (owner, 2026-09-30) |
| `home.prev` / `home.next` | السابق / التالي | Previous / Next | پێشوو / دواتر | بەری / پاشی | ◐ | APPROVED (owner, 2026-09-30) |
| `home.preview` | معاينة | Preview | پێشبینین | پێشدیتن | ◐ | APPROVED (owner, 2026-09-30) |
| `home.choose` | اختيار | Choose | هەڵبژاردن | هەلبژارتن | ● | APPROVED (owner, 2026-09-30) |
| `home.from` | يبدأ من | From | لە | ژ | ◐ | APPROVED (owner, 2026-09-30) |
| `home.noThemes` | التصاميم الأولى في الطريق، تابعونا قريباً. | Our first designs are on their way. See you soon. | یەکەم دیزاینەکانمان لە ڕێگان، بەم زووانە. | دیزاینێن مە یێن ئێکێ ل ڕێکێنە، ب زیترین دەم. | ○ | APPROVED (owner, 2026-09-30) |
| `home.howTitle` | كيف تعمل؟ | How it works | چۆن کار دەکات؟ | چاوا کار دکەت؟ | ◐ | APPROVED (owner, 2026-09-30) |
| `home.step1Title` | اختاروا تصميمكم | Choose your design | دیزاینەکەتان هەڵبژێرن | دیزاینێ خۆ هەلبژێرن | ◐ | APPROVED (owner, 2026-09-30) |
| `home.step1Body` | تصميم يشبهكم، وباقة تناسب مناسبتكم. | A design that feels like you, and a package that fits your occasion. | دیزاینێک لە ئێوە بچێت، و پاکێجێک گونجاو بۆ بۆنەکەتان. | دیزاینەک وەکی هەوە، و پاکێجەک گونجای بۆ بۆنا هەوە. | ○ | APPROVED (owner, 2026-09-30) |
| `home.step2Title` | اكتبوا تفاصيلكم | Add your details | وردەکارییەکانتان بنووسن | هوورگیێن خۆ بنڤیسن | ◐ | APPROVED (owner, 2026-09-30) |
| `home.step2Body` | الأسماء والتاريخ والمكان، وشاهدوا دعوتكم كاملة قبل الدفع. | Names, date and venue, and see your complete invitation before paying. | ناو و بەروار و شوێن، و بانگهێشتنامەکەتان بە تەواوی ببینن پێش پارەدان. | ناڤ و دیرۆک و جه، و داخوازناما خۆ ب تەمامی ببینن بەری پارەدانێ. | ○ | APPROVED (owner, 2026-09-30) |
| `home.step3Title` | شاركوا الرابط | Share the link | بەستەرەکە هاوبەش بکەن | لینکێ پارڤە بکەن | ◐ | APPROVED (owner, 2026-09-30) |
| `home.step3Body` | بعد الدفع تُنشر الدعوة فوراً، وترسلونها على واتساب. | After payment your invitation goes live instantly; send it on WhatsApp. | دوای پارەدان بانگهێشتنامەکە یەکسەر بڵاو دەکرێتەوە، و لە واتسئاپ بینێرن. | پشتی پارەدانێ داخوازنامە دەستبەجێ دێ هێتە بەلاڤکرن، و ل واتسئاپێ بفرێکەن. | ○ | APPROVED (owner, 2026-09-30) |
| `home.featuresTitle` | دعوة واحدة فيها كل شيء | One invitation, everything in it | یەک بانگهێشتنامە، هەموو شتێکی تێدایە | ئێک داخوازنامە، هەمی تشت تێدا | ○ | APPROVED (owner, 2026-09-30) |
| `home.sampleMessage` | يسعدنا حضوركم فرحتنا | We'd love you to celebrate with us | خۆشحاڵ دەبین بە ئامادەبوونتان لە خۆشیمان | دێ دلخۆش بین ب ئامادەبوونا هەوە د شاهیا مە دا | ○ | APPROVED (owner, 2026-09-30) |
| `home.featureMusic` | موسيقى تبدأ مع فتح الدعوة | Music that starts when it opens | مۆسیقا لەگەڵ کردنەوەی بانگهێشتنامە دەست پێدەکات | مۆسیقا دگەل ڤەکرنا داخوازنامێ دەست پێدکەت | ◐ | APPROVED (owner, 2026-09-30) |
| `home.featureRsvp` | تأكيد حضور ورسائل تهنئة | RSVPs and congratulation messages | پشتڕاستکردنەوەی ئامادەبوون و نامەی پیرۆزبایی | پشتڕاستکرنا ئامادەبوونێ و نامێن پیرۆزباهیێ | ◐ | APPROVED (owner, 2026-09-30) |
| `home.featurePrint` | بطاقة دعوة جاهزة للطباعة | A print-ready invitation card | کارتی بانگهێشتی ئامادە بۆ چاپ | کارتا داخوازیێ ئامادە بۆ چاپێ | ◐ | APPROVED (owner, 2026-09-30) |
| `home.featureDays` | متاحة ٣٠ يوماً من النشر | Live for 30 days after publishing | ٣٠ ڕۆژ دوای بڵاوکردنەوە بەردەستە | ٣٠ ڕۆژان پشتی بەلاڤکرنێ بەردەستە | ◐ | APPROVED (owner, 2026-09-30) |
| `home.faqTitle` | أسئلة شائعة | Frequently asked questions | پرسیارە باوەکان | پسیارێن بەربەلاڤ | ◐ | APPROVED (owner, 2026-09-30) |
| `home.faq1q`–`faq4a` | (see `ar.json`) | (see `en.json`) | I'll suggest these once the wording above is settled. | | | PENDING |
| `home.ctaTitle` | جاهزون لدعوتكم؟ | Ready for your invitation? | ئامادەن بۆ بانگهێشتنامەکەتان؟ | ئامادەنە بۆ داخوازناما خۆ؟ | ○ | APPROVED (owner, 2026-09-30) |
| `home.ctaButton` | ابدأوا الآن | Get started | ئێستا دەست پێبکەن | نوکە دەست پێبکەن | ◐ | APPROVED (owner, 2026-09-30) |
| `home.and` | و | & | و | و | ● | APPROVED (owner, 2026-09-30) |
| `home.cards.*` | Sample names on the hero cards | | Please give Kurdish sample names (see batch 3c). | | | PENDING |

## Batch 6 — catalog, theme page and ordering — ✅ APPROVED (2026-09-30, rows marked PENDING still need wording)

All keys are under `store.*` in `src/i18n/messages/ar.json` / `en.json`. The main labels are below.
Once you have settled the wording in batch 5, I'll suggest the longer sentences (hints, errors, notes).

| Key | Arabic | English | Suggested Sorani (ckb) | Suggested Badini (bdn) | Conf. | Status |
|---|---|---|---|---|---|---|
| `store.catalogTitle` | كل التصاميم | All designs | هەموو دیزاینەکان | هەمی دیزاین | ● | APPROVED (owner, 2026-09-30) |
| `store.all` | الكل | All | هەموو | هەمی | ● | APPROVED (owner, 2026-09-30) |
| `store.livePreview` | معاينة حيّة | Live preview | پێشبینینی ڕاستەوخۆ | پێشدیتنا ڕاستەوخۆ | ◐ | APPROVED (owner, 2026-09-30) |
| `store.shortNames` / `longNames` | أسماء قصيرة / طويلة | Short / Long names | ناوی کورت / درێژ | ناڤێن کورت / درێژ | ◐ | APPROVED (owner, 2026-09-30) |
| `store.openFull` | فتح بملء الشاشة | Open full screen | کردنەوە بە پڕی شاشە | ڤەکرن ب تژیا شاشێ | ○ | APPROVED (owner, 2026-09-30) |
| `store.packagesTitle` | اختر باقتك | Choose your package | پاکێجەکەت هەڵبژێرە | پاکێجا خۆ هەلبژێرە | ◐ | APPROVED (owner, 2026-09-30) |
| `store.includes` | تشمل | Includes | لەخۆدەگرێت | تێدایە | ◐ | APPROVED (owner, 2026-09-30) |
| `store.choose` | اختر هذه الباقة | Choose this package | ئەم پاکێجە هەڵبژێرە | ڤێ پاکێجێ هەلبژێرە | ◐ | APPROVED (owner, 2026-09-30) |
| `store.orderTitle` | تفاصيل دعوتك | Your invitation details | وردەکارییەکانی بانگهێشتنامەکەت | هوورگیێن داخوازناما تە | ○ | APPROVED (owner, 2026-09-30) |
| `store.stepDetails` / `stepReview` / `stepPay` | التفاصيل / المراجعة / الدفع | Details / Review / Payment | وردەکاری / پێداچوونەوە / پارەدان | هوورگی / پێداچوون / پارەدان | ◐ | APPROVED (owner, 2026-09-30) |
| `store.packageLabel` | الباقة | Package | پاکێج | پاکێج | ◐ | APPROVED (owner, 2026-09-30) |
| `store.languageLabel` | لغة الدعوة | Invitation language | زمانی بانگهێشتنامە | زمانێ داخوازنامێ | ◐ | APPROVED (owner, 2026-09-30) |
| `store.continue` | اعرض المعاينة | See my preview | پێشبینینەکەم پیشان بدە | پێشدیتنا من نیشان بدە | ○ | APPROVED (owner, 2026-09-30) |
| `store.reviewTitle` | راجع دعوتك | Review your invitation | پێداچوونەوە بە بانگهێشتنامەکەتدا بکە | پێداچوونێ ب داخوازناما خۆ دا بکە | ○ | APPROVED (owner, 2026-09-30) |
| `store.edit` | تعديل التفاصيل | Edit details | دەستکاریکردنی وردەکارییەکان | گوهۆڕینا هوورگیان | ○ | APPROVED (owner, 2026-09-30) |
| `store.contactTitle` | بيانات التواصل | Your contact details | زانیاری پەیوەندی | زانیاریێن پەیوەندیێ | ◐ | APPROVED (owner, 2026-09-30) |
| `store.name` / `phone` / `email` | الاسم الكامل / رقم الهاتف / البريد الإلكتروني | Full name / Phone number / Email | ناوی تەواو / ژمارەی تەلەفۆن / ئیمەیڵ | ناڤێ تەمام / ژمارا تەلەفۆنێ / ئیمەیل | ◐ | APPROVED (owner, 2026-09-30) |
| `store.total` | المجموع | Total | کۆی گشتی | کۆم | ◐ | APPROVED (owner, 2026-09-30) |
| `store.placeOrder` | تأكيد الطلب | Confirm order | پشتڕاستکردنەوەی داواکاری | پشتڕاستکرنا داخوازیێ | ◐ | APPROVED (owner, 2026-09-30) |
| `store.features.*` | (feature names shown on packages) | | I'll suggest these with the batch 6 sentences. | | | PENDING |

## Batch 7 — online payment — ✅ APPROVED (applied with the full list, see `KURDISH_FULL_LIST.md`)

| Key | Arabic | English | Suggested Sorani (ckb) | Suggested Badini (bdn) | Conf. | Status |
|---|---|---|---|---|---|---|
| `receipt.payNow` | ادفع {amount} | Pay {amount} | پارە بدە {amount} | پارەی بدە {amount} | ◐ | PENDING |
| `receipt.payOpening` | جارٍ فتح صفحة الدفع الآمنة… | Opening the secure payment page… | پەڕەی پارەدانی پارێزراو دەکرێتەوە… | لاپەرێ پارەدانا پاراستی دهێتە ڤەکرن… | ○ | PENDING |
| `receipt.payNote` | ستنتقل إلى صفحة الدفع الآمنة لدى WAYL، ثم تعود إلى هنا. | You'll be taken to WAYL's secure payment page, then back here. | دەچیتە سەر پەڕەی پارەدانی پارێزراوی WAYL، پاشان دەگەڕێیتەوە ئێرە. | دێ چیە سەر لاپەرێ پارەدانا پاراستی یێ WAYL، پاشان دێ زڤڕییە ڤێرە. | ○ | PENDING |
| `receipt.payError` | تعذّر فتح صفحة الدفع الآن. يرجى المحاولة بعد قليل. | We couldn't open the payment page right now. Please try again in a moment. | ئێستا نەتوانرا پەڕەی پارەدان بکرێتەوە. تکایە کەمێکی تر هەوڵ بدەوە. | نوکە نەشیاین لاپەرێ پارەدانێ ڤەکەین. هیڤییە پشتی کێمەکێ دووبارە هەول بدە. | ○ | PENDING |
| `receipt.payManual` | سيتواصل معكم فريقنا لإتمام الدفع. | Our team will contact you to complete payment. | تیمەکەمان پەیوەندیتان پێوە دەکات بۆ تەواوکردنی پارەدان. | تیما مە دێ پەیوەندیێ ب هەوە کەت بۆ تەمامکرنا پارەدانێ. | ◐ | PENDING |
| `receipt.confirming` | جارٍ تأكيد دفعتكم مع WAYL… | Confirming your payment with WAYL… | پارەدانەکەتان لەگەڵ WAYL پشتڕاست دەکرێتەوە… | پارەدانا هەوە دگەل WAYL دهێتە پشتڕاستکرن… | ○ | PENDING |
| `receipt.confirmingSlow` | ما زال تأكيد الدفع جارياً… | Your payment is still being confirmed… (see `en.json`) | پشتڕاستکردنەوەی پارەدان هێشتا بەردەوامە و لەوانەیە چەند خولەکێک بخایەنێت. بەستەری ئەم پەڕەیە بپارێزن؛ دوای پشتڕاستکردنەوە خۆی نوێ دەبێتەوە. | پشتڕاستکرنا پارەدانێ هێشتا بەردەوامە و دبیت چەند خولەکان بکێشیت. لینکا ڤێ لاپەرێ بپارێزن؛ پشتی پشتڕاستکرنێ دێ ب خۆ نوو بیت. | ○ | PENDING |
| `store.paymentNext` | بعد التأكيد تدفعون بأمان عبر صفحة الدفع لدى WAYL… | After confirming, you'll pay securely on WAYL's payment page… | دوای پشتڕاستکردنەوە، بە پارێزراوی لە پەڕەی پارەدانی WAYL پارە دەدەن. بانگهێشتنامەکەتان هەر کە پارەدان پشتڕاست کرایەوە بڵاو دەکرێتەوە. | پشتی پشتڕاستکرنێ، ب پاراستی ل لاپەرێ پارەدانا WAYL پارەی ددەن. داخوازناما هەوە هەر کو پارەدان هاتە پشتڕاستکرن دێ هێتە بەلاڤکرن. | ○ | PENDING |

Still to suggest (after you've settled the wording above): FAQ answers (`home.faq*`), package feature names (`store.features.*`), the remaining `store.*` sentences (hints and errors), and Kurdish sample names (3c).

## Batch 8 — public invitation page — ✅ APPROVED (2026-10-01)

| Key | Arabic | English | Suggested Sorani (ckb) | Suggested Badini (bdn) | Conf. | Status |
|---|---|---|---|---|---|---|
| `invitation.and` | و | & | و | و | ● | APPROVED (owner, 2026-10-01) |
| `invitation.youreInvited` | يسعدنا دعوتكم | You're invited | بە خۆشحاڵییەوە بانگهێشتتان دەکەین | ب دلخۆشی داخوازا هەوە دکەین | ○ | APPROVED (owner, 2026-10-01) |
| `invitation.endedTitle` | انتهت هذه الدعوة | This invitation has ended | ئەم بانگهێشتنامەیە کۆتایی هات | ئەڤ داخوازنامە ب دوماهی هات | ◐ | APPROVED (owner, 2026-10-01) |
| `invitation.endedBody` | شكراً لمشاركتكم فرحتنا. هذه الدعوة لم تعد متاحة. | Thank you for celebrating with us. This invitation is no longer available. | سوپاس بۆ بەشداریکردنتان لە خۆشیمان. ئەم بانگهێشتنامەیە چیتر بەردەست نییە. | سوپاس بۆ پشکداریا هەوە د شاهیا مە دا. ئەڤ داخوازنامە ئێدی بەردەست نینە. | ○ | APPROVED (owner, 2026-10-01) |
| `invitation.brand` | بهجه | Bahja | بەهجە | بەهجە | ● | APPROVED (owner, 2026-10-01) |

## Batch 9 — paying while online payment is off — ✅ APPROVED (applied with the full list)

| Key | Arabic | English | Suggested Sorani (ckb) | Suggested Badini (bdn) | Conf. | Status |
|---|---|---|---|---|---|---|
| `receipt.payWhatsApp` | إرسال طلبي على واتساب | Send my order on WhatsApp | ناردنی داواکارییەکەم لە واتسئاپ | هنارتنا داخوازیا من ل واتسئاپێ | ◐ | PENDING |
| `receipt.waMessage` | مرحباً بهجه، قمت بالطلب {order} بمبلغ {amount}. كيف أُكمل الدفع؟ | Hello Bahja, I placed order {order} for {amount}. How do I complete payment? | سڵاو بەهجە، داواکاری {order} م کرد بە بڕی {amount}. چۆن پارەدان تەواو بکەم؟ | سلاڤ بەهجە، من داخوازیا {order} کر ب بڕێ {amount}. چاوا پارەدانێ تەمام بکەم؟ | ○ | PENDING |
| `store.paymentSoon` | بعد التأكيد ستحصلون على إيصال خاص فيه طريقة الدفع… | After confirming, you'll get a private receipt with how to pay… | دوای پشتڕاستکردنەوە پسوولەیەکی تایبەتتان پێدەگات کە ڕێگای پارەدانی تێدایە. بانگهێشتنامەکەتان هەر کە پارەدانمان پشتڕاست کردەوە بڵاو دەکرێتەوە. | پشتی پشتڕاستکرنێ دێ پسوولەکا تایبەت گەهیتە هەوە کو ڕێکا پارەدانێ تێدایە. داخوازناما هەوە هەر کو مە پارەدان پشتڕاست کر دێ هێتە بەلاڤکرن. | ○ | PENDING |

## Batch 10 — Olive Ring Box theme wording — ✅ APPROVED (applied with the full list, see `KURDISH_FULL_LIST.md`)

These fixed lines live in `themes/olive-ring-box/v1/copy.ts`, not in the site message files. Every
other text in the theme (buttons, guest form, countdown units, errors) uses the already-translated
site labels. Until Kurdish wording is approved, Sorani and Badini invitations show these lines in
Arabic. The basmala always stays in Arabic.

| Key (`copy.ts`) | Arabic | English | Sorani (ckb) | Badini (bdn) | Status |
|---|---|---|---|---|---|
| `openHint` | اضغط لفتح علبة الدعوة | Tap to open the invitation box | | | AWAITING |
| `and` | و | & | | | AWAITING |
| `countdownTitle` | يبدأ الحفل بعد | The celebration begins in | | | AWAITING |
| `formIntro` | يسعدنا أن نعرف إن كنت ستشاركنا فرحتنا. | We would love to know if you can join us. | | | AWAITING |
| `closing` | شكرًا لمشاركتكم فرحتنا | Thank you for sharing our joy | | | AWAITING |
| `closingSub` | حضوركم يتمّ سعادتنا | Your presence completes our happiness | | | AWAITING |
| `keepsakeSubtitle` | تهاني الأهل والأحبة | Wishes from family and friends | | | AWAITING |
| `keepsakeClosing` | مع خالص الشكر لكل من شاركنا الفرح | With heartfelt thanks to everyone who shared our joy | | | AWAITING |

## Batch 11 — printable card and keepsake — ✅ APPROVED (applied with the full list, see `KURDISH_FULL_LIST.md`)

Shown on the customer's receipt page and printed on the card / keepsake PDF. Until approved, Kurdish
invitations show the Arabic.

| Key | Arabic | English | Sorani (ckb) | Badini (bdn) | Status |
|---|---|---|---|---|---|
| `receipt.printCardTitle` | بطاقة الدعوة للطباعة | Printable invitation card | | | AWAITING |
| `receipt.printCardHelp` | ملف PDF جاهز للطباعة بحجم A5 (148 × 210 مم) بنفس الأسماء والتاريخ والمكان، مع رمز QR يفتح الدعوة الإلكترونية. قد يستغرق تجهيزه بضع ثوانٍ. | A print-ready A5 PDF (148 × 210 mm) with the same names, date and venue, and a QR code to the online invitation. It may take a few seconds to prepare. | | | AWAITING |
| `receipt.printCardDownload` | تحميل بطاقة الطباعة (PDF) | Download printable card (PDF) | | | AWAITING |
| `invitation.print.scanToOpen` | امسح الرمز لفتح الدعوة | Scan to open the invitation | | | AWAITING |
| `invitation.print.keepsakeTitle` | رسائل المحبة | Messages of love | | | AWAITING |
| `invitation.print.keepsakeEmpty` | لم تصل رسائل بعد. | No messages yet. | | | AWAITING |
| `receipt.keepsakeTitle` | ذكرى التهاني | Your keepsake of wishes | | | AWAITING |
| `receipt.keepsakeHelp` | كل الرسائل التي كتبها ضيوفكم، مجموعة في ملف PDF بتصميم دعوتكم. | Every message your guests wrote, gathered in a PDF in the design of your invitation. | | | AWAITING |
| `receipt.keepsakeDownload` | تحميل ملف الذكرى (PDF) | Download keepsake (PDF) | | | AWAITING |
| `receipt.waCardMessage` | مرحباً {name}، هذه بطاقة دعوتكم للطباعة من بهجه (PDF): {url} | Hello {name}, here is your printable invitation card from Bahja (PDF): {url} | | | AWAITING |
| `receipt.waKeepsakeMessage` | مرحباً {name}، ألف مبروك! هذا ملف الذكرى بكل تهاني ضيوفكم من بهجه (PDF): {url} | Hello {name}, congratulations! Here is your keepsake with all your guests' wishes from Bahja (PDF): {url} | | | AWAITING |

## Batch 12 — footer, contact page, legal pages, checkout terms — ✅ APPROVED (applied with the full list, see `KURDISH_FULL_LIST.md`)

Customer-facing labels added in M10. Policy texts themselves are written per language in
Admin → Legal policies (Kurdish fields are optional there and fall back to Arabic). `<terms>` and
`<refund>` mark the linked words in `store.acceptTerms` — keep them around the translated words.

| Key | Arabic | English | Sorani (ckb) | Badini (bdn) | Status |
|---|---|---|---|---|---|
| `footer.whatsapp` | واتساب | WhatsApp | | | AWAITING |
| `footer.phone` | الهاتف | Phone | | | AWAITING |
| `footer.instagram` | إنستغرام | Instagram | | | AWAITING |
| `footer.facebook` | فيسبوك | Facebook | | | AWAITING |
| `footer.tiktok` | تيك توك | TikTok | | | AWAITING |
| `footer.legal` | السياسات | Policies | | | AWAITING |
| `footer.terms` | شروط الخدمة | Terms of service | | | AWAITING |
| `footer.privacy` | سياسة الخصوصية | Privacy policy | | | AWAITING |
| `footer.refund` | سياسة الاسترجاع | Refund policy | | | AWAITING |
| `contact.title` | تواصل معنا | Contact us | | | AWAITING |
| `contact.subtitle` | يسعدنا مساعدتك في اختيار دعوتك وتخصيصها. | We're happy to help you choose and personalise your invitation. | | | AWAITING |
| `contact.whatsappButton` | راسلنا على واتساب | Message us on WhatsApp | | | AWAITING |
| `contact.waText` | مرحباً بهجه، لدي سؤال عن دعوة. | Hello Bahja, I have a question about an invitation. | | | AWAITING |
| `contact.email` | البريد الإلكتروني | Email | | | AWAITING |
| `contact.address` | العنوان | Address | | | AWAITING |
| `contact.hours` | أوقات العمل | Working hours | | | AWAITING |
| `contact.soon` | ستُضاف معلومات التواصل قريباً. | Contact details will be added soon. | | | AWAITING |
| `legal.updated` | الإصدار {version} · آخر تحديث {date} | Version {version} · last updated {date} | | | AWAITING |
| `legal.preparing` | هذه السياسة قيد الإعداد وستُنشر هنا قريباً. | This policy is being prepared and will be published here soon. | | | AWAITING |
| `store.acceptTerms` | راجعتُ تفاصيل دعوتي وأوافق على <terms>الشروط</terms> و<refund>سياسة الاسترداد</refund>. | I've checked my invitation details and I accept the <terms>terms</terms> and <refund>refund policy</refund>. | | | AWAITING |
| `store.askTheme` | لديك سؤال عن هذا التصميم؟ | Have a question about this design? | | | AWAITING |
| `store.askThemeLink` | اسألنا على واتساب | Ask us on WhatsApp | | | AWAITING |
| `store.askThemeText` | مرحباً بهجه، لدي سؤال عن دعوة «{theme}»: {url} | Hello Bahja, I have a question about the “{theme}” invitation: {url} | | | AWAITING |

## Batch 13 — public guest messages — ✅ APPROVED (applied with the full list, see `KURDISH_FULL_LIST.md`)

Shown under the invitation when the customer makes messages public, the sample messages in theme
previews, and the choice on the customer's receipt.

| Key | Arabic | English | Sorani (ckb) | Badini (bdn) | Status |
|---|---|---|---|---|---|
| `invitation.guestbookTitle` | رسائل الضيوف | Messages from our guests | | | AWAITING |
| `invitation.guestbookEmpty` | كن أول من يكتب تهنئة. | Be the first to write a congratulation. | | | AWAITING |
| `invitationSamples.m1Name` | سارة | Sara | | | AWAITING |
| `invitationSamples.m1Text` | ألف مبروك! نتمنى لكما حياة مليئة بالحب والسعادة. | Congratulations! Wishing you a lifetime of love and happiness. | | | AWAITING |
| `invitationSamples.m2Name` | أحمد | Ahmed | | | AWAITING |
| `invitationSamples.m2Text` | مبارك لكما، الله يتمم عليكما بخير ويجعل بيتكما عامراً بالفرح. | Mabrook to you both, may your home be full of joy. | | | AWAITING |
| `invitationSamples.m3Name` | ليلى | Laila | | | AWAITING |
| `invitationSamples.m3Text` | فرحانة جداً لكم، نشوفكم بالحفلة! | So happy for you. See you at the celebration! | | | AWAITING |
| `receipt.guestbookTitle` | رسائل الضيوف | Guest messages | | | AWAITING |
| `receipt.guestbookHelp` | اختر من يرى رسائل التهنئة التي يكتبها ضيوفكم. في الحالتين تُجمع كلها في ملف الذكرى. | Choose who sees the congratulation messages your guests write. Either way, they are all collected in your keepsake PDF. | | | AWAITING |
| `receipt.guestbookPrivate` | أنا فقط (في ملف الذكرى) | Only me (in the keepsake PDF) | | | AWAITING |
| `receipt.guestbookPublic` | كل من لديه رابط الدعوة (تظهر تحت الدعوة) | Everyone with the invitation link (shown under the invitation) | | | AWAITING |
| `receipt.guestbookSave` | حفظ الاختيار | Save choice | | | AWAITING |
| `receipt.guestbookSaved` | تم الحفظ. | Saved. | | | AWAITING |

## Batch 14 — "My invitation" number and editing after publishing — ✅ APPROVED (owner, 2026-10-07)

New customer texts. Reply "approve" (all, or by number) or give your wording. Until approved they show in Arabic.
Same glossary as before (بانگهێشتنامە / داخوازنامە, پسوولە, بەستەر / لینک, تکایە / هیڤییە).

| # | Key | Arabic | English | Sorani (ckb) | Badini (bdn) | Conf. |
|---|---|---|---|---|---|---|
| 1 | `footer.access`, `access.title` | دعوتي | My invitation | بانگهێشتنامەکەم | داخوازناما من | ◐ |
| 2 | `access.subtitle` | اكتب رقم دعوتك لتصل إلى دعوتك وإيصالك وبطاقة الطباعة وملف الذكرى. | Type your invitation number to see your invitation, receipt, printable card and keepsake. | ژمارەی بانگهێشتنامەکەت بنووسە بۆ گەیشتن بە بانگهێشتنامە و پسوولە و کارتی چاپ و فایلی یادگارییەکەت. | ژمارا داخوازناما خۆ بنڤیسە دا بگەهیە داخوازنامە و پسوولە و کارتا چاپێ و فایلا بیرهاتنێ یا خۆ. | ◐ |
| 3 | `access.label`, `receipt.accessCodeLine` (label part) | رقم الدعوة | Invitation number | ژمارەی بانگهێشتنامە | ژمارا داخوازنامێ | ● |
| 4 | `access.help` | تجده في إيصالك وفي رسالة واتساب الخاصة بطلبك (١٠ أرقام). | You find it on your receipt and in the WhatsApp message with your order (10 digits). | لە پسوولەکەت و لە نامەی واتسئاپی داواکارییەکەتدا دەیدۆزیتەوە (١٠ ژمارە). | دێ وێ د پسوولا خۆ و د نامەیا واتسئاپێ یا داخوازیا خۆ دا بینی (١٠ ژمارە). | ◐ |
| 5 | `access.submit` | فتح | Open | کردنەوە | ڤەکرن | ● |
| 6 | `access.errors.invalid` | يرجى كتابة أرقام رقم دعوتك العشرة. | Please type the 10 digits of your invitation number. | تکایە ١٠ ژمارەکەی ژمارەی بانگهێشتنامەکەت بنووسە. | هیڤییە ١٠ ژمارێن ژمارا داخوازناما خۆ بنڤیسە. | ◐ |
| 7 | `access.errors.notFound` | لم نجد هذا الرقم. يرجى التأكد منه أو التواصل معنا على واتساب. | We couldn't find this number… | ئەم ژمارەیەمان نەدۆزییەوە. تکایە دڵنیا بەرەوە یان لە واتسئاپ پەیوەندیمان پێوە بکە. | مە ئەڤ ژمارە نەدیت. هیڤییە پشتڕاست بکە یان ل واتسئاپێ پەیوەندیێ ب مە بکە. | ◐ |
| 8 | `access.errors.rateLimited` | محاولات كثيرة. يرجى الانتظار ساعة ثم المحاولة مجدداً. | Too many attempts. Please wait an hour and try again. | هەوڵدانەکان زۆرن. تکایە کاتژمێرێک چاوەڕێ بکە و دووبارە هەوڵ بدەوە. | هەولدان گەلەک بوون. هیڤییە دەمژمێرەکێ ل هیڤیێ بە و دووبارە هەول بدە. | ◐ |
| 9 | `receipt.accessCodeTitle` | رقم دعوتك | Your invitation number | ژمارەی بانگهێشتنامەکەت | ژمارا داخوازناما تە | ● |
| 10 | `receipt.accessCodeHelp` | احتفظ به. اكتبه في {site}/access (دعوتي) في أي وقت لتعود إلى هنا… | Keep it. Type it on {site}/access (My invitation) any time to come back here… | بیپارێزە. هەر کاتێک لە {site}/access (بانگهێشتنامەکەم) بینووسە بۆ گەڕانەوە بۆ ئێرە: بانگهێشتنامە و کارت و فایلی یادگاری و دەستکارییەکانت. | بپارێزە. هەر دەمەکێ ل {site}/access (داخوازناما من) بنڤیسە دا بزڤڕیە ڤێرە: داخوازنامە و کارت و فایلا بیرهاتنێ و گوهۆڕینێن تە. | ◐ |
| 11 | `receipt.accessCodeLine` | رقم الدعوة: {code} | Invitation number: {code} | ژمارەی بانگهێشتنامە: {code} | ژمارا داخوازنامێ: {code} | ● |
| 12 | `receipt.editTitle` | تعديل دعوتك | Edit your invitation | دەستکاریکردنی بانگهێشتنامەکەت | گوهۆڕینا داخوازناما تە | ◐ |
| 13 | `receipt.editHelp` | صحّح أو غيّر الأسماء أو التاريخ أو الوقت أو المكان أو النص بنفسك. متبقٍ لك {left} من {total} تعديلات. | …You have {left} of {total} edits left. | خۆت ناو و بەروار و کات و شوێن و دەق ڕاست بکەرەوە یان بیگۆڕە. {left} لە {total} دەستکاریت ماوە. | ب خۆ ناڤ و دیرۆک و دەم و جه و نڤیسینێ ڕاست بکە یان بگوهۆڕە. {left} ژ {total} گوهۆڕینان بۆ تە مایە. | ◐ |
| 14 | `receipt.editButton` | تعديل دعوتي | Edit my invitation | دەستکاریکردنی بانگهێشتنامەکەم | گوهۆڕینا داخوازناما من | ◐ |
| 15 | `receipt.editSave` | حفظ التعديلات | Save changes | پاشەکەوتکردنی گۆڕانکارییەکان | پاراستنا گوهۆڕینان | ● |
| 16 | `receipt.editSaved` | تم تحديث دعوتك. يرى الضيوف التفاصيل الجديدة الآن. | Your invitation is updated… | بانگهێشتنامەکەت نوێ کرایەوە. میوانەکان ئێستا وردەکارییە نوێیەکان دەبینن. | داخوازناما تە هاتە نووکرن. مێڤان نوکە هوورگیێن نوو دبینن. | ◐ |
| 17 | `receipt.editLimitReached` | استخدمت كل التعديلات المتاحة. تواصل معنا على واتساب لأي تغيير آخر. | You have used all your edits… | هەموو دەستکارییەکانت بەکارهێناوە. بۆ هەر گۆڕانکارییەکی تر لە واتسئاپ پەیوەندیمان پێوە بکە. | تە هەمی گوهۆڕین بکار ئینان. بۆ هەر گوهۆڕینەکا دی ل واتسئاپێ پەیوەندیێ ب مە بکە. | ◐ |
| 18 | `receipt.editClosed` | التعديل مغلق لأن الدعوة لم تعد منشورة. | Editing is closed… | دەستکاری داخراوە چونکە بانگهێشتنامەکە چیتر بڵاو نەکراوەتەوە. | گوهۆڕین هاتیە گرتن چونکی داخوازنامە ئێدی نە بەلاڤکریە. | ○ |
| 19 | `receipt.editBack` | العودة إلى إيصالي | Back to my receipt | گەڕانەوە بۆ پسوولەکەم | زڤڕین بۆ پسوولا من | ● |
| 20 | `store.features.self_edit` | تعديل دعوتك بنفسك بعد النشر | Edit your invitation yourself after publishing | دەستکاریکردنی بانگهێشتنامە بە خۆت دوای بڵاوکردنەوە | گوهۆڕینا داخوازنامێ ب خۆ پشتی بەلاڤکرنێ | ◐ |
| 21 | `store.errors.editNotAllowed` | لم يعد بالإمكان تعديل هذه الدعوة من هنا. | This invitation can no longer be edited here. | ئیتر ناتوانرێت ئەم بانگهێشتنامەیە لێرە دەستکاری بکرێت. | ئێدی نابیت ئەڤ داخوازنامە ل ڤێرە بهێتە گوهۆڕین. | ◐ |
| 22 | `store.errors.editLimitReached` | استخدمت كل التعديلات المتاحة. تواصل معنا لأي تغيير آخر. | You have used all your edits… | هەموو دەستکارییەکانت بەکارهێناوە. بۆ هەر گۆڕانکارییەکی تر پەیوەندیمان پێوە بکە. | تە هەمی گوهۆڕین بکار ئینان. بۆ هەر گوهۆڕینەکا دی پەیوەندیێ ب مە بکە. | ◐ |

## Batch 15 — coupons at checkout — ✅ APPROVED (owner, 2026-10-07)

| # | Key | Arabic | English | Sorani (ckb) | Badini (bdn) | Conf. |
|---|---|---|---|---|---|---|
| 1 | `store.couponLabel` | رمز الخصم (اختياري) | Coupon code (optional) | کۆدی داشکاندن (ئارەزوومەندانە) | کۆدێ داشکاندنێ (ب دلێ خۆ) | ◐ |
| 2 | `store.couponHint` | إذا كان لديك رمز خصم فاكتبه هنا. يُطبَّق الخصم عند تأكيد الطلب. | If you have a discount code, type it here… | ئەگەر کۆدی داشکاندنت هەیە لێرە بینووسە. داشکاندنەکە کاتی پشتڕاستکردنەوەی داواکاری جێبەجێ دەکرێت. | ئەگەر کۆدێ داشکاندنێ تە هەبیت ل ڤێرە بنڤیسە. داشکاندن دەمێ پشتڕاستکرنا داخوازیێ دهێتە جێبەجێکرن. | ◐ |
| 3 | `store.errors.invalidCoupon` | رمز الخصم هذا غير صالح أو انتهت صلاحيته أو استُخدم بالكامل. | This coupon code isn't valid, has expired or has been used up. | ئەم کۆدی داشکاندنە دروست نییە، یان ماوەی بەسەرچووە، یان بە تەواوی بەکارهاتووە. | ئەڤ کۆدێ داشکاندنێ نە دروستە، یان دەمێ وی ب دوماهی هاتیە، یان هەمی هاتیە بکارئینان. | ◐ |
| 4 | `receipt.listPrice` | سعر الباقة | Package price | نرخی پاکێج | بهایێ پاکێجێ | ● |
| 5 | `receipt.discount` | الخصم ({code}) | Discount ({code}) | داشکاندن ({code}) | داشکاندن ({code}) | ● |

## Batch 16 — receipt previews, saving the guest-message choice, receipt link on WhatsApp — ✅ APPROVED (owner, 2026-10-08)

| # | Key | Arabic | English | Sorani (ckb) | Badini (bdn) | Conf. |
|---|---|---|---|---|---|---|
| 1 | `receipt.filesTitle` | بطاقتكم وذكرى التهاني | Your card and keepsake | کارتەکەتان و یادگاری پیرۆزباییەکان | کارتا هەوە و بیرهاتنا پیرۆزباهیان | ◐ |
| 2 | `receipt.filesHelp` | اضغطوا على الصورة لفتح ملف PDF، أو حمّلوه للاحتفاظ به. | Tap a picture to open the PDF, or download it to keep. | کرتە لە وێنەکە بکەن بۆ کردنەوەی فایلی PDF، یان دایبگرن بۆ پاراستنی. | کلیک ل سەر وێنەی بکەن دا فایلا PDF ڤەبیت، یان داگرن دا بپارێزن. | ◐ |
| 3 | `receipt.pdfFile` | ملف PDF | PDF file | فایلی PDF | فایلا PDF | ● |
| 4 | `receipt.keepsakeGrowing` | يتحدّث الملف كلما كتب ضيوفكم، فحمّلوه مرة أخرى بعد المناسبة ليضمّ كل الرسائل. | It updates as your guests write, so download it again after the celebration to have every message. | فایلەکە هەر کاتێک میوانەکانتان بنووسن نوێ دەبێتەوە، بۆیە دوای بۆنەکە دووبارە دایبگرن بۆ ئەوەی هەموو نامەکانی تێدا بێت. | فایل هەر دەمێ مێڤانێن هەوە بنڤیسن نوو دبیت، لەوما پشتی بۆنێ دووبارە داگرن دا هەمی نامە تێدا بن. | ◐ |
| 5 | `receipt.guestbookSaving` | جارٍ الحفظ… | Saving… | پاشەکەوت دەکرێت… | دهێتە پاراستن… | ● |
| 6 | `receipt.guestbookError` | تعذّر حفظ اختياركم. حاولوا مرة أخرى. | Couldn't save your choice. Please try again. | هەڵبژاردنەکەتان پاشەکەوت نەکرا. تکایە دووبارە هەوڵ بدەنەوە. | هەلبژارتنا هەوە نەهاتە پاراستن. هیڤییە دووبارە هەول بدەن. | ◐ |
| 7 | `receipt.receiptLinkLine` | الإيصال والبطاقة وملف الذكرى (في أي وقت): {url} | Your receipt, card and keepsake (any time): {url} | پسوولە و کارت و فایلی یادگاری (هەر کاتێک): {url} | پسوولە و کارت و فایلا بیرهاتنێ (هەر دەمەکێ): {url} | ◐ |

`receipt.guestbookSave` ("Save choice") was removed: the choice now saves the moment it is tapped.

## Batch 17 — design and package names typed in Admin — ✅ APPROVED (owner, 2026-10-08)

These names live in the database, not in the message files. Once approved, `pnpm db:seed` (every deploy)
adds them wherever the name's Sorani or Badini is still empty; Kurdish typed in Admin is never replaced.
Source: `src/server/catalog/kurdish-names.ts` (`approved: true` per line after approval). Anything else still
missing is listed on the Admin home page under "Missing Kurdish".

| # | Name (Arabic / English) | Sorani (ckb) | Badini (bdn) | Conf. |
|---|---|---|---|---|
| 1 | علبة الخاتم الزيتونية / Olive Ring Box | سندوقی ئەڵقەی زەیتوونی | سندوقا ئەنگوستیلا زەیتوونی | ◐ |
| 2 | زاخو بالألوان المائية / Zaxo Watercolor | زاخۆ بە ڕەنگی ئاوی | زاخۆ ب ڕەنگێن ئاڤی | ◐ |
| 3 | عادي / Normal | ئاسایی | ئاسایی | ● |
| 4 | مميز / VIP | تایبەت | تایبەت | ◐ |
| 5 | مميز جداً / VVIP | زۆر تایبەت | گەلەک تایبەت | ◐ |
| 6 | VIP, VVIP (when the Arabic name is the Latin letters) | VIP | VIP / VVIP | ● |

Kept in Arabic on purpose (not a translation gap): «بسم الله الرحمن الرحيم» at the top of invitations and cards,
the language names «العربية» and «English» in language pickers, and whatever the customer types (names, venue, message).

## Editing in Admin → Translations

Since 2026-10-08 the owner can change any customer text in Admin → Translations, in all four languages.
Those edits are saved in the database (`ui_translations`) on top of the files in `src/i18n/messages`, show on the
website within a minute, and are recorded in the audit log. Sorani and Badini can only be changed there by
the owner, so a Kurdish edit made in Admin is already owner-approved. Suggestions made by Claude still go
through this file first.

## Batch 18 — showing how many guests are coming — ✅ APPROVED (owner, 2026-10-08)

| # | Key | Arabic | English | Sorani (ckb) | Badini (bdn) | Conf. |
|---|---|---|---|---|---|---|
| 1 | `invitation.attendanceTitle` | ردود الضيوف | Guest replies | وەڵامی میوانەکان | بەرسڤێن مێڤانان | ● |
| 2 | `invitation.attendingCount` | سيحضرون | Coming | ئامادە دەبن | دێ ئامادە بن | ◐ |
| 3 | `invitation.notAttendingCount` | لن يحضروا | Not coming | ئامادە نابن | ئامادە نابن | ◐ |
| 4 | `receipt.attendanceTitle` | من سيحضر | Who is coming | کێ ئامادە دەبێت | کی دێ ئامادە بیت | ◐ |
| 5 | `receipt.attendanceComing` | سيحضر: {count} | Coming: {count} | ئامادە دەبن: {count} | دێ ئامادە بن: {count} | ◐ |
| 5b | `receipt.attendanceNotComing` | لن يحضر: {count} | Not coming: {count} | ئامادە نابن: {count} | ئامادە نابن: {count} | ◐ |
| 6 | `receipt.attendanceHelp` | اختر من يرى عدد الضيوف الذين سيحضرون والذين لن يحضروا. | Choose who sees how many guests are coming and how many are not. | هەڵبژێرە کێ ژمارەی ئەو میوانانە دەبینێت کە ئامادە دەبن و ئەوانەی ئامادە نابن. | هەلبژێرە کی ژمارا وان مێڤانان دبینیت یێن دێ ئامادە بن و یێن ئامادە نابن. | ◐ |
| 7 | `receipt.attendancePrivate` | أنا فقط (هنا في إيصالي) | Only me (here on my receipt) | تەنها من (لێرە لە پسوولەکەم) | بتنێ ئەز (ل ڤێرە د پسوولا من دا) | ◐ |
| 8 | `receipt.attendancePublic` | كل من لديه رابط الدعوة (يظهر فوق نموذج الرد) | Everyone with the invitation link (shown above the reply form) | هەرکەسێک بەستەری بانگهێشتنامەکەی هەبێت (لە سەرووی فۆرمی وەڵامدانەوە دەردەکەوێت) | هەر کەسێ لینکا داخوازنامێ هەبیت (ل سەر فۆرما بەرسڤێ دیار دبیت) | ◐ |

## Batch 19 — card back, signature, colour choice and subsections — ✅ APPROVED (owner, 2026-10-08)

Applied to `ckb.json` and `bdn.json`.

| # | Key | Arabic | English | Sorani (ckb) | Badini (bdn) | Conf. |
|---|---|---|---|---|---|---|
| 1 | `invitation.print.cardBackTitle` | بكل الحب | With love | بە هەموو خۆشەویستییەوە | ب هەمی ڤیانێ | ◐ |
| 2 | `store.cardBack.titlePlaceholder` | بكل الحب | With love | بە هەموو خۆشەویستییەوە | ب هەمی ڤیانێ | ◐ |
| 3 | `receipt.cardBackSave` | حفظ ظهر البطاقة | Save the back of the card | پاشەکەوتکردنی پشتی کارتەکە | پاراستنا پشتا کارتێ | ◐ |
| 4 | `store.features.signature` | توقيعكم الخاص على الدعوة | Your own signature on the invitation | واژووی خۆتان لەسەر بانگهێشتنامەکە | ئیمزایا هەوە ب خۆ ل سەر داخوازنامێ | ◐ |
| 5 | `store.features.color_choice` | اختيار ألوان الدعوة | Choose the invitation colours | هەڵبژاردنی ڕەنگەکانی بانگهێشتنامە | هەلبژارتنا ڕەنگێن داخوازنامێ | ◐ |
| 6 | `store.cardBack.heading` | ظهر بطاقتكم المطبوعة | Back of your printed card | پشتی کارتە چاپکراوەکەتان | پشتا کارتا هەوە یا چاپکری | ◐ |
| 7 | `store.cardBack.help` | بطاقتكم المطبوعة لها وجهان. اكتبوا ما يظهر على ظهرها: عنواناً كبيراً ورسالة أصغر. | Your printed card has two sides… | کارتە چاپکراوەکەتان دوو ڕووی هەیە. ئەوەی لە پشتەوەی دەردەکەوێت بنووسن: ناونیشانێکی گەورە و نامەیەکی بچووکتر. | کارتا هەوە یا چاپکری دوو ڕوو هەنە. ئەوا ل پشتێ دیار دبیت بنڤیسن: ناڤونیشانەکێ مەزن و نامەیەکا بچووکتر. | ◐ |
| 8 | `store.cardBack.title` | العنوان الكبير | Big title | ناونیشانی گەورە | ناڤونیشانێ مەزن | ◐ |
| 9 | `store.cardBack.message` | رسالتكم | Your message | نامەکەتان | نامەیا هەوە | ● |
| 10 | `store.cardBack.messagePlaceholder` | شكراً لأنكم معنا في أجمل أيامنا… | Thank you for being part of our happiest day… | سوپاس کە لە خۆشترین ڕۆژمان لەگەڵمان بوون… | سوپاس کو د خۆشترین ڕۆژا مە دا دگەل مە بوون… | ◐ |
| 11 | `store.signature.heading` | توقيعكم | Your signature | واژووەکەتان | ئیمزایا هەوە | ◐ |
| 12 | `store.signature.help` | اختاروا توقيعاً واحداً أو توقيعين (مثلاً لكليكما). وقّعوا بإصبعكم أو بالفأرة، ويمكنكم المسح والمحاولة من جديد كما تشاؤون. | Choose one signature or two (for example both of you)… | یەک واژوو یان دوو واژوو هەڵبژێرن (بۆ نموونە بۆ هەردووکتان). بە پەنجە یان ماوس واژوو بکەن؛ دەتوانن بیسڕنەوە و چەند جار بتانەوێت دووبارە هەوڵ بدەنەوە. | ئیمزایەکێ یان دوو ئیمزایان هەلبژێرن (بۆ نموونە بۆ هەردووکان). ب تبلا خۆ یان ماوسێ ئیمزا بکەن؛ دشێن ژێببەن و هەر چەند جاران هوین بڤێن دووبارە هەول بدەن. | ◐ |
| 13 | `store.signature.pad` | مكان التوقيع | Signature area | شوێنی واژوو | جهێ ئیمزایێ | ◐ |
| 14 | `store.signature.clear` | مسح والمحاولة من جديد | Clear and try again | سڕینەوە و دووبارە هەوڵدانەوە | ژێبرن و دووبارە هەولدان | ◐ |
| 15 | `store.signature.include` | أضف توقيعي (أو توقيعينا) إلى الدعوة | Add my signature(s) to the invitation | واژووەکەم (یان واژووەکانمان) بخەرە سەر بانگهێشتنامەکە | ئیمزایا من (یان ئیمزایێن مە) بێخە سەر داخوازنامێ | ◐ |
| 16 | `store.signature.current` | توقيعكم | Your signature | واژووەکەتان | ئیمزایا هەوە | ◐ |
| 17 | `store.signature.redraw` | ارسموا توقيعاً جديداً | Draw a new signature | واژوویەکی نوێ بکێشن | ئیمزایەکا نوو بکێشن | ◐ |
| 18 | `store.signature.invalid` | لم نتمكن من قراءة التوقيع. امسحوه وحاولوا من جديد. | We couldn't read the signature… | نەمانتوانی واژووەکە بخوێنینەوە. بیسڕنەوە و دووبارە هەوڵ بدەنەوە. | مە نەشیا ئیمزایێ بخوینین. ژێببەن و دووبارە هەول بدەن. | ◐ |
| 19 | `store.colors.heading` | ألوان الدعوة | Invitation colours | ڕەنگەکانی بانگهێشتنامە | ڕەنگێن داخوازنامێ | ● |
| 20 | `store.colors.help` | اختاروا مجموعة ألوان لتصميمكم. | Choose a colour set for your design. | کۆمەڵە ڕەنگێک بۆ دیزاینەکەتان هەڵبژێرن. | کۆمەکا ڕەنگان بۆ دیزاینێ خۆ هەلبژێرن. | ◐ |
| 21 | `store.colors.original` | الألوان الأصلية | Original colours | ڕەنگە ڕەسەنەکان | ڕەنگێن ڕەسەن | ◐ |
| 22 | `store.moreDesigns` | تصاميم أخرى | More designs | دیزاینی تر | دیزاینێن دی | ● |
| 23 | `store.seeAll` | عرض الكل | See all | هەمووی ببینە | هەمیان ببینە | ◐ |
| 24 | `store.signature.count` | كم توقيعاً؟ | How many signatures? | چەند واژوو؟ | چەند ئیمزا؟ | ● |
| 25 | `store.signature.one` | توقيع واحد | One signature | یەک واژوو | ئیمزایەک | ● |
| 26 | `store.signature.two` | توقيعان | Two signatures | دوو واژوو | دوو ئیمزا | ● |
| 27 | `store.signature.first` | التوقيع الأول | First signature | واژووی یەکەم | ئیمزایا ئێکێ | ● |
| 28 | `store.signature.second` | التوقيع الثاني | Second signature | واژووی دووەم | ئیمزایا دووێ | ● |
| 29 | `receipt.flipCard` | اقلب البطاقة | Turn the card over | کارتەکە وەربگێڕە | کارتێ وەرگێڕە | ◐ |

## Batch 20 — top 3 designs on the homepage — ✅ APPROVED (owner, 2026-10-08)

Applied to `ckb.json` and `bdn.json`.

| # | Key | Arabic | English | Sorani (ckb) | Badini (bdn) | Conf. |
|---|---|---|---|---|---|---|
| 1 | `home.topTitle` | الأكثر تميزاً | Our top picks | باشترین هەڵبژاردەکانمان | باشترین هەلبژارتنێن مە | ◐ |
| 2 | `home.topSubtitle` | التصاميم التي يحبها زبائننا أكثر. | The designs our customers love most. | ئەو دیزاینانەی کڕیارەکانمان زیاتر حەزیان لێیە. | ئەو دیزاینێن کڕیارێن مە پتر حەز ژێ دکەن. | ◐ |
| 3 | `home.bestSeller` | الأكثر مبيعاً | Best seller | پڕفرۆشترین | پڕفرۆشترین | ◐ |
| 4 | `home.topPick` | اختيار مميز | Top pick | هەڵبژاردەی تایبەت | هەلبژارتنا تایبەت | ◐ |

## Batch 21 — choosing the occasion for a design sold in several — ✅ APPROVED (owner, 2026-10-10)

Shown on the order form only for a design that is in more than one occasion (e.g. wedding and engagement).
Applied to `ckb.json` and `bdn.json`.

| # | Key | Arabic | English | Sorani (ckb) | Badini (bdn) | Conf. |
|---|---|---|---|---|---|---|
| 1 | `store.occasionQuestion` | لأي مناسبة هذه الدعوة؟ | Which occasion is this invitation for? | ئەم بانگهێشتنامەیە بۆ چ بۆنەیەکە؟ | ئەڤ داخوازنامە بۆ چ بۆنەیێ یە؟ | ◐ |
| 2 | `store.occasionRequired` | يرجى اختيار المناسبة. | Please choose the occasion. | تکایە بۆنەکە هەڵبژێرە. | هیڤییە بۆنێ هەلبژێرە. | ◐ |

## Batch 22 — newborn baby occasion and its extras — ✅ APPROVED (owner, 2026-10-10)

Note (2026-10-11): Batches 21 and 22 were first imported one column off (Sorani got the Badini text,
Badini got the confidence marks). Both files were restored from the tables below.

The new "مولود جديد" occasion: its details, the extras (Instagram story, chocolate stickers, bottle label), the
watermarked previews and the sticker shape. Applied to `ckb.json` and `bdn.json`; the names below are added by the
seed wherever the Arabic is unchanged and the Kurdish is empty.

| # | Key | Arabic | English | Sorani (ckb) | Badini (bdn) | Conf. |
|---|---|---|---|---|---|---|
| 1 | `invitation.print.watermark` | بهجه · معاينة | Bahja · PREVIEW | بەهجە · پێشبینین | بەهجە · پێشدیتن | ◐ |
| 2 | `invitation.print.watermarkNote` | معاينة: تُزال هذه العلامة بعد الشراء | Preview: this watermark is removed after purchase | پێشبینین: ئەم نیشانەیە دوای کڕین لادەبرێت | پێشدیتن: ئەڤ نیشانە پشتی کڕینێ دێ هێتە لابرن | ◐ |
| 3 | `invitation.itsABoy` | إنه ولد | It's a boy | کوڕە | کوڕە | ◐ |
| 4 | `invitation.itsAGirl` | إنها بنت | It's a girl | کچە | کچە | ◐ |
| 5 | `invitation.bornOn` | تاريخ الولادة | Born on | بەرواری لەدایکبوون | دیرۆکا ژدایکبوونێ | ● |
| 6 | `invitationSamples.short.baby_name` | آدم | Adam | ئادەم | ئادەم | ● |
| 7 | `invitationSamples.short.mother_name` | نور | Noor | نوور | نوور | ● |
| 8 | `invitationSamples.short.father_name` | علي | Ali | عەلی | عەلی | ● |
| 9 | `invitationSamples.short.baby_quote` | وصلت نجمتنا الصغيرة | Our little star has arrived | ئەستێرە بچووکەکەمان گەیشت | ستێرکا مە یا بچووک گەهشت | ◐ |
| 10 | `invitationSamples.long.baby_name` | عبد الرحمن | Abdul Rahman | عەبدولڕەحمان | عەبدولڕەحمان | ● |
| 11 | `invitationSamples.long.mother_name` | فاطمة الزهراء | Fatima Al-Zahraa | فاتیمە زەهرا | فاتمە زەهرا | ◐ |
| 12 | `invitationSamples.long.father_name` | محمد الحسني | Mohammed Al-Hasani | محەمەد حەسەنی | محەمەد حەسەنی | ◐ |
| 13 | `invitationSamples.long.baby_quote` | انضم قلب جديد إلى عائلتنا، وامتلأ بيتنا فرحاً وسروراً | A new heart has joined our family… | دڵێکی نوێ هاتە ناو خێزانەکەمان و ماڵەکەمان پڕ بوو لە خۆشی | دلەکێ نوو هاتە د ناڤ مالباتا مە دا و مالا مە تژی شاهی بوو | ◐ |
| 14 | `store.features.story` | صورة ستوري لإنستغرام لمشاركتها | An Instagram story picture to share | وێنەی ستۆری ئینستاگرام بۆ هاوبەشکردن | وێنەیەکێ ستۆریا ئینستاگرامێ بۆ پارڤەکرنێ | ◐ |
| 15 | `store.features.sticker` | ملصقات للشوكولاتة، دائرية أو مربعة، جاهزة للطباعة | Chocolate stickers, round or square, ready to print | لکێنەری چوکلێت، بازنەیی یان چوارگۆشە، ئامادەی چاپ | لکێنەرێن چوکلێتێ، خڕ یان چارگوشە، ئامادەی چاپێ | ◐ |
| 16 | `store.features.bottle_label` | ملصق يلتف حول قناني الماء، جاهز للطباعة | A label that wraps around water bottles, ready to print | لکێنەرێک کە بە دەوری بوتڵی ئاودا دەپێچرێت، ئامادەی چاپ | لکێنەرەک کو ل دۆر بوتلێن ئاڤێ دهێتە پێچان، ئامادەی چاپێ | ◐ |
| 17 | `store.fieldErrors.invalidChoice` | يرجى الاختيار. | Please choose one. | تکایە یەکێک هەڵبژێرە. | هیڤییە ئێکێ هەلبژێرە. | ● |
| 18 | `store.fieldErrors.birthTooFar` | يرجى التأكد من تاريخ الولادة. | Please check the date of birth. | تکایە بەرواری لەدایکبوون بپشکنە. | هیڤییە دیرۆکا ژدایکبوونێ بپشکنە. | ◐ |
| 19 | `store.fieldOptions.baby_gender.boy` | ولد | Boy | کوڕ | کوڕ | ● |
| 20 | `store.fieldOptions.baby_gender.girl` | بنت | Girl | کچ | کچ | ● |
| 21 | `store.extras.title` | إضافاتكم | Your extras | زیادەکانتان | زێدەکرنێن هەوە | ◐ |
| 22 | `store.extras.watermarkNote` | هذه معاينات عليها علامة مائية لحماية التصميم… | These previews carry a watermark… | ئەمانە پێشبینینن کە نیشانەی ئاویان لەسەرە بۆ پاراستنی دیزاینەکە. نیشانەکە دوای کڕین لادەبرێت و فایلەکان بەبێ نیشانە لە پەڕەی پسوولەکە دادەگرن. | ئەڤە پێشدیتنن کو نیشانا ئاڤێ ل سەرە بۆ پاراستنا دیزاینێ. نیشان پشتی کڕینێ دێ هێتە لابرن و هوین فایلان بێ نیشان ژ لاپەرێ پسوولێ دادگرن. | ◐ |
| 23 | `store.extras.card` | بطاقة للطباعة | Printable card | کارتی چاپ | کارتا چاپێ | ◐ |
| 24 | `store.extras.story` | ستوري إنستغرام | Instagram story | ستۆری ئینستاگرام | ستۆریا ئینستاگرامێ | ● |
| 25 | `store.extras.sticker` | ملصق الشوكولاتة | Chocolate sticker | لکێنەری چوکلێت | لکێنەرێ چوکلێتێ | ◐ |
| 26 | `store.extras.bottle` | ملصق قناني الماء | Water bottle label | لکێنەری بوتڵی ئاو | لکێنەرێ بوتلێن ئاڤێ | ◐ |
| 27 | `store.extras.downloadPng` | صورة (PNG) | Picture (PNG) | وێنە (PNG) | وێنە (PNG) | ● |
| 28 | `store.extras.downloadSheet` | ورقة طباعة (PDF) | Print sheet (PDF) | پەڕەی چاپ (PDF) | لاپەرێ چاپێ (PDF) | ◐ |
| 29 | `store.stickerShape.heading` | شكل الملصق | Sticker shape | شێوەی لکێنەر | شێوێ لکێنەری | ◐ |
| 30 | `store.stickerShape.help` | الدائري يناسب أغلب قطع الشوكولاتة… | Round suits most chocolates… | بازنەیی بۆ زۆربەی چوکلێتەکان دەگونجێت و چوارگۆشە بۆ پارچە و قوتووە چوارگۆشەکان. پەڕەیەکی A4ی ئامادەی چاپ (PDF) و وێنەی یەک لکێنەر (PNG) وەردەگرن. | خڕ بۆ پترییا چوکلێتان دگونجیت و چارگوشە بۆ پارچە و قوتیێن چارگوشە. هوین لاپەرەکێ A4 یێ ئامادەی چاپێ (PDF) و وێنەیێ ئێک لکێنەری (PNG) وەردگرن. | ◐ |
| 31 | `store.stickerShape.round` | دائري | Round | بازنەیی | خڕ | ◐ |
| 32 | `store.stickerShape.square` | مربع | Square | چوارگۆشە | چارگوشە | ● |

Names typed in Admin (seeded, editable there): the occasion «مولود جديد» (Sorani: لەدایکبوونی منداڵ / Badini: زاروکێ نوو)
and the new details: «اسم المولود» (ناوی منداڵ / ناڤێ زاروکی), «ولد أم بنت» (کوڕ یان کچ / کوڕ یان کچ), «اسم الأم» (ناوی دایک / ناڤێ دەیکێ),
«اسم الأب» (ناوی باوک / ناڤێ بابی), «تاريخ الولادة» (بەرواری لەدایکبوون / دیرۆکا ژدایکبوونێ), «عبارة قصيرة» (ڕستەیەکی کورت / ڕستەیەکا کورت).
And its two groups (subsections): «ولد» (کوڕ / کوڕ) and «بنت» (کچ / کچ).

## Batch 23 — date-of-birth format, bottle size, files-only designs — ✅ APPROVED (2026-10-17)

Applied to `ckb.json` / `bdn.json`. The order-form labels of the newborn designs below come from
`src/server/catalog/kurdish-labels.ts` (their activated versions are frozen).

| # | Key | Arabic | English | Sorani (ckb) | Badini (bdn) | Conf. |
|---|---|---|---|---|---|---|
| 1 | `store.birthDateFormat.heading` | طريقة كتابة تاريخ الولادة | How the date of birth is written | شێوازی نووسینی بەرواری لەدایکبوون | شێوازێ نڤیسینا دیرۆکا ژدایکبوونێ | ◐ |
| 2 | `store.birthDateFormat.help` | هكذا سيظهر التاريخ على الستوري والبطاقة والملصقات. | This is how the date appears on the story, card and stickers. | بەروارەکە بەم شێوەیە لەسەر ستۆری و کارت و لکێنەرەکان دەردەکەوێت. | دیرۆک ب ڤی شێوەی ل سەر ستۆری و کارت و لکێنەران دێ دیار بیت. | ◐ |
| 3 | `store.birthDateFormat.digits` | الأرقام | Digits | ژمارەکان | ژمارە | ● |
| 4 | `store.birthDateFormat.arab` | ٠١٢٣ | ٠١٢٣ | ٠١٢٣ | ٠١٢٣ | ● |
| 5 | `store.birthDateFormat.latn` | 0123 | 0123 | 0123 | 0123 | ● |
| 6 | `store.bottleSize.heading` | حجم قنينة الماء | Water bottle size | قەبارەی بوتڵی ئاو | قەبارێ بوتلا ئاڤێ | ◐ |
| 7 | `store.bottleSize.help` | الملصق يلتف حول القنينة… | The label wraps around the bottle… | لکێنەرەکە بە دەوری بوتڵەکەدا دەپێچرێت. قەبارەکە بە پارچە کاغەزێک بپشکنن؛ وێنەی PNG دەتوانرێت بۆ هەر بوتڵێک گەورە یان بچووک بکرێت. | لکێنەر ل دۆر بوتلێ دهێتە پێچان. قەبارێ ب پارچەکا کاغەزێ بپشکنن؛ وێنەیێ PNG دشێت بۆ هەر بوتلەکێ بهێتە مەزنکرن یان بچووککرن. | ◐ |
| 8 | `store.bottleSize.option` | {ml} مل | {ml} ml | {ml} مل | {ml} مل | ● |
| 9 | `store.filesPreview` | عرض الملفات | Files preview | پیشاندانی فایلەکان | نیشاندانا فایلان | ◐ |
| 10 | `store.filesOnlyHint` | هذا تصميم ملفات فقط للتحميل والطباعة (ستوري، بطاقة، ملصقات)، وليس دعوة إلكترونية. | This design comes as files to download and print… | ئەم دیزاینە تەنها فایلە بۆ داگرتن و چاپکردن (ستۆری، کارت، لکێنەر)، بانگهێشتی ئۆنلاین نییە. | ئەڤ دیزاینە بتنێ فایلن بۆ داگرتن و چاپکرنێ (ستۆری، کارت، لکێنەر)، ڤەخواندنا ئۆنلاین نینە. | ◐ |
| 11 | `store.wording.heading` | نص التصميم | Wording on the design | دەقی دیزاین | نڤیسینا دیزاینێ | ◐ |
| 12 | `store.wording.help` | يمكنكم اختيار كلمة الربط بين الاسمين. الآيات والنص العربي في التصميم يبقيان كما هما. | You can choose the word that joins the two names… | دەتوانن ئەو وشەیە هەڵبژێرن کە دوو ناوەکە پێکەوە دەبەستێتەوە. ئایەتەکان و دەقی عەرەبی دیزاینەکە وەک خۆیان دەمێننەوە. | هوین دشێن وێ پەیڤێ هەلبژێرن یا هەردوو ناڤان پێکڤە گرێدەدەت. ئایەت و نڤیسینا عەرەبی یا دیزاینێ وەک خۆ دمینن. | ◐ |
| 13 | `store.wording.arabic` | العربية (كما في التصميم) | Arabic (as in the design) | عەرەبی (وەک لە دیزاینەکەدا) | عەرەبی (وەک د دیزاینێ دا) | ◐ |
| 14 | `store.wording.inLanguage` | بلغة الدعوة ({language}) | In the invitation's language ({language}) | بە زمانی بانگهێشتنامەکە ({language}) | ب زمانێ داخوازنامێ ({language}) | ◐ |
| 15 | `store.wording.custom` | اكتبوا نصكم | Write your own | دەقی خۆتان بنووسن | نڤیسینا خۆ بنڤیسن | ◐ |
| 16 | `store.stickerShape.both` | الاثنان | Both | هەردووکیان | هەردوو | ◐ |

Order-form labels in the Embroidered Garden manifest (Kurdish shows the Arabic until approved):
«كلمة «بن»» → Sorani: وشەی «کوڕی» / Badini: پەیڤا «کوڕێ» (◐).

Text inside the Embroidered Garden design (`themes/embroidered-garden/v1/copy.ts`; Kurdish uses the Arabic until approved;
the Quran verse and du'a always stay Arabic):
«رزقنا الله بأجمل العطايا» → stays Arabic in every language (owner, 2026-10-11): no Kurdish needed.
«بن» (son of) → ✅ owner (2026-10-11): Sorani «کوڕی», Badini «کوڕێ» (the default on Kurdish orders; «بن» stays a choice).

Order-form labels in the Bluebird Garden manifest (`themes/bluebird-garden/v1/manifest.ts`; Kurdish shows the Arabic until approved):
- «ترتيب المولود» / Birth order → Sorani: ڕیزبەندی منداڵ / Badini: ڕیزبەندیا زاروکی (◐).
- «كلمة «بن»» → Sorani: وشەی «کوڕی» / Badini: پەیڤا «کوڕێ» (◐).
- «إظهار اسم الأب على ملصقات الشوكولاتة وملصق القنينة» / Show the father's name on the chocolate stickers and bottle label →
  Sorani: ناوی باوک لەسەر لکێنەری چوکلێت و لکێنەری بوتڵ پیشان بدرێت / Badini: ناڤێ بابی ل سەر لکێنەرێن چوکلێتێ و لکێنەرا بوتلێ بهێتە نیشاندان (◐).

Text inside the Bluebird Garden design (praise lines, birth-order line, du'a) stays Arabic in every language (owner, 2026-10-11).

Order-form labels in the Rosebird Garden manifest (#8, `themes/rosebird-garden/v1/manifest.ts`; Kurdish shows the Arabic until approved):
- «ترتيب المولودة» / Birth order → Sorani: ڕیزبەندی کچۆڵە / Badini: ڕیزبەندیا کچکێ (◐).
- «كلمة «بنت»» → Sorani: وشەی «کچی» / Badini: پەیڤا «کچا» (◐).
- The father tick box: as for Bluebird Garden above.

Text inside the Rosebird Garden design: «بنت» (daughter of) → ✅ owner (2026-10-12): Sorani «کچی», Badini «کچا»
(the default on Kurdish orders; «بنت» stays a choice). The praise lines, birth-order line and du'a stay Arabic.

Example names for theme previews (`invitationSamples.names`: boys', girls', men's and women's names, short and long,
separated by `|`; each design takes its own by its number). Kurdish previews use the Arabic names until the owner
gives Kurdish lists (same order, same count) or approves them in Arabic script.


Order-form labels in the Swan Garden manifest (#9, `themes/swan-garden/v1/manifest.ts`): «كلمة «بنت»» and the father tick box,
as for Rosebird Garden and Bluebird Garden above. The design's text (praise, «أكرمنا الله بأجمل العطايا», du'a) stays Arabic.

## Batch 24 — separate terms for newborn invitations — ✅ APPROVED (2026-10-17)

Newborn orders accept their own terms («شروط دعوات المولود», `/legal/terms-newborn`); weddings and the other
occasions keep the main terms. The text is seeded as a draft in Admin → Legal policies (Arabic and English); it can
only be published once the Kurdish is in. The approved Kurdish below is now seeded into that draft (with the
package online-time sentence, like the Arabic); the owner publishes it in Admin. Sections shared with the main terms reuse their approved Kurdish word for word.

| # | Key | Arabic | English | Sorani (ckb) | Badini (bdn) | Conf. |
|---|---|---|---|---|---|---|
| 1 | `footer.termsNewborn` | شروط دعوات المولود | Newborn invitation terms | مەرجەکانی بانگهێشتنامەی منداڵ | مەرجێن داخوازنامێن زاروکی | ◐ |

### Policy text: newborn terms — Sorani (ckb)

```text
ئەم مەرجانە ڕێکخەری کڕینی بانگهێشتنامەی منداڵی تازە لەدایکبوو و زیادەکانین لە ماڵپەری بەهجە. بە تەواوکردنی داواکاری، ڕازی دەبیت پێیان.

## خزمەتگوزاری
- بەهجە بانگهێشتنامەیەکی دیجیتاڵی بۆ ڕاگەیاندنی لەدایکبوونی منداڵەکەتان دیزاین دەکات کە بە بەستەرێکی تایبەت دەکرێتەوە، لەگەڵ زیادەکان بەپێی ئەو پاکێجەی هەڵیدەبژێریت: وێنەی ستۆری ئینستاگرام، لکێنەری چوکلێت، لکێنەری بوتڵی ئاو و کارتێک بۆ چاپ.
- زانیاری منداڵەکە (ناو، کوڕ یان کچ، ناوی دایک و باوک، بەرواری لەدایکبوون، ڕستە) خۆت دەینووسیت و پێش پشتڕاستکردنەوەی داواکاری لە پێشبینیندا پێیدا دەچیتەوە.

## داواکاری و پارەدان
- نرخەکان بە دیناری عێراقین، و هەر نرخێک بە دۆلار تەنها بۆ پیشاندانە.
- داواکاری کاتێک دروست دەبێت کە پشتڕاستی دەکەیتەوە، و بەو ڕێگایە پارەی دەدرێت کە لە پەرەی پسوولەکەدا هاتووە. بانگهێشتنامەکە دوای پشتڕاستکردنەوەی پارەدان بڵاو دەکرێتەوە.

## پێشبینین و فایلەکان
- پێشبینینەکان پێش پارەدان نیشانەی ئاویان لەسەرە بۆ پاراستنی دیزاینەکە.
- دوای پشتڕاستکردنەوەی پارەدان نیشانەکە لادەبرێت و فایلەکان (وێنەی PNG و پەڕەی چاپی PDF) لە پەڕەی پسوولەکە دادەگریت.

## چاپ
- فایلەکانی چاپ بە قەبارە دیاریکراوەکان ئامادەن، و چاپکردن لە ئەستۆی خۆت یان ئەو چاپخانەیەیە کە هەڵیدەبژێریت.
- لەوانەیە ڕەنگەکان کەمێک لە نێوان شاشە و کاغەز و لە چاپخانەیەکەوە بۆ یەکێکی تر جیاواز بن، ئەمە کەموکوڕی دیزاین نییە.
- لکێنەرەکان بۆ ڕازاندنەوەن و لەسەر بەرگەکە دادەنرێن، نەک ڕاستەوخۆ لەسەر خواردن.

## زانیاری منداڵەکەت و تایبەتمەندی
- بەستەری بانگهێشتنامەکە تایبەتە و لە ماڵپەرەکەدا دەرناکەوێت، بەڵام هەر کەسێک بەستەرەکەی هەبێت دەتوانێت بیکاتەوە، بۆیە تەنها لەگەڵ ئەو کەسانە هاوبەشی بکە کە متمانەت پێیانە.
- تەنها ئەو زانیارییانەی منداڵەکەت بنووسە کە دەتەوێت هاوبەشیان بکەیت. ئێمە تەنها بۆ بانگهێشتنامەکەت بەکاریان دەهێنین.

## ماوەی بڵاوکردنەوە
- بانگهێشتنامەکە ٣٠ ڕۆژ لە بەرواری بڵاوکردنەوەوە بڵاو دەمێنێتەوە، پاشان پەیامێکی کۆتاییهاتنی بانگهێشتنامەکە بۆ سەردانکەران دەردەکەوێت. دەکرێت بە ڕێککەوتن لەگەڵمان درێژ بکرێتەوە.

## ناوەڕۆکی بانگهێشتنامە
- تۆ بەرپرسیاریت لە دروستی ئەو زانیارییانەی دەینووسیت و لە مافی بڵاوکردنەوەیان.
- ناوەڕۆکی سووکایەتیئامێز یان نایاسایی ڕێگەپێدراو نییە، و مافی ئەوەمان هەیە هەر بانگهێشتنامەیەک کە پێچەوانەی ئەمە بێت ڕابگرین.
- هەڵەکانی زانیاری بانگهێشتنامە دەکرێت بە پەیوەندیکردن پێمانەوە لە ماوەی بڵاوکردنەوەدا ڕاست بکرێنەوە، و دوای ڕاستکردنەوە فایلەکان نوێ دەکرێنەوە.

## خاوەندارێتی
- دیزاین و مۆسیقا و نەرمەکاڵاکان موڵکی بەهجەن یان مۆڵەتیان بۆ وەرگیراوە. دەتوانیت بانگهێشتنامەکەت بەکاربهێنیت و فایلەکانی چاپ و هاوبەش بکەیت تەنها بۆ بۆنەکەت؛ نابێت بیانفرۆشیت یان دیزاینەکە بۆ کەسێکی تر بەکاربهێنیت.

## گۆڕانکاری و پەیوەندی
- لەوانەیە ئەم مەرجانە نوێ بکەینەوە، و لەسەر هەر داواکارییەک ئەو وەشانە جێبەجێ دەکرێت کە لە کاتی داواکاریدا ڕازی بوویت پێی.
- بۆ پەیوەندی: لە ڕێگەی واتسئاپ یان ڕێگاکانی پەیوەندی لە پەرەی «پەیوەندیمان پێوە بکە».
```

### Policy text: newborn terms — Badini (bdn)

```text
ئەڤ مەرجە کڕینا داخوازنامێن زاروکێ نوو و زێدەکرنێن وان ژ مالپەرێ بەهجە ڕێکدئێخن. ب تەمامکرنا داخوازیێ تو ل سەر وان ڕازی دبی.

## خزمەتگوزاری
- بەهجە داخوازنامەکا دیجیتالی بۆ ڕاگەهاندنا ژدایکبوونا زاروکێ هەوە دیزاین دکەت کو ب لینکەکا تایبەت ڤەدبیت، دگەل زێدەکرنان ل دویڤ وێ پاکێجا تو هەلدبژێری: وێنەیێ ستۆریا ئینستاگرامێ، لکێنەرێن چوکلێتێ، لکێنەرێ بوتلێن ئاڤێ و کارتەکێ بۆ چاپێ.
- زانیاریێن زاروکی (ناڤ، کوڕ یان کچ، ناڤێ دەیکێ و بابی، دیرۆکا ژدایکبوونێ، ڕستە) تو ب خۆ دنڤیسی و بەری پشتڕاستکرنا داخوازیێ د پێشدیتنێ دا پێداچوونێ پێ دکەی.

## داخوازی و پارەدان
- بها ب دینارێ عیراقینە، و هەر بهایەکێ ب دۆلاری بتنێ بۆ نیشاندانێ یە.
- داخوازی دەمێ تو پشتڕاست دکەی چێدبیت، و ب وێ ڕێکێ پارە دهێتە دان یا ل لاپەرێ پسوولێ هاتی. داخوازنامە پشتی پشتڕاستکرنا پارەدانێ دهێتە بەلاڤکرن.

## پێشدیتن و فایل
- پێشدیتن بەری پارەدانێ نیشانا ئاڤێ ل سەرە بۆ پاراستنا دیزاینێ.
- پشتی پشتڕاستکرنا پارەدانێ نیشان دێ هێتە لابرن و تو فایلان (وێنێن PNG و لاپەرێن چاپێ یێن PDF) ژ لاپەرێ پسوولێ دادگری.

## چاپ
- فایلێن چاپێ ب قەبارێن دیارکری ئامادەنە، و چاپکرن ل سەر بەرپرسیاریا تە یان یا وێ چاپخانێ یە یا تو هەلدبژێری.
- دبیت ڕەنگ هندەک د ناڤبەرا شاشێ و کاغەزێ دا و ژ چاپخانەکێ بۆ یا دی جودا بن، و ئەڤە کێماسیەک د دیزاینێ دا نینە.
- لکێنەر بۆ ڕازاندنێ نە و ل سەر بەرگی دهێنە دانان، نە ڕاستەوخۆ ل سەر خوارنێ.

## زانیاریێن زاروکێ تە و تایبەتمەندی
- لینکا داخوازنامێ تایبەتە و ل مالپەرێ دیار نابیت، بەلێ هەر کەسێ لینک هەبیت دشێت ڤەکەت، لەوما بتنێ دگەل وان کەسێن تو باوەری پێ هەی پارڤە بکە.
- بتنێ وان زانیاریێن زاروکێ خۆ بنڤیسە یێن تو دڤێی پارڤە بکەی. ئەم بتنێ بۆ داخوازناما تە بکاردئینین.

## دەمێ بەلاڤکرنێ
- داخوازنامە ٣٠ ڕۆژان ژ دیرۆکا بەلاڤکرنێ بەلاڤکری دمینیت، پاشان نامەیەک بۆ سەرەدانکەران دیار دبیت کو داخوازنامە ب دوماهی هاتیە. دبیت ب ڕێککەفتنێ دگەل مە بهێتە درێژکرن.

## ناڤەروکا داخوازنامێ
- تو بەرپرسیاری ژ دروستیا وان زانیاریێن تو دنڤیسی و ژ مافێ تە د بەلاڤکرنا وان دا.
- ناڤەروکا ڕێزشکێن یان نەیاسایی نە ڕێپێدایە، و مافێ مە هەیە هەر داخوازنامەکا ڤێ یەکێ بشکێنیت ڕاوەستینین.
- خەلەتیێن زانیاریێن داخوازنامێ دبیت ب پەیوەندیکرنێ ب مە ڤە د دەمێ بەلاڤکرنێ دا بهێنە ڕاستکرن، و پشتی ڕاستکرنێ فایل دهێنە نووکرن.

## خودانداری
- دیزاین و مۆزیک و نەرمەکاڵا یێن بەهجە نە یان مۆلەت بۆ هاتیە وەرگرتن. تو دشێی داخوازناما خۆ بکاربینی و فایلێن وێ چاپ بکەی و پارڤە بکەی بتنێ بۆ ئاهەنگا خۆ؛ نابیت تو بفرۆشی یان دیزاینێ بۆ کەسەکێ دی بکاربینی.

## گوهۆڕین و پەیوەندی
- دبیت ئەم ڤان مەرجان نوو بکەین، و ل سەر هەر داخوازیەکێ ئەو وەشان دهێتە جێبەجێکرن یا تو دەمێ داخوازیێ ل سەر ڕازی بووی.
- بۆ پەیوەندیێ: ب ڕێکا واتسئاپێ یان ڕێکێن پەیوەندیێ ل لاپەرێ «پەیوەندیێ ب مە بکە».
```

## Batch 25 — Royal Olive Crest: initials on the wax seal — ✅ APPROVED (2026-10-14)

The owner approved every row as suggested; all live (row 1 in the Field Library, rows 3–4 in the design's
manifest; the Kurdish name is the design's starting name in Admin → Themes). The design's own lines
reuse the owner-approved Olive Ring Box wording (same Arabic sentences), and the Quran verse stays in Arabic.

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) | Conf. |
|---|---|---|---|---|---|---|
| 1 | Field Library label `seal_initials` (Admin) | الأحرف الأولى على الختم | Initials on the seal | پیتە سەرەتاییەکان لەسەر مۆر | تیپێن ئێکێ ل سەر مۆرێ | ○ |
| 2 | `store.sealInitialsHint` | اختياري: اتركه فارغًا ونكتب الحرف الأول من كل اسم (العريس أولًا)، أو اكتب الأحرف كما تريدها. | Optional: leave it empty and we write the first letter of each name (groom first), or type the initials as you want them. | ئارەزوومەندانە: بەتاڵی بهێڵە و پیتی یەکەمی هەر ناوێک دەنووسین (زاوا یەکەم)، یان پیتەکان وەک دەتەوێت بنووسە. | ب دلێ خۆ: ڤالا بهێلە و ئەم دێ تیپا ئێکێ یا هەر ناڤەکی نڤیسین (زاڤا ئێکەم)، یان تیپان وەکی تە دڤێت بنڤیسە. | ○ |
| 3 | Order-form label of the design's `sealJoin` choice (manifest, Arabic/English only today) | الرمز بين الحرفين على الختم | Symbol between the initials on the seal | هێمای نێوان دوو پیتەکە لەسەر مۆر | نیشانا د ناڤبەرا هەردوو تیپان دا ل سەر مۆرێ | ○ |
| 4 | Design name (Admin → Themes) | الشعار الملكي الزيتوني | Royal Olive Crest | دروشمی شاهانەی زەیتوونی | نیشانا شاهانە یا زەیتوونی | ○ |

## Batch 26 — Royal Olive Crest: leaf and heart cards (shaped printed cards) — ✅ APPROVED (2026-10-14)

The owner approved every row as suggested; all live (row 9 in the design's manifest). Admin texts are Arabic/English only.

| # | Key | Arabic | English | Sorani (ckb) | Badini (bdn) | Conf. |
|---|---|---|---|---|---|---|
| 1 | `store.features.card_shapes` | بطاقة مطبوعة بشكل مميّز، مثل ورقة شجر أو قلب، تختارها بدل البطاقة | A specially shaped printed card, such as a leaf or a heart, instead of the card | کارتێکی چاپکراوی شێوە تایبەت، وەک گەڵایەک یان دڵێک، لە جیاتی کارتەکە | کارتەکا چاپکری ب شێوەیەکێ تایبەت، وەکی بەلگەکێ یان دلەکی، ل شوینا کارتێ | ○ |
| 2 | `store.cardShape.heading` | شكل البطاقة المطبوعة | Printed card shape | شێوەی کارتی چاپکراو | شێوێ کارتا چاپکری | ◐ |
| 3 | `store.cardShape.help` | اختر البطاقة العادية أو أحد أشكال هذا التصميم… | Choose the regular card or one of this design's shapes… | کارتە ئاساییەکە یان یەکێک لە شێوەکانی ئەم دیزاینە هەڵبژێرە. فایلێکی PDF بۆ چاپ و وێنەیەکی PNG بە باکگراوندی ڕوون وەردەگریت، و هێڵی بڕینی دەوری شێوەکە بۆ چاپخانە ئامادە دەکەین. | کارتا ئاسایی یان ئێک ژ شێوەیێن ڤی دیزاینی هەلبژێرە. تو دێ فایلەکێ PDF بۆ چاپێ و وێنەیەکێ PNG ب پشتەکا ڕوهن وەرگری، و ئەم دێ هێلا بڕینێ ل دۆر شێوەی بۆ چاپخانێ ئامادە کەین. | ○ |
| 4 | `store.cardShape.card` | البطاقة | The card | کارتەکە | کارت | ● |
| 5 | `store.cardShape.size` | {w} × {h} سم | {w} × {h} cm | {w} × {h} سم | {w} × {h} سم | ● |
| 6 | `receipt.shapeCardHelp` | بطاقتك المطبوعة بالشكل الذي اخترته… | Your printed card in the shape you chose… | کارتی چاپکراوەکەت بەو شێوەیەی هەڵتبژارد: فایلێکی PDF ئامادەی چاپ (شێوەکە لەسەر پەڕەکەی). چاپخانە بە دەوری سنووری شێوەکەدا دەیبڕێت. ئەمەش هەردوو ڕووەکەیەتی وەک وێنەی PNG بە باکگراوندی ڕوون، ئەگەر چاپخانە ویستی قەبارەکەی بگۆڕێت: | کارتا تە یا چاپکری ب وی شێوەی یێ تە هەلبژارتی: فایلەکێ PDF یێ ئامادەی چاپێ (شێوە ل سەر لاپەرێ خۆ). چاپخانە ل دۆر سنوورێ شێوەی دبڕیت. ئەڤە هەردوو ڕوین وەک وێنێن PNG ب پشتەکا ڕوهن ژی، ئەگەر چاپخانێ ڤیا قەبارێ بگوهۆڕیت: | ○ |
| 7 | `receipt.shapePngFront` | صورة الوجه (PNG) | Front picture (PNG) | وێنەی ڕووی پێشەوە (PNG) | وێنێ ڕویێ پێشیێ (PNG) | ◐ |
| 8 | `receipt.shapePngBack` | صورة الظهر (PNG) | Back picture (PNG) | وێنەی ڕووی پشتەوە (PNG) | وێنێ ڕویێ پشتێ (PNG) | ◐ |
| 9 | Shape names (Royal Olive Crest manifest, Arabic/English only today) | ورقة شجر / قلب | Leaf / Heart | گەڵا / دڵ | بەلگ / دل | ◐ |

## Batch 27 — Royal Olive Crest: the leaf and the heart sold separately — ✅ APPROVED (2026-10-14)

The single feature "shaped printed card" (batch 26 row 1, `store.features.card_shapes`) became two, so a package can
offer the leaf, the heart or both. The owner approved both rows as suggested; live. Admin texts
are Arabic/English only.

| # | Key | Arabic | English | Sorani (ckb) | Badini (bdn) | Conf. |
|---|---|---|---|---|---|---|
| 1 | `store.features.card_leaf` | بطاقة مطبوعة على شكل ورقة شجر، تختارها بدل البطاقة | A leaf-shaped printed card, instead of the card | کارتێکی چاپکراو بە شێوەی گەڵا، لە جیاتی کارتەکە | کارتەکا چاپکری ب شێوێ بەلگی، ل شوینا کارتێ | ◐ |
| 2 | `store.features.card_heart` | بطاقة مطبوعة على شكل قلب، تختارها بدل البطاقة | A heart-shaped printed card, instead of the card | کارتێکی چاپکراو بە شێوەی دڵ، لە جیاتی کارتەکە | کارتەکا چاپکری ب شێوێ دلی، ل شوینا کارتێ | ◐ |

## Batch 28 — Royal Olive Crest: the seal's initials in two boxes — ✅ APPROVED (2026-10-15)

The initials on the wax seal are now typed in two small boxes, one per person; these are the captions under the
boxes (the same words as the approved name labels «ناوی زاوا / ناوی بووک»). The owner approved both rows as
suggested; live.

| # | Key | Arabic | English | Sorani (ckb) | Badini (bdn) | Conf. |
|---|---|---|---|---|---|---|
| 1 | `store.sealInitialsFirst` | العريس | Groom | زاوا | زاڤا | ● |
| 2 | `store.sealInitialsSecond` | العروس | Bride | بووک | بویک | ● |

## Batch 29 — Package checklist: what every package includes — ✅ APPROVED (2026-10-15)

The package checklist on a theme page now starts with the private invitation link and the details the customer
fills in (the field labels themselves are already approved), instead of "7 details to fill in". The two names are
joined into one line («ناوی زاوا و ناوی بووک») and the date and time are one line. The owner gives standing approval
for Kurdish in this work; live.

| # | Key | Arabic | English | Sorani (ckb) | Badini (bdn) | Conf. |
|---|---|---|---|---|---|---|
| 1 | `store.includesLink` | رابط خاص بدعوتكم ترسلونه على واتساب | A private link to your invitation to send on WhatsApp | بەستەرێکی تایبەت بە بانگهێشتنامەکەتان بۆ ناردن لە واتسئاپ | لینکەکا تایبەت ب داخوازناما هەوە بۆ فرێکرنێ ل واتسئاپێ | ● |
| 2 | `store.includesPair` | {a} و{b} | {a} and {b} | {a} و {b} | {a} و {b} | ● |
| 3 | `store.includesWhen` | التاريخ والوقت | Date and time | بەروار و کات | دیرۆک و دەم | ● |

`store.fieldsCount` («# زانیاری بۆ پڕکردنەوە») is no longer used and was removed.

## Batch 30 — Royal Olive Crest v2: thank-you line on the printed cards — ✅ APPROVED (2026-10-15)

A short title above the names on the front of every printed card (A5, leaf, heart); the customer can keep it or
write their own (manifest `wording.cardThanks`, defaults to the invitation's language). Standing approval; live
with v2.

| # | Key | Arabic | English | Sorani (ckb) | Badini (bdn) | Conf. |
|---|---|---|---|---|---|---|
| 1 | `cardThanks` (default line) | شكرًا لحضوركم حفل زفافنا | Thank you for coming to our wedding | سوپاس بۆ ئامادەبوونتان لە ئاهەنگی زەماوەندەکەمان | سوپاس بۆ ئامادەبوونا هەوە ل ئاهەنگا داوەتا مە | ● |
| 2 | `cardThanks` (order-form label) | سطر الشكر على واجهة البطاقة المطبوعة | Thank-you line on the front of the printed card | دێڕی سوپاس لەسەر ڕووی کارتی چاپکراو | دێڕا سوپاسێ ل سەر ڕوویێ کارتا چاپکری | ● |
## Batch 31 — four new wedding designs: their own lines — ✅ APPROVED (2026-10-15)

Burgundy & Lace (B, #12), Espresso & Ivory (E, #13), Winter Flower (W, #14) and Vintage Love Letters (V, #15).
These are the lines each design writes itself (in each theme's `copy.ts`). The owner approved every row as
suggested ("approve all"); live in the four themes, and the design names in their manifests. Glossary reused from approved rows: wedding هاوسەرگیری / داوەت, joy خۆشی / شاهی, presence ئامادەبوون,
celebration ئاهەنگ. A «/» marks a line break in the design. Lines shared by several designs are listed once.

| # | Arabic | English | Suggested Sorani (ckb) | Suggested Badini (bdn) | Conf. | Designs |
|---|---|---|---|---|---|---|
| 1 | بمناسبة زفافنا | The wedding of | بە بۆنەی هاوسەرگیریمان | ب بۆنا داوەتا مە | ● | B, E, W |
| 2 | ندعوكم لمشاركتنا / فرحة زفافنا | You are cordially invited to the wedding of | بانگهێشتتان دەکەین بۆ بەشداریکردن / لە خۆشیی هاوسەرگیریمان | مە هوین داخواز کرینە بۆ پشکداریێ / د شاهیا داوەتا مە دا | ◐ | B, E |
| 3 | ننتظر مشاركتكم / أجمل أيامنا | We can’t wait to celebrate with you! | چاوەڕێی بەشداریتانین / لە خۆشترین ڕۆژمان | ئەم چاڤەڕێی پشکداریا هەوەینە / د خۆشترین ڕۆژا مە دا | ◐ | B, E |
| 4 | دعوة زفاف | You are invited | بانگهێشتنامەی هاوسەرگیری | داخوازناما داوەتێ | ● | B, E |
| 5 | بكل الحب | All of our love / With love | بە هەموو خۆشەویستییەوە | ب هەمی ڤیانێ | ◐ | all |
| 6 | موعد فرحتنا يقترب | Countdown to | کاتی خۆشیمان نزیک دەبێتەوە | دەمێ شاهیا مە نێزیک دبیت | ◐ | B, E |
| 7 | نبدأ حكايتنا | “I Do” | چیرۆکەکەمان دەست پێدەکەین | ئەم دەست ب چیرۆکا خۆ دکەین | ◐ | B, E |
| 8 | الزمان والمكان | The date & place | کات و شوێن | دەم و جه | ● | B, E |
| 9 | تفاصيل الزفاف | Details | زانیارییەکانی هاوسەرگیری | زانیاریێن داوەتێ | ◐ | all |
| 10 | موعد الاحتفال | The celebration begins | کاتی ئاهەنگ | دەمێ ئاهەنگێ | ● | B, E |
| 11 | مكان اللقاء | Join us at | شوێنی دیدار | جهێ هەڤدیتنێ | ◐ | B, E |
| 12 | بانتظار ردكم / ننتظر ردكم | Kindly reply | چاوەڕێی وەڵامتانین | ئەم چاڤەڕێی بەرسڤا هەوەینە | ● | all |
| 13 | تأكيد الحضور | Rsvp | دڵنیاکردنەوەی ئامادەبوون | پشتڕاستکرنا ئامادەبوونێ | ◐ | B, E |
| 14 | يسعدنا أن تشاركونا فرحتنا | We would love to celebrate with you | خۆشحاڵ دەبین بەشداری خۆشیمان بکەن | دێ دلخۆش بین ئەگەر هوین پشکداریێ د شاهیا مە دا بکەن | ◐ | B, E |
| 15 | رسائل الأهل والأحبة في يوم زفافنا (keepsake) | Wishes from our family and friends | نامەی خێزان و خۆشەویستان لە ڕۆژی هاوسەرگیریماندا | نامێن مالباتێ و هەڤالان د ڕۆژا داوەتا مە دا | ◐ | B, E |
| 16 | شكرًا لكل من شاركنا فرحتنا (keepsake) | Thank you for sharing our joy | سوپاس بۆ هەموو ئەوانەی بەشداری خۆشیمان بوون | سوپاس بۆ هەمی ئەوێن پشکداری د شاهیا مە دا کری | ● | B, E |
| 17 | موعد فرحتنا | Save the date | کاتی خۆشیمان | دەمێ شاهیا مە | ◐ | W, V |
| 18 | نحتفل معكم يوم (before the date) | A celebration on | لەگەڵتان ئاهەنگ دەگێڕین لە ڕۆژی | ئەم دێ دگەل هەوە ئاهەنگێ گێڕین ل ڕۆژا | ○ | W |
| 19 | معاً دائماً | Together, always | هەمیشە پێکەوە | هەردەم پێکڤە | ● | W |
| 20 | بداية حكايتنا معاً | Our next chapter / A beautiful beginning | دەستپێکی چیرۆکی پێکەوەمان | دەستپێکا چیرۆکا مە یا پێکڤە | ◐ | W, V |
| 21 | تكتمل فرحتنا بحضوركم ومشاركتكم أجمل أيامنا. | Your presence will make our day complete. | خۆشیمان بە ئامادەبوون و بەشداریتان لە خۆشترین ڕۆژمان تەواو دەبێت. | شاهیا مە ب ئامادەبوون و پشکداریا هەوە د خۆشترین ڕۆژا مە دا تەمام دبیت. | ◐ | W, V |
| 22 | حتى نبدأ حكايتنا | Until our next chapter | تا چیرۆکەکەمان دەست پێدەکەین | هەتا ئەم دەست ب چیرۆکا خۆ دکەین | ◐ | W, V |
| 23 | ننتظر يوم فرحتنا | Counting the days | چاوەڕێی ڕۆژی خۆشیمانین | ئەم چاڤەڕێی ڕۆژا شاهیا خۆینە | ◐ | W, V |
| 24 | موعد ننتظره معكم | A note for your diary | کاتێک کە لەگەڵتان چاوەڕێی دەکەین | دەمەکێ ئەم دگەل هەوە چاڤەڕێ دکەین | ◐ | W, V |
| 25 | الساعة (before the time) | At | کاتژمێر | دەمژمێر | ◐ | W, V |
| 26 | بمشاركة أهلنا وأحبتنا | Together with our families | بە بەشداریی خێزان و خۆشەویستانمان | ب پشکداریا مالبات و هەڤالێن مە | ◐ | W, V |
| 27 | مكان الاحتفال | The celebration | شوێنی ئاهەنگ | جهێ ئاهەنگێ | ● | W, V |
| 28 | ننتظر رسالتكم | A letter back to us | چاوەڕێی نامەکەتانین | ئەم چاڤەڕێی نامەیا هەوەینە | ◐ | W, V |
| 29 | حجزنا لكم مكاناً في فرحتنا. | We have saved a place for you. | شوێنێکمان بۆ ئێوە لە خۆشیماندا گرتووە. | مە جهەک بۆ هەوە د شاهیا خۆ دا گرتییە. | ◐ | W, V |
| 30 | شكراً من القلب لكل من شاركنا فرحتنا (keepsake) | With heartfelt thanks to everyone who shared our joy | لە دڵەوە سوپاس بۆ هەموو ئەوانەی بەشداری خۆشیمان بوون | ژ دل سوپاس بۆ هەمی ئەوێن پشکداری د شاهیا مە دا کری | ◐ | W, V |
| 31 | رسالة صغيرة لبداية جميلة (under the Open button) | A little letter. A beautiful beginning. | نامەیەکی بچووک بۆ دەستپێکێکی جوان | نامەیەکا بچووک بۆ دەستپێکەکا جوان | ◐ | V |
| 32 | تبدأ حكايتنا بحضوركم. (on the letter) | Our next chapter begins with you. | چیرۆکەکەمان بە ئامادەبوونتان دەست پێدەکات. | چیرۆکا مە ب ئامادەبوونا هەوە دەست پێدکەت. | ◐ | V |
| 33 | دعوة / زفاف (the poster title, two boxes) | Wedding / Invitation | بانگهێشتنامە / هاوسەرگیری | داخوازنامە / داوەت | ◐ | V |
| 34 | إلى أهلنا وأحبتنا، | To our dearest family & friends, | بۆ خێزان و خۆشەویستانمان، | بۆ مالبات و هەڤالێن مە، | ◐ | V |

Design names (manifest `title`; they become the designs' Kurdish names in Admin, which the owner can change):

| # | Arabic | English | Suggested Sorani (ckb) | Suggested Badini (bdn) | Conf. |
|---|---|---|---|---|---|
| 35 | العنابي والدانتيل | Burgundy & Lace | عەنابی و دانتێلا | عەنابی و دانتێل | ○ |
| 36 | الإسبريسو والعاجي | Espresso & Ivory | ئێسپرێسۆ و عاجی | ئێسپرێسۆ و عاجی | ○ |
| 37 | زهرة الشتاء | Winter Flower | گوڵی زستان | گولا زڤستانێ | ● |
| 38 | رسائل الحب العتيقة | Vintage Love Letters | نامە کۆنەکانی خۆشەویستی | نامێن کەڤن یێن ڤیانێ | ◐ |

## Batch 32 — how long a package stays online (30 days, 60 days, 1 year, forever) — ✅ APPROVED (2026-10-16)

The owner now picks per package how long the invitation stays online, and a package with several card shapes lets the
customer tick one, several or all of the cards (rows 13–14; the approved single-choice help text stays live in Kurdish until row 13 is approved). The packages on a theme page show it
(«Online for 30 days» … «Online forever»), and the receipt shows «No end date» for a package that never ends.
The home page's line and first FAQ answer no longer promise only 30 days in Arabic and English. Their approved Kurdish
said 30 days; rows 10–11 replace it. Approved by the owner and live, rows 1–14 (row 12 in the starter Terms).

| # | Key | Arabic | English | Suggested Sorani (ckb) | Suggested Badini (bdn) | Conf. |
|---|---|---|---|---|---|---|
| 1 | `common.lifetime.30` | ٣٠ يوماً | 30 days | ٣٠ ڕۆژ | ٣٠ ڕۆژ | ● |
| 2 | `common.lifetime.60` | ٦٠ يوماً | 60 days | ٦٠ ڕۆژ | ٦٠ ڕۆژ | ● |
| 3 | `common.lifetime.365` | سنة واحدة | 1 year | ساڵێک | ساڵەک | ● |
| 4 | `common.lifetime.forever` | للأبد | Forever | بۆ هەمیشە | بۆ هەردەم | ◐ |
| 5 | `common.onlineFor.30` | متاحة لمدة ٣٠ يوماً | Online for 30 days | بۆ ماوەی ٣٠ ڕۆژ بەردەستە | بۆ ماوێ ٣٠ ڕۆژان بەردەستە | ◐ |
| 6 | `common.onlineFor.60` | متاحة لمدة ٦٠ يوماً | Online for 60 days | بۆ ماوەی ٦٠ ڕۆژ بەردەستە | بۆ ماوێ ٦٠ ڕۆژان بەردەستە | ◐ |
| 7 | `common.onlineFor.365` | متاحة لمدة سنة | Online for 1 year | بۆ ماوەی ساڵێک بەردەستە | بۆ ماوێ ساڵەکێ بەردەستە | ◐ |
| 8 | `common.onlineFor.forever` | متاحة للأبد | Online forever | بۆ هەمیشە بەردەستە | بۆ هەردەم بەردەستە | ◐ |
| 9 | `common.noEnd` | بلا تاريخ انتهاء | No end date | بێ بەرواری کۆتایی | بێ دیرۆکا دوماهیێ | ◐ |
| 10 | `home.featureDays` | متاحة ٣٠ يوماً أو سنة أو للأبد حسب الباقة | Online for 30 days, a year or forever, depending on the package | ٣٠ ڕۆژ، ساڵێک یان بۆ هەمیشە بەردەستە، بەپێی پاکێجەکە | ٣٠ ڕۆژان، ساڵەکێ یان بۆ هەردەم بەردەستە، ل دویڤ پاکێجێ | ◐ |
| 11 | `home.faq1a` | حسب الباقة التي تختارونها: ٣٠ يوماً أو ٦٠ يوماً أو سنة أو للأبد، من لحظة نشرها. تظهر مدة كل باقة عليها، ويمكنكم التواصل معنا لتمديدها. | It depends on the package you choose: 30 days, 60 days, a year, or forever, counted from the moment it is published. Each package shows how long it lasts, and you can contact us to extend it. | بەپێی ئەو پاکێجەی هەڵیدەبژێرن: ٣٠ ڕۆژ، ٦٠ ڕۆژ، ساڵێک یان بۆ هەمیشە، لە کاتی بڵاوکردنەوەیەوە. ماوەی هەر پاکێجێک لەسەری نووسراوە، و دەتوانن پەیوەندیمان پێوە بکەن بۆ درێژکردنەوەی. | ل دویڤ وی پاکێجێ هوین هەلدبژێرن: ٣٠ ڕۆژان، ٦٠ ڕۆژان، ساڵەکێ یان بۆ هەردەم، ژ دەمێ بەلاڤکرنا وێ. ماوێ هەر پاکێجەکێ ل سەر نڤیسییە، و هوین دشێن پەیوەندیێ ب مە بکەن بۆ درێژکرنا وێ. | ◐ |
| 13 | `store.cardShape.help` | اختر البطاقة العادية أو أحد أشكال هذا التصميم أو أكثر من واحد. تحصل لكل بطاقة تختارها على ملف PDF خاص للطباعة (وللشكل صورة PNG بخلفية شفافة أيضاً)، ونجهّز للمطبعة خط القص حول كل شكل. | Tick the regular card, one of this design's shapes, or several. Each card you tick comes as its own print-ready PDF (a shape also as a transparent PNG), and the print shop gets the cut line around each shape. | کارتە ئاساییەکە، یەکێک لە شێوەکانی ئەم دیزاینە، یان زیاتر لە یەکێک هەڵبژێرە. بۆ هەر کارتێک کە هەڵیدەبژێریت فایلێکی PDFـی تایبەت بۆ چاپ وەردەگریت (بۆ شێوەکانیش وێنەیەکی PNG بە باکگراوندی ڕوون)، و هێڵی بڕینی دەوری هەر شێوەیەک بۆ چاپخانە ئامادە دەکەین. | کارتا ئاسایی، ئێک ژ شێوەیێن ڤی دیزاینی، یان پتر ژ ئێکێ هەلبژێرە. بۆ هەر کارتەکا تو هەلدبژێری دێ فایلەکێ PDF یێ تایبەت بۆ چاپێ وەرگری (بۆ شێوەیان ژی وێنەیەکێ PNG ب پشتەکا ڕوهن)، و ئەم دێ هێلا بڕینێ ل دۆر هەر شێوەیەکێ بۆ چاپخانێ ئامادە کەین. | ◐ |
| 14 | `store.cardShape.required` | اختر بطاقة واحدة على الأقل. | Choose at least one card. | لانیکەم کارتێک هەڵبژێرە. | کێمترین ئێک کارتێ هەلبژێرە. | ◐ |


The starter Terms (`src/server/legal/seed.ts`, only used before the owner publishes their own) now say the invitation stays
online for its package's time. Their Kurdish line still says 30 days and was left as it is; suggested replacements
(the live Terms are edited in Admin → Legal):

| # | Where | Suggested Sorani (ckb) | Suggested Badini (bdn) | Conf. |
|---|---|---|---|---|
| 12 | Terms, the invitation's online time | بانگهێشتنامەکە بە درێژایی ماوەی پاکێجەکە (٣٠ ڕۆژ، ٦٠ ڕۆژ، ساڵێک یان بۆ هەمیشە) لە بەرواری بڵاوکردنەوەوە بڵاو دەمێنێتەوە، پاشان پەیامێکی کۆتاییهاتنی بانگهێشتنامەکە بۆ سەردانکەران دەردەکەوێت. دەکرێت بە ڕێککەوتن لەگەڵمان درێژ بکرێتەوە. | داخوازنامە ب درێژاهیا ماوێ پاکێجێ (٣٠ ڕۆژان، ٦٠ ڕۆژان، ساڵەکێ یان بۆ هەردەم) ژ دیرۆکا بەلاڤکرنێ بەلاڤکری دمینیت، پاشان نامەیەک بۆ سەرەدانکەران دیار دبیت کو داخوازنامە ب دوماهی هاتیە. دبیت ب ڕێککەفتنێ دگەل مە بهێتە درێژکرن. | ◐ |

## Batch 33 — the four wedding designs v2: families, engagement wording, the arch card — ✅ APPROVED (2026-10-17)

Burgundy & Lace (B, #12), Espresso & Ivory (E, #13), Winter Flower (W, #14) and Vintage Love Letters (V, #15), version 2.
Each design now has a section for the two families (the customer types each family's name), and says «engagement»
instead of «wedding» when it is sold as an engagement. Row 17 («قوس») is also used by the graduation designs. Glossary reused from approved rows: engagement دەستگیرانی / دەزگرانی (section names),
fiancé / fiancée دەستگیرانی کوڕ / کچ, دەزگرانێ کوڕ / دەزگرانا کچ (field labels), family بنەماڵە / مالبات.

| # | Where | Arabic | English | Suggested Sorani (ckb) | Suggested Badini (bdn) | Conf. |
|---|---|---|---|---|---|---|
| 1 | All four: families heading | بمباركة العائلتين | Together with their families | بە بەرەکەتی هەردوو بنەماڵە | ب بەرەکەتا هەردوو مالباتان | ◐ |
| 2 | All four: caption, wedding | عائلة العريس | The groom’s family | بنەماڵەی زاوا | مالباتا زاڤای | ● |
| 3 | All four: caption, wedding | عائلة العروس | The bride’s family | بنەماڵەی بووک | مالباتا بویکێ | ● |
| 4 | All four: caption, engagement | عائلة الخطيب | The groom-to-be’s family | بنەماڵەی دەستگیرانی کوڕ | مالباتا دەزگرانێ کوڕ | ◐ |
| 5 | All four: caption, engagement | عائلة الخطيبة | The bride-to-be’s family | بنەماڵەی دەستگیرانی کچ | مالباتا دەزگرانا کچ | ◐ |
| 6 | B, E, W: engagement of batch 31 row 1 | بمناسبة خطوبتنا | The engagement of | بە بۆنەی دەستگیرانیمان | ب بۆنا دەزگرانیا مە | ● |
| 7 | B, E: engagement of batch 31 row 2 | ندعوكم لمشاركتنا / فرحة خطوبتنا | You are cordially invited to the engagement of | بانگهێشتتان دەکەین بۆ بەشداریکردن / لە خۆشیی دەستگیرانیمان | مە هوین داخواز کرینە بۆ پشکداریێ / د شاهیا دەزگرانیا مە دا | ◐ |
| 8 | B, E: engagement of batch 31 row 4 | دعوة خطوبة | You are invited | بانگهێشتنامەی دەستگیرانی | داخوازناما دەزگرانیێ | ● |
| 9 | All four: engagement of batch 31 row 9 | تفاصيل الخطوبة | Details | زانیارییەکانی دەستگیرانی | زانیاریێن دەزگرانیێ | ◐ |
| 10 | B, E keepsake: engagement of batch 31 row 15 | رسائل الأهل والأحبة في يوم خطوبتنا | Wishes from our family and friends | نامەی خێزان و خۆشەویستان لە ڕۆژی دەستگیرانیماندا | نامێن مالباتێ و هەڤالان د ڕۆژا دەزگرانیا مە دا | ◐ |
| 11 | V: poster title, second word (under «دعوة») | خطوبة | Engagement | دەستگیرانی | دەزگرانی | ● |
| 12 | `store.features.card_arch` | بطاقة مطبوعة على شكل قوس أو إطار مزخرف، تختارها بدل البطاقة | An arch- or frame-shaped printed card, instead of the card | کارتێکی چاپکراو بە شێوەی کەوانە یان چوارچێوەی نەخشێنراو، لە جیاتی کارتەکە | کارتەکا چاپکری ب شێوێ کەڤانەکێ یان چوارچۆڤەیەکا نەخشاندی، ل شوینا کارتێ | ◐ |
| 13 | Field library: `person_1_family` | عائلة العريس | Groom's family | بنەماڵەی زاوا | مالباتا زاڤای | ● |
| 14 | Field library: `person_2_family` | عائلة العروس | Bride's family | بنەماڵەی بووک | مالباتا بویکێ | ● |
| 15 | Engagement section: `person_1_family` | عائلة الخطيب | Fiancé's family | بنەماڵەی دەستگیرانی کوڕ | مالباتا دەزگرانێ کوڕ | ◐ |
| 16 | Engagement section: `person_2_family` | عائلة الخطيبة | Fiancée's family | بنەماڵەی دەستگیرانی کچ | مالباتا دەزگرانا کچ | ◐ |
| 17 | Card shape name, B, W, V | قوس | Arch | کەوانە | کەڤان | ● |
| 18 | Card shape name, E | إطار البطاقة | Cartouche | چوارچێوەی کارت | چوارچۆڤا کارتێ | ◐ |
| 19 | `invitationSamples.short.person_1_family` / `person_2_family` (previews) | آل الحسني / آل الكرخي | The Al-Husseini family / The Al-Karkhi family | بنەماڵەی ئەحمەد / بنەماڵەی کەریم | بنەمالا ئەحمەد / بنەمالا کەریم | ● |
| 20 | `invitationSamples.long.person_1_family` / `person_2_family` (previews) | آل عبد الرحمن الحسني الكرام / آل محمد الكرخي الكرام | The family of Abdulrahman Al-Husseini / … Mohammed Al-Karkhi | بنەماڵەی بەڕێز عەبدولڕەحمان ئەحمەد / بنەماڵەی بەڕێز محەمەد کەریم | بنەمالا بەڕێز عەبدولرەحمان ئەحمەد / بنەمالا بەڕێز محەمەد کەریم | ● |

Not translated (Arabic and English only, like every design's yes/no question): Burgundy's switch «الأحرف الأولى من اسمينا
على ختم الشمع (بدل الوردة)». The Vintage poster's «ENGAGEMENT» band is English lettering in every language, like the
poster's own «WEDDING Invitation».


## Batch 34 — customers' own photos in a design — ✅ APPROVED (2026-10-17)

Designs can now show the customer's own photos (up to 20). The review page gets a "Your photos" panel and the package
checklist says how many photos a design holds. Placeholders (`{max}`, `{min}`, `{n}` and the `{max, plural, …}` form) stay as they are.

| # | Key | Arabic | English | Suggested Sorani (ckb) | Suggested Badini (bdn) |
|---|---|---|---|---|---|
| 1 | `store.features.photos` | صوركم الخاصة داخل التصميم | Your own photos in the design | وێنەکانی خۆتان لەناو دیزاینەکەدا | وێنێن هەوە د دیزاینێ دا |
| 2 | `store.photosUpTo` | {max, plural, one {صورتكم الخاصة داخل التصميم} other {حتى # من صوركم الخاصة}} | {max, plural, one {Your own photo in the design} other {Up to # of your own photos}} | {max, plural, one {وێنەکەی خۆتان لەناو دیزاینەکەدا} other {تا # وێنەی خۆتان}} | {max, plural, one {وێنێ هەوە د دیزاینێ دا} other {هەتا # وێنێن هەوە}} |
| 3 | `store.errors.photosMissing` | أضيفوا الصور التي يحتاجها هذا التصميم (في «صوركم» أعلاه) قبل المتابعة. | Please add the photos this design needs (see “Your photos” above) before continuing. | تکایە پێش بەردەوامبوون ئەو وێنانە زیاد بکەن کە ئەم دیزاینە پێویستی پێیانە (لە «وێنەکانتان» لە سەرەوە). | هیڤیە بەری بەردەوامبوونێ وان وێنان زێدە بکەن یێن ئەڤ دیزاینە پێدڤی پێ هەی (ل «وێنێن هەوە» ل سەری). |
| 4 | `store.photos.title` | صوركم | Your photos | وێنەکانتان | وێنێن هەوە |
| 5 | `store.photos.help` | يعرض هذا التصميم حتى {max} صور بالترتيب: الصورة ١ في المكان الأول وهكذا. أضيفوا صوركم ثم اضغطوا على أي صورة لتروها داخل التصميم وتضبطوها، ويمكنكم تغييرها حتى الدفع. | This design shows up to {max} photos, in order: photo 1 goes in the first place, and so on. Add yours, then tap a photo to see it in the design and place it; you can change them until you pay. | ئەم دیزاینە تا {max} وێنە بە ڕیز پیشان دەدات: وێنەی ١ لە شوێنی یەکەم و بەم شێوەیە. وێنەکانتان زیاد بکەن، پاشان کرتە لە هەر وێنەیەک بکەن بۆ ئەوەی لەناو دیزاینەکەدا بیبینن و ڕێکی بخەن؛ تا کاتی پارەدان دەتوانن بیانگۆڕن. | ئەڤ دیزاینە هەتا {max} وێنەیان ب ڕێز نیشان ددەت: وێنێ ١ ل جهێ ئێکێ و هۆسا. وێنێن خۆ زێدە بکەن، پاشان ل سەر هەر وێنەکێ بدەن دا د دیزاینێ دا ببینن و ڕێک بێخن؛ هەتا دەمێ پارەدانێ هوین دشێن وان بگوهۆڕن. |
| 6 | `store.photos.helpMin` | يعرض هذا التصميم حتى {max} صور بالترتيب، وتحتاجون إلى {min} على الأقل. اضغطوا على أي صورة لتروها داخل التصميم وتضبطوها، ويمكنكم تغييرها حتى الدفع. | This design shows up to {max} photos, in order; add at least {min}. Tap a photo to see it in the design and place it; you can change them until you pay. | ئەم دیزاینە تا {max} وێنە بە ڕیز پیشان دەدات؛ لانیکەم {min} زیاد بکەن. کرتە لە هەر وێنەیەک بکەن بۆ ئەوەی لەناو دیزاینەکەدا بیبینن و ڕێکی بخەن؛ تا کاتی پارەدان دەتوانن بیانگۆڕن. | ئەڤ دیزاینە هەتا {max} وێنەیان ب ڕێز نیشان ددەت؛ کێمترین {min} زێدە بکەن. ل سەر هەر وێنەکێ بدەن دا د دیزاینێ دا ببینن و ڕێک بێخن؛ هەتا دەمێ پارەدانێ هوین دشێن وان بگوهۆڕن. |
| 7 | `store.photos.helpPublished` | يعرض هذا التصميم حتى {max} صور بالترتيب. اضغطوا على أي صورة لتروها داخل التصميم وتضبطوها، وتظهر التغييرات على دعوتكم فوراً. | This design shows up to {max} photos, in order. Tap a photo to see it in the design and place it; changes appear on your invitation straight away. | ئەم دیزاینە تا {max} وێنە بە ڕیز پیشان دەدات. کرتە لە هەر وێنەیەک بکەن بۆ ئەوەی لەناو دیزاینەکەدا بیبینن و ڕێکی بخەن؛ گۆڕانکارییەکان یەکسەر لە بانگهێشتنامەکەتاندا دەردەکەون. | ئەڤ دیزاینە هەتا {max} وێنەیان ب ڕێز نیشان ددەت. ل سەر هەر وێنەکێ بدەن دا د دیزاینێ دا ببینن و ڕێک بێخن؛ گوهۆڕین دەستبجهـ ل سەر داخوازناما هەوە دیار دبن. |
| 8 | `store.photos.count` | أُضيفت {n} من {max} صور | {n} of {max} photos added | {n} لە {max} وێنە زیادکران | {n} ژ {max} وێنەیان هاتنە زێدەکرن |
| 9 | `store.photos.add` | أضف صورة | Add photo | وێنە زیاد بکە | وێنەکێ زێدە بکە |
| 10 | `store.photos.addMany` | أضف عدة صور | Add several photos | چەند وێنەیەک زیاد بکە | چەند وێنەیان زێدە بکە |
| 11 | `store.photos.replace` | استبدال | Replace | گۆڕین | گوهۆڕین |
| 12 | `store.photos.remove` | حذف | Remove | سڕینەوە | ژێبرن |
| 13 | `store.photos.adjust` | ضبط | Adjust | ڕێکخستن | ڕێکخستن |
| 14 | `store.photos.done` | تم | Done | تەواو | تەمام |
| 15 | `store.photos.zoom` | تكبير | Zoom | گەورەکردن | مەزنکرن |
| 16 | `store.photos.uploading` | جارٍ الرفع… | Uploading… | بارکردن… | بارکرن… |
| 17 | `store.photos.photo` | الصورة {n} | Photo {n} | وێنەی {n} | وێنێ {n} |
| 18 | `store.photos.errors.tooLarge` | هذه الصورة كبيرة جداً. اختاروا صورة أقل من ١٥ ميغابايت. | This photo is too large. Please choose one under 15 MB. | ئەم وێنەیە زۆر گەورەیە. تکایە وێنەیەکی کەمتر لە ١٥ مێگابایت هەڵبژێرن. | ئەڤ وێنە گەلەک مەزنە. هیڤیە وێنەکێ ژ ١٥ مێگابایتان کێمتر هەلبژێرن. |
| 19 | `store.photos.errors.unsupportedImage` | هذا الملف ليس صورة يمكن استخدامها. اختاروا صورة JPG أو PNG أو WebP. | This file isn't a photo we can use. Please choose a JPG, PNG or WebP photo. | ئەم فایلە وێنەیەک نییە کە بتوانین بەکاری بهێنین. تکایە وێنەیەکی JPG، PNG یان WebP هەڵبژێرن. | ئەڤ فایلە نە وێنەیەکە کو ئەم بشێین بکاربینین. هیڤیە وێنەکێ JPG، PNG یان WebP هەلبژێرن. |
| 20 | `store.photos.errors.imageTooSmall` | هذه الصورة صغيرة جداً. اختاروا صورة أكبر. | This photo is too small. Please choose a larger one. | ئەم وێنەیە زۆر بچووکە. تکایە وێنەیەکی گەورەتر هەڵبژێرن. | ئەڤ وێنە گەلەک بچووکە. هیڤیە وێنەکێ مەزنتر هەلبژێرن. |
| 21 | `store.photos.errors.rateLimited` | رفعتم صوراً كثيرة الآن. حاولوا بعد قليل. | Too many uploads for now. Please try again in a while. | ئێستا وێنەی زۆرتان بارکرد. تکایە دوای کەمێک هەوڵ بدەنەوە. | نوکە هەوە گەلەک وێنە بارکرن. هیڤیە پشتی دەمەکێ دووبارە هەول بدەن. |
| 22 | `store.photos.errors.generic` | تعذّر حفظ الصورة. حاولوا مرة أخرى. | The photo couldn't be saved. Please try again. | وێنەکە پاشەکەوت نەکرا. تکایە دووبارە هەوڵ بدەنەوە. | وێنە نەهاتە پاشەکەفتکرن. هیڤیە دووبارە هەول بدەن. |

Added with the collage editor (the help lines, rows 5–7, were reworded: the photos go in order and open in the design):

| # | Key | Arabic | English | Suggested Sorani (ckb) | Suggested Badini (bdn) |
|---|---|---|---|---|---|
| 23 | `store.photos.earlier` | تقديم | Move earlier | پێشخستن | پێشئێخستن |
| 24 | `store.photos.later` | تأخير | Move later | دواخستن | پاشئێخستن |
| 25 | `store.photos.previous` | الصورة السابقة | Previous photo | وێنەی پێشوو | وێنێ بەری |
| 26 | `store.photos.next` | الصورة التالية | Next photo | وێنەی دواتر | وێنێ پشتی |
| 27 | `store.photos.inDesign` | شكلها داخل التصميم | How it looks in the design | شێوەی لەناو دیزاینەکەدا | شێوێ وێ د دیزاینێ دا |
| 28 | `store.photos.dragHint` | اسحبوا الصورة لتحريكها داخل إطارها، وكبّروها بالمؤشر. | Drag the photo to move it in its frame; zoom with the slider. | وێنەکە ڕابکێشن بۆ جوڵاندنی لەناو چوارچێوەکەیدا، و بە سلایدەرەکە گەورەی بکەن. | وێنەی ڕاکێشن دا د چوارچۆڤێ وی دا بلڤینن، و ب سلایدەرێ مەزن بکەن. |

## Batch 35 — two graduation designs: Laurel & Bloom (#17) and Golden Arch (#18) — ✅ APPROVED (2026-10-17)

The first graduation designs, and two new fields for graduation. Approved by the owner as suggested; live in the two designs, the field library
and the designs' names, photo places and changeable line. Glossary reused from approved rows: graduation دەرچوون (section name), graduate
دەرچوو / دەرچووی, joy خۆشی / شاهی, presence ئامادەبوون, celebration ئاهەنگ. A «/» marks a line break in the design.

| # | Where | Arabic | English | Suggested Sorani (ckb) | Suggested Badini (bdn) | Conf. |
|---|---|---|---|---|---|---|
| 1 | Field library: `achievement` | الشهادة أو التخصص | Degree or achievement | بڕوانامە یان پسپۆڕی | بڕوانامە یان پسپۆری | ◐ |
| 2 | Field library: `class_year` | سنة الدفعة | Class year | ساڵی دەرچوون | ساڵا دەرچوونێ | ◐ |
| 3 | Design name #17 | الغار والزهر | Laurel & Bloom | گەڵای غار و گوڵ | بەلگێن غارێ و گول | ◐ |
| 4 | Design name #18 | القوس الذهبي | Golden Arch | کەوانەی زێڕین | کەڤانێ زێڕین | ● |
| 5 | #17, #18 | دفعة | Class of | دەرچووی ساڵی | دەرچوویێ ساڵا | ◐ |
| 6 | #17 poster | ندعوكم لمشاركتنا فرحة التخرّج | You’re invited to celebrate | بانگهێشتتان دەکەین بۆ بەشداریکردن لە خۆشیی دەرچوونمان | مە هوین داخواز کرینە بۆ پشکداریێ د شاهیا دەرچوونێ دا | ◐ |
| 7 | #17 poster title | فرحة التخرّج / وبداية الحكاية | Graduation / Celebration | خۆشیی دەرچوون / و دەستپێکی چیرۆکێک | شاهیا دەرچوونێ / و دەستپێکا چیرۆکەکێ | ◐ |
| 8 | #17 | تفاصيل الاحتفال | The celebration | زانیارییەکانی ئاهەنگ | زانیاریێن ئاهەنگێ | ● |
| 9 | #17 | تأكيد الحضور | Kindly reply | دڵنیاکردنەوەی ئامادەبوون | پشتڕاستکرنا ئامادەبوونێ | ● |
| 10 | #17 | فصل جديد من الحكاية | A new chapter | بەشێکی نوێ لە چیرۆکەکە | پشکەکا نوو ژ چیرۆکێ | ◐ |
| 11 | #17 | جذورٌ من الأحلام / وبداياتٌ تزهر | Rooted in dreams. / Ready to bloom. | ڕەگێک لە خەونەکان / و دەستپێکێک کە گوڵ دەکات | ڕەهەک ژ خەونان / و دەستپێکەک کو گول ددەت | ◐ |
| 12 | #17 | لكل ليلة سهر، ولكل إنجاز صغير، ولكل من كان جزءاً من هذه الرحلة. تكتمل فرحة هذا اليوم بمشاركتكم. | For every late night, every small victory… | بۆ هەموو شەونخوونییەک، بۆ هەموو سەرکەوتنێکی بچووک، و بۆ هەموو ئەوانەی بەشێک بوون لەم گەشتە. خۆشیی ئەم ڕۆژە بە بەشداریتان تەواو دەبێت. | بۆ هەمی شەڤبێداریەکێ، بۆ هەمی سەرکەفتنەکا بچووک، و بۆ هەمی ئەوێن پشکەک ژ ڤێ گەشتێ بووین. شاهیا ڤێ ڕۆژێ ب پشکداریا هەوە تەمام دبیت. | ◐ |
| 13 | #17, #18 | حتى نحتفل معاً | The celebration begins in / Until we celebrate | تا پێکەوە ئاهەنگ دەگێڕین | هەتا پێکڤە ئاهەنگێ دگێڕین | ◐ |
| 14 | #17 | نعدّ الأيام لفرحتنا | Counting the days | ڕۆژەکان دەژمێرین بۆ خۆشیمان | ئەم ڕۆژان دهژمێرین بۆ شاهیا خۆ | ◐ |
| 15 | #17 | احفظوا هذا الموعد | Save a little space in your diary | ئەم کاتە لەبیر مەکەن | ڤێ دەمی ژبیر نەکەن | ◐ |
| 16 | #17 | يوم يستحق أن نحتفل به | A day to remember | ڕۆژێک کە شایەنی ئاهەنگە | ڕۆژەک کو هێژای ئاهەنگێیە | ◐ |
| 17 | #17 | الساعة | The time | کاتژمێر | دەمژمێر | ● |
| 18 | #17 | مكان الاحتفال | The place | شوێنی ئاهەنگ | جهێ ئاهەنگێ | ● |
| 19 | #17 | أجمل ما في هذا الإنجاز أن نشاركه معكم. | The best part of this milestone is sharing it with you. | جوانترین شتی ئەم دەستکەوتە ئەوەیە لەگەڵ ئێوەی بەش بکەین. | جوانترین تشتێ ڤێ دەستکەفتێ ئەوە کو دگەل هەوە پارڤە بکەین. | ◐ |
| 20 | #17, #18 | مكانكم بيننا | A place for you | شوێنتان لەناوماندایە | جهێ هەوە د ناڤبەرا مە دایە | ◐ |
| 21 | #17 | شاركونا الفرحة | Celebrate with us | بەشداری خۆشیمان بن | پشکداریێ د شاهیا مە دا بکەن | ◐ |
| 22 | #17, #18 | تكتمل فرحتنا بحضوركم. / تكتمل الفرحة بحضوركم. | It wouldn’t be the same without you. | خۆشیمان بە ئامادەبوونتان تەواو دەبێت. | شاهیا مە ب ئامادەبوونا هەوە تەمام دبیت. | ● |
| 23 | #17 | كلمات لبداية جديدة | Words for the next chapter | وشەگەلێک بۆ دەستپێکێکی نوێ | پەیڤەک بۆ دەستپێکەکا نوو | ◐ |
| 24 | #17 | بكل الامتنان والفرح | With gratitude & great excitement | بە هەموو سوپاس و خۆشییەکەوە | ب هەمی سوپاس و شاهیێ ڤە | ◐ |
| 25 | #17 | لأحلام أكبر / وبدايات أجمل | Here’s to / what comes next. | بۆ خەونی گەورەتر / و دەستپێکی جوانتر | بۆ خەونێن مەزنتر / و دەستپێکێن جوانتر | ◐ |
| 26 | #17, #18 keepsake | شكراً من القلب لكل من شاركنا فرحة التخرّج | With heartfelt thanks to everyone who shared this day | لە دڵەوە سوپاس بۆ هەموو ئەوانەی بەشداری خۆشیی دەرچوونمان بوون | ژ دل سوپاس بۆ هەمی ئەوێن پشکداری د شاهیا دەرچوونێ دا کری | ◐ |
| 27 | #18 closed poster | نحتفل بتخرّج | Celebrating the graduation of | ئاهەنگ دەگێڕین بۆ دەرچوونی | ئەم ئاهەنگێ دگێڕین بۆ دەرچوونا | ◐ |
| 28 | #18 | لحظة فخر | A proud moment | ساتێکی شانازی | دەمەکێ سەربلندیێ | ◐ |
| 29 | #18 | تعب السنين / يزهر اليوم | Years of work, / in full bloom | ماندووبوونی ساڵان / ئەمڕۆ گوڵ دەکات | وەستیانا ساڵان / ئەڤرۆ گول ددەت | ◐ |
| 30 | #18 | لكل من آمن بالحلم، ورافق الطريق خطوة بخطوة. | For everyone who believed in the dream and walked the road with us. | بۆ هەموو ئەوانەی باوەڕیان بە خەونەکە هەبوو و هەنگاو بە هەنگاو لەگەڵمان بوون. | بۆ هەمی ئەوێن باوەری ب خەونێ هەی و گاڤ ب گاڤ دگەل مە بووین. | ◐ |
| 31 | #18 | نعدّ الأيام | Counting the days | ڕۆژەکان دەژمێرین | ئەم ڕۆژان دهژمێرین | ● |
| 32 | #18 | احفظوا الموعد | Save the date | کاتەکە لەبیر مەکەن | دەمی ژبیر نەکەن | ◐ |
| 33 | #18 | المكان | The place | شوێن | جه | ● |
| 34 | #18 | كلمات للخرّيج | Words for the graduate | وشەگەلێک بۆ دەرچوو | پەیڤەک بۆ دەرچووی | ◐ |
| 35 | #18 | المستقبل لك / فانطلق بثقة | The future / belongs to you | داهاتوو هی تۆیە / بە متمانەوە بڕۆ پێش | پاشەڕۆژ یا تەیە / ب باوەری بچە پێش | ◐ |
| 36 | #18 wording `followLine` (customer can change) | وتكتمل الفرحة بلقائكم | Reception to follow! | خۆشییەکە بە دیدارتان تەواو دەبێت | شاهی ب دیتنا هەوە تەمام دبیت | ◐ |
| 37 | #17, #18 photo place (order form) | صورة التخرّج | Graduation portrait | وێنەی دەرچوون | وێنێ دەرچوونێ | ● |
| 38 | #17 photo place (order form) | لحظة من الرحلة | A moment from the journey | ساتێک لە گەشتەکە | دەمەک ژ گەشتێ | ◐ |
| 39 | #17 under the second photo | لحظة من رحلة لا تُنسى | A little piece of the journey. | ساتێک لە گەشتێکی لەبیرنەکراو | دەمەک ژ گەشتەکا ژبیرنەبوویی | ◐ |

Not translated (Arabic and English only): the label of #18's changeable line («السطر المكتوب بخط اليد تحت المكان»).
Countdown units, buttons and the guest form come from the platform's approved strings.

## Batch 36 — the printed frames from the owner's posters — ⏳ AWAITING APPROVAL

The owner's posters replace the heart and arch printed cards: Burgundy & Lace (cut corners, rounded corners), Winter Flower
(oval, wavy frame, rounded corners) and Laurel & Bloom (oval, rounded corners); Espresso & Ivory and Vintage Love Letters
have one frame each, named «إطار البطاقة» (already approved, batch 33 row 18). The customer picks the frame by these names
on the order form; until approved, Kurdish orders show the Arabic. Everything written on the frames reuses each design's
approved lines.

| # | Where | Arabic | English | Suggested Sorani (ckb) | Suggested Badini (bdn) | Conf. |
|---|---|---|---|---|---|---|
| 1 | Frame name (Burgundy & Lace) | إطار مشطوف الزوايا | Cut corners | چوارچێوەی گۆشە بڕاو | چوارچۆڤا قولنچ بڕی | ◐ |
| 2 | Frame name (Burgundy, Winter Flower, Laurel & Bloom) | إطار بزوايا مقوّسة | Rounded corners | چوارچێوەی گۆشە خڕ | چوارچۆڤا قولنچ گروڤەر | ◐ |
| 3 | Frame name (Winter Flower, Laurel & Bloom) | بيضاوي | Oval | هێلکەیی | هێکەیی | ◐ |
| 4 | Frame name (Winter Flower) | إطار متموّج | Wavy frame | چوارچێوەی شەپۆلی | چوارچۆڤا پێلی | ◐ |

## Batch 37 — the customer's own song, and the new lines in the Terms and Privacy policy — ✅ APPROVED (2026-10-19)

Packages with **Your own song** (`custom_music`) let the customer upload a song or a video; its sound plays (2 minutes at
most, from where they choose) instead of the design's song. Rows 1–25 are the order page and the receipt's edit page;
until approved, Kurdish visitors see the Arabic. Rows 26–33 are the new lines of the Terms (wedding and newborn) and the
Privacy policy, published in all four languages by the deploy's seed (`updatePoliciesForUploads`).
"Song" is گۆرانی in Sorani and ستران in Badini.

| # | Where | Arabic | English | Suggested Sorani (ckb) | Suggested Badini (bdn) | Conf. |
|---|---|---|---|---|---|---|
| 1 | Package feature | أغنيتكم الخاصة (حتى دقيقتين) | Your own song (up to 2 minutes) | گۆرانی تایبەتی خۆتان (تا دوو خولەک) | سترانا هەوە یا تایبەت (هەتا دوو خولەکان) | ◐ |
| 2 | Song: title | أغنيتكم الخاصة | Your own song | گۆرانییەکەی خۆتان | سترانا هەوە | ● |
| 3 | Song: help (order page) | أضيفوا أغنية أو فيديو من هاتفكم وسنستخدم صوته. تُشغَّل حتى دقيقتين تبدأ من المكان الذي تختارونه. وإن لم تضيفوا شيئاً تُشغَّل أغنية التصميم. | Add a song or a video from your phone; we use its sound. Up to 2 minutes play, starting where you choose. Without one, the design's song plays. | گۆرانییەک یان ڤیدیۆیەک لە مۆبایلەکەتانەوە زیاد بکەن؛ دەنگەکەی بەکاردەهێنین. تا دوو خولەک لێدەدرێت، لەو شوێنەوە دەست پێدەکات کە هەڵیدەبژێرن. ئەگەر زیادی نەکەن، گۆرانی دیزاینەکە لێدەدرێت. | سترانەکێ یان ڤیدیۆیەکێ ژ مۆبایلا خۆ زێدە بکەن؛ ئەم دەنگێ وێ بکاردئینین. هەتا دوو خولەکان دهێتە لێدان، ژ وی جهی دەست پێدکەت یێ هوین هەلدبژێرن. ئەگەر هوین زێدە نەکەن، سترانا دیزاینێ دهێتە لێدان. | ◐ |
| 4 | Song: help (after publishing) | غيّروا الأغنية التي يسمعها ضيوفكم. تُشغَّل حتى دقيقتين تبدأ من المكان الذي تختارونه. | Change the song your guests hear. Up to 2 minutes play, starting where you choose. | ئەو گۆرانییە بگۆڕن کە میوانەکانتان گوێی لێدەگرن. تا دوو خولەک لێدەدرێت، لەو شوێنەوە دەست پێدەکات کە هەڵیدەبژێرن. | وێ سترانێ بگوهۆڕن یا مێڤانێن هەوە گوهداریێ دکەن. هەتا دوو خولەکان دهێتە لێدان، ژ وی جهی دەست پێدکەت یێ هوین هەلدبژێرن. | ◐ |
| 5 | Song: none added (design has one) | تُشغَّل أغنية التصميم حالياً. | The design's own song plays for now. | ئێستا گۆرانی دیزاینەکە لێدەدرێت. | نوکە سترانا دیزاینێ دهێتە لێدان. | ◐ |
| 6 | Song: none added | لم تُضَف أغنية بعد. | No song added yet. | هێشتا هیچ گۆرانییەک زیاد نەکراوە. | هێشتا چ ستران نەهاتینە زێدەکرن. | ◐ |
| 7 | Song: saved | أغنيتكم | Your song | گۆرانییەکەتان | سترانا هەوە | ● |
| 8 | Button | اختاروا أغنية أو فيديو | Choose a song or video | گۆرانییەک یان ڤیدیۆیەک هەڵبژێرن | سترانەکێ یان ڤیدیۆیەکێ هەلبژێرن | ● |
| 9 | Button | اختاروا أغنية أخرى | Choose another song | گۆرانییەکی تر هەڵبژێرن | سترانەکا دی هەلبژێرن | ● |
| 10 | Button | احذفوها واستخدموا أغنية التصميم | Remove it and use the design's song | بیسڕنەوە و گۆرانی دیزاینەکە بەکاربهێنن | ژێببەن و سترانا دیزاینێ بکاربینن | ◐ |
| 11 | Start slider | من أين تبدأ الأغنية | Where the song starts | گۆرانییەکە لە کوێوە دەست پێبکات | ستران ژ کیرێ دەست پێبکەت | ◐ |
| 12 | Under the slider (keep `{from}` `{to}`) | تُشغَّل من {from} إلى {to} | Plays from {from} to {to} | لە {from} تا {to} لێدەدرێت | ژ {from} هەتا {to} دهێتە لێدان | ◐ |
| 13 | File the phone can't preview | ستُستخدم أول دقيقتين. | The first 2 minutes will be used. | یەکەم دوو خولەک بەکاردەهێنرێت. | دوو خولەکێن ئێکێ دێ هێنە بکارئینان. | ◐ |
| 14 | Button | استمعوا | Listen | گوێ بگرن | گوهداری بکەن | ● |
| 15 | Button | إيقاف | Stop | ڕاگرتن | ڕاوەستاندن | ● |
| 16 | Rights checkbox (important) | أؤكد أن لدي الحق في استخدام هذه الأغنية أو هذا الفيديو في دعوتي، وأنني المسؤول عنها (راجعوا الشروط). | I confirm I have the right to use this song or video in my invitation, and I am responsible for it (see the Terms). | پشتڕاستی دەکەمەوە کە مافی بەکارهێنانی ئەم گۆرانی یان ڤیدیۆیەم لە بانگهێشتنامەکەمدا هەیە، و من بەرپرسیارم لێی (سەیری مەرجەکان بکەن). | ئەز پشتڕاست دکەم کو مافێ من هەیە ڤێ سترانێ یان ڤی ڤیدیۆیی د داخوازناما خۆ دا بکاربینم، و ئەز بەرپرسیارم ژێ (سەحکەنە مەرجان). | ◐ |
| 17 | Button | استخدموا هذه الأغنية | Use this song | ئەم گۆرانییە بەکاربهێنن | ڤێ سترانێ بکاربینن | ● |
| 18 | Button | إلغاء | Cancel | هەڵوەشاندنەوە | هەلوەشاندن | ● |
| 19 | While sending (keep `{percent}`) | جارٍ الإرسال… {percent}% | Sending… {percent}% | ناردن… {percent}% | هنارتن… {percent}% | ● |
| 20 | While converting | جارٍ تجهيز أغنيتكم… | Preparing your song… | ئامادەکردنی گۆرانییەکەتان… | ئامادەکرنا سترانا هەوە… | ● |
| 21 | Error | هذا الملف كبير جداً (100 ميغابايت كحد أقصى). اختاروا فيديو أقصر أو ملف الأغنية نفسه. | This file is too large (100 MB at most). Choose a shorter video or the song file itself. | ئەم فایلە زۆر گەورەیە (زۆرترین ١٠٠ مێگابایت). ڤیدیۆیەکی کورتتر یان فایلی گۆرانییەکە خۆی هەڵبژێرن. | ئەڤ فایلە گەلەک مەزنە (پترین ١٠٠ مێگابایت). ڤیدیۆیەکا کورتتر یان فایلا سترانێ ب خۆ هەلبژێرن. | ◐ |
| 22 | Error | لم نتمكن من قراءة أي صوت في هذا الملف. اختاروا أغنية أو فيديو آخر. | We could not read any sound in this file. Choose another song or video. | نەمانتوانی هیچ دەنگێک لەم فایلەدا بخوێنینەوە. گۆرانی یان ڤیدیۆیەکی تر هەڵبژێرن. | مە نەشیا چ دەنگان د ڤێ فایلێ دا بخوینین. سترانەکا دی یان ڤیدیۆیەکا دی هەلبژێرن. | ◐ |
| 23 | Error | يرجى وضع علامة في المربع لتأكيد حقكم في استخدام هذه الأغنية. | Please tick the box to confirm you may use this song. | تکایە نیشانە لە چوارگۆشەکە بدەن بۆ پشتڕاستکردنەوەی مافی بەکارهێنانی ئەم گۆرانییە. | هیڤیە نیشانێ د چارگۆشەیێ دا بدەن دا پشتڕاست بکەن کو مافێ هەوە هەیە ڤێ سترانێ بکاربینن. | ◐ |
| 24 | Error | أُرسلت أغانٍ كثيرة حالياً. يرجى المحاولة بعد ساعة. | Too many songs sent for now. Please try again in an hour. | ئێستا گۆرانی زۆرتان نارد. تکایە دوای کاتژمێرێک هەوڵ بدەنەوە. | نوکە هەوە گەلەک ستران هنارتن. هیڤیە پشتی دەمژمێرەکێ دووبارە هەول بدەن. | ◐ |
| 25 | Error | تعذّر حفظ الأغنية. يرجى المحاولة مرة أخرى. | The song could not be saved. Please try again. | گۆرانییەکە پاشەکەوت نەکرا. تکایە دووبارە هەوڵ بدەنەوە. | ستران نەهاتە پاشەکەفتکرن. هیڤیە دووبارە هەول بدەن. | ● |
| 26 | Terms: new heading (before Ownership) | ## الأغاني والفيديوهات والصور التي تضيفها | ## Songs, videos and photos you add | ## ئەو گۆرانی و ڤیدیۆ و وێنانەی زیادیان دەکەیت | ## ئەو ستران و ڤیدیۆ و وێنێن تو زێدە دکەی | ◐ |
| 27 | Terms | - إذا كانت باقتك تتيح إضافة أغنيتك الخاصة (أو فيديو نستخدم صوته) أو صورك الخاصة، فإنك تؤكد أنك تملكها أو لديك إذن باستخدامها في دعوتك، وأنك المسؤول عنها. | - If your package lets you add your own song (or a video whose sound we use) or your own photos, you confirm that you own them or have permission to use them in your invitation, and that you are responsible for them. | - ئەگەر پاکێجەکەت ڕێگە بدات گۆرانی تایبەتی خۆت (یان ڤیدیۆیەک کە دەنگەکەی بەکاردەهێنین) یان وێنەکانی خۆت زیاد بکەیت، پشتڕاستی دەکەیتەوە کە خاوەنیانیت یان مۆڵەتی بەکارهێنانیانت لە بانگهێشتنامەکەتدا هەیە، و تۆ بەرپرسیاریت لێیان. | - ئەگەر پاکێجا تە ڕێ بدەت تو سترانا خۆ یا تایبەت (یان ڤیدیۆیەکێ کو ئەم دەنگێ وێ بکاردئینین) یان وێنێن خۆ زێدە بکەی، تو پشتڕاست دکەی کو تو خودانێ وانی یان مۆلەتا بکارئینانا وان د داخوازناما خۆ دا هەیە، و تو بەرپرسیاری ژ وان. | ◐ |
| 28 | Terms | - تبقى ملكاً لك، وتمنحنا الإذن بحفظها وتحويلها وعرضها في دعوتك وملفاتها فقط. نقصّ الأغنية إلى دقيقتين، ولا نبيع ما ترفعه ولا نعيد استخدامه. | - They stay yours. You allow us to store, convert and show them in your invitation and its files only. We cut a song to 2 minutes, and we never sell or reuse what you upload. | - هەر موڵکی خۆتن. ڕێگەمان پێدەدەیت تەنها لە بانگهێشتنامەکەت و فایلەکانیدا هەڵیانبگرین، بیانگۆڕین و پیشانیان بدەین. گۆرانی تا دوو خولەک کورت دەکەینەوە، و هەرگیز ئەوەی بارت کردووە نافرۆشین و دووبارە بەکاری ناهێنینەوە. | - ئەو هەر یێن تە نە. تو ڕێ ددەیە مە بتنێ د داخوازناما تە و فایلێن وێ دا وان هەلگرین، بگوهۆڕین و نیشان بدەین. ئەم سترانێ هەتا دوو خولەکان کورت دکەین، و ئەم چ جاران وێ یا تە بارکری نافرۆشین و دووبارە بکار نائینین. | ◐ |
| 29 | Terms | - لا ترفع ما لا يحق لك مشاركته، ولا أي محتوى مسيء أو مخالف للقانون. يحق لنا حذف أي أغنية أو صورة في أي وقت إذا خالفت ذلك أو اعترض عليها صاحب حقوقها، وتعود عندها أغنية التصميم، ولا يترتب على ذلك حق في استرداد المبلغ. | - Do not upload anything you have no right to share, or anything offensive or unlawful. We may remove any song or photo at any time if it breaks this rule or if its rights holder objects; the design's song then plays again, and this gives no right to a refund. | - هیچ شتێک بار مەکە کە مافی هاوبەشکردنیت نییە، یان ناوەڕۆکی سووکایەتیئامێز یان نایاسایی. مافی ئەوەمان هەیە هەر کاتێک هەر گۆرانی یان وێنەیەک بسڕینەوە ئەگەر پێچەوانەی ئەمە بێت یان خاوەنی مافەکەی ناڕەزایی دەربڕێت؛ ئەوکات گۆرانی دیزاینەکە دووبارە لێدەدرێتەوە، و ئەمە مافی گەڕاندنەوەی پارە نادات. | - چ تشتان بار نەکە یێن مافێ تە نەبیت بەلاڤ بکەی، یان ناڤەروکا ڕێزشکێن یان نەیاسایی. مافێ مە هەیە هەر دەمەکێ هەر سترانەکێ یان وێنەکێ ژێببەین ئەگەر ڤێ یەکێ بشکێنیت یان خودانێ مافێ وێ نەڕازیبوونێ دیار بکەت؛ هینگێ سترانا دیزاینێ دووبارە دهێتە لێدان، و ئەڤە چ مافێ ڤەگەڕاندنا پارەی نادەت. | ◐ |
| 30 | Terms | - إذا طالب أحد بهجه بشيء بسبب ما رفعته، فأنت المسؤول عن ذلك. | - If anyone makes a claim against Bahja because of something you uploaded, you are responsible for it. | - ئەگەر کەسێک داوایەک لە بەهجە بکات بەهۆی شتێکەوە کە تۆ بارت کردووە، تۆ بەرپرسیاریت لێی. | - ئەگەر ئێک داخوازیەکێ ژ بەهجە بکەت ژ بەر تشتەکێ تە بارکری، تو بەرپرسیاری ژێ. | ◐ |
| 31 | Terms | - تُحذف مع بقية بيانات دعوتك الشخصية (راجع سياسة الخصوصية). | - They are deleted with your invitation's other personal data (see the Privacy policy). | - لەگەڵ زانیارییە کەسییەکانی تری بانگهێشتنامەکەتدا دەسڕدرێنەوە (سەیری سیاسەتی تایبەتمەندی بکە). | - دگەل زانیاریێن دی یێن کەسی یێن داخوازناما تە دهێنە ژێبرن (سەحکە سیاسەتا تایبەتمەندیێ). | ◐ |
| 32 | Privacy: what we collect | - إذا تضمنتها باقتك: الصور والأغنية (أو الفيديو) التي تضيفها. نحتفظ فقط بما تحتاجه الدعوة (صور بحجم مناسب وأغنية مقصوصة إلى دقيقتين) ونحذف بياناتها المخفية مثل الموقع. | - If your package includes them: the photos and the song (or video) you add. We keep only what the invitation needs (photos at a suitable size, a song cut to 2 minutes) and remove their hidden details such as location. | - ئەگەر پاکێجەکەت تێیدا بێت: ئەو وێنە و گۆرانییە (یان ڤیدیۆیە) کە زیادی دەکەیت. تەنها ئەوەی بانگهێشتنامەکە پێویستیەتی هەڵدەگرین (وێنە بە قەبارەیەکی گونجاو، گۆرانییەک کە تا دوو خولەک کورت کراوەتەوە) و زانیارییە شاراوەکانیان وەک شوێن دەسڕینەوە. | - ئەگەر پاکێجا تە ئەو تێدا هەبن: ئەو وێنە و سترانا (یان ڤیدیۆیا) تو زێدە دکەی. ئەم بتنێ وێ هەلدگرین یا داخوازنامە پێدڤی پێ هەی (وێنە ب قەبارەکا گونجای، سترانەک هەتا دوو خولەکان کورتکری) و زانیاریێن وان یێن ڤەشارتی وەکی جهی ژێدبەین. | ◐ |
| 33 | Privacy: how long we keep it | - صورك وأغنيتك الخاصة: حتى ١٢ شهراً بعد انتهاء الدعوة، وللطلبات التي لم تُدفع: ٣٠ يوماً بعد انتهاء رابط المعاينة. | - Your photos and your own song: up to 12 months after the invitation ends; for orders never paid, 30 days after the preview link expires. | - وێنەکانت و گۆرانی تایبەتی خۆت: تا ١٢ مانگ دوای کۆتاییهاتنی بانگهێشتنامەکە؛ بۆ داواکارییەکانی کە پارەیان نەدراوە، ٣٠ ڕۆژ دوای بەسەرچوونی بەستەری پێشبینین. | - وێنێن تە و سترانا تە یا تایبەت: هەتا ١٢ هەیڤان پشتی ب دوماهیهاتنا داخوازنامێ؛ بۆ وان داخوازیێن پارە بۆ نەهاتییە دان، ٣٠ ڕۆژان پشتی ب دوماهیهاتنا لینکا پێشدیتنێ. | ◐ |

## Batch 38 — preview before paying, sample texts — ✅ AUTO-APPROVED (2026-10-21, owner checks in Admin → Translations)

From now on Kurdish is written directly and approved automatically (owner rule, 2026-10-20); each batch lists what was
added so the owner can check it in Admin → Translations.

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | Package choice: notice | عاينوا دعوتكم قبل الدفع | Preview your invitation before you pay | پێش پارەدان بانگهێشتنامەکەتان ببینن | بەری پارەدانێ داخوازناما خۆ ببینن |
| 2 | Package choice: notice text | املؤوا تفاصيلكم وشاهدوا دعوتكم الحقيقية، ولا تدفعون إلا بعد أن تعجبكم. | Fill in your details and see your real invitation. You only pay once you are happy with it. | زانیارییەکانتان پڕ بکەنەوە و بانگهێشتنامە ڕاستەقینەکەتان ببینن؛ تەنها دوای ئەوەی پێتان خۆش بوو پارە دەدەن. | زانیاریێن خۆ پڕ بکەن و داخوازناما خۆ یا ڕاستەقینە ببینن؛ هوین بتنێ پشتی کو حەز ژێ کر پارەی ددەن. |
| 3 | Package choice: notice text (files-only designs) | املؤوا تفاصيلكم وشاهدوا تصاميمكم الحقيقية، ولا تدفعون إلا بعد أن تعجبكم. | Fill in your details and see your real designs. You only pay once you are happy with them. | زانیارییەکانتان پڕ بکەنەوە و دیزاینە ڕاستەقینەکانتان ببینن؛ تەنها دوای ئەوەی پێتان خۆش بوو پارە دەدەن. | زانیاریێن خۆ پڕ بکەن و دیزاینێن خۆ یێن ڕاستەقینە ببینن؛ هوین بتنێ پشتی کو حەز ژێ کر پارەی ددەن. |
| 4 | Graduation sample (short) | بكالوريوس الهندسة | Bachelor of Engineering | بەکالۆریۆسی ئەندازیاری | بەکالۆریۆسا ئەندازیاریێ |
| 5 | Graduation sample (long) | ماجستير في هندسة البرمجيات وأنظمة المعلومات | Master's in Software Engineering and Information Systems | ماستەر لە ئەندازیاری نەرمەکاڵا و سیستەمەکانی زانیاری | ماستەر د ئەندازیاریا نەرمەکاڵا و سیستەمێن زانیاریێ دا |
| 6 | Sample names in previews (`invitationSamples.names.*`, both dialects) | Arabic names | — | Kurdish names: ئاری، ئاراس، ژیار… / ژیلا، ڤیان، ئەڤین… / عەلی، ئەحمەد، کاروان… (see ckb.json) | same lists (bdn.json) |

Batch 36 (printed frame names) is still open: those names live in the designs' manifests, and the activated versions
are frozen, so they need a new design version (the wedding themes chat).

## Batch 39 — four birthday designs: Cherry Confetti (#19), Pink Ribbon (#20), Floral Surprise (#21) and Blush Floral (#22) — ✅ AUTO-APPROVED (2026-10-25, owner checks in Admin → Translations)

The three surprises are cards for someone else's birthday; Blush Floral is the customer's invitation to their own
party (with their signed note). The lines live in each design's `copy.ts` (a design's own words), the names in its
manifest; once a version is activated they are frozen, so a correction there needs a new design version.

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #19 design name | كونفيتي الكرز | Cherry Confetti | کۆنفێتی گێلاس | کۆنفێتی گێلاسێ |
| 2 | #20 design name | الشريطة الوردية | Pink Ribbon | پاپیۆنی پەمەیی | پاپیۆنا پەمبەیی |
| 3 | #21 design name | مفاجأة الزهور | Floral Surprise | سوپرایزی گوڵ | سوپرایزا گولان |
| 4 | #22 design name | زهر الخجل | Blush Floral | گوڵی پەمەیی | گولا پەمبەیی |
| 5 | #19 Cherry Confetti: `hintLine` | مفاجأة صغيرة، لك وحدك | A little surprise, just for you | سوپرایزێکی بچووک، تەنها بۆ تۆ | سوپرایزەکا بچووک، بتنێ بۆ تە |
| 6 | #19 Cherry Confetti: `hintTap` | اضغط للفتح | Tap to open | دەست بنێ بۆ کردنەوە | دەستێ بدە بۆ ڤەکرنێ |
| 7 | #19 Cherry Confetti: `posterEyebrow` | مفاجأة صغيرة إلى | A little surprise for | سوپرایزێکی بچووک بۆ | سوپرایزەکا بچووک بۆ |
| 8 | #19 Cherry Confetti: `posterHappy` | عيد ميلاد سعيد | Happy Birthday | ڕۆژی لەدایکبوونت پیرۆز | ڕۆژا ژدایکبوونا تە پیرۆز |
| 9 | #19 Cherry Confetti: `posterDay` | يومٌ مميّز | Your special day | ڕۆژێکی تایبەت | ڕۆژەکا تایبەت |
| 10 | #19 Cherry Confetti: `posterDress` | يومٌ لك وحدك | A day just for you | ڕۆژێک تەنها بۆ تۆ | ڕۆژەک بتنێ بۆ تە |
| 11 | #19 Cherry Confetti: `you` | أنت | You | تۆ | تو |
| 12 | #19 Cherry Confetti: `more` | مزيد من سحر عيد الميلاد | A little more birthday magic | کەمێکی تر لە جادووی ڕۆژی لەدایکبوون | هندەکێ دی ژ سێهرا ڕۆژا ژدایکبوونێ |
| 13 | #19 Cherry Confetti: `justForYou` | لك وحدك | Just for you | تەنها بۆ تۆ | بتنێ بۆ تە |
| 14 | #19 Cherry Confetti: `introTitle` | عيد ميلاد سعيد، | Happy birthday, | ڕۆژی لەدایکبوونت پیرۆز بێت، | ڕۆژا ژدایکبوونا تە پیرۆز بیت، |
| 15 | #19 Cherry Confetti: `introCopy` | لضحكاتٍ تدوم، ومفاجآتٍ حلوة، / وعامٍ يحمل مزيداً من السحر. | Here’s to laughter that lasts, sweet surprises, / and a year with a little more magic. | بۆ پێکەنینێک کە بمێنێتەوە، سوپرایزی شیرین، / و ساڵێک کە جادووی زیاتری تێدابێت. | بۆ کەنیێن بمینن، سوپرایزێن شرین، / و ساڵەکێ کو سێهرا پتر تێدا هەبیت. |
| 16 | #19 Cherry Confetti: `introSign` | كل عام وأنت بخير. | Happy, happy birthday. | ساڵانێکی پڕ لە خۆشی. | هەمی ساڵ تو ب خێر بی. |
| 17 | #19 Cherry Confetti: `wishEyebrow` | طقسٌ صغير لعيد الميلاد | A small birthday ritual | ڕێوڕەسمێکی بچووکی ڕۆژی لەدایکبوون | ڕێوڕەسمەکا بچووکا ڕۆژا ژدایکبوونێ |
| 18 | #19 Cherry Confetti: `wishTitle` | عينان مغمضتان… | Close your eyes. | چاوەکانت دابخە. | چاڤێن خۆ بگرە. |
| 19 | #19 Cherry Confetti: `wishTitleEm` | وأمنيةٌ صغيرة. | Make a wish. | ئاواتێک بخوازە. | هیڤیەکێ بخوازە. |
| 20 | #19 Cherry Confetti: `wishInstruction` | أمنيةٌ صغيرة تبقى سرّاً، / وضوء الشمعة يحملها بعيداً. | Keep a little wish to yourself, / then let the candlelight carry it. | ئاواتێکی بچووک بۆ خۆت بهێڵەرەوە، / پاشان با ڕووناکی مۆمەکە هەڵیبگرێت. | هیڤیەکا بچووک بۆ خۆ بهێلە، / پاشان بلا ڕوناهیا مۆمێ هەلگریت. |
| 21 | #19 Cherry Confetti: `makeWish` | لحظة الأمنية | Make a birthday wish | ئاواتێکی ڕۆژی لەدایکبوون بخوازە | هیڤیەکا ڕۆژا ژدایکبوونێ بخوازە |
| 22 | #19 Cherry Confetti: `wishMade` | أمنيةٌ لك وحدك | A wish, just for you | ئاواتێک، تەنها بۆ تۆ | هیڤیەک، بتنێ بۆ تە |
| 23 | #19 Cherry Confetti: `wishMadeTitle` | لتجد الأشياء الجميلة | May lovely things | با شتە جوانەکان | بلا تشتێن جوان |
| 24 | #19 Cherry Confetti: `wishMadeEm` | طريقها إليك. | find their way to you. | ڕێگای خۆیان بۆ لای تۆ بدۆزنەوە. | ڕێکا خۆ بۆ نک تە ببیننەڤە. |
| 25 | #19 Cherry Confetti: `wishMadeCopy` | مغامراتٌ جديدة. ولحظاتُ هدوء. / وأسبابٌ كثيرة للابتسام. | New adventures. Peaceful moments. / And so many reasons to smile. | سەرکێشیی نوێ. ساتی ئارام. / و هۆکاری زۆر بۆ زەردەخەنە. | سەربۆرێن نوو. دەمێن ئارام. / و گەلەک ئەگەرێن کەنینێ. |
| 26 | #19 Cherry Confetti: `relight` | أمنيةٌ صغيرة أخرى | One more little wish | ئاواتێکی بچووکی تر | هیڤیەکا بچووکا دی |
| 27 | #19 Cherry Confetti: `candle` | شمعة عيد ميلاد تنتظر أمنية | A birthday candle, waiting for a wish | مۆمێکی ڕۆژی لەدایکبوون، چاوەڕێی ئاواتێکە | مۆمەکا ڕۆژا ژدایکبوونێ، ل هیڤیا هیڤیەکێ |
| 28 | #19 Cherry Confetti: `candleOut` | انطفأت الشمعة، والأمنية في طريقها. | The birthday candle is out. Your birthday wish is made. | مۆمەکە کوژایەوە. ئاواتەکەت خواسترا. | مۆم ڤەمری. هیڤیا تە هاتە خواستن. |
| 29 | #19 Cherry Confetti: `dayToCelebrate` | يومٌ للاحتفال | A day to celebrate | ڕۆژێک بۆ ئاهەنگگێڕان | ڕۆژەک بۆ ئاهەنگێ |
| 30 | #19 Cherry Confetti: `letterEyebrow` | للعام القادم | For the year ahead | بۆ ساڵی داهاتوو | بۆ ساڵا بهێت |
| 31 | #19 Cherry Confetti: `letterTitle` | مزيدٌ من الفرح. / مزيدٌ من الدهشة. | More joy. / More wonder. | خۆشیی زیاتر. / سەرسوڕمانی زیاتر. | دلخۆشیا پتر. / سەرسوڕمانا پتر. |
| 32 | #19 Cherry Confetti: `letterTitleEm` | ومزيدٌ مما يُسعدك. | More of what you love. | و زیاتر لەوەی خۆشت دەوێت. | و پتر ژ وێ تشتێ تو حەز ژێ دکەی. |
| 33 | #19 Cherry Confetti: `message` | أتمنى لك يوماً مليئاً بالمفاجآت الحلوة واللحظات السعيدة وكل ما يُسعدك. | Wishing you a day full of sweet surprises, happy moments, and all the things you love. | ڕۆژێکی پڕ لە سوپرایزی شیرین و ساتی خۆش و هەموو ئەو شتانەی خۆشت دەوێن بۆت دەخوازم. | ڕۆژەکا تژی سوپرایزێن شرین و دەمێن خۆش و هەمی ئەو تشتێن تو حەز ژێ دکەی بۆ تە دخوازم. |
| 34 | #19 Cherry Confetti: `letterSign` | مع أحرّ تمنيات عيد الميلاد. | With the warmest birthday wishes. | بە گەرمترین ئاواتەکانی ڕۆژی لەدایکبوون. | ب گەرمترین هیڤیێن ڕۆژا ژدایکبوونێ. |
| 35 | #19 Cherry Confetti: `footerEyebrow` | عيد ميلاد سعيد | Happy birthday | ڕۆژی لەدایکبوونت پیرۆز | ڕۆژا ژدایکبوونا تە پیرۆز |
| 36 | #19 Cherry Confetti: `footerCopy` | قليلٌ من الحب، قليلٌ من البريق، / ويومٌ كامل للاحتفال بك. | A little love. A little sparkle. / A whole day to celebrate you. | کەمێک خۆشەویستی. کەمێک درەوشانەوە. / ڕۆژێکی تەواو بۆ ئاهەنگگێڕان بە تۆ. | هندەک ڤیان. هندەک بریسک. / ڕۆژەکا تمام بۆ ئاهەنگگێڕانا تە. |
| 37 | #19 Cherry Confetti: `replay` | إعادة المفاجأة | Watch the surprise again | سوپرایزەکە دووبارە ببینە | سوپرایزێ دووبارە ببینە |
| 38 | #19 Cherry Confetti: `posterLabel` | مفاجأة عيد ميلاد إلى {name} | A birthday surprise for {name} | سوپرایزێکی ڕۆژی لەدایکبوون بۆ {name} | سوپرایزەکا ڕۆژا ژدایکبوونێ بۆ {name} |
| 39 | #20 Pink Ribbon: `hintLine` | مفاجأة صغيرة، لك وحدك | A little surprise, just for you | سوپرایزێکی بچووک، تەنها بۆ تۆ | سوپرایزەکا بچووک، بتنێ بۆ تە |
| 40 | #20 Pink Ribbon: `hintTap` | اضغط للفتح | Tap to open | دەست بنێ بۆ کردنەوە | دەستێ بدە بۆ ڤەکرنێ |
| 41 | #20 Pink Ribbon: `posterEyebrow` | مفاجأة صغيرة | A little surprise | سوپرایزێکی بچووک | سوپرایزەکا بچووک |
| 42 | #20 Pink Ribbon: `posterDay` | يومٌ مميّز | Your special day | ڕۆژێکی تایبەت | ڕۆژەکا تایبەت |
| 43 | #20 Pink Ribbon: `posterDress` | بكل الحب، لك وحدك | With love, just for you | بە خۆشەویستییەوە، تەنها بۆ تۆ | ب ڤیان، بتنێ بۆ تە |
| 44 | #20 Pink Ribbon: `you` | أنت | You | تۆ | تو |
| 45 | #20 Pink Ribbon: `more` | مزيد من سحر عيد الميلاد | A little more birthday magic | کەمێکی تر لە جادووی ڕۆژی لەدایکبوون | هندەکێ دی ژ سێهرا ڕۆژا ژدایکبوونێ |
| 46 | #20 Pink Ribbon: `justForYou` | لك وحدك | Just for you | تەنها بۆ تۆ | بتنێ بۆ تە |
| 47 | #20 Pink Ribbon: `introTitle` | عيد ميلاد سعيد، | Happy birthday, | ڕۆژی لەدایکبوونت پیرۆز بێت، | ڕۆژا ژدایکبوونا تە پیرۆز بیت، |
| 48 | #20 Pink Ribbon: `introCopy` | لضحكاتٍ تدوم، ومفاجآتٍ حلوة، / وعامٍ يحمل مزيداً من السحر. | Here’s to laughter that lasts, sweet surprises, / and a year with a little more magic. | بۆ پێکەنینێک کە بمێنێتەوە، سوپرایزی شیرین، / و ساڵێک کە جادووی زیاتری تێدابێت. | بۆ کەنیێن بمینن، سوپرایزێن شرین، / و ساڵەکێ کو سێهرا پتر تێدا هەبیت. |
| 49 | #20 Pink Ribbon: `introSign` | كل عام وأنت بخير. | Happy, happy birthday. | ساڵانێکی پڕ لە خۆشی. | هەمی ساڵ تو ب خێر بی. |
| 50 | #20 Pink Ribbon: `wishEyebrow` | طقسٌ صغير لعيد الميلاد | A small birthday ritual | ڕێوڕەسمێکی بچووکی ڕۆژی لەدایکبوون | ڕێوڕەسمەکا بچووکا ڕۆژا ژدایکبوونێ |
| 51 | #20 Pink Ribbon: `wishTitle` | عينان مغمضتان… | Close your eyes. | چاوەکانت دابخە. | چاڤێن خۆ بگرە. |
| 52 | #20 Pink Ribbon: `wishTitleEm` | وأمنيةٌ صغيرة. | Make a wish. | ئاواتێک بخوازە. | هیڤیەکێ بخوازە. |
| 53 | #20 Pink Ribbon: `wishInstruction` | أمنيةٌ صغيرة تبقى سرّاً، / وضوء الشمعة يحملها بعيداً. | Keep a little wish to yourself, / then let the candlelight carry it. | ئاواتێکی بچووک بۆ خۆت بهێڵەرەوە، / پاشان با ڕووناکی مۆمەکە هەڵیبگرێت. | هیڤیەکا بچووک بۆ خۆ بهێلە، / پاشان بلا ڕوناهیا مۆمێ هەلگریت. |
| 54 | #20 Pink Ribbon: `makeWish` | لحظة الأمنية | Make a birthday wish | ئاواتێکی ڕۆژی لەدایکبوون بخوازە | هیڤیەکا ڕۆژا ژدایکبوونێ بخوازە |
| 55 | #20 Pink Ribbon: `wishMade` | أمنيةٌ لك وحدك | A wish, just for you | ئاواتێک، تەنها بۆ تۆ | هیڤیەک، بتنێ بۆ تە |
| 56 | #20 Pink Ribbon: `wishMadeTitle` | لتجد الأشياء الجميلة | May lovely things | با شتە جوانەکان | بلا تشتێن جوان |
| 57 | #20 Pink Ribbon: `wishMadeEm` | طريقها إليك. | find their way to you. | ڕێگای خۆیان بۆ لای تۆ بدۆزنەوە. | ڕێکا خۆ بۆ نک تە ببیننەڤە. |
| 58 | #20 Pink Ribbon: `wishMadeCopy` | مغامراتٌ جديدة. ولحظاتُ هدوء. / وأسبابٌ كثيرة للابتسام. | New adventures. Peaceful moments. / And so many reasons to smile. | سەرکێشیی نوێ. ساتی ئارام. / و هۆکاری زۆر بۆ زەردەخەنە. | سەربۆرێن نوو. دەمێن ئارام. / و گەلەک ئەگەرێن کەنینێ. |
| 59 | #20 Pink Ribbon: `relight` | أمنيةٌ صغيرة أخرى | One more little wish | ئاواتێکی بچووکی تر | هیڤیەکا بچووکا دی |
| 60 | #20 Pink Ribbon: `candle` | شمعة عيد ميلاد تنتظر أمنية | A birthday candle, waiting for a wish | مۆمێکی ڕۆژی لەدایکبوون، چاوەڕێی ئاواتێکە | مۆمەکا ڕۆژا ژدایکبوونێ، ل هیڤیا هیڤیەکێ |
| 61 | #20 Pink Ribbon: `candleOut` | انطفأت الشمعة، والأمنية في طريقها. | The birthday candle is out. Your birthday wish is made. | مۆمەکە کوژایەوە. ئاواتەکەت خواسترا. | مۆم ڤەمری. هیڤیا تە هاتە خواستن. |
| 62 | #20 Pink Ribbon: `dayToCelebrate` | يومٌ للاحتفال | A day to celebrate | ڕۆژێک بۆ ئاهەنگگێڕان | ڕۆژەک بۆ ئاهەنگێ |
| 63 | #20 Pink Ribbon: `letterEyebrow` | للعام القادم | For the year ahead | بۆ ساڵی داهاتوو | بۆ ساڵا بهێت |
| 64 | #20 Pink Ribbon: `letterTitle` | مزيدٌ من الفرح. / مزيدٌ من الدهشة. | More joy. / More wonder. | خۆشیی زیاتر. / سەرسوڕمانی زیاتر. | دلخۆشیا پتر. / سەرسوڕمانا پتر. |
| 65 | #20 Pink Ribbon: `letterTitleEm` | ومزيدٌ مما يُسعدك. | More of what you love. | و زیاتر لەوەی خۆشت دەوێت. | و پتر ژ وێ تشتێ تو حەز ژێ دکەی. |
| 66 | #20 Pink Ribbon: `message` | أتمنى لك يوماً مليئاً بالمفاجآت الحلوة واللحظات السعيدة وكل ما يُسعدك. | Wishing you a day full of sweet surprises, happy moments, and all the things you love. | ڕۆژێکی پڕ لە سوپرایزی شیرین و ساتی خۆش و هەموو ئەو شتانەی خۆشت دەوێن بۆت دەخوازم. | ڕۆژەکا تژی سوپرایزێن شرین و دەمێن خۆش و هەمی ئەو تشتێن تو حەز ژێ دکەی بۆ تە دخوازم. |
| 67 | #20 Pink Ribbon: `letterSign` | مع أحرّ تمنيات عيد الميلاد. | With the warmest birthday wishes. | بە گەرمترین ئاواتەکانی ڕۆژی لەدایکبوون. | ب گەرمترین هیڤیێن ڕۆژا ژدایکبوونێ. |
| 68 | #20 Pink Ribbon: `footerEyebrow` | عيد ميلاد سعيد | Happy birthday | ڕۆژی لەدایکبوونت پیرۆز | ڕۆژا ژدایکبوونا تە پیرۆز |
| 69 | #20 Pink Ribbon: `footerCopy` | قليلٌ من الحب، قليلٌ من البريق، / ويومٌ كامل للاحتفال بك. | A little love. A little sparkle. / A whole day to celebrate you. | کەمێک خۆشەویستی. کەمێک درەوشانەوە. / ڕۆژێکی تەواو بۆ ئاهەنگگێڕان بە تۆ. | هندەک ڤیان. هندەک بریسک. / ڕۆژەکا تمام بۆ ئاهەنگگێڕانا تە. |
| 70 | #20 Pink Ribbon: `replay` | إعادة المفاجأة | Watch the surprise again | سوپرایزەکە دووبارە ببینە | سوپرایزێ دووبارە ببینە |
| 71 | #20 Pink Ribbon: `posterLabel` | مفاجأة عيد ميلاد إلى {name} | A birthday surprise for {name} | سوپرایزێکی ڕۆژی لەدایکبوون بۆ {name} | سوپرایزەکا ڕۆژا ژدایکبوونێ بۆ {name} |
| 72 | #21 Floral Surprise: `hintLine` | مفاجأة صغيرة، لك وحدك | A little surprise, just for you | سوپرایزێکی بچووک، تەنها بۆ تۆ | سوپرایزەکا بچووک، بتنێ بۆ تە |
| 73 | #21 Floral Surprise: `hintTap` | اضغط للفتح | Tap to open | دەست بنێ بۆ کردنەوە | دەستێ بدە بۆ ڤەکرنێ |
| 74 | #21 Floral Surprise: `posterEyebrow` | إليك | For you | بۆ تۆ | بۆ تە |
| 75 | #21 Floral Surprise: `posterParty` | مع الحب | With love | بە خۆشەویستییەوە | ب ڤیان |
| 76 | #21 Floral Surprise: `posterDay` | يومٌ مميّز | Your special day | ڕۆژێکی تایبەت | ڕۆژەکا تایبەت |
| 77 | #21 Floral Surprise: `posterDress` | يومٌ لك وحدك | A day just for you | ڕۆژێک تەنها بۆ تۆ | ڕۆژەک بتنێ بۆ تە |
| 78 | #21 Floral Surprise: `you` | أنت | You | تۆ | تو |
| 79 | #21 Floral Surprise: `more` | مزيد من سحر عيد الميلاد | A little more birthday magic | کەمێکی تر لە جادووی ڕۆژی لەدایکبوون | هندەکێ دی ژ سێهرا ڕۆژا ژدایکبوونێ |
| 80 | #21 Floral Surprise: `justForYou` | لك وحدك | Just for you | تەنها بۆ تۆ | بتنێ بۆ تە |
| 81 | #21 Floral Surprise: `introTitle` | عيد ميلاد سعيد، | Happy birthday, | ڕۆژی لەدایکبوونت پیرۆز بێت، | ڕۆژا ژدایکبوونا تە پیرۆز بیت، |
| 82 | #21 Floral Surprise: `introCopy` | لضحكاتٍ تدوم، ومفاجآتٍ حلوة، / وعامٍ يحمل مزيداً من السحر. | Here’s to laughter that lasts, sweet surprises, / and a year with a little more magic. | بۆ پێکەنینێک کە بمێنێتەوە، سوپرایزی شیرین، / و ساڵێک کە جادووی زیاتری تێدابێت. | بۆ کەنیێن بمینن، سوپرایزێن شرین، / و ساڵەکێ کو سێهرا پتر تێدا هەبیت. |
| 83 | #21 Floral Surprise: `introSign` | كل عام وأنت بخير. | Happy, happy birthday. | ساڵانێکی پڕ لە خۆشی. | هەمی ساڵ تو ب خێر بی. |
| 84 | #21 Floral Surprise: `wishEyebrow` | طقسٌ صغير لعيد الميلاد | A small birthday ritual | ڕێوڕەسمێکی بچووکی ڕۆژی لەدایکبوون | ڕێوڕەسمەکا بچووکا ڕۆژا ژدایکبوونێ |
| 85 | #21 Floral Surprise: `wishTitle` | عينان مغمضتان… | Close your eyes. | چاوەکانت دابخە. | چاڤێن خۆ بگرە. |
| 86 | #21 Floral Surprise: `wishTitleEm` | وأمنيةٌ صغيرة. | Make a wish. | ئاواتێک بخوازە. | هیڤیەکێ بخوازە. |
| 87 | #21 Floral Surprise: `wishInstruction` | أمنيةٌ صغيرة تبقى سرّاً، / وضوء الشمعة يحملها بعيداً. | Keep a little wish to yourself, / then let the candlelight carry it. | ئاواتێکی بچووک بۆ خۆت بهێڵەرەوە، / پاشان با ڕووناکی مۆمەکە هەڵیبگرێت. | هیڤیەکا بچووک بۆ خۆ بهێلە، / پاشان بلا ڕوناهیا مۆمێ هەلگریت. |
| 88 | #21 Floral Surprise: `makeWish` | لحظة الأمنية | Make a birthday wish | ئاواتێکی ڕۆژی لەدایکبوون بخوازە | هیڤیەکا ڕۆژا ژدایکبوونێ بخوازە |
| 89 | #21 Floral Surprise: `wishMade` | أمنيةٌ لك وحدك | A wish, just for you | ئاواتێک، تەنها بۆ تۆ | هیڤیەک، بتنێ بۆ تە |
| 90 | #21 Floral Surprise: `wishMadeTitle` | لتجد الأشياء الجميلة | May lovely things | با شتە جوانەکان | بلا تشتێن جوان |
| 91 | #21 Floral Surprise: `wishMadeEm` | طريقها إليك. | find their way to you. | ڕێگای خۆیان بۆ لای تۆ بدۆزنەوە. | ڕێکا خۆ بۆ نک تە ببیننەڤە. |
| 92 | #21 Floral Surprise: `wishMadeCopy` | مغامراتٌ جديدة. ولحظاتُ هدوء. / وأسبابٌ كثيرة للابتسام. | New adventures. Peaceful moments. / And so many reasons to smile. | سەرکێشیی نوێ. ساتی ئارام. / و هۆکاری زۆر بۆ زەردەخەنە. | سەربۆرێن نوو. دەمێن ئارام. / و گەلەک ئەگەرێن کەنینێ. |
| 93 | #21 Floral Surprise: `relight` | أمنيةٌ صغيرة أخرى | One more little wish | ئاواتێکی بچووکی تر | هیڤیەکا بچووکا دی |
| 94 | #21 Floral Surprise: `candle` | شمعة عيد ميلاد تنتظر أمنية | A birthday candle, waiting for a wish | مۆمێکی ڕۆژی لەدایکبوون، چاوەڕێی ئاواتێکە | مۆمەکا ڕۆژا ژدایکبوونێ، ل هیڤیا هیڤیەکێ |
| 95 | #21 Floral Surprise: `candleOut` | انطفأت الشمعة، والأمنية في طريقها. | The birthday candle is out. Your birthday wish is made. | مۆمەکە کوژایەوە. ئاواتەکەت خواسترا. | مۆم ڤەمری. هیڤیا تە هاتە خواستن. |
| 96 | #21 Floral Surprise: `dayToCelebrate` | يومٌ للاحتفال | A day to celebrate | ڕۆژێک بۆ ئاهەنگگێڕان | ڕۆژەک بۆ ئاهەنگێ |
| 97 | #21 Floral Surprise: `letterEyebrow` | للعام القادم | For the year ahead | بۆ ساڵی داهاتوو | بۆ ساڵا بهێت |
| 98 | #21 Floral Surprise: `letterTitle` | مزيدٌ من الفرح. / مزيدٌ من الدهشة. | More joy. / More wonder. | خۆشیی زیاتر. / سەرسوڕمانی زیاتر. | دلخۆشیا پتر. / سەرسوڕمانا پتر. |
| 99 | #21 Floral Surprise: `letterTitleEm` | ومزيدٌ مما يُسعدك. | More of what you love. | و زیاتر لەوەی خۆشت دەوێت. | و پتر ژ وێ تشتێ تو حەز ژێ دکەی. |
| 100 | #21 Floral Surprise: `message` | أتمنى لك عيد ميلاد جميلاً كباقة ورد، حلواً كأول قطعة من الكعكة، ومليئاً بلحظاتٍ تستحق أن تبقى. | Wishing you a birthday as lovely as a bouquet, as sweet as the first slice of cake, and full of moments you’ll want to keep. | ڕۆژی لەدایکبوونێکت بۆ دەخوازم بە جوانیی چەپکە گوڵێک، بە شیرینیی یەکەم پارچەی کێک، و پڕ لەو ساتانەی دەتەوێت بیانپارێزیت. | ڕۆژا ژدایکبوونەکێ بۆ تە دخوازم ب جوانیا چەپکە گولەکێ، ب شرینیا ئێکەمین پارچا کێکێ، و تژی وان دەمێن تو دڤێی بپارێزی. |
| 101 | #21 Floral Surprise: `letterSign` | مع أحرّ تمنيات عيد الميلاد. | With the warmest birthday wishes. | بە گەرمترین ئاواتەکانی ڕۆژی لەدایکبوون. | ب گەرمترین هیڤیێن ڕۆژا ژدایکبوونێ. |
| 102 | #21 Floral Surprise: `footerEyebrow` | عيد ميلاد سعيد | Happy birthday | ڕۆژی لەدایکبوونت پیرۆز | ڕۆژا ژدایکبوونا تە پیرۆز |
| 103 | #21 Floral Surprise: `footerCopy` | قليلٌ من الحب، قليلٌ من البريق، / ويومٌ كامل للاحتفال بك. | A little love. A little sparkle. / A whole day to celebrate you. | کەمێک خۆشەویستی. کەمێک درەوشانەوە. / ڕۆژێکی تەواو بۆ ئاهەنگگێڕان بە تۆ. | هندەک ڤیان. هندەک بریسک. / ڕۆژەکا تمام بۆ ئاهەنگگێڕانا تە. |
| 104 | #21 Floral Surprise: `replay` | إعادة المفاجأة | Watch the surprise again | سوپرایزەکە دووبارە ببینە | سوپرایزێ دووبارە ببینە |
| 105 | #21 Floral Surprise: `posterLabel` | مفاجأة عيد ميلاد إلى {name} | A birthday surprise for {name} | سوپرایزێکی ڕۆژی لەدایکبوون بۆ {name} | سوپرایزەکا ڕۆژا ژدایکبوونێ بۆ {name} |
| 106 | #22 Blush Floral: `hintTap` | اضغط للفتح | Tap to open | دەست بنێ بۆ کردنەوە | دەستێ بدە بۆ ڤەکرنێ |
| 107 | #22 Blush Floral: `posterEyebrow` | أنتم مدعوّون إلى | You are invited to | بانگهێشتن بۆ | هوین داخوازکرینە بۆ |
| 108 | #22 Blush Floral: `posterName` | {name} | {name}’s | {name} | {name} |
| 109 | #22 Blush Floral: `posterParty` | حفلة عيد الميلاد | Party | ئاهەنگی ڕۆژی لەدایکبوون | ئاهەنگا ڕۆژا ژدایکبوونێ |
| 110 | #22 Blush Floral: `posterSoon` | احفظوا الموعد | Save the date | ڕێکەوتەکە بپارێزن | ڕێکەفتێ بپارێزن |
| 111 | #22 Blush Floral: `more` | الاحتفال | The celebration | ئاهەنگەکە | ئاهەنگ |
| 112 | #22 Blush Floral: `invited` | أنتم مدعوّون | You’re invited | بانگهێشتکراون | هوین داخوازکرینە |
| 113 | #22 Blush Floral: `introTitle` | احتفالٌ صغير. | A little celebration. | ئاهەنگێکی بچووک. | ئاهەنگەکا بچووک. |
| 114 | #22 Blush Floral: `introEm` | في كامل تفتّحه. | In full bloom. | لە ئەوپەڕی گوڵکردندا. | د گەشبوونا خۆ یا تمام دا. |
| 115 | #22 Blush Floral: `introCopy` | عامٌ آخر نجتمع فيه ونتمنّى أمنية، / ونملأ المساء بذكرياتٍ جميلة. | Another year to gather, make a wish, / and fill the evening with lovely memories. | ساڵێکی تر بۆ کۆبوونەوە و خواستنی ئاواتێک، / و پڕکردنی ئێوارەکە بە یادەوەریی جوان. | ساڵەکا دی بۆ کۆمبوونێ و خواستنا هیڤیەکێ، / و تژیکرنا ئێڤارێ ب بیرهاتنێن جوان. |
| 116 | #22 Blush Floral: `introSign` | تعالوا احتفلوا مع {name}. | Come celebrate with {name}. | وەرن لەگەڵ {name} ئاهەنگ بگێڕن. | وەرن دگەل {name} ئاهەنگێ بگێڕن. |
| 117 | #22 Blush Floral: `occasionNo` | ٠١ / المناسبة | 01 / The occasion | ٠١ / بۆنەکە | ٠١ / بۆنە |
| 118 | #22 Blush Floral: `detailsTitle` | كلّ التفاصيل | All the | هەموو | هەمی |
| 119 | #22 Blush Floral: `detailsEm` | الجميلة. | lovely details. | وردەکارییە جوانەکان. | هوویرکاریێن جوان. |
| 120 | #22 Blush Floral: `thePlace` | المكان | The place | شوێن | جه |
| 121 | #22 Blush Floral: `gathering` | لقاءٌ لعيد الميلاد / مع أحبّ الناس إلينا. | A birthday gathering / with our favourite people. | کۆبوونەوەیەکی ڕۆژی لەدایکبوون / لەگەڵ خۆشەویستترین کەسەکانمان. | کۆمبوونەکا ڕۆژا ژدایکبوونێ / دگەل خۆشتڤیترین کەسێن مە. |
| 122 | #22 Blush Floral: `untilWe` | حتى نحتفل | Until we celebrate | تا ئاهەنگ دەگێڕین | هەتا ئاهەنگێ دگێڕین |
| 123 | #22 Blush Floral: `soonTitle` | شيءٌ جميل | Something lovely | شتێکی جوان | تشتەکێ جوان |
| 124 | #22 Blush Floral: `soonEm` | في الطريق. | is on the way. | لە ڕێگادایە. | ل ڕێکێ یە. |
| 125 | #22 Blush Floral: `wishCaption` | أمنيةٌ لكلّ شمعة | A wish for every candle | ئاواتێک بۆ هەر مۆمێک | هیڤیەک بۆ هەر مۆمەکێ |
| 126 | #22 Blush Floral: `wishEyebrow` | زهورٌ وشموعٌ وصحبةٌ طيبة | Flowers, candles & good company | گوڵ و مۆم و هاوڕێیەتیی خۆش | گول و مۆم و هەڤالینیا خۆش |
| 127 | #22 Blush Floral: `wishTitle` | أحضِروا قليلاً من الفرح. | Bring a little joy. | کەمێک خۆشی لەگەڵ خۆتان بهێنن. | هندەک دلخۆشیێ دگەل خۆ بینن. |
| 128 | #22 Blush Floral: `wishEm` | سنحتفظ لكم بقطعة. | We’ll save you a slice. | پارچەیەک کێکتان بۆ هەڵدەگرین. | دێ پارچەکا کێکێ بۆ هەوە هەلگرین. |
| 129 | #22 Blush Floral: `wishCopy` | لحظةٌ لأمنيات عيد الميلاد، ونخبٌ للعام القادم، وللناس الذين يجعلون كلّ احتفالٍ أحلى. | A moment for birthday wishes, a toast to the year ahead, and the people who make every celebration sweeter. | ساتێک بۆ ئاواتەکانی ڕۆژی لەدایکبوون، بەرزکردنەوەی پەرداخێک بۆ ساڵی داهاتوو، و ئەو کەسانەی هەموو ئاهەنگێک شیرینتر دەکەن. | دەمەک بۆ هیڤیێن ڕۆژا ژدایکبوونێ، بلندکرنا پەرداخەکێ بۆ ساڵا بهێت، و ئەو کەسێن هەمی ئاهەنگان شرینتر دکەن. |
| 130 | #22 Blush Floral: `wishLink` | كونوا جزءاً من الاحتفال | Be part of the celebration | ببنە بەشێک لە ئاهەنگەکە | ببنە پشکەک ژ ئاهەنگێ |
| 131 | #22 Blush Floral: `photo1` | لحظةٌ صغيرة، وذكرى جميلة. | A little moment, a lovely memory. | ساتێکی بچووک، یادەوەرییەکی جوان. | دەمەکێ بچووک، بیرهاتنەکا جوان. |
| 132 | #22 Blush Floral: `photo2` | والكثير مما هو آتٍ. | And so many more to come. | و زۆری تریش لە ڕێگادایە. | و گەلەکێن دی ل ڕێکێ نە. |
| 133 | #22 Blush Floral: `noteEyebrow` | كلمةٌ صغيرة | A little note | چەند وشەیەک | چەند پەیڤەک |
| 134 | #22 Blush Floral: `noteDefault` | يسعدني أن نحتفل معاً. تعالوا للكعكة والشموع والصحبة الطيبة، فلن يكتمل اليوم من دونكم. | I would love to celebrate with you. Come for cake, candles and good company — it wouldn’t be the same without you. | زۆر دڵخۆش دەبم ئەگەر پێکەوە ئاهەنگ بگێڕین. وەرن بۆ کێک و مۆم و هاوڕێیەتیی خۆش، بەبێ ئێوە ڕۆژەکە تەواو نابێت. | دێ گەلەک دلخۆش بم ئەگەر پێکڤە ئاهەنگێ بگێڕین. وەرن بۆ کێک و مۆم و هەڤالینیا خۆش، بێ هەوە ڕۆژ تمام نابیت. |
| 135 | #22 Blush Floral: `replyEyebrow` | ردٌّ صغير | A little note back | وەڵامێکی بچووک | بەرسڤەکا بچووک |
| 136 | #22 Blush Floral: `replyTitle` | هل ستنضمّون | Will you | ئایا دێنە | ئەرێ هوین دێ |
| 137 | #22 Blush Floral: `replyEm` | إلينا؟ | join us? | لامان؟ | ئێنە نک مە؟ |
| 138 | #22 Blush Floral: `replyCopy` | حضوركم يجعل كلّ شيءٍ أجمل. | Your presence would make it all the lovelier. | ئامادەبوونتان هەموو شتێک جوانتر دەکات. | ئامادەبوونا هەوە هەمی تشتان جوانتر دکەت. |
| 139 | #22 Blush Floral: `guestbook` | تهاني عيد الميلاد | Birthday wishes | پیرۆزباییەکانی ڕۆژی لەدایکبوون | پیرۆزباهیێن ڕۆژا ژدایکبوونێ |
| 140 | #22 Blush Floral: `footerEyebrow` | مع الحب | With love | بە خۆشەویستییەوە | ب ڤیان |
| 141 | #22 Blush Floral: `footerCopy` | إلى عامٍ جميلٍ آخر. | Here’s to another beautiful year. | بۆ ساڵێکی جوانی تر. | بۆ ساڵەکا جوان یا دی. |
| 142 | #22 Blush Floral: `replay` | شاهدوها من جديد | Watch it unfold again | دووبارە بیبینەوە | دووبارە ببینە |
| 143 | #22 Blush Floral: `posterLabel` | دعوة إلى حفلة عيد ميلاد {name} | An invitation to {name}’s birthday party | بانگهێشتنامە بۆ ئاهەنگی ڕۆژی لەدایکبوونی {name} | داخوازنامە بۆ ئاهەنگا ڕۆژا ژدایکبوونا {name} |
| 144 | #22 Blush Floral: photo label 1 | الصورة الأولى | First photo | وێنەی یەکەم | وێنێ ئێکێ |
| 145 | #22 Blush Floral: photo label 2 | الصورة الثانية | Second photo | وێنەی دووەم | وێنێ دوویێ |

## Batch 39 — coming or not beside each guest's message — ✅ AUTO-APPROVED (2026-10-27, owner checks in Admin → Translations)

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | Keepsake, beside the guest's name | حضور | Coming | ئامادە دەبێت | دێ ئامادە بیت |
| 2 | Keepsake, beside the guest's name | اعتذار | Not coming | ئامادە نابێت | ئامادە نابیت |
| 3 | Receipt: list of replies (keep `{count}`) | من ردّ ({count}) | Who replied ({count}) | کێ وەڵامی داوەتەوە ({count}) | کێ بەرسڤ دایە ({count}) |
| 4 | Receipt: a reply | سيحضر | Coming | ئامادە دەبێت | دێ ئامادە بیت |
| 5 | Receipt: a reply | لن يحضر | Not coming | ئامادە نابێت | ئامادە نابیت |

## Batch 40 — homepage designs row — ✅ AUTO-APPROVED (2026-10-27, owner checks in Admin → Translations)

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | Under the moving row of designs | اسحبوا لتتصفحوا التصاميم | Swipe to browse the designs | ڕایبکێشن بۆ بینینی دیزاینەکان | ڕابکێشن دا دیزاینان ببینن |

## Batch 41 — how many people a guest replies for — ✅ AUTO-APPROVED (2026-10-28, owner checks in Admin → Translations)

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | Guest form, under the name (`invitation.partySize`) | عدد الأشخاص | How many of you? | ژمارەی کەسەکان | هژمارا کەسان |
| 2 | Its − button, read out (`invitation.partyFewer`) | شخص أقل | One fewer | کەسێک کەمتر | کەسەک کێمتر |
| 3 | Its + button, read out (`invitation.partyMore`) | شخص إضافي | One more | کەسێک زیاتر | کەسەک پتر |
| 4 | Keepsake, after a guest's name when more than one (`invitation.guestParty`) | العدد {count} | {count} people | {count} کەس | {count} کەس |
| 5 | Couple's receipt, beside a reply (`receipt.replyParty`) | العدد {count} | {count} people | {count} کەس | {count} کەس |

## Batch 42 — a birthday's place is optional — ✅ AUTO-APPROVED (2026-10-28, owner checks in Admin → Translations)

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | Order form, the tick box before the place (`store.addPlace`) | إضافة مكان الحفل | Add the place of the celebration | زیادکردنی شوێنی ئاهەنگ | زێدەکرنا جهێ ئاهەنگێ |

## Batch 43 — birthday designs v2 (#19–#22), Cherry Confetti Party (#23), Pink Ribbon Party (#24), photo collages — ✅ AUTO-APPROVED (2026-10-28, owner checks in Admin → Translations)

The birthday designs' wording was rewritten to read naturally (owner request: «too robotic»), so v2 of #19–#22 lists
every line that changed. #23 and #24 are the own-party invitations of #19 and #20; their other lines are Blush Floral
v2's (rows above). The design lines live in each design's `copy.ts` (frozen once activated); the platform lines (the
photo collages) are in `src/i18n/messages`.

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #19 Cherry Confetti v2: `hintLine` | عندي لك مفاجأة صغيرة | A little surprise, just for you | سوپرایزێکی بچووکم بۆت هەیە | سوپرایزەکا بچووک بۆ تە هەیە |
| 2 | #19 Cherry Confetti v2: `hintTap` | اضغط لتفتحها | Tap to open | دەست بنێ بۆ کردنەوە | دەستێ بدە بۆ ڤەکرنێ |
| 3 | #19 Cherry Confetti v2: `posterEyebrow` | إلى أغلى الناس | A little surprise for | بۆ خۆشەویستترین کەس | بۆ خۆشتڤیترین کەسی |
| 4 | #19 Cherry Confetti v2: `posterDay` | يومك الحلو | Your special day | ڕۆژە شیرینەکەت | ڕۆژا تە یا شرین |
| 5 | #19 Cherry Confetti v2: `posterDress` | كل عام وأنت بخير | A day just for you | ساڵانێکی پڕ لە خۆشی | هەمی ساڵ تو ب خێر بی |
| 6 | #19 Cherry Confetti v2: `more` | وهذه ليست كل المفاجأة | A little more birthday magic | سوپرایزەکە هێشتا تەواو نەبووە | سوپرایز هێشتا ب دوماهی نەهاتیە |
| 7 | #19 Cherry Confetti v2: `justForYou` | خصيصاً لك | Just for you | تایبەت بۆ تۆ | تایبەت بۆ تە |
| 8 | #19 Cherry Confetti v2: `introCopy` | أتمنى أن تكون سنتك الجديدة مليئة بالضحك والمفاجآت الحلوة، / وأن تحمل لك كل ما تتمناه. | Here’s to laughter that lasts, sweet surprises, / and a year with a little more magic. | هیوادارم ساڵە نوێیەکەت پڕ بێت لە پێکەنین و سوپرایزی شیرین، / و هەموو ئەوەی ئاواتی پێ دەخوازیت بۆت بهێنێت. | هیڤیدارم ساڵا تە یا نوو تژی کەنی و سوپرایزێن شرین بیت، / و هەمی ئەوێ تو دخوازی بۆ تە بینیت. |
| 9 | #19 Cherry Confetti v2: `introSign` | وكل عام وأنت بألف خير. | Happy, happy birthday. | هەزار ساڵی تر بە خۆشی. | هەزار ساڵێن دی ب خێر. |
| 10 | #19 Cherry Confetti v2: `wishEyebrow` | لحظة الأمنية | A small birthday ritual | ساتی ئاوات | دەمێ هیڤیێ |
| 11 | #19 Cherry Confetti v2: `wishTitle` | لحظة هادئة… | Close your eyes. | ساتێکی ئارام… | دەمەکێ ئارام… |
| 12 | #19 Cherry Confetti v2: `wishTitleEm` | وأمنية من القلب. | Make a wish. | و ئاواتێک لە دڵەوە. | و هیڤیەک ژ دلی. |
| 13 | #19 Cherry Confetti v2: `wishInstruction` | أمنية في القلب، / وشمعة تنتظر أن تُطفأ. | Keep a little wish to yourself, / then let the candlelight carry it. | ئاواتێک لە دڵدا، / و مۆمێک چاوەڕێی کوژاندنەوەیە. | هیڤیەک د دلی دا، / و مۆمەک ل هیڤیا ڤەمراندنێ. |
| 14 | #19 Cherry Confetti v2: `makeWish` | إطفاء الشمعة | Make a birthday wish | کوژاندنەوەی مۆمەکە | ڤەمراندنا مۆمێ |
| 15 | #19 Cherry Confetti v2: `wishMade` | وصلت الأمنية | A wish, just for you | ئاواتەکە گەیشت | هیڤی گەهشت |
| 16 | #19 Cherry Confetti v2: `wishMadeTitle` | إن شاء الله | May lovely things | بە هیوای خوا | ب هیڤیا خودێ |
| 17 | #19 Cherry Confetti v2: `wishMadeEm` | تتحقق كل أمنياتك. | find their way to you. | هەموو ئاواتەکانت دێنە دی. | هەمی هیڤیێن تە دێ ب جه هێن. |
| 18 | #19 Cherry Confetti v2: `wishMadeCopy` | سنة فيها مغامرات جديدة وراحة بال، / وأسباب كثيرة للابتسامة. | New adventures. Peaceful moments. / And so many reasons to smile. | ساڵێک پڕ لە سەرکێشیی نوێ و ئاسوودەیی، / و هۆکاری زۆر بۆ زەردەخەنە. | ساڵەک تژی سەربۆرێن نوو و ئارامی، / و گەلەک ئەگەرێن کەنیێ. |
| 19 | #19 Cherry Confetti v2: `relight` | أمنية ثانية؟ | One more little wish | ئاواتێکی تر؟ | هیڤیەکا دی؟ |
| 20 | #19 Cherry Confetti v2: `candle` | شمعة عيد الميلاد تنتظر الأمنية | A birthday candle, waiting for a wish | مۆمێکی ڕۆژی لەدایکبوون، چاوەڕێی ئاواتێکە | مۆمەکا ڕۆژا ژدایکبوونێ، ل هیڤیا هیڤیەکێ |
| 21 | #19 Cherry Confetti v2: `candleOut` | انطفأت الشمعة، والأمنية في الطريق. | The birthday candle is out. Your birthday wish is made. | مۆمەکە کوژایەوە. ئاواتەکەت خواسترا. | مۆم ڤەمری. هیڤیا تە هاتە خواستن. |
| 22 | #19 Cherry Confetti v2: `dayToCelebrate` | يوم الاحتفال | A day to celebrate | ڕۆژی ئاهەنگ | ڕۆژا ئاهەنگێ |
| 23 | #19 Cherry Confetti v2: `letterEyebrow` | لسنتك الجديدة | For the year ahead | بۆ ساڵە نوێیەکەت | بۆ ساڵا تە یا نوو |
| 24 | #19 Cherry Confetti v2: `letterTitle` | فرح أكثر، / وضحك أكثر، | More joy. / More wonder. | خۆشیی زیاتر، / پێکەنینی زیاتر، | دلخۆشیا پتر، / کەنیا پتر، |
| 25 | #19 Cherry Confetti v2: `letterTitleEm` | وكل ما يسعدك أكثر. | More of what you love. | و هەموو ئەوەی دڵخۆشت دەکات زیاتر. | و هەمی ئەوێ تە دلخۆش دکەت پتر. |
| 26 | #19 Cherry Confetti v2: `message` | أتمنى لك يوماً حلواً مثلك، مليئاً بالمفاجآت الجميلة والضحك وكل ما يسعدك. كل عام وأنت بخير. | Wishing you a day full of sweet surprises, happy moments, and all the things you love. | ڕۆژێکی شیرین وەک خۆتت بۆ دەخوازم، پڕ لە سوپرایزی جوان و پێکەنین و هەموو ئەوەی دڵخۆشت دەکات. ساڵانێکی پڕ لە خۆشی. | ڕۆژەکا شرین وەکی تە بۆ تە دخوازم، تژی سوپرایزێن جوان و کەنی و هەمی ئەوێ تە دلخۆش دکەت. هەمی ساڵ تو ب خێر بی. |
| 27 | #19 Cherry Confetti v2: `letterSign` | مع كل الحب. | With the warmest birthday wishes. | بە هەموو خۆشەویستییەوە. | ب هەمی ڤیانێ. |
| 28 | #19 Cherry Confetti v2: `footerCopy` | كل الحب لك اليوم وكل يوم، / وعقبال المية سنة. | A little love. A little sparkle. / A whole day to celebrate you. | هەموو خۆشەویستییەک بۆ تۆ ئەمڕۆ و هەموو ڕۆژێک، / و بە هیوای سەد ساڵی تر. | هەمی ڤیان بۆ تە ئەڤرۆ و هەمی ڕۆژان، / و ب هیڤیا سەد ساڵێن دی. |
| 29 | #19 Cherry Confetti v2: `replay` | المفاجأة من جديد | Watch the surprise again | سوپرایزەکە لە سەرەتاوە | سوپرایز ژ دەستپێکێ |
| 30 | #19 Cherry Confetti v2: `posterLabel` | مفاجأة عيد ميلاد لـ{name} | A birthday surprise for {name} | سوپرایزێکی ڕۆژی لەدایکبوون بۆ {name} | سوپرایزەکا ڕۆژا ژدایکبوونێ بۆ {name} |
| 31 | #19 Cherry Confetti v2: `memoriesEyebrow` | لحظات حلوة | Little moments | ساتە شیرینەکان | دەمێن شرین |
| 32 | #19 Cherry Confetti v2: `memoriesTitle` | من أحلى | Some of my favourite | هەندێک لە جوانترین | هندەک ژ جوانترین |
| 33 | #19 Cherry Confetti v2: `memoriesEm` | ذكرياتنا معاً. | memories with you. | یادگارییەکانمان پێکەوە. | بیرهاتنێن مە پێکڤە. |
| 34 | #19 Cherry Confetti v2: photo label 1 | الصورة الأولى | First photo | وێنەی یەکەم | وێنێ ئێکێ |
| 35 | #19 Cherry Confetti v2: photo label 2 | الصورة الثانية | Second photo | وێنەی دووەم | وێنێ دوویێ |
| 36 | #19 Cherry Confetti v2: photo label 3 | الصورة الثالثة | Third photo | وێنەی سێیەم | وێنێ سێیێ |
| 37 | #20 Pink Ribbon v2: `hintLine` | عندي لك مفاجأة صغيرة | A little surprise, just for you | سوپرایزێکی بچووکم بۆت هەیە | سوپرایزەکا بچووک بۆ تە هەیە |
| 38 | #20 Pink Ribbon v2: `hintTap` | اضغط لتفتحها | Tap to open | دەست بنێ بۆ کردنەوە | دەستێ بدە بۆ ڤەکرنێ |
| 39 | #20 Pink Ribbon v2: `posterDay` | يومك الحلو | Your special day | ڕۆژە شیرینەکەت | ڕۆژا تە یا شرین |
| 40 | #20 Pink Ribbon v2: `posterDress` | بكل الحب، لك أنت | With love, just for you | بە خۆشەویستییەوە، تەنها بۆ تۆ | ب ڤیان، بتنێ بۆ تە |
| 41 | #20 Pink Ribbon v2: `more` | وهذه ليست كل المفاجأة | A little more birthday magic | سوپرایزەکە هێشتا تەواو نەبووە | سوپرایز هێشتا ب دوماهی نەهاتیە |
| 42 | #20 Pink Ribbon v2: `justForYou` | خصيصاً لك | Just for you | تایبەت بۆ تۆ | تایبەت بۆ تە |
| 43 | #20 Pink Ribbon v2: `introCopy` | أتمنى أن تكون سنتك الجديدة مليئة بالضحك والمفاجآت الحلوة، / وأن تحمل لك كل ما تتمناه. | Here’s to laughter that lasts, sweet surprises, / and a year with a little more magic. | هیوادارم ساڵە نوێیەکەت پڕ بێت لە پێکەنین و سوپرایزی شیرین، / و هەموو ئەوەی ئاواتی پێ دەخوازیت بۆت بهێنێت. | هیڤیدارم ساڵا تە یا نوو تژی کەنی و سوپرایزێن شرین بیت، / و هەمی ئەوێ تو دخوازی بۆ تە بینیت. |
| 44 | #20 Pink Ribbon v2: `introSign` | وكل عام وأنت بألف خير. | Happy, happy birthday. | هەزار ساڵی تر بە خۆشی. | هەزار ساڵێن دی ب خێر. |
| 45 | #20 Pink Ribbon v2: `wishEyebrow` | لحظة الأمنية | A small birthday ritual | ساتی ئاوات | دەمێ هیڤیێ |
| 46 | #20 Pink Ribbon v2: `wishTitle` | لحظة هادئة… | Close your eyes. | ساتێکی ئارام… | دەمەکێ ئارام… |
| 47 | #20 Pink Ribbon v2: `wishTitleEm` | وأمنية من القلب. | Make a wish. | و ئاواتێک لە دڵەوە. | و هیڤیەک ژ دلی. |
| 48 | #20 Pink Ribbon v2: `wishInstruction` | أمنية في القلب، / وشمعة تنتظر أن تُطفأ. | Keep a little wish to yourself, / then let the candlelight carry it. | ئاواتێک لە دڵدا، / و مۆمێک چاوەڕێی کوژاندنەوەیە. | هیڤیەک د دلی دا، / و مۆمەک ل هیڤیا ڤەمراندنێ. |
| 49 | #20 Pink Ribbon v2: `makeWish` | إطفاء الشمعة | Make a birthday wish | کوژاندنەوەی مۆمەکە | ڤەمراندنا مۆمێ |
| 50 | #20 Pink Ribbon v2: `wishMade` | وصلت الأمنية | A wish, just for you | ئاواتەکە گەیشت | هیڤی گەهشت |
| 51 | #20 Pink Ribbon v2: `wishMadeTitle` | إن شاء الله | May lovely things | بە هیوای خوا | ب هیڤیا خودێ |
| 52 | #20 Pink Ribbon v2: `wishMadeEm` | تتحقق كل أمنياتك. | find their way to you. | هەموو ئاواتەکانت دێنە دی. | هەمی هیڤیێن تە دێ ب جه هێن. |
| 53 | #20 Pink Ribbon v2: `wishMadeCopy` | سنة فيها مغامرات جديدة وراحة بال، / وأسباب كثيرة للابتسامة. | New adventures. Peaceful moments. / And so many reasons to smile. | ساڵێک پڕ لە سەرکێشیی نوێ و ئاسوودەیی، / و هۆکاری زۆر بۆ زەردەخەنە. | ساڵەک تژی سەربۆرێن نوو و ئارامی، / و گەلەک ئەگەرێن کەنیێ. |
| 54 | #20 Pink Ribbon v2: `relight` | أمنية ثانية؟ | One more little wish | ئاواتێکی تر؟ | هیڤیەکا دی؟ |
| 55 | #20 Pink Ribbon v2: `candle` | شمعة عيد الميلاد تنتظر الأمنية | A birthday candle, waiting for a wish | مۆمێکی ڕۆژی لەدایکبوون، چاوەڕێی ئاواتێکە | مۆمەکا ڕۆژا ژدایکبوونێ، ل هیڤیا هیڤیەکێ |
| 56 | #20 Pink Ribbon v2: `candleOut` | انطفأت الشمعة، والأمنية في الطريق. | The birthday candle is out. Your birthday wish is made. | مۆمەکە کوژایەوە. ئاواتەکەت خواسترا. | مۆم ڤەمری. هیڤیا تە هاتە خواستن. |
| 57 | #20 Pink Ribbon v2: `dayToCelebrate` | يوم الاحتفال | A day to celebrate | ڕۆژی ئاهەنگ | ڕۆژا ئاهەنگێ |
| 58 | #20 Pink Ribbon v2: `letterEyebrow` | لسنتك الجديدة | For the year ahead | بۆ ساڵە نوێیەکەت | بۆ ساڵا تە یا نوو |
| 59 | #20 Pink Ribbon v2: `letterTitle` | فرح أكثر، / وضحك أكثر، | More joy. / More wonder. | خۆشیی زیاتر، / پێکەنینی زیاتر، | دلخۆشیا پتر، / کەنیا پتر، |
| 60 | #20 Pink Ribbon v2: `letterTitleEm` | وكل ما يسعدك أكثر. | More of what you love. | و هەموو ئەوەی دڵخۆشت دەکات زیاتر. | و هەمی ئەوێ تە دلخۆش دکەت پتر. |
| 61 | #20 Pink Ribbon v2: `message` | أتمنى لك يوماً حلواً مثلك، مليئاً بالمفاجآت الجميلة والضحك وكل ما يسعدك. كل عام وأنت بخير. | Wishing you a day full of sweet surprises, happy moments, and all the things you love. | ڕۆژێکی شیرین وەک خۆتت بۆ دەخوازم، پڕ لە سوپرایزی جوان و پێکەنین و هەموو ئەوەی دڵخۆشت دەکات. ساڵانێکی پڕ لە خۆشی. | ڕۆژەکا شرین وەکی تە بۆ تە دخوازم، تژی سوپرایزێن جوان و کەنی و هەمی ئەوێ تە دلخۆش دکەت. هەمی ساڵ تو ب خێر بی. |
| 62 | #20 Pink Ribbon v2: `letterSign` | مع كل الحب. | With the warmest birthday wishes. | بە هەموو خۆشەویستییەوە. | ب هەمی ڤیانێ. |
| 63 | #20 Pink Ribbon v2: `footerCopy` | كل الحب لك اليوم وكل يوم، / وعقبال المية سنة. | A little love. A little sparkle. / A whole day to celebrate you. | هەموو خۆشەویستییەک بۆ تۆ ئەمڕۆ و هەموو ڕۆژێک، / و بە هیوای سەد ساڵی تر. | هەمی ڤیان بۆ تە ئەڤرۆ و هەمی ڕۆژان، / و ب هیڤیا سەد ساڵێن دی. |
| 64 | #20 Pink Ribbon v2: `replay` | المفاجأة من جديد | Watch the surprise again | سوپرایزەکە لە سەرەتاوە | سوپرایز ژ دەستپێکێ |
| 65 | #20 Pink Ribbon v2: `posterLabel` | مفاجأة عيد ميلاد لـ{name} | A birthday surprise for {name} | سوپرایزێکی ڕۆژی لەدایکبوون بۆ {name} | سوپرایزەکا ڕۆژا ژدایکبوونێ بۆ {name} |
| 66 | #20 Pink Ribbon v2: `posterHappy` | عيد ميلاد سعيد | Happy Birthday | ڕۆژی لەدایکبوونت پیرۆز | ڕۆژا ژدایکبوونا تە پیرۆز |
| 67 | #20 Pink Ribbon v2: `memoriesEyebrow` | لحظات حلوة | Little moments | ساتە شیرینەکان | دەمێن شرین |
| 68 | #20 Pink Ribbon v2: `memoriesTitle` | من أحلى | Some of my favourite | هەندێک لە جوانترین | هندەک ژ جوانترین |
| 69 | #20 Pink Ribbon v2: `memoriesEm` | ذكرياتنا معاً. | memories with you. | یادگارییەکانمان پێکەوە. | بیرهاتنێن مە پێکڤە. |
| 70 | #20 Pink Ribbon v2: photo label 1 | الصورة الأولى | First photo | وێنەی یەکەم | وێنێ ئێکێ |
| 71 | #20 Pink Ribbon v2: photo label 2 | الصورة الثانية | Second photo | وێنەی دووەم | وێنێ دوویێ |
| 72 | #20 Pink Ribbon v2: photo label 3 | الصورة الثالثة | Third photo | وێنەی سێیەم | وێنێ سێیێ |
| 73 | #21 Floral Surprise v2: `hintLine` | عندي لك مفاجأة صغيرة | A little surprise, just for you | سوپرایزێکی بچووکم بۆت هەیە | سوپرایزەکا بچووک بۆ تە هەیە |
| 74 | #21 Floral Surprise v2: `hintTap` | اضغط لتفتحها | Tap to open | دەست بنێ بۆ کردنەوە | دەستێ بدە بۆ ڤەکرنێ |
| 75 | #21 Floral Surprise v2: `posterParty` | مع كل الحب | With love | بە هەموو خۆشەویستییەوە | ب هەمی ڤیانێ |
| 76 | #21 Floral Surprise v2: `posterDay` | يومك الحلو | Your special day | ڕۆژە شیرینەکەت | ڕۆژا تە یا شرین |
| 77 | #21 Floral Surprise v2: `posterDress` | كل عام وأنت بخير | A day just for you | ساڵانێکی پڕ لە خۆشی | هەمی ساڵ تو ب خێر بی |
| 78 | #21 Floral Surprise v2: `more` | وهذه ليست كل المفاجأة | A little more birthday magic | سوپرایزەکە هێشتا تەواو نەبووە | سوپرایز هێشتا ب دوماهی نەهاتیە |
| 79 | #21 Floral Surprise v2: `justForYou` | خصيصاً لك | Just for you | تایبەت بۆ تۆ | تایبەت بۆ تە |
| 80 | #21 Floral Surprise v2: `introCopy` | أتمنى أن تكون سنتك الجديدة مليئة بالضحك والمفاجآت الحلوة، / وأن تحمل لك كل ما تتمناه. | Here’s to laughter that lasts, sweet surprises, / and a year with a little more magic. | هیوادارم ساڵە نوێیەکەت پڕ بێت لە پێکەنین و سوپرایزی شیرین، / و هەموو ئەوەی ئاواتی پێ دەخوازیت بۆت بهێنێت. | هیڤیدارم ساڵا تە یا نوو تژی کەنی و سوپرایزێن شرین بیت، / و هەمی ئەوێ تو دخوازی بۆ تە بینیت. |
| 81 | #21 Floral Surprise v2: `introSign` | وكل عام وأنت بألف خير. | Happy, happy birthday. | هەزار ساڵی تر بە خۆشی. | هەزار ساڵێن دی ب خێر. |
| 82 | #21 Floral Surprise v2: `wishEyebrow` | لحظة الأمنية | A small birthday ritual | ساتی ئاوات | دەمێ هیڤیێ |
| 83 | #21 Floral Surprise v2: `wishTitle` | لحظة هادئة… | Close your eyes. | ساتێکی ئارام… | دەمەکێ ئارام… |
| 84 | #21 Floral Surprise v2: `wishTitleEm` | وأمنية من القلب. | Make a wish. | و ئاواتێک لە دڵەوە. | و هیڤیەک ژ دلی. |
| 85 | #21 Floral Surprise v2: `wishInstruction` | أمنية في القلب، / وشمعة تنتظر أن تُطفأ. | Keep a little wish to yourself, / then let the candlelight carry it. | ئاواتێک لە دڵدا، / و مۆمێک چاوەڕێی کوژاندنەوەیە. | هیڤیەک د دلی دا، / و مۆمەک ل هیڤیا ڤەمراندنێ. |
| 86 | #21 Floral Surprise v2: `makeWish` | إطفاء الشمعة | Make a birthday wish | کوژاندنەوەی مۆمەکە | ڤەمراندنا مۆمێ |
| 87 | #21 Floral Surprise v2: `wishMade` | وصلت الأمنية | A wish, just for you | ئاواتەکە گەیشت | هیڤی گەهشت |
| 88 | #21 Floral Surprise v2: `wishMadeTitle` | إن شاء الله | May lovely things | بە هیوای خوا | ب هیڤیا خودێ |
| 89 | #21 Floral Surprise v2: `wishMadeEm` | تتحقق كل أمنياتك. | find their way to you. | هەموو ئاواتەکانت دێنە دی. | هەمی هیڤیێن تە دێ ب جه هێن. |
| 90 | #21 Floral Surprise v2: `wishMadeCopy` | سنة فيها مغامرات جديدة وراحة بال، / وأسباب كثيرة للابتسامة. | New adventures. Peaceful moments. / And so many reasons to smile. | ساڵێک پڕ لە سەرکێشیی نوێ و ئاسوودەیی، / و هۆکاری زۆر بۆ زەردەخەنە. | ساڵەک تژی سەربۆرێن نوو و ئارامی، / و گەلەک ئەگەرێن کەنیێ. |
| 91 | #21 Floral Surprise v2: `relight` | أمنية ثانية؟ | One more little wish | ئاواتێکی تر؟ | هیڤیەکا دی؟ |
| 92 | #21 Floral Surprise v2: `candle` | شمعة عيد الميلاد تنتظر الأمنية | A birthday candle, waiting for a wish | مۆمێکی ڕۆژی لەدایکبوون، چاوەڕێی ئاواتێکە | مۆمەکا ڕۆژا ژدایکبوونێ، ل هیڤیا هیڤیەکێ |
| 93 | #21 Floral Surprise v2: `candleOut` | انطفأت الشمعة، والأمنية في الطريق. | The birthday candle is out. Your birthday wish is made. | مۆمەکە کوژایەوە. ئاواتەکەت خواسترا. | مۆم ڤەمری. هیڤیا تە هاتە خواستن. |
| 94 | #21 Floral Surprise v2: `dayToCelebrate` | يوم الاحتفال | A day to celebrate | ڕۆژی ئاهەنگ | ڕۆژا ئاهەنگێ |
| 95 | #21 Floral Surprise v2: `letterEyebrow` | لسنتك الجديدة | For the year ahead | بۆ ساڵە نوێیەکەت | بۆ ساڵا تە یا نوو |
| 96 | #21 Floral Surprise v2: `letterTitle` | فرح أكثر، / وضحك أكثر، | More joy. / More wonder. | خۆشیی زیاتر، / پێکەنینی زیاتر، | دلخۆشیا پتر، / کەنیا پتر، |
| 97 | #21 Floral Surprise v2: `letterTitleEm` | وكل ما يسعدك أكثر. | More of what you love. | و هەموو ئەوەی دڵخۆشت دەکات زیاتر. | و هەمی ئەوێ تە دلخۆش دکەت پتر. |
| 98 | #21 Floral Surprise v2: `message` | أتمنى لك عيد ميلاد جميلاً مثل باقة ورد، حلواً مثل أول قطعة من الكيكة، ومليئاً بلحظات لا تُنسى. | Wishing you a birthday as lovely as a bouquet, as sweet as the first slice of cake, and full of moments you’ll want to keep. | ڕۆژی لەدایکبوونێکی جوان وەک چەپکە گوڵێکت بۆ دەخوازم، شیرین وەک یەکەم پارچەی کێک، و پڕ لە ساتی لەبیرنەکراو. | ڕۆژا ژدایکبوونەکا جوان وەکی چەپکە گولەکێ بۆ تە دخوازم، شرین وەکی ئێکەمین پارچا کێکێ، و تژی دەمێن ژبیرنەبوویی. |
| 99 | #21 Floral Surprise v2: `letterSign` | مع كل الحب. | With the warmest birthday wishes. | بە هەموو خۆشەویستییەوە. | ب هەمی ڤیانێ. |
| 100 | #21 Floral Surprise v2: `footerCopy` | كل الحب لك اليوم وكل يوم، / وعقبال المية سنة. | A little love. A little sparkle. / A whole day to celebrate you. | هەموو خۆشەویستییەک بۆ تۆ ئەمڕۆ و هەموو ڕۆژێک، / و بە هیوای سەد ساڵی تر. | هەمی ڤیان بۆ تە ئەڤرۆ و هەمی ڕۆژان، / و ب هیڤیا سەد ساڵێن دی. |
| 101 | #21 Floral Surprise v2: `replay` | المفاجأة من جديد | Watch the surprise again | سوپرایزەکە لە سەرەتاوە | سوپرایز ژ دەستپێکێ |
| 102 | #21 Floral Surprise v2: `posterLabel` | مفاجأة عيد ميلاد لـ{name} | A birthday surprise for {name} | سوپرایزێکی ڕۆژی لەدایکبوون بۆ {name} | سوپرایزەکا ڕۆژا ژدایکبوونێ بۆ {name} |
| 103 | #21 Floral Surprise v2: `posterHappy` | عيد ميلاد سعيد | Happy Birthday | ڕۆژی لەدایکبوونت پیرۆز | ڕۆژا ژدایکبوونا تە پیرۆز |
| 104 | #21 Floral Surprise v2: `memoriesEyebrow` | لحظات حلوة | Little moments | ساتە شیرینەکان | دەمێن شرین |
| 105 | #21 Floral Surprise v2: `memoriesTitle` | من أحلى | Some of my favourite | هەندێک لە جوانترین | هندەک ژ جوانترین |
| 106 | #21 Floral Surprise v2: `memoriesEm` | ذكرياتنا معاً. | memories with you. | یادگارییەکانمان پێکەوە. | بیرهاتنێن مە پێکڤە. |
| 107 | #21 Floral Surprise v2: photo label 1 | الصورة الأولى | First photo | وێنەی یەکەم | وێنێ ئێکێ |
| 108 | #21 Floral Surprise v2: photo label 2 | الصورة الثانية | Second photo | وێنەی دووەم | وێنێ دوویێ |
| 109 | #21 Floral Surprise v2: photo label 3 | الصورة الثالثة | Third photo | وێنەی سێیەم | وێنێ سێیێ |
| 110 | #22 Blush Floral v2: `hintTap` | اضغط لفتح الدعوة | Tap to open | دەست بنێ بۆ کردنەوەی بانگهێشتنامەکە | دەستێ بدە بۆ ڤەکرنا داخوازنامێ |
| 111 | #22 Blush Floral v2: `posterEyebrow` | يسعدنا دعوتكم إلى | You are invited to | بە خۆشحاڵییەوە بانگهێشتتان دەکەین بۆ | ب دلخۆشی ڤە داخوازا هەوە دکەین بۆ |
| 112 | #22 Blush Floral v2: `posterName` |  | {name}’s |  |  |
| 113 | #22 Blush Floral v2: `posterParty` | {name} | Party | {name} | {name} |
| 114 | #22 Blush Floral v2: `more` | تفاصيل الحفلة | The celebration | وردەکارییەکانی ئاهەنگ | هوویرکاریێن ئاهەنگێ |
| 115 | #22 Blush Floral v2: `invited` | دعوة خاصة | You’re invited | بانگهێشتنێکی تایبەت | داخوازەکا تایبەت |
| 116 | #22 Blush Floral v2: `introTitle` | حفلة صغيرة، | A little celebration. | ئاهەنگێکی بچووک، | ئاهەنگەکا بچووک، |
| 117 | #22 Blush Floral v2: `introEm` | وفرحتها تكتمل بكم. | In full bloom. | و خۆشییەکەی بە ئێوە تەواو دەبێت. | و دلخۆشیا وێ ب هەوە تمام دبیت. |
| 118 | #22 Blush Floral v2: `introCopy` | سنة جديدة من العمر، / ونحب أن نحتفل بها معكم. | Another year to gather, make a wish, / and fill the evening with lovely memories. | ساڵێکی نوێی تەمەن، / و حەز دەکەین پێکەوە ئاهەنگی بۆ بگێڕین. | ساڵەکا نوو یا ژیانێ، / و دخوازین پێکڤە ئاهەنگێ بۆ بگێڕین. |
| 119 | #22 Blush Floral v2: `introSign` | بانتظاركم لنحتفل مع {name}. | Come celebrate with {name}. | چاوەڕێتانین بۆ ئاهەنگ لەگەڵ {name}. | ل هیڤیا هەوە نە بۆ ئاهەنگێ دگەل {name}. |
| 120 | #22 Blush Floral v2: `detailsTitle` | موعدنا | All the | کات | دەم |
| 121 | #22 Blush Floral v2: `detailsEm` | ومكان اللقاء. | lovely details. | و شوێنی دیدار. | و جهێ دیتنێ. |
| 122 | #22 Blush Floral v2: `gathering` | نجتمع مع الأحبة / ونحتفل معاً. | A birthday gathering / with our favourite people. | لەگەڵ خۆشەویستان کۆدەبینەوە / و پێکەوە ئاهەنگ دەگێڕین. | دگەل خۆشتڤیان کۆم دبین / و پێکڤە ئاهەنگێ دگێڕین. |
| 123 | #22 Blush Floral v2: `untilWe` | باقي على الحفلة | Until we celebrate | ماوە بۆ ئاهەنگ | مایە بۆ ئاهەنگێ |
| 124 | #22 Blush Floral v2: `soonTitle` | العدّ التنازلي | Something lovely | ژماردنی پێچەوانە | ژمارتنا بەرەڤاژی |
| 125 | #22 Blush Floral v2: `soonEm` | بدأ! | is on the way. | دەستی پێکرد! | دەست پێکر! |
| 126 | #22 Blush Floral v2: `wishCaption` | لكل شمعة أمنية | A wish for every candle | بۆ هەر مۆمێک ئاواتێک | بۆ هەر مۆمەکێ هیڤیەک |
| 127 | #22 Blush Floral v2: `wishEyebrow` | ورد وشموع وأحلى صحبة | Flowers, candles & good company | گوڵ و مۆم و خۆشترین هاوڕێیەتی | گول و مۆم و خۆشترین هەڤالینی |
| 128 | #22 Blush Floral v2: `wishTitle` | أحضروا معكم الفرحة، | Bring a little joy. | خۆشی لەگەڵ خۆتان بهێنن، | دلخۆشیێ دگەل خۆ بینن، |
| 129 | #22 Blush Floral v2: `wishEm` | والكيكة علينا! | We’ll save you a slice. | کێکەکە لەسەر ئێمە! | کێک ل سەر مە! |
| 130 | #22 Blush Floral v2: `wishCopy` | نطفئ الشموع، ونتمنّى الأماني، ونحتفل بسنة جديدة مع أحلى الناس. | A moment for birthday wishes, a toast to the year ahead, and the people who make every celebration sweeter. | مۆمەکان دەکوژێنینەوە، ئاوات دەخوازین، و ساڵێکی نوێ لەگەڵ خۆشترین کەسەکان ئاهەنگ دەگێڕین. | مۆمان ڤەدمرینین، هیڤیان دخوازین، و ساڵەکا نوو دگەل خۆشترین کەسان ئاهەنگێ دگێڕین. |
| 131 | #22 Blush Floral v2: `wishLink` | أكّدوا حضوركم | Be part of the celebration | هاتنتان پشتڕاست بکەنەوە | هاتنا خۆ پشتڕاست بکەن |
| 132 | #22 Blush Floral v2: `photo1` | ذكرى حلوة | A little moment, a lovely memory. | یادگارییەکی شیرین | بیرهاتنەکا شرین |
| 133 | #22 Blush Floral v2: `photo2` | والأجمل لم يأتِ بعد. | And so many more to come. | و جوانترینیان هێشتا نەهاتووە. | و یا جوانتر هێشتا نەهاتیە. |
| 134 | #22 Blush Floral v2: `noteEyebrow` | كلمة من القلب | A little note | چەند وشەیەک لە دڵەوە | چەند پەیڤەک ژ دلی |
| 135 | #22 Blush Floral v2: `noteDefault` | وجودكم أجمل هدية. تعالوا نحتفل معاً بالكيكة والشموع والضحكات، فالحفلة لا تحلو من دونكم. | I would love to celebrate with you. Come for cake, candles and good company — it wouldn’t be the same without you. | بوونتان جوانترین دیارییە. وەرن با پێکەوە بە کێک و مۆم و پێکەنین ئاهەنگ بگێڕین، ئاهەنگەکە بەبێ ئێوە خۆش نابێت. | هەبوونا هەوە جوانترین دیاریە. وەرن بلا پێکڤە ب کێک و مۆم و کەنی ئاهەنگێ بگێڕین، ئاهەنگ بێ هەوە خۆش نابیت. |
| 136 | #22 Blush Floral v2: `replyEyebrow` | تأكيد الحضور | A little note back | پشتڕاستکردنەوەی هاتن | پشتڕاستکرنا هاتنێ |
| 137 | #22 Blush Floral v2: `replyTitle` | هل ستكونون | Will you | ئایا | ئەرێ هوین دێ |
| 138 | #22 Blush Floral v2: `replyEm` | معنا؟ | join us? | لەگەڵمان دەبن؟ | دگەل مە بن؟ |
| 139 | #22 Blush Floral v2: `replyCopy` | حضوركم يكمّل فرحتنا. | Your presence would make it all the lovelier. | ئامادەبوونتان خۆشییەکەمان تەواو دەکات. | ئامادەبوونا هەوە دلخۆشیا مە تمام دکەت. |
| 140 | #22 Blush Floral v2: `guestbook` | تهاني الأحبة | Birthday wishes | پیرۆزبایی خۆشەویستان | پیرۆزباهیێن خۆشتڤیان |
| 141 | #22 Blush Floral v2: `footerEyebrow` | مع كل الحب | With love | بە هەموو خۆشەویستییەوە | ب هەمی ڤیانێ |
| 142 | #22 Blush Floral v2: `footerCopy` | بانتظاركم. | Here’s to another beautiful year. | چاوەڕێتانین. | ل هیڤیا هەوە نە. |
| 143 | #22 Blush Floral v2: `replay` | الدعوة من جديد | Watch it unfold again | بانگهێشتنامەکە لە سەرەتاوە | داخوازنامە ژ دەستپێکێ |
| 144 | #22 Blush Floral v2: `posterTitle` | حفلة عيد ميلاد | Birthday | ئاهەنگی ڕۆژی لەدایکبوونی | ئاهەنگا ڕۆژا ژدایکبوونا |
| 145 | #23 design name | حفلة كونفيتي الكرز | Cherry Confetti Party | ئاهەنگی کۆنفێتی گێلاس | ئاهەنگا کۆنفێتی گێلاسێ |
| 146 | #23 Cherry Confetti Party: `hintLine` | دعوة خاصة لكم | You are invited | بانگهێشتنێکی تایبەت بۆ ئێوە | داخوازەکا تایبەت بۆ هەوە |
| 147 | #23 Cherry Confetti Party: `posterBig` | حفلة عيد ميلاد | {name}’s | ئاهەنگی ڕۆژی لەدایکبوونی | ئاهەنگا ڕۆژا ژدایکبوونا |
| 148 | #23 Cherry Confetti Party: `posterSmall` | {name} | Birthday Party | {name} | {name} |
| 149 | #24 design name | حفلة الشريطة الوردية | Pink Ribbon Party | ئاهەنگی پاپیۆنی پەمەیی | ئاهەنگا پاپیۆنا پەمبەیی |
| 150 | #24 Pink Ribbon Party: `posterName` | {name} | {name}’s party | {name} | {name} |
| 151 | #24 Pink Ribbon Party: `hintLine` | دعوة خاصة لكم | You are invited | بانگهێشتنێکی تایبەت بۆ ئێوە | داخوازەکا تایبەت بۆ هەوە |
| 152 | #24 Pink Ribbon Party: `posterHappy` | حفلة عيد ميلاد | Birthday | ئاهەنگی ڕۆژی لەدایکبوونی | ئاهەنگا ڕۆژا ژدایکبوونا |
| 153 | Platform: `admin.catalog.features.collage_polaroids` | كولاج صور: بوستر (٣ صور) | Photo collage: poster (3 photos) | کۆلاژی وێنە: پۆستەر (٣ وێنە) | کۆلاژا وێنەیان: پۆستەر (٣ وێنە) |
| 154 | Platform: `admin.catalog.features.collage_story` | كولاج صور: ستوري (٤ صور) | Photo collage: story (4 photos) | کۆلاژی وێنە: ستۆری (٤ وێنە) | کۆلاژا وێنەیان: ستۆری (٤ وێنە) |
| 155 | Platform: `admin.catalog.features.collage_wall` | كولاج صور: جدار صور (٩ صور) | Photo collage: photo wall (9 photos) | کۆلاژی وێنە: دیواری وێنە (٩ وێنە) | کۆلاژا وێنەیان: دیوارێ وێنەیان (٩ وێنە) |
| 156 | Platform: `store.features.collage_polaroids` | بوستر كولاج (A3) بثلاث من صوركم | A photo collage poster (A3) with three of your photos | پۆستەرێکی کۆلاژ (A3) بە سێ لە وێنەکانتان | پۆستەرەکێ کۆلاژێ (A3) ب سێ ژ وێنێن هەوە |
| 157 | Platform: `store.features.collage_story` | كولاج لستوري إنستغرام بأربع من صوركم | A photo collage for your Instagram story, with four of your photos | کۆلاژێک بۆ ستۆری ئینستاگرام بە چوار لە وێنەکانتان | کۆلاژەک بۆ ستۆریا ئینستاگرامێ ب چار ژ وێنێن هەوە |
| 158 | Platform: `store.features.collage_wall` | جدار صور بتسع من صوركم، جاهز للطباعة (4 × 6) | A photo wall collage with nine of your photos, ready to print (4 × 6) | دیوارێکی وێنە بە نۆ لە وێنەکانتان، ئامادە بۆ چاپ (4 × 6) | دیوارەکێ وێنەیان ب نەهـ ژ وێنێن هەوە، ئامادە بۆ چاپێ (4 × 6) |
| 159 | Platform: `store.extras.collagePolaroids` | بوستر الكولاج | Collage poster | پۆستەری کۆلاژ | پۆستەرێ کۆلاژێ |
| 160 | Platform: `store.extras.collageStory` | كولاج الستوري | Story collage | کۆلاژی ستۆری | کۆلاژا ستۆریێ |
| 161 | Platform: `store.extras.collageWall` | جدار الصور | Photo wall | دیواری وێنە | دیوارێ وێنەیان |
| 162 | Platform: `store.extras.downloadJpg` | صورة (JPG) | Picture (JPG) | وێنە (JPG) | وێنە (JPG) |
| 163 | Platform: `invitation.print.collage.headingTop` | عيد ميلاد | Happy | ڕۆژی لەدایکبوونت | ڕۆژا ژدایکبوونا تە |
| 164 | Platform: `invitation.print.collage.headingBottom` | سعيد | Birthday | پیرۆز | پیرۆز |
| 165 | Platform: `invitation.print.collage.kicker` | عيد ميلاد | HAPPY | ڕۆژی لەدایکبوونت | ڕۆژا ژدایکبوونا تە |
| 166 | Platform: `invitation.print.collage.title` | سعيد! | Birthday! | پیرۆز! | پیرۆز! |
| 167 | Platform: `invitation.print.collage.caption` | عيد ميلاد سعيد | HAPPY BIRTHDAY | ڕۆژی لەدایکبوونت پیرۆز | ڕۆژا ژدایکبوونا تە پیرۆز |
| 168 | Platform: `invitation.print.collage.wish` | أتمنى لك فرحاً لا ينتهي وسعادة حقيقية في كل يوم! | Wishing you endless joy and true happiness every single day! | خۆشییەکی بێ کۆتایی و بەختەوەرییەکی ڕاستەقینەت بۆ دەخوازم لە هەموو ڕۆژێکدا! | دلخۆشیەکا بێ دوماهی و بەختەوەریەکا ڕاستەقینە بۆ تە دخوازم د هەمی ڕۆژان دا! |
| 169 | Platform: `store.photos.collageHelp` | وتملأ صورُكم أيضاً كولاجات الصور بالترتيب نفسه. | They also fill your photo collages, in the same order. | هەمان وێنەکان بە هەمان ڕیز کۆلاژەکانی وێنەش پڕ دەکەنەوە. | هەمان وێنە ب هەمان ڕیزێ کۆلاژێن وێنەیان ژی پڕ دکەن. |

## Batch 44 — the birthday invitations' printed poster (#22, #23, #24) — ✅ AUTO-APPROVED (2026-10-28, owner checks in Admin → Translations)

The printed poster's name on the order form (manifest `print.shapes[].label`, feature `card_arch`).

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #22 Blush Floral v2, #23 Cherry Confetti Party, #24 Pink Ribbon Party: shape `arch-poster` | بوستر | Poster | پۆستەر | پۆستەر |

## Batch 45 — the customer's page after paying — ✅ AUTO-APPROVED (2026-10-29, owner checks in Admin → Translations)

The redesigned receipt page (`/r/…`): the header, the row of section chips and the shared-link picture.

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | Platform: `receipt.navLabel` | أقسام الصفحة | Page sections | بەشەکانی پەڕە | پشکێن پەرێ |
| 2 | Platform: `receipt.navInvitation` | الدعوة | Invitation | بانگهێشت | داخوازنامە |
| 3 | Platform: `receipt.navEdit` | التعديل | Edit | دەستکاری | دەستکاری |
| 4 | Platform: `receipt.navReplies` | الردود | Replies | وەڵامەکان | بەرسڤ |
| 5 | Platform: `receipt.navGuestbook` | الرسائل | Messages | نامەکان | نامە |
| 6 | Platform: `receipt.navFiles` | ملفات الطباعة | Print files | فایلەکانی چاپ | فایلێن چاپێ |
| 7 | Platform: `receipt.navExtras` | التصاميم | Designs | دیزاینەکان | دیزاین |
| 8 | Platform: `receipt.navDetails` | تفاصيل الطلب | Order details | وردەکاریی داواکاری | هویرگۆشیێن داخوازێ |
| 9 | Platform: `receipt.detailsTitle` | تفاصيل الطلب | Order details | وردەکاریی داواکاری | هویرگۆشیێن داخوازێ |
| 10 | Platform: `receipt.heroPaid` | كل ما يخص مناسبتك هنا: رابط الدعوة لضيوفك، والبطاقات للطباعة، والتعديل والردود. | Everything for your celebration is here: the invitation link for your guests, printable cards, edits and replies. | هەموو شتێکی بۆنەکەت لێرەیە: بەستەری بانگهێشت بۆ میوانەکانت، کارتەکانی چاپ، دەستکاری و وەڵامەکان. | هەمی تشتێن بۆنا تە ل ڤێرێنە: لینکا داخوازنامێ بۆ میڤانێن تە، کارتێن چاپێ، دەستکاری و بەرسڤ. |
| 11 | Platform: `receipt.heroPending` | طلبك محفوظ. بعد الدفع يصلك كل شيء هنا مباشرة. | Your order is saved. Once paid, everything arrives here straight away. | داواکارییەکەت پاشەکەوت کرا. دوای پارەدان هەموو شتێک یەکسەر لێرە دەگات. | داخوازا تە هاتە پاشەکەفتکرن. پشتی پارەدانێ هەمی تشت دێ یەکسەر ل ڤێرێ گەهیت. |
| 12 | Platform: `receipt.invitationPictureAlt` | صورة الدعوة كما تظهر عند المشاركة | The invitation picture, as it shows when shared | وێنەی بانگهێشت وەک لە کاتی ناردندا دەردەکەوێت | وێنێ داخوازنامێ وەکی د دەمێ هنارتنێ دا دیار دبیت |

## Batch 46 — Couples: BAHJAFLIX (#25), its template editor, video and posters — ✅ AUTO-APPROVED (2026-10-31, owner checks in Admin → Translations)

The new Couples section, the BAHJAFLIX design (its own lines, buttons and example photos), the template editor where the customer fills the design in place, the video and the couple posters.

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | Platform: `store.features.video` | فيديو واحد خاص بكم في أعلى الصفحة (حتى دقيقة) | Your own video at the top of the page (up to a minute) | ڤیدیۆیەکی تایبەتی خۆتان لە سەرەوەی پەڕەکە (تا خولەکێک) | ڤیدیۆیەکا تایبەت ب هەوە ل سەرێ پەرێ (هەتا خولەکەکێ) |
| 2 | Platform: `store.features.couple_poster` | ملصقان للطباعة (عرضي وطولي) بتصميمكم | Two posters to print (landscape and portrait) in your design | دوو پۆستەر بۆ چاپ (پانی و درێژی) بە دیزاینەکەتان | دوو پۆستەر بۆ چاپێ (پانی و درێژی) ب دیزاینا هەوە |
| 3 | Platform: `store.template.title` | املؤوا تصميمكم | Fill in your design | دیزاینەکەتان پڕ بکەنەوە | دیزاینا خۆ تژی بکەن |
| 4 | Platform: `store.template.subtitle` | هذا تصميمكم نفسه. اضغطوا على أي نص لكتابته، وعلى أي إطار لإضافة صورة أو الفيديو. كل شيء يُحفظ تلقائياً، ويمكنكم تعديله لاحقاً. | This is your design itself. Tap any text to write it, any frame to add a photo or the video. Everything is saved as you go, and you can change it later. | ئەمە خودی دیزاینەکەتانە. لەسەر هەر دەقێک دابگرن بۆ نووسینی، و لەسەر هەر چوارچێوەیەک بۆ زیادکردنی وێنە یان ڤیدیۆکە. هەموو شتێک خۆکارانە پاشەکەوت دەکرێت، و دواتریش دەتوانن بیگۆڕن. | ئەڤە دیزاینا هەوە ب خۆیە. ل سەر هەر نڤیسینەکێ بکەن دا بنڤیسن، و ل سەر هەر چوارچووڤەیەکێ دا وێنەیەکێ یان ڤیدیۆیێ زێدە بکەن. هەمی تشت ب خۆکاری دهێتە پاراستن، و پاشی ژی دشێن بگوهۆڕن. |
| 5 | Platform: `store.template.orderSubtitle` | اختاروا لغة الصفحة ثم تابعوا: في الخطوة التالية تملؤون التصميم نفسه بنصوصكم وصوركم والفيديو. | Choose the page’s language, then continue: next you fill the design itself with your texts, photos and video. | زمانی پەڕەکە هەڵبژێرن و بەردەوام بن: لە هەنگاوی داهاتوودا خودی دیزاینەکە بە دەق و وێنە و ڤیدیۆکەتان پڕ دەکەنەوە. | زمانێ پەرێ هەلبژێرن و بەردەوام بن: د گاڤا بێتدا هوین دیزاینێ ب خۆ ب نڤیسین و وێنە و ڤیدیۆیا خۆ تژی دکەن. |
| 6 | Platform: `store.template.hint` | اضغطوا على أي نص لكتابته، وعلى أي إطار لإضافة صورة أو الفيديو | Tap any text to write it, any frame to add a photo or the video | لەسەر هەر دەقێک دابگرن بۆ نووسینی، و لەسەر هەر چوارچێوەیەک بۆ زیادکردنی وێنە یان ڤیدیۆکە | ل سەر هەر نڤیسینەکێ بکەن دا بنڤیسن، و ل سەر هەر چوارچووڤەیەکێ دا وێنەیەکێ یان ڤیدیۆیێ زێدە بکەن |
| 7 | Platform: `store.template.texts` | النصوص | Texts | دەقەکان | نڤیسین |
| 8 | Platform: `store.template.photos` | الصور | Photos | وێنەکان | وێنە |
| 9 | Platform: `store.template.video` | الفيديو | Video | ڤیدیۆ | ڤیدیۆ |
| 10 | Platform: `store.template.preview` | معاينة | Preview | پێشبینین | پێشدیتن |
| 11 | Platform: `store.template.save` | حفظ ومتابعة | Save and continue | پاشەکەوت و بەردەوامبوون | پاراستن و بەردەوامبوون |
| 12 | Platform: `store.template.finish` | تم | Done | تەواو | تەمام |
| 13 | Platform: `store.template.saved` | محفوظ | Saved | پاشەکەوت کرا | هاتە پاراستن |
| 14 | Platform: `store.template.saving` | جارٍ الحفظ… | Saving… | پاشەکەوت دەکرێت… | دهێتە پاراستن… |
| 15 | Platform: `store.template.cancel` | إلغاء | Cancel | هەڵوەشاندنەوە | بەتالکرن |
| 16 | Platform: `store.template.done` | تم | Done | تەواو | تەمام |
| 17 | Platform: `store.template.next` | التالي | Next | دواتر | یا پشتی |
| 18 | Platform: `store.template.back` | رجوع | Back | گەڕانەوە | زڤرین |
| 19 | Platform: `store.template.textPlaceholder` | اكتبوا هنا | Write it here | لێرە بنووسن | ل ڤێرێ بنڤیسن |
| 20 | Platform: `store.template.addPhoto` | أضيفوا صورة | Add a photo | وێنەیەک زیاد بکەن | وێنەیەکێ زێدە بکەن |
| 21 | Platform: `store.template.choosePhoto` | اختيار صورة | Choose a photo | هەڵبژاردنی وێنە | هەلبژارتنا وێنەی |
| 22 | Platform: `store.template.frameTitle` | اضبطوا الصورة داخل الإطار | Place the photo in its frame | وێنەکە لەناو چوارچێوەکەدا ڕێک بخەن | وێنەی د ناڤ چوارچووڤەیێدا رێک بێخن |
| 23 | Platform: `store.template.frameHint` | ما يظهر داخل الإطار هو ما سيظهر في صفحتكم بالضبط. اسحبوا الصورة لتحريكها، وكبّروها إن أردتم. | What is inside the frame is exactly what your page shows. Drag the photo to move it, and zoom in if you like. | ئەوەی لەناو چوارچێوەکەدایە ڕێک ئەوەیە کە لە پەڕەکەتاندا دەردەکەوێت. وێنەکە ڕابکێشن بۆ جوڵاندنی، و ئەگەر ویستتان گەورەی بکەن. | یا د ناڤ چوارچووڤەیێدا ب دروستی ئەوە یا د پەرا هەوەدا دیار دبیت. وێنەی بکێشن دا بلڤینن، و ئەگەر هەوە ڤیا مەزن بکەن. |
| 24 | Platform: `store.template.frameCaption` | هكذا ستظهر | How it will look | بەم شێوەیە دەردەکەوێت | ب ڤی رەنگی دیار دبیت |
| 25 | Platform: `store.template.uploading` | جارٍ الرفع… | Uploading… | بار دەکرێت… | دهێتە بارکرن… |
| 26 | Platform: `store.template.wordsTitle` | عنوان الصورة ووصفها | The photo’s title and words | ناونیشان و وەسفی وێنەکە | ناڤونیشان و وەسفا وێنەی |
| 27 | Platform: `store.template.photoTitle` | عنوان الصورة | Title | ناونیشانی وێنە | ناڤونیشانێ وێنەی |
| 28 | Platform: `store.template.photoCaption` | وصف قصير (يظهر عند فتح الصورة) | A few words (shown when the photo is opened) | وەسفێکی کورت (کاتی کردنەوەی وێنەکە دەردەکەوێت) | وەسفەکا کورت (دەمێ ڤەکرنا وێنەی دیار دبیت) |
| 29 | Platform: `store.template.reframe` | ضبط الإطار | Adjust the frame | ڕێکخستنی چوارچێوە | رێکخستنا چوارچووڤەیێ |
| 30 | Platform: `store.template.videoTitle` | الفيديو | Video | ڤیدیۆ | ڤیدیۆ |
| 31 | Platform: `store.template.videoHint` | فيديو واحد يعمل في أعلى صفحتكم. حتى دقيقة واحدة (الأطول يُقصّ)، وحجم الملف حتى 100 ميغابايت. | One video plays at the top of your page. Up to a minute (longer ones are cut), files up to 100 MB. | یەک ڤیدیۆ لە سەرەوەی پەڕەکەتان کار دەکات. تا خولەکێک (درێژتر دەبڕدرێت)، و قەبارەی فایل تا ١٠٠ مێگابایت. | ئێک ڤیدیۆ ل سەرێ پەرا هەوە کار دکەت. هەتا خولەکەکێ (یا درێژتر دهێتە بڕین)، و قەبارێ فایلی هەتا ١٠٠ مێگابایت. |
| 32 | Platform: `store.template.chooseVideo` | اختيار فيديو | Choose a video | هەڵبژاردنی ڤیدیۆ | هەلبژارتنا ڤیدیۆیێ |
| 33 | Platform: `store.template.replaceVideo` | تغيير الفيديو | Change the video | گۆڕینی ڤیدیۆ | گوهۆڕینا ڤیدیۆیێ |
| 34 | Platform: `store.template.removeVideo` | حذف الفيديو | Remove the video | سڕینەوەی ڤیدیۆ | ژێبرنا ڤیدیۆیێ |
| 35 | Platform: `store.template.converting` | نجهّز الفيديو… قد يستغرق ذلك دقيقة. | Preparing your video… this can take a minute. | ڤیدیۆکە ئامادە دەکەین… لەوانەیە خولەکێک بخایەنێت. | ئەم ڤیدیۆیێ بەرهەڤ دکەین… رەنگە خولەکەکێ ببەت. |
| 36 | Platform: `store.template.missing` | ما زال ينقص: {list} | Still missing: {list} | هێشتا ماوە: {list} | هێشتا مایە: {list} |
| 37 | Platform: `store.template.errors.tooLarge` | هذا الملف كبير جداً (100 ميغابايت كحد أقصى). اختاروا فيديو أقصر. | This file is too large (100 MB at most). Choose a shorter video. | ئەم فایلە زۆر گەورەیە (زۆرترین ١٠٠ مێگابایت). ڤیدیۆیەکی کورتتر هەڵبژێرن. | ئەڤ فایلە گەلەک مەزنە (پترین ١٠٠ مێگابایت). ڤیدیۆیەکا کورتتر هەلبژێرن. |
| 38 | Platform: `store.template.errors.unsupportedVideo` | لم نتمكن من قراءة هذا الفيديو. اختاروا فيديو آخر. | We couldn’t read this video. Choose another one. | نەمانتوانی ئەم ڤیدیۆیە بخوێنینەوە. ڤیدیۆیەکی تر هەڵبژێرن. | مە نەشیا ئەڤێ ڤیدیۆیێ بخوینین. ڤیدیۆیەکا دی هەلبژێرن. |
| 39 | Platform: `store.template.errors.tooLong` | النص أطول من المسموح. | This text is too long. | دەقەکە لە ڕادەی ڕێگەپێدراو درێژترە. | نڤیسین ژ رادەیا رێپێدای درێژترە. |
| 40 | Platform: `store.template.errors.invalidText` | لا يمكن حفظ هذا النص. جرّبوا نصاً آخر. | This text can’t be saved. Try another. | ناتوانرێت ئەم دەقە پاشەکەوت بکرێت. دەقێکی تر تاقی بکەنەوە. | ئەڤ نڤیسینە نەشێت بهێتە پاراستن. نڤیسینەکا دی تاقی بکەن. |
| 41 | Platform: `store.extras.posterLandscape` | الملصق العرضي | Landscape poster | پۆستەری پانی | پۆستەرێ پانی |
| 42 | Platform: `store.extras.posterPortrait` | الملصق الطولي | Portrait poster | پۆستەری درێژی | پۆستەرێ درێژی |
| 43 | Section `couples` (seed): name | للأزواج | Couples | بۆ هاوسەران | بۆ هەڤژینان |
| 44 | Section `couples`: field `person_1_name` | اسمه | His name | ناوی ئەو (پیاو) | ناڤێ وی |
| 45 | Section `couples`: field `person_2_name` | اسمها | Her name | ناوی ئەو (ئافرەت) | ناڤێ وێ |
| 46 | Section `couples`: field `invitation_message` | قصتكما | Your story | چیرۆکەکەتان | چیرۆکا هەوە |
| 47 | #25 BAHJAFLIX: title | بهجة فليكس | BAHJAFLIX | بەهجەفلیکس | بەهجەفلیکس |
| 48 | #25 BAHJAFLIX: wording `title` (label) | عنوان فيلمكما | Your film's title | ناونیشانی فیلمەکەتان | ناڤونیشانێ فیلما هەوە |
| 49 | #25 BAHJAFLIX: wording `title` (text) | معاً إلى الأبد | Together Forever | پێکەوە بۆ هەمیشە | پێکڤە بۆ هەروهەر |
| 50 | #25 BAHJAFLIX: wording `label` (label) | الكلمة بجانب شعار B | The word next to the B | وشەی تەنیشت B | پەیڤا تەنشت B |
| 51 | #25 BAHJAFLIX: wording `label` (text) | ذكريات | MEMORIES | یادەوەری | بیرهاتن |
| 52 | #25 BAHJAFLIX: wording `badge` (label) | السطر بجانب TOP #01 | The line next to TOP #01 | دێڕی تەنیشت TOP #01 | رێزا تەنشت TOP #01 |
| 53 | #25 BAHJAFLIX: wording `badge` (text) | رقم 1 في قلبي | No. 1 in my heart | یەکەم لە دڵمدا | ئێکەم د دلێ مندا |
| 54 | #25 BAHJAFLIX: wording `since` (label) | سطر التاريخ | The date line | دێڕی بەروار | رێزا رێکەفتێ |
| 55 | #25 BAHJAFLIX: wording `since` (text) | منذ 14 شباط 2019 | Since 14 February 2019 | لە ١٤ی شوباتی ٢٠١٩ەوە | ژ ١٤ی شوباتا ٢٠١٩ێ |
| 56 | #25 BAHJAFLIX: wording `tag` (label) | المناسبة | The occasion | بۆنە | بۆنە |
| 57 | #25 BAHJAFLIX: wording `tag` (text) | ذكرى زواجنا | Our anniversary | یادی هاوسەرگیریمان | بیرهاتنا زەواجا مە |
| 58 | #25 BAHJAFLIX: wording `row1` (label) | عنوان الصف الأول | First row title | ناونیشانی ڕیزی یەکەم | ناڤونیشانێ رێزا ئێکێ |
| 59 | #25 BAHJAFLIX: wording `row1` (text) | أجمل ذكرياتنا | Our best memories | جوانترین یادەوەرییەکانمان | جوانترین بیرهاتنێن مە |
| 60 | #25 BAHJAFLIX: wording `row2` (label) | عنوان الصف الثاني | Second row title | ناونیشانی ڕیزی دووەم | ناڤونیشانێ رێزا دووێ |
| 61 | #25 BAHJAFLIX: wording `row2` (text) | لحظاتنا | Our moments | ساتەکانمان | دەمێن مە |
| 62 | #25 BAHJAFLIX: wording `row3` (label) | عنوان الصف الثالث | Third row title | ناونیشانی ڕیزی سێیەم | ناڤونیشانێ رێزا سێیێ |
| 63 | #25 BAHJAFLIX: wording `row3` (text) | نحن | Us | ئێمە | ئەم |
| 64 | #25 BAHJAFLIX: `home` | الرئيسية | Home | سەرەکی | سەرەکی |
| 65 | #25 BAHJAFLIX: `video` | الفيديو | Video | ڤیدیۆ | ڤیدیۆ |
| 66 | #25 BAHJAFLIX: `play` | تشغيل | Play | لێدان | لێدان |
| 67 | #25 BAHJAFLIX: `moreInfo` | مزيد من المعلومات | More info | زانیاری زیاتر | پتر پێزانین |
| 68 | #25 BAHJAFLIX: `info` | معلومات | Info | زانیاری | پێزانین |
| 69 | #25 BAHJAFLIX: `starring` | البطولة: | Starring: | ئەکتەران: | ئەکتەر: |
| 70 | #25 BAHJAFLIX: `match` | تطابق 100% | 100% match | ١٠٠٪ گونجاو | ١٠٠٪ گونجای |
| 71 | #25 BAHJAFLIX: `close` | إغلاق | Close | داخستن | گرتن |
| 72 | #25 BAHJAFLIX: `previous` | السابق | Previous | پێشوو | یا بەری |
| 73 | #25 BAHJAFLIX: `next` | التالي | Next | دواتر | یا پشتی |
| 74 | #25 BAHJAFLIX: `mute` | كتم الصوت | Mute | بێدەنگکردن | بێدەنگکرن |
| 75 | #25 BAHJAFLIX: `unmute` | تشغيل الصوت | Unmute | دەنگ | دەنگ |
| 76 | #25 BAHJAFLIX: `addVideo` | أضيفوا فيديو واحداً (حتى دقيقة) | Add one video (up to a minute) | یەک ڤیدیۆ زیاد بکەن (تا خولەکێک) | ئێک ڤیدیۆ زێدە بکەن (هەتا خولەکەکێ) |
| 77 | #25 BAHJAFLIX: `addPhoto` | أضيفوا صورة | Add a photo | وێنەیەک زیاد بکەن | وێنەیەکێ زێدە بکەن |
| 78 | #25 BAHJAFLIX: `namesHint` | الاسم | Name | ناو | ناڤ |
| 79 | #25 BAHJAFLIX: `storyHint` | اكتبوا هنا قصتكما في سطرين أو ثلاثة… | Write your story here in two or three lines… | چیرۆکەکەتان لێرە لە دوو سێ دێڕدا بنووسن… | چیرۆکا خۆ ل ڤێرێ د دوو سێ رێزاندا بنڤیسن… |
| 80 | #25 BAHJAFLIX: `storyLabel` | القصة (تظهر عند الضغط على «معلومات») | The story (shown under “Info”) | چیرۆکەکە (لە «زانیاری»دا دەردەکەوێت) | چیرۆک (د «پێزانین»ێدا دیار دبیت) |
| 81 | #25 BAHJAFLIX: `sampleStory` | الحضور الثابت الذي يمشي بجانبي في كل فصل من فصول الحياة. قلبك الذي أستند إليه، وصوتك الذي أثق به، وحبك الذي يجعل العالم أكثر دفئاً وإشراقاً. | The steady presence beside me through every season of life. Your heart I lean on, your voice I trust, and your love that makes the world warmer and brighter. | ئەو هاوڕێیە جێگیرەی لە هەموو وەرزەکانی ژیاندا لە تەنیشتمە. دڵت کە پشتی پێ دەبەستم، دەنگت کە متمانەی پێ دەکەم، و خۆشەویستییەکەت کە جیهان گەرمتر و ڕووناکتر دەکات. | ئەو هەڤالێ جێگیر یێ د هەمی وەرزێن ژیانێدا ل تەنشت من. دلێ تە یێ ئەز پشتا خۆ پێ گرێ ددەم، دەنگێ تە یێ ئەز باوەریێ پێ دکەم، و ڤیانا تە یا جیهانێ گەرمتر و رۆناهیتر دکەت. |
| 82 | #25 BAHJAFLIX: sample photo 1 title | كورنيش الغروب | Sunset on the corniche | ئاوابوونی کۆرنیش | ئاڤابوونا کۆرنیشێ |
| 83 | #25 BAHJAFLIX: sample photo 1 words | مساء على الكورنيش، والشمس تغيب خلفنا. | An evening by the sea, the sun going down behind us. | ئێوارەیەک لە کەناری دەریا، خۆر لە پشتمانەوە ئاوا دەبێت. | ئێڤارەک ل بەر دەریایێ، رۆژ ل پشت مە ئاڤا دبیت. |
| 84 | #25 BAHJAFLIX: sample photo 2 title | ليلة على الميناء | A night at the harbour | شەوێک لە بەندەر | شەڤەک ل بەندەرێ |
| 85 | #25 BAHJAFLIX: sample photo 2 words | أول صورة لنا معاً، ولم نكن نعرف بعدُ أنها البداية. | Our first photo together; we didn’t know yet it was the start. | یەکەم وێنەمان پێکەوە، هێشتا نەماندەزانی سەرەتایە. | ئێکەم وێنێ مە پێکڤە، هێشتا مە نەدزانی کو دەستپێکە. |
| 86 | #25 BAHJAFLIX: sample photo 3 title | بالأبيض والأسود | Black and white | ڕەش و سپی | رەش و سپی |
| 87 | #25 BAHJAFLIX: sample photo 3 words | لقطة كلاسيكية لا تُنسى. | A classic we will never forget. | وێنەیەکی کلاسیکی کە لەبیر ناچێت. | وێنەیەکێ کلاسیک کو ژبیر ناچیت. |
| 88 | #25 BAHJAFLIX: sample photo 4 title | دفء المساء | Warm evening | گەرمی ئێوارە | گەرمیا ئێڤارێ |
| 89 | #25 BAHJAFLIX: sample photo 4 words | ضحكة ودفء وبحر. | Laughter, warmth and the sea. | پێکەنین و گەرمی و دەریا. | کەنی و گەرمی و دەریا. |
| 90 | #25 BAHJAFLIX: sample photo 5 title | الخاتم | The ring | ئەڵقەکە | ئەلقە |
| 91 | #25 BAHJAFLIX: sample photo 5 words | اللحظة التي قالت فيها: نعم. | The moment she said yes. | ئەو ساتەی گوتی: بەڵێ. | ئەو دەمێ وێ گۆتی: بەلێ. |
| 92 | #25 BAHJAFLIX: sample photo 6 title | المراكب | The boats | بەلەمەکان | بەلەم |
| 93 | #25 BAHJAFLIX: sample photo 6 words | نزهة هادئة بين المراكب. | A quiet walk among the boats. | پیاسەیەکی ئارام لە نێوان بەلەمەکاندا. | گەشتەکا ئارام د ناڤبەرا بەلەماندا. |
| 94 | Platform: `store.posters.title` | ملصقاتكم | Your posters | پۆستەرەکانتان | پۆستەرێن هەوە |
| 95 | Platform: `store.posters.subtitle` | اختاروا صور كل ملصق. النصوص هي نصوص صفحتكم نفسها (عدّلوها من الصفحة). | Choose the pictures for each poster. The texts are your page’s own (change them on the page). | وێنەکانی هەر پۆستەرێک هەڵبژێرن. دەقەکان هەمان دەقەکانی پەڕەکەتانن (لە پەڕەکەدا بیانگۆڕن). | وێنێن هەر پۆستەرەکێ هەلبژێرن. نڤیسین هەمان نڤیسینێن پەرا هەوەنە (د پەرێدا بگوهۆڕن). |
| 96 | Platform: `store.posters.landscape` | الملصق العرضي | Landscape poster | پۆستەری پانی | پۆستەرێ پانی |
| 97 | Platform: `store.posters.portrait` | الملصق الطولي | Portrait poster | پۆستەری درێژی | پۆستەرێ درێژی |
| 98 | Platform: `store.posters.main` | الصورة الكبيرة | The big picture | وێنە گەورەکە | وێنێ مەزن |
| 99 | Platform: `store.posters.videoStill` | لقطة من الفيديو | A still from the video | وێنەیەک لە ڤیدیۆکە | وێنەک ژ ڤیدیۆیێ |
| 100 | Platform: `store.posters.row` | صور الصف (حتى {max}) | Photos in the row (up to {max}) | وێنەکانی ڕیزەکە (تا {max}) | وێنێن رێزێ (هەتا {max}) |
| 101 | Platform: `store.posters.rowHint` | اضغطوا على الصور بالترتيب الذي تريدونه، واضغطوا مرة أخرى لإزالتها. | Tap the photos in the order you want; tap again to take one out. | بەو ڕیزەی دەتانەوێت لەسەر وێنەکان دابگرن؛ دووبارە دابگرن بۆ لابردنی. | ب وێ رێزا هەوە دڤێت ل سەر وێنان بکەن؛ جارەکا دی بکەن دا لابەن. |
| 102 | Platform: `store.posters.drawing` | نرسم الملصق… | Drawing the poster… | پۆستەرەکە دەکێشین… | ئەم پۆستەری دکێشین… |
| 103 | Platform: `store.posters.back` | رجوع إلى الصفحة | Back to the page | گەڕانەوە بۆ پەڕەکە | زڤرین بۆ پەرێ |
| 104 | Platform: `store.posters.next` | متابعة إلى الطلب | Continue to your order | بەردەوامبوون بۆ داواکاری | بەردەوامبوون بۆ داخوازێ |
| 105 | Platform: `store.posters.finish` | تم | Done | تەواو | تەمام |

## Batch 47 — BAHJAFLIX v2: six rows of photos — ✅ AUTO-APPROVED (2026-11-01, owner checks in Admin → Translations)

The three new rows of BAHJAFLIX v2 (#25): each line's name on the editor and its example title (the customer writes their own).

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #25 BAHJAFLIX v2: wording `row4` (label) | عنوان الصف الرابع | Fourth row title | ناونیشانی ڕیزی چوارەم | ناڤونیشانێ رێزا چارێ |
| 2 | #25 BAHJAFLIX v2: wording `row4` (text) | سفراتنا | Our trips | گەشتەکانمان | گەشتێن مە |
| 3 | #25 BAHJAFLIX v2: wording `row5` (label) | عنوان الصف الخامس | Fifth row title | ناونیشانی ڕیزی پێنجەم | ناڤونیشانێ رێزا پێنجێ |
| 4 | #25 BAHJAFLIX v2: wording `row5` (text) | ضحكاتنا | Our laughs | پێکەنینەکانمان | کەنیێن مە |
| 5 | #25 BAHJAFLIX v2: wording `row6` (label) | عنوان الصف السادس | Sixth row title | ناونیشانی ڕیزی شەشەم | ناڤونیشانێ رێزا شەشێ |
| 6 | #25 BAHJAFLIX v2: wording `row6` (text) | إلى الأبد | Forever | بۆ هەمیشە | بۆ هەروهەر |

## Batch 48 — couple posters sold separately, every poster text editable — ✅ AUTO-APPROVED (2026-11-01, owner checks in Admin → Translations)

The two posters as separate options, the poster step (own words and an own picture per poster), and BAHJAFLIX v3's poster texts.

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | Platform: `store.posters.upload` | رفع صورة | Upload a picture | بارکردنی وێنە | بارکرنا وێنەی |
| 2 | Platform: `store.posters.ownPicture` | صورتكم الخاصة بهذا الملصق | Your own picture for this poster | وێنەی تایبەتی ئەم پۆستەرە | وێنێ تایبەت ب ڤی پۆستەری |
| 3 | Platform: `store.posters.removePicture` | حذف الصورة | Remove the picture | سڕینەوەی وێنە | ژێبرنا وێنەی |
| 4 | Platform: `store.posters.reframe` | ضبط الإطار | Adjust the frame | ڕێکخستنی چوارچێوە | رێکخستنا چوارچووڤەیێ |
| 5 | Platform: `store.posters.frameHint` | ما يظهر داخل الإطار هو ما سيظهر في الملصق بالضبط. اسحبوا الصورة لتحريكها، وكبّروها إن أردتم. | What is inside the frame is exactly what the poster shows. Drag the picture to move it, and zoom in if you like. | ئەوەی لەناو چوارچێوەکەدایە ڕێک ئەوەیە کە لە پۆستەرەکەدا دەردەکەوێت. وێنەکە ڕابکێشن بۆ جوڵاندنی، و ئەگەر ویستتان گەورەی بکەن. | یا د ناڤ چوارچووڤەیێدا ب دروستی ئەوە یا د پۆستەریدا دیار دبیت. وێنەی بکێشن دا بلڤینن، و ئەگەر هەوە ڤیا مەزن بکەن. |
| 6 | Platform: `store.posters.texts` | نصوص الملصق | The poster’s words | دەقەکانی پۆستەر | نڤیسینێن پۆستەری |
| 7 | Platform: `store.posters.textsHint` | تبدأ بنصوص صفحتكم. ما تغيّرونه هنا يتغيّر في هذا الملصق فقط؛ اتركوا الخانة فارغة لإخفاء النص. | They start from your page’s texts. What you change here changes on this poster only; leave a box empty to leave that text out. | لە دەقەکانی پەڕەکەتانەوە دەست پێدەکەن. ئەوەی لێرە دەیگۆڕن تەنها لەم پۆستەرەدا دەگۆڕێت؛ خانەیەک بەتاڵ بهێڵنەوە بۆ لابردنی ئەو دەقە. | ژ نڤیسینێن پەرا هەوە دەست پێ دکەن. یا هوین ل ڤێرێ دگوهۆڕن تنێ د ڤی پۆستەریدا دهێتە گوهۆڕین؛ خانەکێ ڤالا بهێلن دا ئەو نڤیسین نەمینیت. |
| 8 | Platform: `store.posters.reset` | رجوع إلى نص الصفحة | Back to the page’s text | گەڕانەوە بۆ دەقی پەڕە | زڤرین بۆ نڤیسینا پەرێ |
| 9 | Platform: `store.posters.subtitle` | اختاروا صور كل ملصق وعدّلوا كل نص فيه. يمكنكم رفع صورة خاصة بالملصق. | Choose the pictures for each poster and change any of its words. You can upload a picture just for a poster. | وێنەکانی هەر پۆستەرێک هەڵبژێرن و هەر دەقێکی بگۆڕن. دەتوانن وێنەیەکی تایبەت بە پۆستەرەکە بار بکەن. | وێنێن هەر پۆستەرەکێ هەلبژێرن و هەر نڤیسینەکا وێ بگوهۆڕن. دشێن وێنەکێ تایبەت ب پۆستەری بار بکەن. |
| 10 | Platform: `store.features.couple_poster_landscape` | ملصق عرضي للطباعة بتصميمكم (A3) | A landscape poster to print, in your design (A3) | پۆستەرێکی پانی بۆ چاپ بە دیزاینەکەتان (A3) | پۆستەرەکێ پانی بۆ چاپێ ب دیزاینا هەوە (A3) |
| 11 | Platform: `store.features.couple_poster_portrait` | ملصق طولي للطباعة بتصميمكم (A3) | A portrait poster to print, in your design (A3) | پۆستەرێکی درێژی بۆ چاپ بە دیزاینەکەتان (A3) | پۆستەرەکێ درێژی بۆ چاپێ ب دیزاینا هەوە (A3) |
| 12 | #25 BAHJAFLIX v3: poster text `label` (name) | الكلمة بجانب B | The word next to the B | وشەی تەنیشت B | پەیڤا تەنشت B |
| 13 | #25 BAHJAFLIX v3: poster text `title` (name) | العنوان | Title | ناونیشان | ناڤونیشان |
| 14 | #25 BAHJAFLIX v3: poster text `badge` (name) | السطر بجانب TOP #01 | The line next to TOP #01 | دێڕی تەنیشت TOP #01 | رێزا تەنشت TOP #01 |
| 15 | #25 BAHJAFLIX v3: poster text `story` (name) | القصة | The story | چیرۆکەکە | چیرۆک |
| 16 | #25 BAHJAFLIX v3: poster text `starring` (name) | كلمة «البطولة» | The word “Starring” | وشەی «ئەکتەران» | پەیڤا «ئەکتەر» |
| 17 | #25 BAHJAFLIX v3: poster text `couple` (name) | الاسمان | Your names | ناوەکانتان | ناڤێن هەوە |
| 18 | #25 BAHJAFLIX v3: poster text `match` (name) | السطر الأخضر | The green line | دێڕە سەوزەکە | رێزا کەسک |
| 19 | #25 BAHJAFLIX v3: poster text `since` (name) | سطر التاريخ | The date line | دێڕی بەروار | رێزا رێکەفتێ |
| 20 | #25 BAHJAFLIX v3: poster text `tag` (name) | المناسبة | The occasion | بۆنە | بۆنە |
| 21 | #25 BAHJAFLIX v3: poster text `play` (name) | زر «تشغيل» | The “Play” button | دوگمەی «لێدان» | دوگمەیا «لێدان» |
| 22 | #25 BAHJAFLIX v3: poster text `moreInfo` (name) | زر «مزيد من المعلومات» | The “More info” button | دوگمەی «زانیاری زیاتر» | دوگمەیا «پتر پێزانین» |
| 23 | #25 BAHJAFLIX v3: poster text `rowTitle` (name) | عنوان صف الصور | The photo row's title | ناونیشانی ڕیزی وێنەکان | ناڤونیشانێ رێزا وێنان |
| 24 | #25 BAHJAFLIX v3: poster text `starring` (default) | البطولة: | Starring: | ئەکتەران: | ئەکتەر: |
| 25 | #25 BAHJAFLIX v3: poster text `match` (default) | تطابق 100% | 100% match | ١٠٠٪ گونجاو | ١٠٠٪ گونجای |
| 26 | #25 BAHJAFLIX v3: poster text `play` (default) | تشغيل | Play | لێدان | لێدان |
| 27 | #25 BAHJAFLIX v3: poster text `moreInfo` (default) | مزيد من المعلومات | More info | زانیاری زیاتر | پتر پێزانین |

## Batch 49 — Delal Bridge (#26), a Zakho wedding and engagement design — ✅ AUTO-APPROVED (2026-11-05, owner checks in Admin → Translations)

The design's own lines (`themes/delal-bridge/v1/copy.ts`) and its name. The verse (Ar-Rum 30:21), its reference and the basmala stay in Arabic in every language.

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #26 Delal Bridge: design name | جسر دلال | Delal Bridge | پردی دەلال | پرا دەلال |
| 2 | #26 Delal Bridge: `heroWedding` | يحتفلان بزفافهما | ARE GETTING MARRIED | ئاهەنگی هاوسەرگیرییان دەگێڕن | ئاهەنگا داوەتا خۆ دگێڕن |
| 3 | #26 Delal Bridge: `heroEngagement` | يحتفلان بخطوبتهما | ARE GETTING ENGAGED | ئاهەنگی دەستگیرانییان دەگێڕن | ئاهەنگا دەستگیرانیا خۆ دگێڕن |
| 4 | #26 Delal Bridge: `blessing` | بمباركة الأهل والأحبة | Together with their families | بە پیرۆزبایی خێزان و خۆشەویستان | ب پیرۆزباهیا مالباتێ و خۆشتڤیان |
| 5 | #26 Delal Bridge: `cardWedding` | يتشرّفان بدعوتكم لحضور حفل زفافهما | invite you to celebrate their wedding | شانازی دەکەن بە بانگهێشتکردنتان بۆ ئاهەنگی هاوسەرگیرییان | ب شانازی هەوە داخواز دکەن بۆ ئاهەنگا داوەتا خۆ |
| 6 | #26 Delal Bridge: `cardEngagement` | يتشرّفان بدعوتكم لحضور حفل خطوبتهما | invite you to celebrate their engagement | شانازی دەکەن بە بانگهێشتکردنتان بۆ ئاهەنگی دەستگیرانییان | ب شانازی هەوە داخواز دکەن بۆ ئاهەنگا دەستگیرانیا خۆ |
| 7 | #26 Delal Bridge: `eventLead` | الاحتفال | THE CELEBRATION | ئاهەنگ | ئاهەنگ |
| 8 | #26 Delal Bridge: `eventTitle` | شاركونا هذه الفرحة | Join us in this Celebration | بەشداری ئەم خۆشییەمان بکەن | پشکداریێ د ڤێ شاهیێ دا بکەن |
| 9 | #26 Delal Bridge: `eventWedding` | ليلة الزفاف | Wedding Night | شەوی هاوسەرگیری | شەڤا داوەتێ |
| 10 | #26 Delal Bridge: `eventEngagement` | حفل الخطوبة | Engagement | ئاهەنگی دەستگیرانی | ئاهەنگا دەستگیرانیێ |
| 11 | #26 Delal Bridge: `countdownLead` | نعدّ الأيام | COUNTING THE DAYS | ڕۆژەکان دەژمێرین | ئەم ڕۆژان دهژمێرین |
| 12 | #26 Delal Bridge: `countdownTitle` | حتى اليوم الموعود | Until the big day | تا ڕۆژە چاوەڕوانکراوەکە | هەتا ڕۆژا چاڤەڕێکری |
| 13 | #26 Delal Bridge: `replyLead` | نرجو الرد | KINDLY REPLY | تکایە وەڵام بدەنەوە | هیڤیە بەرسڤێ بدەن |
| 14 | #26 Delal Bridge: `replyTitle` | هل ستشاركوننا؟ | Will you join us? | بەشداریمان دەکەن؟ | دێ پشکداریا مە کەن؟ |
| 15 | #26 Delal Bridge: `guestbookLead` | بكل الحب | WITH LOVE | بە هەموو خۆشەویستییەوە | ب هەمی حەژێکرنێ |
| 16 | #26 Delal Bridge: `closingLead` | بكل الحب والامتنان | WITH LOVE AND GRATITUDE | بە خۆشەویستی و سوپاسەوە | ب حەژێکرن و سوپاسیێ |
| 17 | #26 Delal Bridge: `closing` | شكراً لأنكم جزء من قصتنا، حضوركم أجمل هدية | Thank you for being part of our story. Your presence is the most beautiful gift. | سوپاس کە بەشێکن لە چیرۆکەکەمان، ئامادەبوونتان جوانترین دیارییە | سوپاس کو هوین پشکەک ژ چیرۆکا مەنە، ئامادەبوونا هەوە جوانترین دیاریە |
| 18 | #26 Delal Bridge: `keepsakeClosing` | شكراً من القلب لكل من شاركنا فرحتنا | With heartfelt thanks to everyone who shared our joy | لە دڵەوە سوپاس بۆ هەموو ئەوانەی بەشداری خۆشیمان بوون | ژ دل سوپاس بۆ هەمی ئەوێن پشکداری د شاهیا مە دا کری |

## Batch 50 — coupons for some themes only — ✅ AUTO-APPROVED (2026-11-06, owner checks in Admin → Translations)

Shown at checkout when a customer types a coupon made for other themes.

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | Checkout: `store.errors.couponNotForTheme` | رمز الخصم هذا لا يصلح لهذا التصميم. | This coupon code isn't for this design. | ئەم کۆدی داشکاندنە بۆ ئەم دیزاینە نییە. | ئەڤ کۆدێ داشکاندنێ بۆ ڤێ دیزاینێ نینە. |

## Batch 51 — newborn designs #7 Bluebird Garden and #8 Rosebird Garden v4 («Little Blue» / «Little Rose», the owner's edit) — ✅ AUTO-APPROVED (2026-11-02, owner checks in Admin → Translations)

The online announcement's lines (each design's `copy.ts`). In Kurdish the praise and the du'a stay in Arabic, as in the owner's designs; `{n}`/`{the}`/`{order}` are the birth order the customer picks. #8 lists only the lines that differ from #7.

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #7 Bluebird Garden v4 (Little Blue): `introLabel` | بكل الحب نشارككم فرحتنا | With love, we share our joy | بە هەموو خۆشەویستییەوە خۆشییەکەمان لەگەڵتان بەش دەکەین | ب هەمی ڤیانێ دلخۆشیا خۆ دگەل هەوە پارڤە دکەین |
| 2 | #7 Bluebird Garden v4 (Little Blue): `praise` | الحمد لله على تمام النعمة واكتمال المنّة | With grateful hearts, we welcome our beautiful blessing. | الحمد لله على تمام النعمة واكتمال المنّة | الحمد لله على تمام النعمة واكتمال المنّة |
| 3 | #7 Bluebird Garden v4 (Little Blue): `welcome` | أهلاً بصغيرنا | Welcome, little one | بەخێربێیت بچکۆلەکەمان | ب خێر بێی بچووکێ مە |
| 4 | #7 Bluebird Garden v4 (Little Blue): `heroEnding` | صغيرٌ بين أيدينا، كبيرٌ في قلوبنا | So little in our arms. So big in our hearts. | لە باوەشماندا بچووکە، لە دڵماندا گەورەیە | د هەمێزا مە دا بچووکە، د دلێ مە دا مەزنە |
| 5 | #7 Bluebird Garden v4 (Little Blue): `discover` | حكاية فرحتنا | Our little story | چیرۆکی خۆشییەکەمان | چیرۆکا دلخۆشیا مە |
| 6 | #7 Bluebird Garden v4 (Little Blue): `coverLabel` | بشارة مولود | A little announcement | مژدەی لەدایکبوون | مزگینیا ژدایکبوونێ |
| 7 | #7 Bluebird Garden v4 (Little Blue): `coverTitle1` | خبرٌ صغير | A little arrival, | هەواڵێکی بچووک | نووچەیەکا بچووک |
| 8 | #7 Bluebird Garden v4 (Little Blue): `coverTitle2` | وفرحةٌ كبيرة | a whole lot of love. | و خۆشییەکی گەورە | و دلخۆشیەکا مەزن |
| 9 | #7 Bluebird Garden v4 (Little Blue): `open` | افتح البشارة | Open the announcement | مژدەکە بکەرەوە | مزگینیێ ڤەکە |
| 10 | #7 Bluebird Garden v4 (Little Blue): `madeWithLove` | بكل الحب، من عائلتنا إليكم | With love, from our family to yours | بە خۆشەویستییەوە، لە خێزانەکەمانەوە بۆ ئێوە | ب ڤیان، ژ مالباتا مە بۆ هەوە |
| 11 | #7 Bluebird Garden v4 (Little Blue): `storyLabel` | بداية أجمل حكاية | The sweetest new beginning | سەرەتای جوانترین چیرۆک | دەستپێکا جوانترین چیرۆکێ |
| 12 | #7 Bluebird Garden v4 (Little Blue): `storyTitle1` | {n} أفراحنا | Our {order} joy. | {order} خۆشیمان | {order} دلخۆشیا مە |
| 13 | #7 Bluebird Garden v4 (Little Blue): `storyTitle2` | وأميرنا {the} | Our little prince. | شازادە بچکۆلەکەمان | شاهزادێ مە یێ بچووک |
| 14 | #7 Bluebird Garden v4 (Little Blue): `storyBody` | الحمد لله الذي جعل لنا من زينة الحياة نصيباً، ومن الذكور حظاً وسنداً. وهبنا الله {n} أفراحنا وأميرنا {the}، فامتلأت به أيامنا حباً. | Our hearts have found a whole new kind of love. With gratitude and endless joy, we welcome our little boy — a beautiful blessing and the beginning of our favourite chapter. | سوپاس بۆ خودا کە لە جوانییەکانی ژیان بەشێکی پێ بەخشین. خودا {order} خۆشیمانی پێ بەخشین، و ڕۆژەکانمانی پڕ کرد لە خۆشەویستی. | سوپاس بۆ خودێ کو ژ جوانیێن ژیانێ پشکەک دا مە. خودێ {order} دلخۆشیا مە دا مە، و ڕۆژێن مە ب ڤیانێ تژی کرن. |
| 15 | #7 Bluebird Garden v4 (Little Blue): `storySignature` | الحمد لله على أجمل العطايا | Thankful for the sweetest gift | سوپاس بۆ خودا بۆ جوانترین بەخشش | سوپاس بۆ خودێ بۆ جوانترین دیاری |
| 16 | #7 Bluebird Garden v4 (Little Blue): `detailsLabel` | تفاصيل صغيرة، ذكرى لا تُنسى | Small details, forever memories | وردەکاریی بچووک، یادەوەریی هەمیشەیی | هوویرکاریێن بچووک، بیرهاتنێن هەروهەر |
| 17 | #7 Bluebird Garden v4 (Little Blue): `detailsTitle` | يوم أشرقت حياتنا | The day our world changed | ئەو ڕۆژەی ژیانمان ڕووناک بوو | ئەو ڕۆژا ژیانا مە ڕووناک کری |
| 18 | #7 Bluebird Garden v4 (Little Blue): `memoryLabel` | نحتفظ بأجمل اللحظات | The moments we keep | جوانترین ساتەکان دەپارێزین | جوانترین دەمان دپارێزین |
| 19 | #7 Bluebird Garden v4 (Little Blue): `memoryTitle1` | صورة صغيرة | A little picture. | وێنەیەکی بچووک | وێنەیەکێ بچووک |
| 20 | #7 Bluebird Garden v4 (Little Blue): `memoryTitle2` | لذكرى كبيرة | A big memory. | بۆ یادەوەرییەکی گەورە | بۆ بیرهاتنەکا مەزن |
| 21 | #7 Bluebird Garden v4 (Little Blue): `memoryBody` | أولى نظراته، أصابعه الصغيرة، وأول حضن. تفاصيل نودّ أن تبقى معنا دائماً. | His first little looks, his tiny fingers, that very first cuddle. The details we wish we could keep forever. | یەکەم سەیرکردنەکانی، پەنجە بچکۆلەکانی و یەکەم باوەش. ئەو وردەکارییانەی دەمانەوێت هەمیشە لەگەڵمان بن. | ئێکەمین بەرێن وی، تبلێن وی یێن بچووک، و ئێکەمین هەمێز. ئەو هوویرکاریێن دڤێین هەردەم دگەل مە بمینن. |
| 22 | #7 Bluebird Garden v4 (Little Blue): `blessingLabel` | دعوة من القلب | A wish from the heart | دوعایەک لە دڵەوە | دوعایەک ژ دلی |
| 23 | #7 Bluebird Garden v4 (Little Blue): `blessing` | جعله الله فرحةً وبركةً، وغيثاً أينما حلّ. | May his life be filled with love, kindness and blessings, wherever he goes. | جعله الله فرحةً وبركةً، وغيثاً أينما حلّ. | جعله الله فرحةً وبركةً، وغيثاً أينما حلّ. |
| 24 | #7 Bluebird Garden v4 (Little Blue): `closingLove` | بكل الحب | With all our love, | بە هەموو خۆشەویستییەوە | ب هەمی ڤیانێ |
| 25 | #7 Bluebird Garden v4 (Little Blue): `familyOf` | عائلة | The family of | خێزانی | مالباتا |
| 26 | #7 Bluebird Garden v4 (Little Blue): `closingSmall` | بداية صغيرة، وحبّ لا نهاية له | A little beginning. An endless love. | سەرەتایەکی بچووک و خۆشەویستییەکی بێ کۆتایی | دەستپێکەکا بچووک، و ڤیانەکا بێ دوماهی |
| 27 | #7 Bluebird Garden v4 (Little Blue): `wishesLabel` | تهانيكم | Your wishes | پیرۆزباییەکانتان | پیرۆزباهیێن هەوە |
| 28 | #7 Bluebird Garden v4 (Little Blue): `replay` | شاهد البشارة مجدداً | Open it again | دووبارە مژدەکە ببینەوە | جارەکا دی مزگینیێ ببینە |
| 29 | #7 Bluebird Garden v4 (Little Blue): `familyAlt` | رسم مائي للأبوين مع مولودهما النائم في مهد أزرق | Watercolour parents with their sleeping newborn in a powder-blue bassinet | وێنەی ئاوی دایک و باوک لەگەڵ کۆرپە نووستووەکەیان لە بێشکەیەکی شیندا | وێنەیێ ئاڤی یێ دەیک و بابان دگەل زاروکێ وان یێ نڤستی د بێشکەکا شین دا |
| 30 | #7 Bluebird Garden v4 (Little Blue): `photoAlt` | صورة صغيرنا | Our little one | وێنەی بچکۆلەکەمان | وێنێ بچووکێ مە |
| 31 | #7 Bluebird Garden v4 (Little Blue): `orders` (birth order) | الأوّل، الثاني، الثالث، الرابع | first, second, third, fourth | یەکەم، دووەم، سێیەم، چوارەم | ئێکەمین، دوویەمین، سێیەمین، چارەمین |
| 32 | #7 Bluebird Garden v4 (Little Blue): `days` (0 / N days of love) | أول يوم من الحب / ١٢ يوماً من الحب | Our very first day of love / 12 days of love | یەکەم ڕۆژی خۆشەویستی / ١٢ ڕۆژ لە خۆشەویستی | ئێکەمین ڕۆژا ڤیانێ / ١٢ ڕۆژ ژ ڤیانێ |
| 33 | #8 Rosebird Garden v4 (Little Rose): `welcome` | أهلاً بصغيرتنا | Welcome, little one | بەخێربێیت بچکۆلەکەمان | ب خێر بێی بچووکا مە |
| 34 | #8 Rosebird Garden v4 (Little Rose): `storyTitle2` | وأميرتنا {the} | Our little princess. | کچە شازادە بچکۆلەکەمان | شاهزادا مە یا بچووک |
| 35 | #8 Rosebird Garden v4 (Little Rose): `memoryBody` | أولى نظراتها، أصابعها الصغيرة، وأول حضن. تفاصيل نودّ أن تبقى معنا دائماً. | Her first little looks, her tiny fingers, that very first cuddle. The details we wish we could keep forever. | یەکەم سەیرکردنەکانی، پەنجە بچکۆلەکانی و یەکەم باوەش. ئەو وردەکارییانەی دەمانەوێت هەمیشە لەگەڵمان بن. | ئێکەمین بەرێن وێ، تبلێن وێ یێن بچووک، و ئێکەمین هەمێز. ئەو هوویرکاریێن دڤێین هەردەم دگەل مە بمینن. |
| 36 | #8 Rosebird Garden v4 (Little Rose): `blessing` | جعلها الله فرحةً وبركةً، وغيثاً أينما حلّت. | May her life be filled with love, kindness and blessings, wherever she goes. | جعلها الله فرحةً وبركةً، وغيثاً أينما حلّت. | جعلها الله فرحةً وبركةً، وغيثاً أينما حلّت. |
| 37 | #8 Rosebird Garden v4 (Little Rose): `familyAlt` | رسم مائي للأبوين مع مولودتهما النائمة في مهد وردي | Watercolour parents with their sleeping newborn in a blush-pink bassinet | وێنەی ئاوی دایک و باوک لەگەڵ کۆرپە نووستووەکەیان لە بێشکەیەکی پەمەییدا | وێنەیێ ئاڤی یێ دەیک و بابان دگەل زاروکێ وان یێ نڤستی د بێشکەکا پەمبەیی دا |
| 38 | #8 Rosebird Garden v4 (Little Rose): `photoAlt` | صورة صغيرتنا | Our little one | وێنەی بچکۆلەکەمان | وێنێ بچووکا مە |
| 39 | #8 Rosebird Garden v4 (Little Rose): `orders` (birth order) | الأولى، الثانية، الثالثة، الرابعة | first, second, third, fourth | یەکەم، دووەم، سێیەم، چوارەم | ئێکەمین، دوویەمین، سێیەمین، چارەمین |
| 40 | #8 Rosebird Garden v4 (Little Rose): `days` (0 / N days of love) | أول يوم من الحب / ١٢ يوماً من الحب | Our very first day of love / 12 days of love | یەکەم ڕۆژی خۆشەویستی / ١٢ ڕۆژ لە خۆشەویستی | ئێکەمین ڕۆژا ڤیانێ / ١٢ ڕۆژ ژ ڤیانێ |
| 41 | #7 / #8 v4: the photo place's name (manifest `photos.labels`) | صورة المولود / صورة المولودة | The baby's photo | وێنەی کۆرپەکە | وێنێ زاروکی |
| 42 | #7 / #8 v4: printed poster shape `arch` | قوس | Arch | کەوانە | کەڤان |
| 43 | #7 / #8 v4: printed poster shape `arch-oval` | بيضاوي | Oval | هێلکەیی | هێلکەیی |
| 44 | #7 / #8 v4: printed poster shape `arch-wavy` | إطار متموّج | Wavy frame | چوارچێوەی شەپۆلاوی | چوارچۆڤێ شەپۆلی |
| 45 | #7 / #8 v4: printed poster shape `arch-corners` | إطار بزوايا مقوّسة | Rounded corners | چوارچێوەی گۆشە خڕ | چوارچۆڤێ گۆشە خڕ |

## Batch 52 — security fixes: an order already placed for this invitation — ✅ AUTO-APPROVED (2026-11-07, owner checks in Admin → Translations)

Shown at checkout when someone with only the preview link tries to order an invitation that already has an order (the receipt link is never handed out that way).

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | Checkout: `store.errors.alreadyOrdered` | تم تقديم طلب لهذه الدعوة مسبقاً. افتح رابط الإيصال الذي أرسلناه لك، أو اكتب رقم دعوتك في صفحة «دعوتي». | An order has already been placed for this invitation. Open the receipt link we sent you, or type your invitation number on “My invitation”. | پێشتر داواکاری بۆ ئەم بانگهێشتنامەیە کراوە. لینکی پسوولەکە بکەرەوە کە بۆمان ناردوویت، یان ژمارەی بانگهێشتنامەکەت لە «بانگهێشتنامەکەم» بنووسە. | بەری نوکە داخوازی بۆ ڤێ داخوازنامێ هاتیە کرن. لینکا پسوولێ ڤەکە یا مە بۆ تە هنارتی، یان ژمارا داخوازناما خۆ ل «داخوازناما من» بنڤیسە. |

## Batch 53 — Delal Bridge (#26) v2: the bridge-shaped card — ✅ AUTO-APPROVED (2026-11-07, owner checks in Admin → Translations)

The name of the design's shaped card on the order form (manifest `print.shapes`, `arch-bridge`).

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #26 Delal Bridge v2: card shape `arch-bridge` | جسر | Bridge | پرد | پر |

## Batch 54 — Kurdish example names for storefront samples — ✅ AUTO-APPROVED (2026-11-08, owner checks in Admin → Translations)

`invitationSamples.kurdishNames` (used by a design whose manifest sets `sample.names: 'kurdish'`, e.g. Delal Bridge v2). In Sorani and Badini these are the same lists as `invitationSamples.names` (already approved, batch of the sample names); English has the same names in Latin letters. Nothing new to translate.

## Batch 55 — Delal Bridge (#26) v2: the keepsake page (the owner's «Guest Wishes» artwork) — ✅ AUTO-APPROVED (2026-11-08, owner checks in Admin → Translations)

The keepsake PDF's title and the label before each guest's name (`themes/delal-bridge/v2/copy.ts`). They replace the keepsake's closing line from batch 49, which is no longer printed.

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #26 v2 keepsake: title (`keepsakeTitle`) | أمنيات الضيوف | Guest Wishes | ئاواتەکانی میوانان | هیڤیێن میڤانان |
| 2 | #26 v2 keepsake: before each guest's name (`guestName`) | اسم الضيف: | Guest Name: | ناوی میوان: | ناڤێ میڤانی: |

## Batch 56 — Memory Museum (#27, Couples): the 3D museum of the couple's photos — ✅ AUTO-APPROVED (2026-11-13, owner checks in Admin → Translations)

The design's name, its own words on the page around it (`pageTexts`: «Open the museum» instead of «Open invitation», the shared link's text and the closed page: it is a museum, not an invitation), its changeable lines (the museum's name, the date line, the six rooms' names and few words; manifest `wording`) and its own words around the museum (`themes/memory-museum/v1/copy.ts`: buttons, hints, the editor's help, the sample photos' titles and the sample story). The date line and three room names reuse BAHJAFLIX's approved Kurdish (batches 46–48).

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #27 Memory Museum: design name (manifest `title`) | متحف الذكريات | Memory Museum | مۆزەخانەی یادەوەری | مۆزەخانەیا بیرهاتنان |
| 2 | #27 wording `title`: its label on the order form | اسم متحفكما | Your museum’s name | ناوی مۆزەخانەکەتان | ناڤێ مۆزەخانەیا هەوە |
| 3 | #27 wording `title`: the default | متحف ذكرياتنا | Our Memory Museum | مۆزەخانەی یادەوەرییەکانمان | مۆزەخانەیا بیرهاتنێن مە |
| 4 | #27 wording `since`: its label on the order form | سطر التاريخ | The date line | دێڕی بەروار | رێزا رێکەفتێ |
| 5 | #27 wording `since`: the default | منذ 14 شباط 2019 | Since 14 February 2019 | لە ١٤ی شوباتی ٢٠١٩ەوە | ژ ١٤ی شوباتا ٢٠١٩ێ |
| 6 | #27 wording `room1`: its label on the order form | اسم القاعة الأولى | The first room’s name | ناوی هۆڵی یەکەم | ناڤێ هۆلا ئێکێ |
| 7 | #27 wording `room1`: the default | البداية | The beginning | سەرەتا | دەستپێک |
| 8 | #27 wording `room1Text`: its label on the order form | وصف القاعة الأولى | The first room’s description | وەسفی هۆڵی یەکەم | وەسفا هۆلا ئێکێ |
| 9 | #27 wording `room1Text`: the default | كيف بدأت حكايتنا. | Where our story began. | چیرۆکەکەمان چۆن دەستی پێکرد. | چیرۆکا مە چاوا دەستپێکر. |
| 10 | #27 wording `room2`: its label on the order form | اسم القاعة الثانية | The second room’s name | ناوی هۆڵی دووەم | ناڤێ هۆلا دووێ |
| 11 | #27 wording `room2`: the default | خطوبتنا | Our engagement | دەستگیرانیمان | دەستگیرانیا مە |
| 12 | #27 wording `room2Text`: its label on the order form | وصف القاعة الثانية | The second room’s description | وەسفی هۆڵی دووەم | وەسفا هۆلا دووێ |
| 13 | #27 wording `room2Text`: the default | اليوم الذي قلنا فيه نعم. | The day we said yes. | ئەو ڕۆژەی گوتمان بەڵێ. | ئەو ڕۆژا مە گۆتی بەلێ. |
| 14 | #27 wording `room3`: its label on the order form | اسم القاعة الثالثة | The third room’s name | ناوی هۆڵی سێیەم | ناڤێ هۆلا سێیێ |
| 15 | #27 wording `room3`: the default | زفافنا | Our wedding | زەماوەندەکەمان | داوەتا مە |
| 16 | #27 wording `room3Text`: its label on the order form | وصف القاعة الثالثة | The third room’s description | وەسفی هۆڵی سێیەم | وەسفا هۆلا سێیێ |
| 17 | #27 wording `room3Text`: the default | أجمل يوم في حياتنا. | The most beautiful day of our lives. | جوانترین ڕۆژی ژیانمان. | جوانترین ڕۆژا ژیانا مە. |
| 18 | #27 wording `room4`: its label on the order form | اسم القاعة الرابعة | The fourth room’s name | ناوی هۆڵی چوارەم | ناڤێ هۆلا چارێ |
| 19 | #27 wording `room4`: the default | سفراتنا | Our trips | گەشتەکانمان | گەشتێن مە |
| 20 | #27 wording `room4Text`: its label on the order form | وصف القاعة الرابعة | The fourth room’s description | وەسفی هۆڵی چوارەم | وەسفا هۆلا چارێ |
| 21 | #27 wording `room4Text`: the default | أماكن زرناها معاً. | Places we visited together. | ئەو شوێنانەی پێکەوە سەردانمان کردن. | ئەو جهێن مە پێکڤە سەرەدان کرین. |
| 22 | #27 wording `room5`: its label on the order form | اسم القاعة الخامسة | The fifth room’s name | ناوی هۆڵی پێنجەم | ناڤێ هۆلا پێنجێ |
| 23 | #27 wording `room5`: the default | لحظاتنا | Our moments | ساتەکانمان | دەمێن مە |
| 24 | #27 wording `room5Text`: its label on the order form | وصف القاعة الخامسة | The fifth room’s description | وەسفی هۆڵی پێنجەم | وەسفا هۆلا پێنجێ |
| 25 | #27 wording `room5Text`: the default | لحظات صغيرة لا تُنسى. | Small moments we will never forget. | ساتە بچووکە لەبیرنەکراوەکان. | دەمێن بچووک یێن ژبیرنەکری. |
| 26 | #27 wording `room6`: its label on the order form | اسم القاعة السادسة | The sixth room’s name | ناوی هۆڵی شەشەم | ناڤێ هۆلا شەشێ |
| 27 | #27 wording `room6`: the default | إلى الأبد | Forever | بۆ هەمیشە | بۆ هەروهەر |
| 28 | #27 wording `room6Text`: its label on the order form | وصف القاعة السادسة | The sixth room’s description | وەسفی هۆڵی شەشەم | وەسفا هۆلا شەشێ |
| 29 | #27 wording `room6Text`: the default | وما زالت الحكاية مستمرة. | And the story goes on. | و چیرۆکەکە هێشتا بەردەوامە. | و چیرۆک هێشتا بەردەوامە. |
| 30 | #27 page text `open` (manifest `pageTexts`) | افتح المتحف | Open the museum | مۆزەخانەکە بکەرەوە | مۆزەخانێ ڤەکە |
| 31 | #27 page text `share` (manifest `pageTexts`) | تفضلوا بزيارة متحف ذكرياتنا | Come and visit our memory museum | فەرموون سەردانی مۆزەخانەی یادەوەرییەکانمان بکەن | فەرموون سەرەدانا مۆزەخانەیا بیرهاتنێن مە بکەن |
| 32 | #27 page text `endedTitle` (manifest `pageTexts`) | أُغلق هذا المتحف | This museum has closed | ئەم مۆزەخانەیە داخرا | ئەڤ مۆزەخانە هاتە گرتن |
| 33 | #27 page text `endedBody` (manifest `pageTexts`) | شكراً لزيارتكم. هذا المتحف لم يعد مفتوحاً. | Thank you for visiting. This museum is no longer open. | سوپاس بۆ سەردانەکەتان. ئەم مۆزەخانەیە ئیتر کراوە نییە. | سوپاس بۆ سەرەدانا هەوە. ئەڤ مۆزەخانە ئێدی ڤەکری نینە. |
| 34 | #27 `welcome` | أهلاً بكم في متحفنا | Welcome to our museum | بەخێربێن بۆ مۆزەخانەکەمان | ب خێر بێن بۆ مۆزەخانەیا مە |
| 35 | #27 `loading` | جارٍ فتح المتحف… | Opening the museum… | مۆزەخانەکە دەکرێتەوە… | مۆزەخانە دهێتە ڤەکرن… |
| 36 | #27 `rotate` | أديروا الهاتف بالعرض للتجوّل في المتحف | Turn your phone sideways to walk through the museum | مۆبایلەکەتان بە پانی بسووڕێنن بۆ گەڕان لە مۆزەخانەکەدا | مۆبایلا خۆ ب پانی بزڤڕینن بۆ گەڕیانێ د مۆزەخانێدا |
| 37 | #27 `next` | الصورة التالية | Next photo | وێنەی دواتر | وێنێ دویڤدا |
| 38 | #27 `previous` | السابقة | Previous | پێشوو | یێ بەری |
| 39 | #27 `entrance` | المدخل | Entrance | دەروازە | دەرگەهـ |
| 40 | #27 `story` | قصتنا | Our story | چیرۆکەکەمان | چیرۆکا مە |
| 41 | #27 `close` | إغلاق | Close | داخستن | گرتن |
| 42 | #27 `video` | شاهدوا الفيديو | Watch the video | سەیری ڤیدیۆکە بکەن | سەحکەنە ڤیدیۆیێ |
| 43 | #27 `hintKeys` | اسحبوا للنظر، وامشوا بالأسهم. اضغطوا على صورة للاقتراب منها. | Drag to look around and walk with the arrow keys. Click a photo to walk up to it. | ڕابکێشن بۆ سەیرکردن، و بە تیرەکان بڕۆن. کرتە لە وێنەیەک بکەن بۆ نزیکبوونەوە لێی. | بکێشن بۆ دیتنێ، و ب تیران بچن. کلیک ل سەر وێنەکی بکەن دا نێزیکی وی ببن. |
| 44 | #27 `hintTouch` | اسحبوا للنظر، وامشوا بالدائرة. اضغطوا على صورة للاقتراب منها. | Drag to look around and walk with the circle. Tap a photo to walk up to it. | ڕابکێشن بۆ سەیرکردن، و بە بازنەکە بڕۆن. دەست لە وێنەیەک بدەن بۆ نزیکبوونەوە لێی. | بکێشن بۆ دیتنێ، و ب بازنێ بچن. دەستێ خۆ ل سەر وێنەکی بدەن دا نێزیکی وی ببن. |
| 45 | #27 `guide` | صور المتحف | Photos in the museum | وێنەکانی مۆزەخانە | وێنێن مۆزەخانێ |
| 46 | #27 `room` | القاعة | Room | هۆڵ | هۆل |
| 47 | #27 `addPhoto` | أضيفوا صورة | Add a photo | وێنەیەک زیاد بکەن | وێنەکی زێدە بکەن |
| 48 | #27 `addVideo` | أضيفوا فيديو (يظهر على شاشة المدخل) | Add a video (it plays on the entrance screen) | ڤیدیۆیەک زیاد بکەن (لەسەر شاشەی دەروازە پیشان دەدرێت) | ڤیدیۆیەکێ زێدە بکەن (ل سەر شاشا دەرگەهی دهێتە نیشاندان) |
| 49 | #27 `namesHint` | الاسم | Name | ناو | ناڤ |
| 50 | #27 `storyHint` | اكتبوا قصتكما في سطرين أو ثلاثة… | Write your story in two or three lines… | چیرۆکەکەتان لە دوو بۆ سێ دێڕدا بنووسن… | چیرۆکا خۆ د دوو یان سێ رێزاندا بنڤیسن… |
| 51 | #27 `roomHint` | اسم القاعة | Room name | ناوی هۆڵ | ناڤێ هۆلێ |
| 52 | #27 `roomTextHint` | كلمات قليلة عن هذه القاعة… | A few words about this room… | چەند وشەیەک دەربارەی ئەم هۆڵە… | چەند پەیڤەک ل دۆر ڤێ هۆلێ… |
| 53 | #27 `mapTitle` | خريطة متحفكم | Your museum’s plan | نەخشەی مۆزەخانەکەتان | نەخشەیا مۆزەخانەیا هەوە |
| 54 | #27 `photoHint` | اضغطوا على إطار لإضافة صورة، ثم اكتبوا عنوانها ووصفاً قصيراً يظهر تحتها في المتحف. | Tap a frame to add a photo, then write its title and a short description, shown under it in the museum. | دەست لە چوارچێوەیەک بدەن بۆ زیادکردنی وێنە، پاشان ناونیشانەکەی و وەسفێکی کورت بنووسن کە لە مۆزەخانەکەدا لەژێریدا دەردەکەوێت. | دەستێ خۆ ل سەر چوارچێوەیەکێ بدەن دا وێنەکی زێدە بکەن، پاشان ناڤونیشانێ وی و وەسفەکا کورت بنڤیسن کو د مۆزەخانێدا ل بن وی دیار دبیت. |
| 55 | #27 `leftWall` | الجدار الأيسر | Left wall | دیواری چەپ | دیوارێ چەپێ |
| 56 | #27 `rightWall` | الجدار الأيمن | Right wall | دیواری ڕاست | دیوارێ ڕاستێ |
| 57 | #27 `doorway` | مدخل القاعة | Way in | دەرگای هۆڵ | دەرگەهێ هۆلێ |
| 58 | #27 `titleHint` | اسم المتحف | Museum name | ناوی مۆزەخانە | ناڤێ مۆزەخانێ |
| 59 | #27 `sinceHint` | سطر التاريخ (مثلاً: منذ 2019) | Date line (e.g. Since 2019) | دێڕی بەروار (بۆ نموونە: لە ٢٠١٩ەوە) | رێزا رێکەفتێ (بۆ نموونە: ژ ٢٠١٩ێ) |
| 60 | #27 `editorNote` | القاعات الذهبية ضمن باقتكم. املؤوا المتحف قاعةً قاعة: اسم القاعة ووصفها، ثم صورها الثماني كما تُعلَّق على جدرانها. | The gold rooms are in your package. Fill the museum room by room: the room’s name and description, then its eight photos as they hang on its walls. | هۆڵە زێڕینەکان لە پاکێجەکەتاندان. مۆزەخانەکە هۆڵ بە هۆڵ پڕ بکەنەوە: ناو و وەسفی هۆڵەکە، پاشان هەشت وێنەکەی وەک لەسەر دیوارەکانی هەڵدەواسرێن. | هۆلێن زێڕین د پاکێجا هەوەدا نە. مۆزەخانێ هۆل ب هۆل تژی بکەن: ناڤ و وەسفا هۆلێ، پاشان هەشت وێنێن وێ وەکی ل سەر دیوارێن وێ دهێنە هەلاویستن. |
| 61 | #27 sample photo 1: title (`samples`) | أول لقاء | First meeting | یەکەم دیدار | ئێکەم دیدار |
| 62 | #27 sample photo 1: words (`samples`) | اليوم الذي بدأ فيه كل شيء. | The day it all began. | ئەو ڕۆژەی هەموو شتێک دەستی پێکرد. | ئەو ڕۆژا هەمی تشت پێ دەستپێکری. |
| 63 | #27 sample photo 2: title (`samples`) | على الشاطئ | On the beach | لە کەناری دەریا | ل بەر دەریایێ |
| 64 | #27 sample photo 2: words (`samples`) | مساء هادئ والبحر أمامنا. | A quiet evening by the sea. | ئێوارەیەکی هێمن و دەریا لەبەردەممان. | ئێڤارەکا هێمن و دەریا ل بەرامبەری مە. |
| 65 | #27 sample photo 3: title (`samples`) | الخطوبة | Engagement | دەستگیرانی | دەستگیرانی |
| 66 | #27 sample photo 3: words (`samples`) | اللحظة التي قلنا فيها: نعم. | The moment we said yes. | ئەو ساتەی گوتمان: بەڵێ. | ئەو دەمێ مە گۆتی: بەلێ. |
| 67 | #27 sample photo 4: title (`samples`) | ليلة الزفاف | Our wedding night | شەوی زەماوەند | شەڤا داوەتێ |
| 68 | #27 sample photo 4: words (`samples`) | أجمل ليلة في حياتنا. | The most beautiful night of our lives. | جوانترین شەوی ژیانمان. | جوانترین شەڤا ژیانا مە. |
| 69 | #27 sample photo 5: title (`samples`) | سفرتنا الأولى | Our first trip | یەکەم گەشتمان | ئێکەم گەشتا مە |
| 70 | #27 sample photo 5: words (`samples`) | مدينة جديدة وذكريات لا تُنسى. | A new city and memories to keep. | شارێکی نوێ و یادەوەرییەکی لەبیرنەکراو. | باژێرەکێ نوو و بیرهاتنێن ژبیرنەکری. |
| 71 | #27 sample photo 6: title (`samples`) | معاً | Together | پێکەوە | پێکڤە |
| 72 | #27 sample photo 6: words (`samples`) | ضحكة تكفي لعمر كامل. | One laugh is enough for a lifetime. | پێکەنینێک بۆ تەواوی تەمەن بەسە. | کەنیەک بۆ هەمی ژیانێ بەسە. |
| 73 | #27 `sampleStory` | التقينا صدفة، ومنذ ذلك اليوم صار كل يوم معاً ذكرى تستحق أن تُعلَّق على جدار. هذا متحفنا الصغير، أهلاً بكم. | We met by chance, and since that day every day together has been a memory worth hanging on a wall. This is our little museum. Welcome. | بە ڕێکەوت یەکترمان بینی، و لەو ڕۆژەوە هەموو ڕۆژێکی پێکەوە بووە یادەوەرییەک کە شایەنی هەڵواسینە لەسەر دیوار. ئەمە مۆزەخانە بچووکەکەمانە، بەخێربێن. | ب ڕێکەفت مە ئێک دیت، و ژ وێ ڕۆژێ هەر ڕۆژەکا پێکڤە بوویە بیرهاتنەک کو هێژایی هەلاویستنێ یە ل سەر دیواری. ئەڤە مۆزەخانەیا مە یا بچووکە، ب خێر بێن. |

## Batch 57 — Memory Museum (#27): the design's description and its three packages — ✅ AUTO-APPROVED (2026-11-13, owner checks in Admin → Translations)

The design's description (filled in on deploy, `src/server/catalog/owner-setup.ts`) and the names and descriptions of its three packages (2, 4 and 6 rooms; made in Admin with the owner's prices, texts in `docs/themes/memory-museum/PACKAGES.md`).

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #27 Memory Museum: the design's description (Admin → the design) | متحف ثلاثي الأبعاد لذكرياتكما: يتجوّل ضيوفكم بين قاعاته من هاتفهم أو حاسوبهم، ويرون صوركم معلّقة على الجدران كلوحات فنية، لكل صورة عنوانها ووصفها ولكل قاعة اسمها، ويُعرض الفيديو على شاشة المدخل. | A 3D museum of your memories: your guests walk through its rooms on their phone or computer and see your photos hanging on the walls like paintings, each with its own title and words, each room with its own name, and your video on the screen at the entrance. | مۆزەخانەیەکی سێ ڕەهەندی بۆ یادەوەرییەکانتان: میوانەکانتان لە مۆبایل یان کۆمپیوتەرەکەیانەوە بە هۆڵەکانیدا دەگەڕێن و وێنەکانتان وەک تابلۆ لەسەر دیوارەکان دەبینن، هەر وێنەیەک بە ناونیشان و وەسفی خۆی و هەر هۆڵێک بە ناوی خۆی، و ڤیدیۆکەتان لەسەر شاشەی دەروازە. | مۆزەخانەکا سێ ڕەهەندی بۆ بیرهاتنێن هەوە: میڤانێن هەوە ژ مۆبایل یان کۆمپیوتەرا خۆ د هۆلێن ویدا دگەڕن و وێنێن هەوە وەکی تابلۆیان ل سەر دیواران دبینن، هەر وێنەک ب ناڤونیشان و وەسفا خۆ و هەر هۆلەک ب ناڤێ خۆ، و ڤیدیۆیا هەوە ل سەر شاشا دەرگەهی. |
| 2 | #27 package «1. Two rooms»: name | قاعتان | 2 rooms | دوو هۆڵ | دوو هۆل |
| 3 | #27 package «1. Two rooms»: description | الجناح الأمامي: القاعتان أمام المدخل مباشرة، تتسعان لـ16 صورة، لكل صورة عنوانها ووصفها، مع الفيديو على شاشة المدخل. | The front wing: the two rooms straight ahead of the entrance, for 16 photos, each with its own title and words, and your video on the entrance screen. | باڵی پێشەوە: ئەو دوو هۆڵەی ڕاستەوخۆ بەرامبەر دەروازەن، بۆ ١٦ وێنە، هەر وێنەیەک بە ناونیشان و وەسفی خۆی، لەگەڵ ڤیدیۆکەتان لەسەر شاشەی دەروازە. | باڵێ پێشێ: ئەو دوو هۆلێن ڕاستەوخۆ بەرامبەری دەرگەهی، بۆ ١٦ وێنەیان، هەر وێنەک ب ناڤونیشان و وەسفا خۆ، دگەل ڤیدیۆیا هەوە ل سەر شاشا دەرگەهی. |
| 4 | #27 package «2. Four rooms»: name | أربع قاعات | 4 rooms | چوار هۆڵ | چار هۆل |
| 5 | #27 package «2. Four rooms»: description | الجناحان الأمامي والأيسر: أربع قاعات تتسع لـ32 صورة، لكل صورة عنوانها ووصفها، مع الفيديو على شاشة المدخل. | The front and left wings: four rooms for 32 photos, each with its own title and words, and your video on the entrance screen. | باڵی پێشەوە و باڵی چەپ: چوار هۆڵ بۆ ٣٢ وێنە، هەر وێنەیەک بە ناونیشان و وەسفی خۆی، لەگەڵ ڤیدیۆکەتان لەسەر شاشەی دەروازە. | باڵێ پێشێ و باڵێ چەپێ: چار هۆل بۆ ٣٢ وێنەیان، هەر وێنەک ب ناڤونیشان و وەسفا خۆ، دگەل ڤیدیۆیا هەوە ل سەر شاشا دەرگەهی. |
| 6 | #27 package «3. The whole museum»: name | المتحف كاملاً | The whole museum | هەموو مۆزەخانەکە | هەمی مۆزەخانە |
| 7 | #27 package «3. The whole museum»: description | المتحف بأجنحته الثلاثة: ست قاعات تتسع لـ48 صورة، لكل صورة عنوانها ووصفها، مع الفيديو على شاشة المدخل. | All three wings: six rooms for 48 photos, each with its own title and words, and your video on the entrance screen. | هەر سێ باڵەکەی مۆزەخانە: شەش هۆڵ بۆ ٤٨ وێنە، هەر وێنەیەک بە ناونیشان و وەسفی خۆی، لەگەڵ ڤیدیۆکەتان لەسەر شاشەی دەروازە. | هەر سێ باڵێن مۆزەخانێ: شەش هۆل بۆ ٤٨ وێنەیان، هەر وێنەک ب ناڤونیشان و وەسفا خۆ، دگەل ڤیدیۆیا هەوە ل سەر شاشا دەرگەهی. |

## Batch 58 — the Friends section, and Memory Museum (#27) v2: friends' words and the wall colours — ✅ AUTO-APPROVED (2026-11-14, owner checks in Admin → Translations)

The new section «Friends» (seeded, `src/server/catalog/seed.ts`) with its field labels; Memory Museum v2's words for friends (a museum ordered in the Friends section: the rooms' default names and words, `themes/memory-museum/v2/rooms.ts`, and two sample photos' words, `copy.ts`); the five wall colours the owner offers (colour sets, `src/server/catalog/owner-setup.ts`); and the template editor's colour choice (`template.colors`, `template.colorsOriginal`).

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | Section «Friends»: its name | للأصدقاء | Friends | بۆ هاوڕێیان | بۆ هەڤالان |
| 2 | Section «Friends»: field `person_1_name` | اسم الصديق الأول | First friend’s name | ناوی هاوڕێی یەکەم | ناڤێ هەڤالێ ئێکێ |
| 3 | Section «Friends»: field `person_2_name` | اسم الصديق الثاني | Second friend’s name | ناوی هاوڕێی دووەم | ناڤێ هەڤالێ دووێ |
| 4 | Section «Friends»: field `invitation_message` | قصتكم | Your story | چیرۆکەکەتان | چیرۆکا هەوە |
| 5 | #27 v2, friends: room 1's default name | كيف تعارفنا | How we met | چۆن یەکترمان ناسی | چاوا مە ئێک ناسی |
| 6 | #27 v2, friends: room 2's default name | سفراتنا | Our trips | گەشتەکانمان | گەشتێن مە |
| 7 | #27 v2, friends: room 3's default name | مغامراتنا | Our adventures | سەرکێشییەکانمان | سەرکێشیێن مە |
| 8 | #27 v2, friends: room 4's default name | احتفالاتنا | Our celebrations | ئاهەنگەکانمان | ئاهەنگێن مە |
| 9 | #27 v2, friends: room 5's default name | ضحكاتنا | Our laughs | پێکەنینەکانمان | کەنیێن مە |
| 10 | #27 v2, friends: room 6's default name | أصدقاء للأبد | Friends forever | هاوڕێ بۆ هەمیشە | هەڤال بۆ هەروهەر |
| 11 | #27 v2, friends: room 1's default words | اليوم الذي بدأت فيه صداقتنا. | The day our friendship began. | ئەو ڕۆژەی هاوڕێیەتیمان دەستی پێکرد. | ئەو ڕۆژا هەڤالینیا مە دەستپێکری. |
| 12 | #27 v2, friends: room 2's default words | أماكن زرناها معاً. | Places we visited together. | ئەو شوێنانەی پێکەوە سەردانمان کردن. | ئەو جهێن مە پێکڤە سەرەدان کرین. |
| 13 | #27 v2, friends: room 3's default words | كل ما جرّبناه معاً. | Everything we tried together. | هەموو ئەو شتانەی پێکەوە تاقیمان کردەوە. | هەمی ئەو تشتێن مە پێکڤە تاقیکرین. |
| 14 | #27 v2, friends: room 4's default words | أعياد الميلاد والمناسبات. | Birthdays and special days. | ڕۆژانی لەدایکبوون و بۆنە تایبەتەکان. | ڕۆژێن ژدایکبوونێ و بۆنەیێن تایبەت. |
| 15 | #27 v2, friends: room 5's default words | لحظات صغيرة لا تُنسى. | Small moments we will never forget. | ساتە بچووکە لەبیرنەکراوەکان. | دەمێن بچووک یێن ژبیرنەکری. |
| 16 | #27 v2, friends: room 6's default words | وما زالت الحكاية مستمرة. | And the story goes on. | و چیرۆکەکە هێشتا بەردەوامە. | و چیرۆک هێشتا بەردەوامە. |
| 17 | #27 v2, friends: sample photo 3's title | يوم التخرج | Graduation day | ڕۆژی دەرچوون | ڕۆژا دەرچوونێ |
| 18 | #27 v2, friends: sample photo 3's words | اليوم الذي تخرّجنا فيه معاً. | The day we graduated together. | ئەو ڕۆژەی پێکەوە دەرچووین. | ئەو ڕۆژا ئەم پێکڤە دەرچووین. |
| 19 | #27 v2, friends: sample photo 4's title | حفلة عيد الميلاد | Birthday party | ئاهەنگی ڕۆژی لەدایکبوون | ئاهەنگا ڕۆژا ژدایکبوونێ |
| 20 | #27 v2, friends: sample photo 4's words | كعكة وشموع وضحكات. | Cake, candles and laughter. | کێک و مۆم و پێکەنین. | کێک و مۆم و کەنی. |
| 21 | #27 colour set (walls #6e2a35) | عنابي داكن | Deep Burgundy | شەرابیی تۆخ | شەرابیێ تاری |
| 22 | #27 colour set (walls #9aab8f) | أخضر مريمية هادئ | Muted Sage Green | سەوزی کاڵی مێرامی | کەسکێ کاڵێ مێرامی |
| 23 | #27 colour set (walls #8ea3b5) | أزرق مغبر | Dusty Blue | شینی تۆزاوی | شینێ تۆزاوی |
| 24 | #27 colour set (walls #d9b0aa) | وردي ناعم | Soft Rose | پەمەیی نەرم | پەمبەیی نەرم |
| 25 | #27 colour set (walls #a8977f) | رمادي بني دافئ | Warm Taupe | قاوەیی خۆڵەمێشیی گەرم | قاوەیی خۆلەمێشیێ گەرم |
| 26 | Template editor (`template.colors`): the colour choice's heading when a design doesn't name its colour | الألوان | Colours | ڕەنگەکان | ڕەنگ |
| 27 | Template editor (`template.colorsOriginal`): the design's own colour | اللون الأصلي | Original colour | ڕەنگی ڕەسەن | ڕەنگێ ڕەسەن |

## Batch 59 — Memory Museum (#27): olive green instead of muted sage green, and the customer's choice of no music — ✅ AUTO-APPROVED (2026-11-14, owner checks in Admin → Translations)

The owner asked for olive green in place of muted sage green. Deploys rename the sage colour set (batch 58, row 22) to
this one while the owner hasn't changed it in Admin.

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #27 colour set (walls #6f7a45) | أخضر زيتوني | Olive Green | سەوزی زەیتوونی | کەسکێ زەیتوونی |
| 2 | Template editor (`template.music`): the heading over the music choice | الموسيقى في الخلفية | Background music | مۆسیقای پاشبنەما | مۆسیقایا پاشبنەمایێ |
| 3 | Template editor (`template.musicOn`) | مع موسيقى | With music | لەگەڵ مۆسیقا | دگەل مۆسیقایێ |
| 4 | Template editor (`template.musicOff`) | بدون موسيقى | No music | بێ مۆسیقا | بێ مۆسیقا |


## Batch 60 — Ever Bloom (#28, couples) and Erbil · Hewlêr (#29, weddings): their pages, the printed card and the letter field — ✅ AUTO-APPROVED (2026-11-14, owner checks in Admin → Translations)

Ever Bloom's fixed page texts and the lines the customer may rewrite in place (`themes/ever-bloom/v1/copy.ts`), its
photo places; the new couples field `letter` (the customer's own letter) and its samples; Erbil · Hewlêr's page texts
(`themes/erbil-hewler/v1/copy.ts`) and the texts printed on its card and arch card (`print/words.ts`).

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #28 Ever Bloom: the design’s name | إيفر بلوم | Ever Bloom | ئێڤەر بلووم | ئێڤەر بلووم |
| 2 | #28 wording `title`: its label in the editor | العنوان | The title | ناونیشان | ناڤونیشان |
| 3 | #28 wording `intro`: its label in the editor | السطر تحت العنوان | The line under the title | دێڕی ژێر ناونیشان | رێزا ژێر ناڤونیشانی |
| 4 | #28 wording `memoryTitle`: its label in the editor | عنوان الصور | The photos’ title | ناونیشانی وێنەکان | ناڤونیشانێ وێنەیان |
| 5 | #28 wording `memoryIntro`: its label in the editor | السطر تحت عنوان الصور | The line under the photos’ title | دێڕی ژێر ناونیشانی وێنەکان | رێزا ژێر ناڤونیشانێ وێنەیان |
| 6 | #28 wording `salutation`: its label in the editor | بداية الرسالة | The letter’s greeting | سڵاوی نامەکە | سلاڤا نامێ |
| 7 | #28 wording `signoff`: its label in the editor | ختام الرسالة | The letter’s closing | کۆتاییی نامەکە | دوماهیا نامێ |
| 8 | #28 wording `footer`: its label in the editor | السطر الأخير | The last line | دوایین دێڕ | دوماهیک رێز |
| 9 | #28 wording `footerSub`: its label in the editor | تحت السطر الأخير | Under the last line | ژێر دوایین دێڕ | ژێر دوماهیک رێزێ |
| 10 | #28 wording `title`: the line | منّي إليك. | From me to you. | لە منەوە بۆ تۆ. | ژ من بۆ تە. |
| 11 | #28 wording `intro`: the line | لكل اللحظات الصغيرة التي تصنع حكايتنا. | For all the little moments that make us, us. | بۆ هەموو ئەو ساتە بچووکانەی چیرۆکەکەمان دروست دەکەن. | بۆ هەمی ئەو دەمێن بچووک یێن چیرۆکا مە چێدکەن. |
| 12 | #28 wording `memoryTitle`: the line | نحن، في لحظات. | Us, in moments. | ئێمە، لە ساتەکاندا. | ئەم، د دەمان دا. |
| 13 | #28 wording `memoryIntro`: the line | أيام أتمنى لو تبقى إلى الأبد. | The days I wish I could keep forever. | ئەو ڕۆژانەی خۆزگە بۆ هەمیشە بمانایەتەوە. | ئەو ڕۆژێن من دڤێت هەروهەر بمینن. |
| 14 | #28 wording `salutation`: the line | حبيبي، | My love, | خۆشەویستەکەم، | خۆشتڤیێ من، |
| 15 | #28 wording `signoff`: the line | لك دائماً، | Always yours, | هەمیشە هی تۆم، | هەردەم یێ تە مە، |
| 16 | #28 wording `footer`: the line | سأختارك دائماً. | I’ll always choose you. | هەمیشە تۆ هەڵدەبژێرم. | ئەز هەردەم دێ تە هەلبژێرم. |
| 17 | #28 wording `footerSub`: the line | في أبسط الأشياء، وفي كل شيء. | In the little things. In everything. | لە بچووکترین شتەکاندا، لە هەموو شتێکدا. | د بچووکترین تشتان دا، د هەمی تشتان دا. |
| 18 | #28 page text `giftFor` | لك، | For you, | بۆ تۆ، | بۆ تە، |
| 19 | #28 page text `hint` | مفاجأة صغيرة، لأنك تستحق | a little surprise, just because | سوپرایزێکی بچووک، تەنها لەبەر ئەوەی شایەنی | سوپرایزەکا بچووک، چونکی تو هێژایی |
| 20 | #28 page text `tap` | اضغط لفتح الهدية | Tap to open | دەست بنێ بۆ کردنەوەی دیارییەکە | دەستێ بدە بۆ ڤەکرنا دیاریێ |
| 21 | #28 page text `eyebrow` | هدية صغيرة من القلب | A little gift of love | دیارییەکی بچووک لە دڵەوە | دیاریەکا بچووک ژ دلی |
| 22 | #28 page text `continue` | المزيد من الحب | A little further | خۆشەویستیی زیاتر | ڤیانا پتر |
| 23 | #28 page text `memories` | عالمنا الصغير | Our little world | جیهانە بچووکەکەمان | جیهانا مە یا بچووک |
| 24 | #28 page text `letterLabel` | كلمات من القلب | Something I wanted to say | وشەگەلێک لە دڵەوە | پەیڤێن ژ دلی |
| 25 | #28 page text `replay` | أعد عرض الزهور | Replay the flowers | گوڵەکان دووبارە ببینەوە | گولان جارەکا دی ببینە |
| 26 | #28 page text `addPhoto` | أضف صورة | Add a photo | وێنەیەک زیاد بکە | وێنەیەکی زێدە بکە |
| 27 | #28 page text `namePlaceholder` | الاسم | Name | ناو | ناڤ |
| 28 | #28 page text `letterPlaceholder` | اكتب رسالتك هنا… | Write your letter here… | نامەکەت لێرە بنووسە… | نامەیا خۆ ل ڤێرێ بنڤیسە… |
| 29 | #28 photo place 1 | الصورة الكبيرة | The big photo | وێنە گەورەکە | وێنێ مەزن |
| 30 | #28 photo place 2 | الصورة الصغيرة | The small photo | وێنە بچووکەکە | وێنێ بچووک |
| 31 | #28 photo place 3 | الصورة الطويلة | The tall photo | وێنە درێژەکە | وێنێ درێژ |
| 32 | #29 Erbil · Hewlêr: the design’s name | هەولێر | Erbil · Hewlêr | هەولێر | هەولێر |
| 33 | #29 page text `cityLine` | أربيل · كردستان | Erbil · Kurdistan | هەولێر · کوردستان | هەولێر · کوردستان |
| 34 | #29 page text `wedding` | يحتفلان بزفافهما | are getting married | ئاهەنگی هاوسەرگیرییان دەگێڕن | ئاهەنگا زەواجا خۆ دگێڕن |
| 35 | #29 page text `engagement` | يحتفلان بخطوبتهما | are getting engaged | ئاهەنگی دەستگیرانییان دەگێڕن | ئاهەنگا دەستگیرانیا خۆ دگێڕن |
| 36 | #29 page text `cue` | اضغط للفتح | Tap to open | دەست بنێ بۆ کردنەوە | دەستێ بدە بۆ ڤەکرنێ |
| 37 | #29 page text `citadelEyebrow` | ٠١ · قلعة أربيل | 01 · The Citadel of Erbil | ٠١ · قەڵای هەولێر | ٠١ · کەلها هەولێرێ |
| 38 | #29 page text `citadelTitle` | قلبُ | The heart | دڵی | دلێ |
| 39 | #29 page text `citadelEm` | مدينتنا. | of our city. | شارەکەمان. | باژێرێ مە. |
| 40 | #29 page text `citadelLine` | بعض الأماكن جزءٌ من كل حكاية. | Some places are part of every story. | هەندێک شوێن بەشێکن لە هەموو چیرۆکێک. | هندەک جه پشکەکن ژ هەمی چیرۆکان. |
| 41 | #29 page text `squareNote` | ساحة شار | Shar Square | گۆڕەپانی شار | گۆڕەپانا شار |
| 42 | #29 page text `minaretNote` | منارة الجولي | Choli Minaret | منارەی چۆلی | منارا چۆلی |
| 43 | #29 page text `cityEyebrow` | هنا بدأت حكايتنا | Where our story begins | لێرەوە چیرۆکەکەمان دەست پێدەکات | ژ ڤێرێ چیرۆکا مە دەستپێدکەت |
| 44 | #29 page text `cityTitle` | في قلب | In the heart | لە دڵی | د دلێ |
| 45 | #29 page text `cityEm` | هەولێر. | of Hewlêr. | هەولێردا. | هەولێرێ دا. |
| 46 | #29 page text `together` | مع عائلتينا | Together with our families | لەگەڵ هەردوو خێزانەکەمان | دگەل هەردوو مالباتێن مە |
| 47 | #29 page text `city` | أربيل، كردستان | Erbil, Kurdistan | هەولێر، کوردستان | هەولێر، کوردستان |
| 48 | #29 page text `welcomeEyebrow` | شيءٌ من مدينتنا، وعمرٌ معاً. | A little of our city. A lifetime together. | کەمێک لە شارەکەمان، تەمەنێک پێکەوە. | هندەک ژ باژێرێ مە، تەمەنەک پێکڤە. |
| 49 | #29 page text `welcomeTitle` | حيث جذورنا عميقة، | Where our roots run deep, | لەو شوێنەی ڕەگمان قووڵە، | ل وی جهێ ڕەهێن مە کویرن، |
| 50 | #29 page text `welcomeEm` | وحيث تبدأ حكايتنا. | and our story begins. | و چیرۆکەکەمان دەست پێدەکات. | و چیرۆکا مە دەستپێدکەت. |
| 51 | #29 page text `atlasEyebrow` | الشوارع التي جمعتنا | The streets that bring us together | ئەو شەقامانەی کۆمانیان کردەوە | ئەو جادێن ئەم کۆمکرین |
| 52 | #29 page text `atlasTitle` | مدينةٌ منسوجة | A city woven | شارێک کە چنراوە | باژێرەک یێ هاتییە ڕستن |
| 53 | #29 page text `atlasEm` | في حكايتنا. | into our story. | لە چیرۆکەکەماندا. | د چیرۆکا مە دا. |
| 54 | #29 page text `atlasIntro` | شوارع هەولێر المألوفة، من القلعة إلى الساحة القديمة وحديقة المنارة. | The familiar streets of Hewlêr, from the Citadel to the old square and Minaret Park. | شەقامە ناسراوەکانی هەولێر، لە قەڵاوە بۆ گۆڕەپانە کۆنەکە و پارکی منارە. | جادێن نیاسکری یێن هەولێرێ، ژ کەلهێ بۆ گۆڕەپانا کەڤن و پارکا منارێ. |
| 55 | #29 page text `atlasChoose` | اختر معلماً من المدينة | Choose a city landmark | شوێنەوارێکی شار هەڵبژێرە | جهەکێ دیار ژ باژێری هەلبژێرە |
| 56 | #29 page text `citadel` | القلعة | The Citadel | قەڵا | کەلها |
| 57 | #29 page text `square` | ساحة شار | Shar Square | گۆڕەپانی شار | گۆڕەپانا شار |
| 58 | #29 page text `minaret` | منارة الجولي | Choli Minaret | منارەی چۆلی | منارا چۆلی |
| 59 | #29 page text `citadelText` | ظلّ الحجر الدافئ الذي يرحّب بنا في بيتنا. | The warm stone silhouette that welcomes us home. | سێبەری بەردە گەرمەکە کە بەخێرهاتنمان دەکات بۆ ماڵەوە. | سیبەرا بەرێ گەرم یا بخێرهاتنا مە دکەت بۆ مالێ. |
| 60 | #29 page text `squareText` | طوبٌ ذهبي، وماءٌ بارد، ومكانٌ يجمعنا. | Golden brick, cool water, and a place to gather. | خشتی زێڕین، ئاوی فێنک، و شوێنێک بۆ کۆبوونەوە. | خشتێ زێڕین، ئاڤا فێنک، و جهەک بۆ کۆمبوونێ. |
| 61 | #29 page text `minaretText` | معلمٌ مألوف، مرسومٌ بألوان مدينتنا. | A familiar landmark, drawn in the colours of our city. | شوێنەوارێکی ناسراو، کێشراو بە ڕەنگەکانی شارەکەمان. | جهەکێ دیار و نیاسکری، ب ڕەنگێن باژێرێ مە هاتییە کێشان. |
| 62 | #29 page text `mapHeading` | هەولێر | Hewlêr | هەولێر | هەولێر |
| 63 | #29 page text `mapSub` | شوارع ومعالم · أربيل | Streets & landmarks · Erbil | شەقام و شوێنەوارەکان · هەولێر | جادە و جهێن دیار · هەولێر |
| 64 | #29 page text `north` | ش ↑ | N ↑ | باکوور ↑ | باکوور ↑ |
| 65 | #29 page text `scale` | ٥٠٠ م | 500 m | ٥٠٠ م | ٥٠٠ م |
| 66 | #29 page text `mapAlt` | خريطة وسط أربيل بشوارعها والقلعة والحدائق حولها | Map of central Erbil with its streets, the Citadel and the parks around it | نەخشەی ناوەندی هەولێر بە شەقامەکانی، قەڵا و پارکەکانی دەوروبەری | نەخشەیا ناڤەندا هەولێرێ ب جادێن وێ، کەلها و پارکێن دەوروبەر |
| 67 | #29 page text `googleMaps` | افتح في خرائط Google ↗ | Explore in Google Maps ↗ | لە Google Maps بیبینە ↗ | ل Google Maps ببینە ↗ |
| 68 | #29 page text `countEyebrow` | كل يومٍ نقترب قليلاً | Every day, a little closer | هەموو ڕۆژێک کەمێک نزیکتر | هەر ڕۆژەکێ هندەکێ نێزیکتر |
| 69 | #29 page text `countTitle` | حتى نحتفل. | Until we celebrate. | تا ئاهەنگ دەگێڕین. | هەتا ئاهەنگێ دگێڕین. |
| 70 | #29 page text `detailsEyebrow` | الاحتفال | The celebration | ئاهەنگەکە | ئاهەنگ |
| 71 | #29 page text `detailsTitle` | اليوم. | The day. | ڕۆژەکە. | ڕۆژ. |
| 72 | #29 page text `detailsEm` | والمكان. | The place. | شوێنەکە. | جه. |
| 73 | #29 page text `erbilTime` | بتوقيت أربيل | Erbil time | کاتی هەولێر | دەمێ هەولێرێ |
| 74 | #29 page text `openLocation` | افتح الموقع ↗ | Open location ↗ | شوێنەکە بکەرەوە ↗ | جهی ڤەکە ↗ |
| 75 | #29 page text `postcardEyebrow` | بطاقة بريدية من مدينتنا | A postcard from our city | کارتێکی پۆستی لە شارەکەمانەوە | کارتەکا پۆستێ ژ باژێرێ مە |
| 76 | #29 page text `postcardTitle` | مع الحب، | With love, | بە خۆشەویستییەوە، | ب ڤیان، |
| 77 | #29 page text `postcardEm` | من هەولێر. | from Hewlêr. | لە هەولێرەوە. | ژ هەولێرێ. |
| 78 | #29 page text `postcardLine` | القلعة والساحة القديمة ومنارة الجولي، مجتمعةً في ذكرى مرسومة بالألوان المائية. | The Citadel, the old square, and Choli Minaret, gathered in one watercolor keepsake. | قەڵا، گۆڕەپانە کۆنەکە و منارەی چۆلی، کۆکراونەتەوە لە یادگارییەکی ئاوڕەنگدا. | کەلها، گۆڕەپانا کەڤن و منارا چۆلی، د بیرهاتنەکا ئاڤڕەنگ دا کۆمبووینە. |
| 79 | #29 page text `turnOver` | اضغط على البطاقة لتقلبها | Tap the postcard to turn it over | دەست بنێ بە کارتەکەدا بۆ وەرگێڕانی | دەستێ بدە کارتێ دا بۆ زڤڕاندنێ |
| 80 | #29 page text `turnLabel` | اقلب بطاقة هەولێر البريدية | Turn over the Hewlêr postcard | کارتی پۆستیی هەولێر وەربگێڕە | کارتا پۆستێ یا هەولێرێ بزڤڕینە |
| 81 | #29 page text `edition` | إصدار هەولێر | The Hewlêr edition | چاپی هەولێر | چاپا هەولێرێ |
| 82 | #29 page text `keepTitle` | مدينةٌ | A city to | شارێک | باژێرەک |
| 83 | #29 page text `keepEm` | نبقيها قريبة. | keep close. | لە نزیکمان بمێنێتەوە. | نێزیکی مە بمینیت. |
| 84 | #29 page text `keep1` | حجرٌ ذهبي فوق الساحة، وساعةٌ مألوفة، والمنارة ترتفع بجانب طريقٍ هادئ. | Golden stone above the square. A familiar clock. The Minaret rising beside a quiet path. | بەردی زێڕین لە سەر گۆڕەپانەکە، کاتژمێرێکی ناسراو، و منارەکە لە تەنیشت ڕێگایەکی ئارام بەرز دەبێتەوە. | بەرێ زێڕین ل سەر گۆڕەپانێ، دەمژمێرەکا نیاسکری، و منارە ل تەنشت ڕێکەکا ئارام بلند دبیت. |
| 85 | #29 page text `keep2` | قطعةٌ صغيرة من البيت، جاهزةٌ لتُرسَل. | A little piece of home, ready to send. | پارچەیەکی بچووک لە ماڵەوە، ئامادەیە بۆ ناردن. | پارچەکا بچووک ژ مالێ، ئامادەیە بۆ هنارتنێ. |
| 86 | #29 page text `photoEyebrow` | أجمل مكانٍ أن نكون معاً | Our favourite place is together | خۆشترین شوێن ئەوەیە کە پێکەوە بین | خۆشترین جه ئەوە کو ئەم پێکڤە بین |
| 87 | #29 page text `photoTitle` | لحظةٌ، | A moment, | ساتێک، | دەمەک، |
| 88 | #29 page text `photoEm` | محفوظةٌ إلى الأبد. | kept forever. | بۆ هەمیشە پارێزراو. | بۆ هەروهەر پاراستی. |
| 89 | #29 page text `replyEyebrow` | حضوركم أجمل هدية | Your presence is our favourite gift | ئامادەبوونتان خۆشترین دیارییە | ئامادەبوونا هەوە خۆشترین دیاریە |
| 90 | #29 page text `replyTitle` | هل ستكونون | Will you | ئایا دێنە | ئەرێ هوین دێ |
| 91 | #29 page text `replyEm` | معنا؟ | join us? | لامان؟ | ئێنە نک مە؟ |
| 92 | #29 page text `wishesEyebrow` | تهانيكم | Your wishes | پیرۆزباییەکانتان | پیرۆزباهیێن هەوە |
| 93 | #29 page text `farewellEyebrow` | مع الحب، من كردستان | With love, from Kurdistan | بە خۆشەویستییەوە، لە کوردستانەوە | ب ڤیان، ژ کوردستانێ |
| 94 | #29 page text `farewellTitle` | صحبةٌ طيبة. | Good company. | هاوڕێیەتیی خۆش. | هەڤالینیا خۆش. |
| 95 | #29 page text `farewellEm` | وبداياتٌ جميلة. | Beautiful beginnings. | سەرەتای جوان. | دەستپێکێن جوان. |
| 96 | #29 page text `backTop` | العودة إلى البداية ↑ | Back to the beginning ↑ | گەڕانەوە بۆ سەرەتا ↑ | زڤڕین بۆ دەستپێکێ ↑ |
| 97 | #29 page text `mapLicense` | الخرائط من بيانات شوارع حقيقية. © OpenStreetMap contributors · ODbL | Maps use real street data. © OpenStreetMap contributors · ODbL | نەخشەکان داتای ڕاستەقینەی شەقامەکانن. © OpenStreetMap contributors · ODbL | نەخشە داتایێن ڕاستەقینە یێن جادانن. © OpenStreetMap contributors · ODbL |
| 98 | #29 printed text `together` | مع عائلتينا | Together with our families | لەگەڵ هەردوو خێزانەکەمان | دگەل هەردوو مالباتێن مە |
| 99 | #29 printed text `inviteWedding` | ندعوكم لتشاركونا بداية حكايتنا إلى الأبد. | invite you to celebrate the beginning of our forever. | بانگهێشتتان دەکەین بۆ ئاهەنگی سەرەتای هەمیشەییمان. | مە هوین داخوازکرین بۆ ئاهەنگا دەستپێکا هەروهەریا مە. |
| 100 | #29 printed text `inviteEngagement` | ندعوكم لتشاركونا فرحة خطوبتنا. | invite you to celebrate our engagement. | بانگهێشتتان دەکەین بۆ ئاهەنگی دەستگیرانیمان. | مە هوین داخوازکرین بۆ ئاهەنگا دەستگیرانیا مە. |
| 101 | #29 printed text `city` | أربيل · كردستان | Erbil · Kurdistan | هەولێر · کوردستان | هەولێر · کوردستان |
| 102 | #29 printed text `footer` | حيث جذورنا عميقة، وحيث تبدأ حكايتنا | Where our roots run deep & our story begins | لەو شوێنەی ڕەگمان قووڵە و چیرۆکەکەمان دەست پێدەکات | ل وی جهێ ڕەهێن مە کویرن و چیرۆکا مە دەستپێدکەت |
| 103 | #29 printed text `postcard` | بطاقة بريدية | Postcard | کارتی پۆستی | کارتا پۆستێ |
| 104 | #29 printed text `from` | من هەولێر، مع الحب | From Hewlêr, with love | لە هەولێرەوە، بە خۆشەویستییەوە | ژ هەولێرێ، ب ڤیان |
| 105 | #29 printed text `stamp` | هەولێر | Hewlêr | هەولێر | هەولێر |
| 106 | #29 printed text `stampSub` | كردستان | Kurdistan | کوردستان | کوردستان |
| 107 | #29 printed text `landmarks` | القلعة · ساحة شار · منارة الجولي | The Citadel · Shar Square · Choli Minaret | قەڵا · گۆڕەپانی شار · منارەی چۆلی | کەلها · گۆڕەپانا شار · منارا چۆلی |
| 108 | #29 printed text `mapCredit` | بيانات الخريطة © OpenStreetMap contributors | Map data © OpenStreetMap contributors | داتای نەخشە © OpenStreetMap contributors | داتایێن نەخشێ © OpenStreetMap contributors |
| 109 | #29 photo place 1 | صورتكما | Your photo | وێنەکەتان | وێنێ هەوە |
| 110 | #29 printed card «arch» | قوس | Arch | کەوانە | کەڤان |
| 111 | Field `letter` (couples/friends): its label | الرسالة | The letter | نامەکە | نامە |
| 112 | Sample `invitationSamples.short.letter` | أجمل لحظاتي هي تلك اللحظات الهادئة معك؛ ضحكاتنا وسط الأيام العادية، ومغامراتنا الصغيرة، وكل شيء يصبح أجمل حين تكون بقربي.  لكل الذكريات التي صنعناها، ولكل ما ينتظرنا معاً. | Some of my favourite moments are the quiet ones with you. The laughter in between ordinary days, the little adventures, and the way everything feels softer when you are here.  Here is to all the memories we have made, and all the ones still waiting for us. | جوانترین ساتەکانم ئەو ساتە ئارامانەن کە لەگەڵ تۆدام؛ پێکەنینەکانمان لە نێو ڕۆژە ئاساییەکاندا، گەشتە بچووکەکانمان، و هەموو شتێک کە لە نزیکیی تۆدا جوانتر دەبێت.  بۆ هەموو ئەو یادەوەرییانەی دروستمان کردن، و بۆ هەموو ئەوانەی هێشتا چاوەڕێمانن. | جوانترین دەمێن من ئەو دەمێن ئارامن یێن دگەل تە؛ کەنیێن مە د ناڤ ڕۆژێن ئاسایی دا، گەشتێن مە یێن بچووک، و هەمی تشت کو ل نێزیکی تە جوانتر دبن.  بۆ هەمی ئەو بیرهاتنێن مە چێکرین، و بۆ هەمی ئەوێن هێشتا ل هیڤیا مە. |
| 113 | Sample `invitationSamples.long.letter` | بعض أجمل لحظاتي هي تلك اللحظات الهادئة معك. ضحكاتنا وسط الأيام العادية، ومغامراتنا الصغيرة، والطريقة التي يصبح بها كل شيء أجمل حين تكون بقربي.  هذه رسالة صغيرة مغلّفة بالزهور: أنت محبوب، ووجودك غالٍ، وأنا ممتن لأن طرقنا التقت.  لكل الذكريات التي صنعناها، ولكل ما ينتظرنا معاً. | Some of my favourite moments are the quiet ones with you. The laughter in between ordinary days. The little adventures. The way everything feels a little softer when you are here.  So here is a small reminder, wrapped in flowers: you are loved, you are appreciated, and I am so glad our paths found each other.  Here is to all the memories we have made, and all the ones still waiting for us. | هەندێک لە جوانترین ساتەکانم ئەو ساتە ئارامانەن کە لەگەڵ تۆدام. پێکەنینەکانمان لە نێو ڕۆژە ئاساییەکاندا، گەشتە بچووکەکانمان، و ئەو شێوەیەی هەموو شتێک لە نزیکیی تۆدا نەرمتر دەبێت.  ئەمە بیرخستنەوەیەکی بچووکە، پێچراو لە گوڵدا: تۆ خۆشەویستی، بوونت بەنرخە، و دڵخۆشم کە ڕێگاکانمان یەکیان گرتەوە.  بۆ هەموو ئەو یادەوەرییانەی دروستمان کردن، و بۆ هەموو ئەوانەی هێشتا چاوەڕێمانن. | هندەک ژ جوانترین دەمێن من ئەو دەمێن ئارامن یێن دگەل تە. کەنیێن مە د ناڤ ڕۆژێن ئاسایی دا، گەشتێن مە یێن بچووک، و ئەو ڕێکا هەمی تشت ل نێزیکی تە نەرمتر دبن.  ئەڤە بیرئینانەکا بچووکە، پێچایی د گولان دا: تو خۆشتڤی یی، هەبوونا تە بها هەیە، و ئەز دلخۆشم کو ڕێکێن مە ئێک گرتن.  بۆ هەمی ئەو بیرهاتنێن مە چێکرین، و بۆ هەمی ئەوێن هێشتا ل هیڤیا مە. |

## Batch 61 — Pink Dreamhouse (#30, Birthday or Friends): the 3D dollhouse, its rooms, drawers and screens, and its colour sets — ✅ AUTO-APPROVED (2026-11-19, owner checks in Admin → Translations)

The owner's Pink Dreamhouse (2026-11-19): every text of the design in Sorani and Badini (its name, the page texts, the
rooms' names, the drawers' default messages and the editor's labels for them, the screens' names, the words on screen), its
description and its six colour sets.

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #30 design name | بيت الأحلام الوردي | Pink Dreamhouse | خانووی خەونی پەمەیی | خانیێ خەونێ پەمبەیی |
| 2 | #30 page text (`pageTexts.open`) | ادخل البيت | Enter the house | بچۆ ناو خانووەکە | وەرە د ناڤ خانی دا |
| 3 | #30 page text (`pageTexts.share`) | بيت صغير مليء بالذكريات، لك أنت | A little house full of memories, just for you | خانوویەکی بچووکی پڕ لە یادەوەری، تەنها بۆ تۆ | خانیەکێ بچووک تژی بیرهاتن، بتنێ بۆ تە |
| 4 | #30 page text (`pageTexts.endedTitle`) | أُغلق هذا البيت | This house has closed | ئەم خانووە داخرا | ئەڤ خانیە هاتە گرتن |
| 5 | #30 page text (`pageTexts.endedBody`) | شكراً لزيارتكم. هذا البيت لم يعد مفتوحاً. | Thank you for visiting. This house is no longer open. | سوپاس بۆ سەردانەکەتان. ئەم خانووە ئیتر کراوە نییە. | سوپاس بۆ سەرەدانا هەوە. ئەڤ خانیە ئێدی ڤەکری نینە. |
| 6 | #30 editor label (`wording.room1`) | اسم الغرفة الأولى | The first room’s name | ناوی ژووری یەکەم | ناڤێ ژوورا ئێکێ |
| 7 | #30 default words (`wording.room1`) | غرفة المعيشة | Birthday Living Room | ژووری دانیشتن | ژوورا روینشتنێ |
| 8 | #30 editor label (`wording.room2`) | اسم الغرفة الثانية | The second room’s name | ناوی ژووری دووەم | ناڤێ ژوورا دووێ |
| 9 | #30 default words (`wording.room2`) | غرفة النوم | Bestie Bedroom | ژووری نووستنی هاوڕێ | ژوورا نڤستنێ یا هەڤالێ |
| 10 | #30 editor label (`wording.room3`) | اسم الغرفة الثالثة | The third room’s name | ناوی ژووری سێیەم | ناڤێ ژوورا سێیێ |
| 11 | #30 default words (`wording.room3`) | مقهى المطبخ الوردي | Pink Kitchen Café | کافێی چێشتخانەی پەمەیی | کافێیا مەتبەخا پەمبەیی |
| 12 | #30 editor label (`wording.room4`) | اسم الغرفة الرابعة | The fourth room’s name | ناوی ژووری چوارەم | ناڤێ ژوورا چارێ |
| 13 | #30 default words (`wording.room4`) | استوديو التجميل | Glam Vanity Studio | ستۆدیۆی جوانکاری | ستۆدیۆیا جوانکاریێ |
| 14 | #30 editor label (`wording.room5`) | اسم الغرفة الخامسة | The fifth room’s name | ناوی ژووری پێنجەم | ناڤێ ژوورا پێنجێ |
| 15 | #30 default words (`wording.room5`) | سينما الأصدقاء | Bestie Cinema | سینەمای هاوڕێیان | سینەمایا هەڤالان |
| 16 | #30 editor label (`wording.room6`) | اسم الغرفة السادسة | The sixth room’s name | ناوی ژووری شەشەم | ناڤێ ژوورا شەشێ |
| 17 | #30 default words (`wording.room6`) | الجناح السري | Secret Birthday Suite | ژووری نهێنی | ژوورا نهێنی |
| 18 | #30 editor label (`wording.drawer1`) | رسالة الدرج 1 | Drawer 1’s message | نامەی چەکمەجەی 1 | نامەیا چەکمەجا 1 |
| 19 | #30 default words (`wording.drawer1`) | أول يوم تعارفنا فيه… ما زلت أبتسم كلما تذكرته. | Remember the day we met? I still smile every time I think of it. | ئەو ڕۆژەت لە بیرە کە یەکترمان ناسی؟ هێشتا هەر کە بیری دەکەمەوە پێدەکەنم. | تە ئەو ڕۆژ ل بیرە دەمێ مە ئێک ناسی؟ هێشتا هەر دەما بیرا وێ دکەم دکەنم. |
| 20 | #30 editor label (`wording.drawer2`) | رسالة الدرج 2 | Drawer 2’s message | نامەی چەکمەجەی 2 | نامەیا چەکمەجا 2 |
| 21 | #30 default words (`wording.drawer2`) | شكراً لأنك دائماً بجانبي، في الأيام الحلوة والصعبة. | Thank you for always being there, on the good days and the hard ones. | سوپاس کە هەمیشە لە تەنیشتمی، لە ڕۆژە خۆش و سەختەکاندا. | سوپاس کو هەردەم ل رەخ منی، د ڕۆژێن خۆش و ب زەحمەت دا. |
| 22 | #30 editor label (`wording.drawer3`) | رسالة الدرج 3 | Drawer 3’s message | نامەی چەکمەجەی 3 | نامەیا چەکمەجا 3 |
| 23 | #30 default words (`wording.drawer3`) | كل قهوة شربناها معاً كانت حكاية. | Every coffee we shared was a little story. | هەموو قاوەیەک کە پێکەوە خواردمانەوە چیرۆکێک بوو. | هەمی قەهوەیێن مە پێکڤە ڤەخواری چیرۆکەک بوون. |
| 24 | #30 editor label (`wording.drawer4`) | رسالة الدرج 4 | Drawer 4’s message | نامەی چەکمەجەی 4 | نامەیا چەکمەجا 4 |
| 25 | #30 default words (`wording.drawer4`) | لا مرآة تُظهر جمالك كما أراه. | You are lovelier than any mirror could ever show. | تۆ لە هەر ئاوێنەیەک جوانتری کە نیشانی بدات. | تو ژ هەر نەینکەکێ جوانتری کو نیشان بدەت. |
| 26 | #30 editor label (`wording.drawer5`) | رسالة الدرج 5 | Drawer 5’s message | نامەی چەکمەجەی 5 | نامەیا چەکمەجا 5 |
| 27 | #30 default words (`wording.drawer5`) | فيلمنا المفضل لا يكتمل إلا معك. | Our favourite film is never complete without you. | فیلمە دڵخوازەکەمان بەبێ تۆ تەواو نابێت. | فیلما مە یا دلخواز بێی تە تمام نابیت. |
| 28 | #30 editor label (`wording.drawer6`) | رسالة الدرج 6 | Drawer 6’s message | نامەی چەکمەجەی 6 | نامەیا چەکمەجا 6 |
| 29 | #30 default words (`wording.drawer6`) | الضحكات التي تشاركناها هي أغلى ما أملك. | The laughs we shared are my greatest treasure. | ئەو پێکەنینانەی پێکەوە کردمان گرانترین شتی منن. | ئەو کەنیێن مە پێکڤە کرین بهاترین تشتێ منن. |
| 30 | #30 editor label (`wording.drawer7`) | رسالة الدرج 7 | Drawer 7’s message | نامەی چەکمەجەی 7 | نامەیا چەکمەجا 7 |
| 31 | #30 default words (`wording.drawer7`) | وُجدت كل الذكريات… حان وقت فتح الصندوق الذهبي. | You found every memory… now open the golden chest. | هەموو یادەوەرییەکانت دۆزییەوە… ئێستا سندووقە زێڕینەکە بکەرەوە. | تە هەمی بیرهاتن دیتن… نوکە سندوقا زێڕین ڤەکە. |
| 32 | #30 editor label (`wording.drawer8`) | رسالة الدرج 8 | Drawer 8’s message | نامەی چەکمەجەی 8 | نامەیا چەکمەجا 8 |
| 33 | #30 default words (`wording.drawer8`) | هذا البيت وكل ما فيه صُنع بحب، لك أنت. | This house and everything in it was made with love, for you. | ئەم خانووە و هەموو ئەوەی تێیدایە بە خۆشەویستی دروستکرا، بۆ تۆ. | ئەڤ خانیە و هەمی تشتێن تێدا ب ڤیانێ هاتنە چێکرن، بۆ تە. |
| 34 | #30 editor label (`wording.gift`) | رسالة الهدية | The gift’s message | نامەی دیارییەکە | نامەیا دیاریێ |
| 35 | #30 default words (`wording.gift`) | عيد ميلاد سعيد! هذا البيت الصغير مليء بذكرياتنا، وفي كل درج ذكرى تنتظرك. | Happy birthday! This little house is full of our memories. Walk around and open every drawer. | ڕۆژی لەدایکبوونت پیرۆز! ئەم خانووە بچووکە پڕە لە یادەوەرییەکانمان. پیاسەی تێدا بکە و هەموو چەکمەجەیەک بکەرەوە. | ڕۆژا ژدایکبوونا تە پیرۆز بیت! ئەڤ خانیێ بچووک تژیە ژ بیرهاتنێن مە. تێدا بگەڕە و هەمی چەکمەجان ڤەکە. |
| 36 | #30 editor label (`wording.cupcake`) | ملاحظة الكب كيك | The cupcake’s note | تێبینی کەپ کەیکەکە | تێبینیا کەپ کەیکێ |
| 37 | #30 default words (`wording.cupcake`) | حلوة مثلك تماماً. | Just as sweet as you. | هێندەی تۆ شیرین. | هندی تە شرین. |
| 38 | #30 editor label (`wording.mirror`) | رسالة المرآة | The mirror’s message | نامەی ئاوێنەکە | نامەیا نەینکێ |
| 39 | #30 default words (`wording.mirror`) | هنا… أجمل وجه في هذا البيت. | Look… the loveliest face in this house. | سەیر بکە… جوانترین ڕوو لەم خانووەدا. | بەرێ خۆ بدە… جوانترین ڕوو د ڤی خانی دا. |
| 40 | #30 editor label (`wording.chest`) | رسالة الصندوق الذهبي | The golden chest’s message | نامەی سندووقە زێڕینەکە | نامەیا سندوقا زێڕین |
| 41 | #30 default words (`wording.chest`) | كل عام وأنت بألف خير وسعادة. أحبك دائماً. | May every year be brighter and happier for you. Love you always. | هەموو ساڵێک جوانتر و دڵخۆشتر بیت. هەمیشە خۆشم دەوێیت. | هەمی سالان جوانتر و دلخۆشتر بی. هەردەم من تو دڤێی. |
| 42 | #30 video screen 1's name (`videos.labels`) | شاشة الثلاجة | The fridge screen | شاشەی سەلاجەکە | شاشا سەلاجێ |
| 43 | #30 video screen 2's name (`videos.labels`) | شاشة السينما | The cinema screen | شاشەی سینەماکە | شاشا سینەمایێ |
| 44 | #30 video screen 3's name (`videos.labels`) | شاشة الجناح السري | The secret suite’s screen | شاشەی ژووری نهێنی | شاشا ژوورا نهێنی |
| 45 | #30 for friends: room 1's default name | غرفة المعيشة | Bestie Living Room | ژووری دانیشتنی هاوڕێیان | ژوورا روینشتنێ یا هەڤالان |
| 46 | #30 for friends: room 6's default name | الجناح السري | Secret Bestie Suite | ژووری نهێنی هاوڕێیان | ژوورا نهێنی یا هەڤالان |
| 47 | #30 on screen (`welcome`) | بيت صغير مليء بالذكريات | A little house full of memories | خانوویەکی بچووکی پڕ لە یادەوەری | خانیەکێ بچووک تژی بیرهاتن |
| 48 | #30 on screen (`happyBirthday`) | عيد ميلاد سعيد | Happy birthday | ڕۆژی لەدایکبوونت پیرۆز | ڕۆژا ژدایکبوونا تە پیرۆز بیت |
| 49 | #30 on screen (`hintKeys`) | امشِ بالأسهم، واسحب لتنظر حولك، واضغط على الأشياء لتفتحها | Walk with the arrow keys, drag to look around, tap things to open them | بە تیرەکان بڕۆ، ڕایبکێشە بۆ سەیرکردنی دەوروبەر، کرتە لە شتەکان بکە بۆ کردنەوەیان | ب تیران بچە، بکێشە دا دەوروبەرێ خۆ ببینی، کرتێ ل تشتان بکە دا ڤەبن |
| 50 | #30 on screen (`hintTouch`) | امشِ بلوحة اللمس، واسحب لتنظر حولك، واضغط على الأشياء لتفتحها | Walk with the touch pad, drag to look around, tap things to open them | بە پەدی دەستلێدان بڕۆ، ڕایبکێشە بۆ سەیرکردنی دەوروبەر، کرتە لە شتەکان بکە بۆ کردنەوەیان | ب پەدێ دەستلێدانێ بچە، بکێشە دا دەوروبەرێ خۆ ببینی، کرتێ ل تشتان بکە دا ڤەبن |
| 51 | #30 on screen (`loading`) | نفتح البيت… | Opening the house… | خانووەکە دەکەینەوە… | خانی ڤەدکەین… |
| 52 | #30 on screen (`rotate`) | أدر هاتفك بالعرض لتتجول في البيت | Turn your phone sideways to walk through the house | مۆبایلەکەت بە پانی بسووڕێنە بۆ پیاسەکردن لە خانووەکەدا | مۆبایلا خۆ ب پانی بزڤڕینە دا د خانی دا بگەڕی |
| 53 | #30 on screen (`memories`) | {n} من {m} ذكريات | {n} of {m} memories found | {n} لە {m} یادەوەری دۆزرانەوە | {n} ژ {m} بیرهاتن هاتنە دیتن |
| 54 | #30 on screen (`locked`) | هذا الباب يُفتح عندما تجد كل الذكريات في الأدراج. | This door opens once you have found every memory in the drawers. | ئەم دەرگایە دەکرێتەوە کاتێک هەموو یادەوەرییەکانی ناو چەکمەجەکان دەدۆزیتەوە. | ئەڤ دەرگەهە ڤەدبیت دەمێ تو هەمی بیرهاتنێن د چەکمەجان دا دبینی. |
| 55 | #30 on screen (`unlocked`) | وجدت كل الذكريات! الجناح السري مفتوح الآن. | You found every memory! The secret suite is open now. | هەموو یادەوەرییەکانت دۆزییەوە! ژووری نهێنی ئێستا کراوەیە. | تە هەمی بیرهاتن دیتن! ژوورا نهێنی نوکە ڤەکریە. |
| 56 | #30 on screen (`close`) | إغلاق | Close | داخستن | گرتن |
| 57 | #30 on screen (`play`) | تشغيل | Play | لێدان | لێدان |
| 58 | #30 on screen (`pause`) | إيقاف مؤقت | Pause | وەستاندن | راوەستاندن |
| 59 | #30 on screen (`mute`) | كتم الصوت | Mute | بێدەنگکردن | بێدەنگکرن |
| 60 | #30 on screen (`unmute`) | تشغيل الصوت | Sound on | دەنگ | دەنگ |
| 61 | #30 on screen (`stopVideo`) | إغلاق الفيديو | Close the video | داخستنی ڤیدیۆکە | گرتنا ڤیدیۆیێ |
| 62 | #30 on screen (`room`) | غرفة | Room | ژوور | ژوور |
| 63 | #30 on screen (`drawer`) | درج | Drawer | چەکمەجە | چەکمەجە |
| 64 | #30 on screen (`fromHeart`) | من القلب | From the heart | لە دڵەوە | ژ دلی |
| 65 | #30 on screen (`namesHint`) | الاسم | Name | ناو | ناڤ |
| 66 | #30 on screen (`messageHint`) | رسالتك | Your message | نامەکەت | نامەیا تە |
| 67 | #30 on screen (`roomHint`) | اسم الغرفة | The room’s name | ناوی ژوورەکە | ناڤێ ژوورێ |
| 68 | #30 on screen (`textHint`) | اكتب هنا | Write here | لێرە بنووسە | ل ڤێرە بنڤیسە |
| 69 | #30 on screen (`addPhoto`) | أضف صورة | Add a photo | وێنەیەک زیاد بکە | وێنەیەکی زێدە بکە |
| 70 | #30 on screen (`addVideo`) | أضف فيديو | Add a video | ڤیدیۆیەک زیاد بکە | ڤیدیۆیەکێ زێدە بکە |
| 71 | #30 on screen (`mapTitle`) | خريطة البيت | The house | خانووەکە | خانی |
| 72 | #30 on screen (`editorNote`) | املأ البيت غرفة غرفة: اسمها، صورها، ورسائل أدراجها. | Fill the house room by room: its name, its photos and its drawers’ messages. | خانووەکە ژوور بە ژوور پڕ بکەرەوە: ناوەکەی، وێنەکانی و نامەکانی چەکمەجەکانی. | خانی ژوور ب ژوور تژی بکە: ناڤێ وێ، وێنێن وێ و نامەیێن چەکمەجێن وێ. |
| 73 | #30 on screen (`drawersTitle`) | رسائل الأدراج | Drawer messages | نامەکانی چەکمەجەکان | نامەیێن چەکمەجان |
| 74 | #30 on screen (`photosHint`) | الصور معلقة على الجدار الخلفي، من اليسار إلى اليمين. | The photos hang on the back wall, from left to right. | وێنەکان لەسەر دیواری دواوە هەڵواسراون، لە چەپەوە بۆ ڕاست. | وێنە ل سەر دیوارێ پشتێ هاتینە هەلاویستن، ژ چەپێ بۆ راستێ. |
| 75 | #30 on screen (`floorGround`) | الطابق الأرضي | Ground floor | نهۆمی خوارەوە | قاتێ خوارێ |
| 76 | #30 on screen (`floorUpper`) | الطابق العلوي | Upstairs | نهۆمی سەرەوە | قاتێ سەرێ |
| 77 | #30 on screen (`notInPackage`) | ليست في باقتك | Not in your package | لە پاکێجەکەتدا نییە | نە د پاکێجا تە دایە |
| 78 | #30 on screen, for friends (`happyBirthday`) | إلى صديقي العزيز | For my bestie | بۆ هاوڕێ ئازیزەکەم | بۆ هەڤالێ من یێ شرین |
| 79 | #30 on screen, for friends (`welcome`) | بيت صغير مليء بذكرياتنا معاً | A little house full of our memories | خانوویەکی بچووکی پڕ لە یادەوەرییەکانمان | خانیەکێ بچووک تژی بیرهاتنێن مە |
| 80 | #30 description (Admin, owner setup) | بيت دمى وردي ثلاثي الأبعاد يتجوّل فيه صاحب المناسبة من هاتفه أو حاسوبه: صوركم على جدرانه، وفيديوهاتكم على شاشاته، ورسائلكم مخبأة في أدراجه، وهدية وكعكة تنتظرانه، وفي أكبر باقة جناح سري لا يُفتح إلا بعد أن يجد كل الذكريات. | A pink 3D dollhouse the birthday person walks through on their phone or computer: your photos on its walls, your videos on its screens, your messages hidden in its drawers, a gift and a cake waiting, and in the biggest package a secret suite that opens only once every memory has been found. | خانوویەکی بووکەڵەی پەمەیی سێ ڕەهەندی کە خاوەنی بۆنەکە لە مۆبایل یان کۆمپیوتەرەکەیەوە پیاسەی تێدا دەکات: وێنەکانتان لەسەر دیوارەکانی، ڤیدیۆکانتان لەسەر شاشەکانی، نامەکانتان لە چەکمەجەکانیدا شاردراونەتەوە، دیارییەک و کێکێک چاوەڕێی دەکەن، و لە گەورەترین پاکێجدا ژوورێکی نهێنی کە تەنها دوای دۆزینەوەی هەموو یادەوەرییەکان دەکرێتەوە. | خانیەکێ بووکەلێ یێ پەمبەیی یێ سێ ڕەهەندی کو خودانێ بۆنێ ژ مۆبایل یان کۆمپیوتەرا خۆ تێدا دگەڕیت: وێنێن هەوە ل سەر دیوارێن وی، ڤیدیۆیێن هەوە ل سەر شاشێن وی، نامەیێن هەوە د چەکمەجێن وی دا هاتینە ڤەشارتن، دیاریەک و کێکەک ل هیڤیا وی نە، و د مەزنترین پاکێج دا ژوورەکا نهێنی کو بتنێ پشتی دیتنا هەمی بیرهاتنان ڤەدبیت. |
| 81 | #30 colour set (walls #eca3be) | وردي كريمي | Rose Cream | پەمەیی کرێمی | پەمبەیی کرێمی |
| 82 | #30 colour set (walls #e3cdec) | سحابة الخزامى | Lavender Cloud | هەوری لاڤەندەر | عەوری لاڤەندەری |
| 83 | #30 colour set (walls #f9c8b6) | توهج الخوخ | Peach Glow | درەوشانەوەی قۆخ | چریسکا قۆخی |
| 84 | #30 colour set (walls #c6e8da) | حلم النعناع | Mint Dream | خەونی پونگ | خەونا پونگی |
| 85 | #30 colour set (walls #ce9dae) | شمبانيا المساء | Champagne Twilight | شامپانیای ئێوارە | شامپانیا ئێڤاری |
| 86 | #30 colour set (walls #f5c0e9) | غزل البنات | Cotton Candy | شەکرۆکە | شەکرۆک |
| 87 | #30 package «Basic»: its name (docs/themes/pink-dreamhouse/PACKAGES.md) | أساسية | Basic | سەرەتایی | سەرەتایی |
| 88 | #30 package «Basic»: its description | غرفة المعيشة وغرفة النوم: 6 صور على الجدران، رسالتان مخبأتان في الأدراج، وهدية تُفتح بتهنئة عيد الميلاد. لونان للاختيار. | The living room and the bedroom: 6 photos on the walls, two messages hidden in the drawers, and a gift that opens with a birthday wish. Two colours to choose from. | ژووری دانیشتن و ژووری نووستن: ٦ وێنە لەسەر دیوارەکان، دوو نامە لە چەکمەجەکاندا شاردراونەتەوە، و دیارییەک کە بە پیرۆزبایی ڕۆژی لەدایکبوون دەکرێتەوە. دوو ڕەنگ بۆ هەڵبژاردن. | ژوورا روینشتنێ و ژوورا نڤستنێ: ٦ وێنە ل سەر دیواران، دوو نامە د چەکمەجان دا هاتینە ڤەشارتن، و دیاریەک ب پیرۆزباهیا ڕۆژا ژدایکبوونێ ڤەدبیت. دوو ڕەنگ بۆ هەلبژارتنێ. |
| 89 | #30 package «VIP»: its name (docs/themes/pink-dreamhouse/PACKAGES.md) | VIP | VIP | VIP | VIP |
| 90 | #30 package «VIP»: its description | أربع غرف: المعيشة والنوم ومقهى المطبخ واستوديو التجميل في الطابق العلوي، 12 صورة، 4 رسائل في الأدراج، فيديو على شاشة الثلاجة، كب كيك ومرآة تحمل رسائلك. أربعة ألوان. | Four rooms: the living room, the bedroom, the kitchen café and the vanity studio upstairs, 12 photos, 4 drawer messages, a video on the fridge screen, and a cupcake and a mirror with your notes. Four colours. | چوار ژوور: ژووری دانیشتن، ژووری نووستن، کافێی چێشتخانە و ستۆدیۆی جوانکاری لە نهۆمی سەرەوە، ١٢ وێنە، ٤ نامە لە چەکمەجەکاندا، ڤیدیۆیەک لەسەر شاشەی سەلاجەکە، و کەپ کەیک و ئاوێنەیەک کە نامەکانت هەڵدەگرن. چوار ڕەنگ. | چار ژوور: ژوورا روینشتنێ، ژوورا نڤستنێ، کافێیا مەتبەخێ و ستۆدیۆیا جوانکاریێ ل قاتێ سەرێ، ١٢ وێنە، ٤ نامە د چەکمەجان دا، ڤیدیۆیەک ل سەر شاشا سەلاجێ، و کەپ کەیکەک و نەینکەک کو نامەیێن تە هەلدگرن. چار ڕەنگ. |
| 91 | #30 package «VVIP»: its name (docs/themes/pink-dreamhouse/PACKAGES.md) | VVIP | VVIP | VVIP | VVIP |
| 92 | #30 package «VVIP»: its description | البيت كاملاً بست غرف: مع سينما الأصدقاء والجناح السري الذي لا يُفتح إلا بعد العثور على كل الذكريات، 24 صورة، 8 رسائل، 3 فيديوهات، صندوق ذهبي ونهاية احتفالية، موسيقى في الخلفية، وسبعة ألوان. | The whole house of six rooms: with the bestie cinema and the secret suite that opens only once every memory is found, 24 photos, 8 messages, 3 videos, a golden chest and a grand finale, background music, and seven colours. | هەموو خانووەکە بە شەش ژوورەوە: لەگەڵ سینەمای هاوڕێیان و ژووری نهێنی کە تەنها دوای دۆزینەوەی هەموو یادەوەرییەکان دەکرێتەوە، ٢٤ وێنە، ٨ نامە، ٣ ڤیدیۆ، سندووقێکی زێڕین و کۆتاییەکی ئاهەنگئامێز، مۆسیقای پاشبنەما، و حەوت ڕەنگ. | هەمی خانی ب شەش ژووران: دگەل سینەمایا هەڤالان و ژوورا نهێنی کو بتنێ پشتی دیتنا هەمی بیرهاتنان ڤەدبیت، ٢٤ وێنە، ٨ نامە، ٣ ڤیدیۆ، سندوقەکا زێڕین و دووماهیکەکا ئاهەنگی، مۆسیقایا پاشبنەمایێ، و حەفت ڕەنگ. |

## Batch 62 — Erbil · Hewlêr (#29) v2: the scroll cue and the photo arcade; Ever Bloom (#28) v2: the story and photo-wall places — ✅ AUTO-APPROVED (2026-11-15, owner checks in Admin → Translations)

Erbil v2's cue while the guest scrolls through the journey (`themes/erbil-hewler/v2/copy.ts`, `scrollCue`) and the labels
of its three arch places (`manifest.ts`); Ever Bloom v2's labels for the places of the story collage and the photo wall
(`themes/ever-bloom/v2/manifest.ts`; `{n}` is the photo's number).

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #29 v2: the cue while scrolling through the journey | مرّر للأسفل لتتجوّل في المدينة | Scroll to explore | بۆ گەشتکردن بەناو شارەکەدا بەرەو خوارەوە بڕۆ | بۆ گەشتێ د ناڤ باژێری دا بەرەڤ خوارێ بچە |
| 2 | #29 v2 photo place 1 | الصورة الرئيسية (القوس الأوسط) | The main photo (the middle arch) | وێنە سەرەکییەکە (کەوانەی ناوەڕاست) | وێنێ سەرەکی (کەڤانا ناڤەڕاستێ) |
| 3 | #29 v2 photo place 2 | الصورة الثانية | The second photo | وێنەی دووەم | وێنێ دووێ |
| 4 | #29 v2 photo place 3 | الصورة الثالثة | The third photo | وێنەی سێیەم | وێنێ سێیێ |
| 5 | #28 v2 photo places 4–7 | الستوري: صورة {n} | Story: photo {n} | ستۆری: وێنەی {n} | ستۆری: وێنێ {n} |
| 6 | #28 v2 photo place 8 | جدار الصور: الصورة الوسطى | Photo wall: the middle photo | دیواری وێنە: وێنەی ناوەڕاست | دیوارێ وێنەیان: وێنێ ناڤەڕاستێ |
| 7 | #28 v2 photo places 9–16 | جدار الصور: صورة {n} | Photo wall: photo {n} | دیواری وێنە: وێنەی {n} | دیوارێ وێنەیان: وێنێ {n} |

## Batch 63 — Pink Dreamhouse (#30): the button by a drawer, and a drawer's photo — ✅ AUTO-APPROVED (2026-11-19, owner checks in Admin → Translations)

The owner asked for a button by each drawer (2026-11-19) and for drawers to hold a photo besides their message.

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #30 the button by a drawer or the gift (`open`) | فتح | Open | کردنەوە | ڤەکرن |
| 2 | #30 the button by a switch (`press`) | اضغط | Press | دابگرە | بگڤاشۆ |
| 3 | #30 editor: a drawer's photo (`drawerPhoto`) | صورة في الدرج (اختيارية) | A photo in the drawer (optional) | وێنەیەک لە چەکمەجەکەدا (ئارەزوومەندانە) | وێنەیەک د چەکمەجێ دا (ب دلێ خۆ) |

## Batch 64 — Pink Dreamhouse (#30): the things' names on their buttons, and each room's counter — ✅ AUTO-APPROVED (2026-11-20, owner checks in Admin → Translations)

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #30 button name (`things.gift`) | الهدية | Gift | دیاری | دیاری |
| 2 | #30 button name (`things.door`) | الباب | Door | دەرگا | دەرگەه |
| 3 | #30 button name (`things.cupcake`) | الكب كيك | Cupcake | کەپ کەیک | کەپ کەیک |
| 4 | #30 button name (`things.mirror`) | المرآة | Mirror | ئاوێنە | نەینک |
| 5 | #30 button name (`things.chest`) | الصندوق الذهبي | Golden chest | سندووقی زێڕین | سندوقا زێڕین |
| 6 | #30 button name (`things.confetti`) | زر الاحتفال | Confetti switch | دوگمەی ئاهەنگ | دوگما ئاهەنگێ |
| 7 | #30 button name (`things.golden`) | الزر الذهبي | Golden button | دوگمەی زێڕین | دوگما زێڕین |
| 8 | #30 button name (`things.projector`) | جهاز العرض | Projector | پرۆجێکتەر | پرۆجێکتەر |
| 9 | #30 button name (`things.finale`) | زر النهاية | Final button | دوگمەی کۆتایی | دوگما دووماهیێ |
| 10 | #30 each room's counter (`roomCount`) | فُتح {n} من {m} في هذه الغرفة | {n} of {m} opened in this room | {n} لە {m} کراوەتەوە لەم ژوورەدا | {n} ژ {m} هاتینە ڤەکرن د ڤێ ژوورێ دا |
## Batch 65 — the design page's printed cards (front and back of every card a design offers) — ✅ AUTO-APPROVED (2026-11-18, owner checks in Admin → Translations)

| Key | English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- | --- |
| `store.cardsTitle` | The printed cards in this design | کارتە چاپکراوەکانی ئەم دیزاینە | کارتێن چاپکری یێن ڤی دیزاینی |
| `store.cardsIntro` | Every card this design offers, front and back, with example names. Yours shows your own names and details. | هەموو ئەو کارتانەی ئەم دیزاینە پێشکەشی دەکات، ڕوو و پشت، بە ناوی نموونە. کارتەکەی ئێوە ناو و وردەکارییەکانی خۆتان پیشان دەدات. | هەمی ئەو کارتێن ئەڤ دیزاینە پێشکێش دکەت، ڕوو و پشت، ب ناڤێن نموونە. کارتا هەوە ناڤ و هویربینیێن هەوە نیشان ددەت. |
| `store.cardA5` | Printable card (A5) | کارتی چاپ (A5) | کارتا چاپێ (A5) |
| `store.cardSideFront` | Front | ڕوو | ڕوو |
| `store.cardSideBack` | Back | پشت | پشت |
| `store.cardsIncludedIn` | In: | لە: | د: |
| `store.cardOpen` | opens full size | بە قەبارەی تەواو دەکرێتەوە | ب قەبارێ تەمام ڤەدبیت |

## Batch 66 — guest photo sharing (the order form's add-on and parts, the guests' upload page, the couple's photos on the receipt) — ✅ AUTO-APPROVED (2026-11-21, owner checks in Admin → Translations)

| Key | English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- | --- |
| `store.formSections.invitation` | Online invitation | بانگهێشتنامەی ئۆنلاین | داخوازنامەیا ئۆنلاین |
| `store.formSections.card` | Printable card | کارتی چاپکراو | کارتا چاپکری |
| `store.guestPhotos.addOn` | Add-on | زیادکراو | زێدەکری |
| `store.guestPhotos.title` | Guest photo sharing | هاوبەشکردنی وێنەی میوانەکان | پارڤەکرنا وێنەیێن مێڤانان |
| `store.guestPhotos.help` | Guests scan a QR code at your event and send their photos straight to you. You download them all, a folder per guest. | میوانەکان کۆدی QR لە بۆنەکەتان سکان دەکەن و وێنەکانیان ڕاستەوخۆ بۆتان دەنێرن. هەموویان دادەگرن، بۆ هەر میوانێک فۆڵدەرێک. | مێڤان کۆدێ QR ل بۆنا هەوە سکان دکەن و وێنەیێن خۆ ڕاستەوخۆ بۆ هەوە دهنێرن. هوین هەمییان دادگرن، بۆ هەر مێڤانەکی فۆلدەرەک. |
| `store.guestPhotos.perGuest` | Photos per guest | ژمارەی وێنە بۆ هەر میوانێک | ژمارا وێنەیان بۆ هەر مێڤانەکی |
| `store.guestPhotos.total` | Photos in total | کۆی وێنەکان | کۆیا وێنەیان |
| `store.guestPhotos.rate` | +<price></price> per {step} over {base} | +<price></price> بۆ هەر {step} لە سەرووی {base} | +<price></price> بۆ هەر {step} ل سەر {base} |
| `store.guestPhotos.fewer` | Fewer photos | وێنەی کەمتر | وێنەیێن کێمتر |
| `store.guestPhotos.more` | More photos | وێنەی زیاتر | وێنەیێن پتر |
| `store.guestPhotos.price` | Photo sharing | هاوبەشکردنی وێنە | پارڤەکرنا وێنەیان |
| `store.guestPhotos.includes` | Up to {base} photos at the basic price. You get the photo QR code as a picture, to share or print. | تا {base} وێنە بە نرخی بنەڕەتی. کۆدی QRی وێنەکان وەک وێنەیەک وەردەگرن بۆ هاوبەشکردن یان چاپکردن. | هەتا {base} وێنە ب بهایێ بنەڕەتی. هوین کۆدێ QR یێ وێنەیان وەک وێنەیەکێ وەردگرن بۆ پارڤەکرن یان چاپکرنێ. |
| `store.guestPhotos.invalid` | Please check the photo sharing choice. | تکایە هەڵبژاردنی هاوبەشکردنی وێنە بپشکنە. | هیڤییە هەلبژارتنا پارڤەکرنا وێنەیان بپشکنن. |
| `receipt.navGuestPhotos` | Guest photos | وێنەی میوانەکان | وێنەیێن مێڤانان |
| `receipt.guestPhotos.title` | Your guests' photos | وێنەی میوانەکانتان | وێنەیێن مێڤانێن هەوە |
| `receipt.guestPhotos.count` | {photos, plural, one {# photo} other {# photos}} from {guests, plural, one {# guest} other {# guests}} · up to {cap} | وێنەکان: {photos} · میوانەکان: {guests} · تا {cap} | وێنە: {photos} · مێڤان: {guests} · هەتا {cap} |
| `receipt.guestPhotos.openUntil` | open until {date} | بارکردن کراوەیە تا {date} | بارکرن ڤەکرییە هەتا {date} |
| `receipt.guestPhotos.closedOn` | closed on {date} | بارکردن داخرا لە {date} | بارکرن هاتە گرتن ل {date} |
| `receipt.guestPhotos.download` | Download all (ZIP, a folder per guest) | داگرتنی هەموو (ZIP، بۆ هەر میوانێک فۆڵدەرێک) | داگرتنا هەمییان (ZIP، بۆ هەر مێڤانەکی فۆلدەرەک) |
| `receipt.guestPhotos.qr` | Photo QR code (PNG) | کۆدی QRی وێنەکان (PNG) | کۆدێ QR یێ وێنەیان (PNG) |
| `receipt.guestPhotos.help` | Guests scan the photo QR code, type their name and send up to {perGuest} photos each. Refresh this page to see new ones. | میوانەکان کۆدی QRی وێنەکان سکان دەکەن، ناویان دەنووسن و هەر یەکێک تا {perGuest} وێنە دەنێرێت. ئەم پەڕەیە نوێ بکەنەوە بۆ بینینی وێنە نوێیەکان. | مێڤان کۆدێ QR یێ وێنەیان سکان دکەن، ناڤێ خۆ دنڤیسن و هەر ئێک هەتا {perGuest} وێنەیان دهنێریت. ڤێ پەڕێ نوو بکەن بۆ دیتنا وێنەیێن نوو. |
| `receipt.guestPhotos.keptUntil` | Photos are kept while your invitation is online, until {date}. Download them before then. | وێنەکان دەمێننەوە تا بانگهێشتنامەکەتان ئۆنلاینە، تا {date}. پێش ئەو کاتە دایانبگرن. | وێنە دمینن هەتا داخوازنامەیا هەوە ئۆنلاین بیت، هەتا {date}. بەری هنگێ دابگرن. |
| `receipt.guestPhotos.photos` | {n, plural, one {# photo} other {# photos}} | {n, plural, one {# وێنە} other {# وێنە}} | {n, plural, one {# وێنە} other {# وێنە}} |
| `receipt.guestPhotos.noPicture` | iPhone photo (in the download) | وێنەی ئایفۆن (لە داگرتنەکەدایە) | وێنەیێ ئایفۆنێ (د داگرتنێ دایە) |
| `receipt.guestPhotos.remove` | Remove this photo | سڕینەوەی ئەم وێنەیە | ژێبرنا ڤێ وێنەی |
| `receipt.guestPhotos.removeConfirm` | Remove this photo? It can't be brought back. | ئەم وێنەیە بسڕدرێتەوە؟ ناگەڕێتەوە. | ئەڤ وێنەیە بهێتە ژێبرن؟ ناهێتە زڤڕاندن. |
| `receipt.guestPhotos.none` | No photos yet. Share the photo QR code with your guests. | هێشتا هیچ وێنەیەک نییە. کۆدی QRی وێنەکان لەگەڵ میوانەکانتان هاوبەش بکەن. | هێشتا چ وێنە نینن. کۆدێ QR یێ وێنەیان دگەل مێڤانێن خۆ پارڤە بکەن. |
| `guestPhotos.shareWith` | Share your photos with | وێنەکانتان هاوبەش بکەن لەگەڵ | وێنەیێن خۆ پارڤە بکەن دگەل |
| `guestPhotos.onlyThey` | Only they will see them | تەنها ئەوان دەیانبینن | بتنێ ئەو دبینن |
| `guestPhotos.name` | Your name | ناوتان | ناڤێ هەوە |
| `guestPhotos.namePlaceholder` | So they know who sent them | بۆ ئەوەی بزانن کێ ناردوویەتی | دا بزانن کێ هنارتینە |
| `guestPhotos.take` | 📷 Take a photo | 📷 وێنەیەک بگرن | 📷 وێنەیەکێ بگرن |
| `guestPhotos.choose` | Choose from your phone | لە مۆبایلەکەتان هەڵبژێرن | ژ مۆبایلا خۆ هەلبژێرن |
| `guestPhotos.yours` | Your photos | وێنەکانتان | وێنەیێن هەوە |
| `guestPhotos.count` | {n} of {max} | {n} لە {max} | {n} ژ {max} |
| `guestPhotos.remove` | Remove this photo | سڕینەوەی ئەم وێنەیە | ژێبرنا ڤێ وێنەی |
| `guestPhotos.removeUntil` | You can remove your own photos until uploading closes on {date}. | دەتوانن وێنەکانی خۆتان بسڕنەوە تا بارکردن دادەخرێت لە {date}. | هوین دشێن وێنەیێن خۆ ژێببەن هەتا بارکرن دهێتە گرتن ل {date}. |
| `guestPhotos.sending` | Sending… | ناردن… | هنارتن… |
| `guestPhotos.needName` | Please type your name first. | تکایە سەرەتا ناوتان بنووسن. | هیڤییە بەری هەمییان ناڤێ خۆ بنڤیسن. |
| `guestPhotos.notYet` | Uploading opens on {date}. | بارکردن لە {date} دەکرێتەوە. | بارکرن ل {date} ڤەدبیت. |
| `guestPhotos.closed` | Uploading has closed. Thank you! | بارکردنی وێنە داخرا. سوپاس! | بارکرنا وێنەیان هاتە گرتن. سوپاس! |
| `guestPhotos.noPicture` | iPhone photo (sent) | وێنەی ئایفۆن (نێردرا) | وێنەیێ ئایفۆنێ (هاتە هنارتن) |
| `guestPhotos.consent` | By uploading, you confirm you took these photos and agree to share them with the couple. Please don't upload photos of anyone who wouldn't want them shared. Photos are kept while the invitation is online, then deleted. | بە بارکردن پشتڕاستی دەکەنەوە کە ئەم وێنانەتان گرتووە و ڕازین بە هاوبەشکردنیان لەگەڵ خاوەنی بۆنەکە. تکایە وێنەی ئەو کەسانە بار مەکەن کە نایانەوێت. وێنەکان دەمێننەوە تا بانگهێشتنامەکە ئۆنلاینە، پاشان دەسڕدرێنەوە. | ب بارکرنێ هوین پشتڕاست دکەن کو هەوە ئەڤ وێنە گرتینە و هوین ڕازینە ب پارڤەکرنا وان دگەل خودانێن بۆنێ. هیڤییە وێنەیێن وان کەسان بار نەکەن یێن نەڤێن. وێنە دمینن هەتا داخوازنامە ئۆنلاین بیت، پاشان دهێنە ژێبرن. |
| `guestPhotos.errors.full` | The album is full: no more photos can be added. | ئەلبومەکە پڕ بووە: ناتوانرێت وێنەی تر زیاد بکرێت. | ئەلبۆم تژی بوو: چ وێنەیێن دی نائێنە زێدەکرن. |
| `guestPhotos.errors.shareUsed` | You have sent all your photos. Remove one to send another. | هەموو وێنەکانتان ناردووە. یەکێک بسڕنەوە بۆ ناردنی یەکێکی تر. | هەوە هەمی وێنەیێن خۆ هنارتن. ئێکێ ژێببەن دا ئێکا دی بهنێرن. |
| `guestPhotos.errors.duplicate` | This photo was already sent. | ئەم وێنەیە پێشتر نێردراوە. | ئەڤ وێنەیە بەری نوکە هاتیە هنارتن. |
| `guestPhotos.errors.tooBig` | This photo is too large (25 MB at most). | ئەم وێنەیە زۆر گەورەیە (زۆرترین ٢٥ مێگابایت). | ئەڤ وێنەیە گەلەک مەزنە (پتر ژ ٢٥ مێگابایتان نابیت). |
| `guestPhotos.errors.type` | Only photos can be sent. | تەنها وێنە دەنێردرێت. | بتنێ وێنە دهێنە هنارتن. |
| `guestPhotos.errors.rateLimited` | Too many photos at once. Please wait a little and try again. | وێنەی زۆر بە یەکجار. کەمێک چاوەڕێ بکەن و دووبارە هەوڵ بدەنەوە. | گەلەک وێنە ب ئێکجار. هندەکێ ب هێڤی بن و دووبارە هەول بدەن. |
| `guestPhotos.errors.generic` | Something went wrong. Please try again. | هەڵەیەک ڕوویدا. تکایە دووبارە هەوڵ بدەنەوە. | خەلەتیەک چێبوو. هیڤییە دووبارە هەول بدەن. |

## Batch 67 — cafés' virtual tours (the tour page: loading, how to walk, the café's buttons, the credit, closed and ended) — ✅ AUTO-APPROVED (2026-11-21, owner checks in Admin → Translations)

| Key | English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- | --- |
| `tour.title` | {name} — virtual tour | {name} — گەشتی ئەلیکترۆنی | {name} — گەشتا ئەلیکترۆنی |
| `tour.share` | Walk through the place in 3D, from your phone. | بە سێ دووری بە شوێنەکەدا بگەڕێ، لە مۆبایلەکەتەوە. | ب سێ دووری د جهیدا بگەڕە، ژ مۆبایلا خۆ. |
| `tour.loading` | Getting the place ready… | شوێنەکە ئامادە دەکرێت… | جه دهێتە ئامادەکرن… |
| `tour.hintTouch` | Drag the round pad to walk, and swipe the screen to look around. | بازنەکە ڕابکێشە بۆ ڕۆیشتن، و شاشەکە بخشێنە بۆ سەیرکردنی دەوروبەر. | بازنێ بکێشە بۆ چوونێ، و شاشێ بخشینە بۆ دیتنا دۆرماندۆر. |
| `tour.hintKeys` | Walk with the arrow keys or W A S D, and drag to look around. | بە تیرەکان یان W A S D بڕۆ، و ڕایبکێشە بۆ سەیرکردنی دەوروبەر. | ب تیران یان W A S D بچە، و بکێشە بۆ دیتنا دۆرماندۆر. |
| `tour.noWebgl` | This browser can't show the 3D tour. Try opening the link in Chrome or Safari. | ئەم وێبگەڕە ناتوانێت گەشتە سێ دوورییەکە پیشان بدات. بەستەرەکە لە کرۆم یان سەفاری بکەرەوە. | ئەڤ وێبگەڕە نەشێت گەشتا سێ دووری نیشان بدەت. لینکی د کرۆم یان سەفاری دا ڤەکە. |
| `tour.failed` | The tour couldn't be opened. Check your connection and try again. | گەشتەکە نەکرایەوە. پەیوەندییەکەت بپشکنە و دووبارە هەوڵ بدەرەوە. | گەشت نەهاتە ڤەکرن. پەیوەندیا خۆ بپشکنە و دووبارە هەول بدە. |
| `tour.instagram` | Instagram | ئینستاگرام | ئینستاگرام |
| `tour.location` | Location | شوێن | جه |
| `tour.menu` | Menu | مینیو | مینیو |
| `tour.whatsapp` | WhatsApp | واتسئاپ | واتسئاپ |
| `tour.credit` | Virtual tour by Bahja | گەشتی ئەلیکترۆنی لەلایەن بەهجە | گەشتا ئەلیکترۆنی ژ لایێ بەهجە |
| `tour.offTitle` | {name} | {name} | {name} |
| `tour.offBody` | This virtual tour isn't open right now. Please come back later. | ئەم گەشتە ئەلیکترۆنییە ئێستا بەردەست نییە. دواتر بگەڕێوە. | ئەڤ گەشتە ئەلیکترۆنیە نوکە بەردەست نینە. پاشی بزڤڕە. |
| `tour.endedTitle` | {name} | {name} | {name} |
| `tour.endedBody` | This virtual tour has ended. | ئەم گەشتە ئەلیکترۆنییە کۆتایی هات. | ئەڤ گەشتە ئەلیکترۆنیە ب دووماهی هات. |

## Batch 68 — cafés' virtual tours: turn the phone sideways, and the credit «Bahjaaa.iq» — ✅ AUTO-APPROVED (2026-11-22, owner checks in Admin → Translations)

| Key | English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- | --- |
| `tour.rotate` | Turn your phone sideways to walk through the place. | مۆبایلەکەت بە پانی بسوڕێنە بۆ گەڕان بە شوێنەکەدا. | مۆبایلا خۆ ب پانی بزڤڕینە بۆ گەڕیانێ د جهیدا. |
| `tour.credit` | Virtual tour by Bahjaaa.iq | گەشتی ئەلیکترۆنی لەلایەن Bahjaaa.iq | گەشتا ئەلیکترۆنی ژ لایێ Bahjaaa.iq |

## Batch 69 — cafés' virtual tours: the menu at the counter — ✅ AUTO-APPROVED (2026-11-22, owner checks in Admin → Translations)

| Key | English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- | --- |
| `tour.seeMenu` | See the menu | مینیوەکە ببینە | مینیوێ ببینە |

## Batch 70 — cafés' virtual tours: the barista (a coffee, a cookie), sips and bites, sitting down — ✅ AUTO-APPROVED (2026-11-23, owner checks in Admin → Translations)

| Key | English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- | --- |
| `tour.getCoffee` | Get a coffee | قاوەیەک وەربگرە | قەهوەیەکێ وەرگرە |
| `tour.getCookie` | Get a cookie | کووکییەک وەربگرە | کووکیەکێ وەرگرە |
| `tour.makingCoffee` | Your coffee is being made… | قاوەکەت ئامادە دەکرێت… | قەهوا تە دهێتە ئامادەکرن… |
| `tour.makingCookie` | Your cookie is on its way… | کووکییەکەت لە ڕێگادایە… | کووکیا تە د ڕێکێ دایە… |
| `tour.sip` | Take a sip | قومێک بخۆرەوە | قومەکێ ڤەخۆ |
| `tour.bite` | Take a bite | گازێکی لێ بگرە | گەزەکێ لێ بدە |
| `tour.sit` | Sit down | دابنیشە | ڕوینە |
| `tour.stand` | Stand up | هەستە | ڕابە |
| `tour.putCoffee` | Put the coffee down | قاوەکە دابنێ | قەهوێ دانە |
| `tour.putCookie` | Put the cookie down | کووکییەکە دابنێ | کووکیێ دانە |
| `tour.pickCoffee` | Pick up the coffee | قاوەکە هەڵبگرە | قەهوێ هلگرە |
| `tour.pickCookie` | Pick up the cookie | کووکییەکە هەڵبگرە | کووکیێ هلگرە |

## Batch 71 — cafés' virtual tours: calling the waiter to your seat — ✅ AUTO-APPROVED (2026-11-23, owner checks in Admin → Translations)

| Key | English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- | --- |
| `tour.callWaiter` | Call the waiter | بانگی گارسۆنەکە بکە | گازی گارسۆنی بکە |
| `tour.waiterComing` | The waiter is on his way… | گارسۆنەکە لە ڕێگادایە… | گارسۆن د ڕێکێ دایە… |
| `tour.waiterBringing` | Your order is on its way… | داواکارییەکەت لە ڕێگادایە… | داخوازیا تە د ڕێکێ دایە… |
| `tour.noThanks` | No, thanks | نەخێر، سوپاس | نە، سوپاس |

## Batch 72 — cafés' virtual tours: the café's menu (ordering, paying, the paper menu on the tables) — ✅ AUTO-APPROVED (2026-11-24, owner checks in Admin → Translations)

Replaces `tour.getCoffee`, `tour.getCookie`, `tour.makingCoffee`, `tour.makingCookie`, `tour.callWaiter` and `tour.noThanks` (removed).

| Key | English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- | --- |
| `tour.order` | Order | داوا بکە | داخاز بکە |
| `tour.orderPrice` | Order · {price} | داوا بکە · {price} | داخاز بکە · {price} |
| `tour.making` | Your {item} is being made… | {item}ەکەت ئامادە دەکرێت… | {item}یا تە دهێتە ئامادەکرن… |
| `tour.paying` | Paying {price}… | {price} دەدەیت… | تو {price} ددەی… |
| `tour.takeIt` | Take your {item} | {item}ەکەت وەربگرە | {item}یا خۆ وەرگرە |
| `tour.sitToOrder` | Sit at the table to order | بۆ داواکردن لەسەر مێزەکە دابنیشە | بۆ داخازکرنێ ل سەر مێزێ ڕوینە |
| `tour.handsFull` | Your hands are full | دەستەکانت پڕن | دەستێن تە تژینە |
| `tour.currency` | IQD | دینار | دینار |
| `tour.close` | Close | داخستن | گرتن |
| `tour.waiterBrings` | The waiter will bring it to your table | گارسۆنەکە بۆ سەر مێزەکەت دەیهێنێت | گارسۆن دێ بۆ سەر مێزا تە ئینیت |
| `tour.putCoffee` | Put the drink down | خواردنەوەکە دابنێ | ڤەخوارنێ دانە |
| `tour.pickCoffee` | Pick up the drink | خواردنەوەکە هەڵبگرە | ڤەخوارنێ هلگرە |

## Batch 73 — Royal Rose Crest (#31): the design's name — ✅ AUTO-APPROVED (2026-11-25, owner checks in Admin → Translations)

Royal Olive Crest in baby pink and rose gold (`themes/royal-rose-crest/v1/manifest.ts`); every other text is Royal
Olive Crest's, already reviewed.

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #31: the design's name | الشعار الملكي الوردي | Royal Rose Crest | دروشمی شاهانەی پەمەیی | نیشانا شاهانە یا پەمبەیی |

## Batch 74 — Golden Stitch (#32): the design's pages, order form and printed cards — ✅ AUTO-APPROVED (2026-11-25, owner checks in Admin → Translations)

The design's own wording (`themes/golden-stitch/v1/copy.ts`) and its manifest (`manifest.ts`). The Quran verse and its
reference stay in Arabic in every language.

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #32: the design's name | الغرزة الذهبية | Golden Stitch | دروومانی زێڕین | دروومانا زێڕین |
| 2 | #32: order form switch | إظهار صفحة الآية الكريمة | Show the Quran verse page | پەڕەی ئایەتی پیرۆز نیشان بدە | پەڕا ئایەتا پیرۆز نیشان بدە |
| 3 | #32: order form, changeable line | التحية فوق رسالتكم | Greeting above your note | سڵاو لە سەرووی نامەکەتان | سلاڤ ل سەر نامەیا هەوە |
| 4 | #32: the greeting (default) | ضيوفنا الأعزاء، | Dear Our Cherished Guests, | میوانە خۆشەویستەکانمان، | مێڤانێن مە یێن خۆشتڤی، |
| 5 | #32: printed arch card (shape name) | بطاقة القوس | Arch card | کارتی کەوانە | کارتا کەڤانی |
| 6 | #32: `togetherWith` | بحضور عائلتيهما | Together with their families | لەگەڵ هەردوو بنەماڵەکەیان | دگەل هەردوو مالباتێن وان |
| 7 | #32: `groomFamily` | عائلة العريس | The Family of the Groom | بنەماڵەی زاوا | مالباتا زاڤای |
| 8 | #32: `brideFamily` | عائلة العروس | The Family of the Bride | بنەماڵەی بووک | مالباتا بویکێ |
| 9 | #32: `request` | يتشرّفون بدعوتكم لحضور حفل زفاف | Request the honor of your presence at the wedding celebration of | شانازی بە بانگهێشتکردنتان دەکەن بۆ ئاهەنگی زەماوەندی | شانازیێ ب داخوازکرنا هەوە دکەن بۆ ئاهەنگا داوەتا |
| 10 | #32: `verseTitle` | آية كريمة | Quran Verse | ئایەتی پیرۆز | ئایەتا پیرۆز |
| 11 | #32: `noteTitle` | كلمة منّا إليكم | A Personal Note From Us | چەند وشەیەک لە ئێمەوە | چەند پەیڤەک ژ مە |
| 12 | #32: `detailsTitle` | تفاصيل الحفل | The Wedding Details | وردەکاریی ئاهەنگ | هوورگلیێن ئاهەنگێ |
| 13 | #32: `countdownTitle` | العدّ التنازلي | Countdown | ژماردنی پێچەوانە | ژمارتنا بەرەڤاژی |
| 14 | #32: `countdownSub` | لحفل زفافنا | To Our Wedding | بۆ زەماوەندەکەمان | بۆ داوەتا مە |
| 15 | #32: `untilWeSay` | حتى نقول | Until We Say | تا دەڵێین | هەتا دبێژین |
| 16 | #32: `iDo` | نعم | I Do | بەڵێ | بەلێ |
| 17 | #32: `congratsTitle` | رسائل التهنئة | Congratulations Messages | نامەکانی پیرۆزبایی | نامێن پیرۆزباهیێ |
| 18 | #32: `congratsIntro` | اترك تهنئتك وأمنياتك الصادقة للعروسين | Leave your congratulations and heartfelt wishes for the couple | پیرۆزبایی و هیوا دڵسۆزەکانت بۆ بووک و زاوا بنووسە | پیرۆزباهی و هیڤیێن خۆ یێن دلسۆز بۆ بویک و زاڤای بنڤیسە |
| 19 | #32: `messagePlaceholder` | اكتب رسالتك… | Write your message… | نامەکەت بنووسە… | نامەیا خۆ بنڤیسە… |
| 20 | #32: `thanks` | شكرًا لكونكم جزءًا من يومنا المميّز. | Thank you for being a part of our special day. | سوپاس بۆ ئەوەی بەشێک بوون لە ڕۆژە تایبەتەکەمان. | سوپاس بۆ هندێ کو هوین بەشەک بوون ژ رۆژا مە یا تایبەت. |
| 21 | #32: `weddingOf` | حفل زفاف | The Wedding of | زەماوەندی | داوەتا |
| 22 | #32: `skipFilm` | تخطّي | Skip | تێپەڕاندن | دەرباز بکە |
| 23 | #32: `keepsakeSub` | تهاني الأهل والأحبة | Wishes from family and friends | پیرۆزبایی خێزان و خۆشەویستان | پیرۆزباهیێن مالباتێ و هەڤالان |

## Batch 75 — Golden Stitch (#32): the 10-minute film notice, and the guests' photo QR code on printed cards — ✅ AUTO-APPROVED (2026-11-25, owner checks in Admin → Translations)

The notice is the design's own (`themes/golden-stitch/v1/manifest.ts`, `pageTexts.notice`), shown on its order form and receipt.
The caption sits under the second QR code on a card's back when the customer bought guest photo sharing (`invitation.print.scanToSharePhotos`).

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #32: notice on the order form and receipt | بعد الدفع نصنع فيلم التطريز الخاص بكم بأسمائكم وتاريخكم، ويستغرق ذلك حوالي ١٠ دقائق. لا تقلقوا: ابقوا في الصفحة أو عودوا بعد قليل وستجدون دعوتكم جاهزة. | After payment we make your own stitched film with your names and date. It takes about 10 minutes, so don't worry: stay on this page or come back shortly and your invitation will be ready. | دوای پارەدان فیلمی دروومانەکەتان بە ناو و بەرواری خۆتان دروست دەکەین، نزیکەی ١٠ خولەک دەخایەنێت. نیگەران مەبن: لەم پەڕەیەدا بمێننەوە یان کەمێکی تر بگەڕێنەوە و بانگهێشتنامەکەتان ئامادە دەبێت. | پشتی پارەدانێ ئەم فیلمێ دروومانا هەوە ب ناڤ و دیرۆکا هەوە چێدکەین، نێزیکی ١٠ خولەکان دڤێت. خەمێ نەخۆن: ل ڤێ پەڕێ بمینن یان پشتی کێمەکێ ڤەگەڕن و داخوازنامەیا هەوە دێ یا ئامادە بیت. |
| 2 | `invitation.print.scanToSharePhotos` (caption under the photo QR) | امسح الرمز لمشاركة صوركم | Scan to share your photos | کۆدەکە سکان بکە بۆ ناردنی وێنەکانتان | کۆدی سکان بکە بۆ هنارتنا وێنەیێن هەوە |

## Batch 76 — Golden Stitch (#32): the film's sound button — ✅ AUTO-APPROVED (2026-11-25, owner checks in Admin → Translations)

The invitation now opens straight into the film (no Open button); browsers start it muted, with this button.

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #32: `soundOn` (button on the film) | تشغيل الصوت | Tap for sound | دەنگ لێبدە | دەنگی لێبدە |

## Batch 77 — Golden Stitch (#32): "Until the special day" on the countdown page — ✅ AUTO-APPROVED (2026-11-26, owner checks in Admin → Translations)

Replaces `untilWeSay` and `iDo` (batch 74, rows 15–16; removed at the owner's request).

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #32: `untilSpecialDay` (under the countdown) | حتى اليوم المميّز | Until the special day | تا ڕۆژە تایبەتەکە | هەتا رۆژا تایبەت |

## Batch 78 — Golden Stitch (#32): the owner's new pages (letter, wedding details, countdown) — ✅ AUTO-APPROVED (2026-11-26, owner checks in Admin → Translations)

The owner's newer artwork for the families, verse, letter, details and countdown pages. Replaces `verseTitle`,
`countdownSub` and `untilSpecialDay` (removed) and the greeting's default.

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #32: `noteTitle` (the letter's title) | رسالة منّا | A Letter from Us | نامەیەک لە ئێمەوە | نامەیەک ژ مە |
| 2 | #32: `withLove` (the letter's closing) | مع كلّ حبّنا، | With all our love, | بە هەموو خۆشەویستیمانەوە، | ب هەمی ڤیانا مە، |
| 3 | #32: `detailsTitle` | تفاصيل الزفاف | Wedding Details | وردەکاریی زەماوەند | هوورگلیێن داوەتێ |
| 4 | #32: `tapForMap` (above the map button) | اضغط لفتح الخريطة | Tap to open the map | بۆ کردنەوەی نەخشەکە دابگرە | بۆ ڤەکرنا نەخشەیێ پەنجێ لێ بدە |
| 5 | #32: `countdownTitle` | اليوم الكبير بعد | The Big Day In | ڕۆژە گەورەکە دوای | رۆژا مەزن پشتی |
| 6 | #32: the letter's greeting (order form default) | إلى عائلتنا وأصدقائنا الأعزّاء، | To our dearest family and friends, | بۆ خێزان و هاوڕێ ئازیزەکانمان، | بۆ مالباتا مە و هەڤالێن مە یێن ئازیز، |

## Batch 79 — cafés' virtual tours: moving the walking pad to the other side — ✅ AUTO-APPROVED (2026-11-26, owner checks in Admin → Translations)

| Key | English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- | --- |
| `tour.padSide` | Move the pad to the other side | بازنەکە بگوازەرەوە بۆ لایەکەی تر | بازنێ بگوهێزە بۆ لایێ دی |

## Batch 79 — Golden Stitch (#32): the two burgundy cards — ✅ AUTO-APPROVED (2026-11-26, owner checks in Admin → Translations)

Two more card styles the customer can choose with the arch card (`themes/golden-stitch/v1/manifest.ts`, `print.shapes`).

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #32: card name | بطاقة الورد العنّابي | Burgundy floral card | کارتی گوڵی شەرابی | کارتا گولێن شەرابی |
| 2 | #32: card name | بطاقة القنديل | Lantern arch card | کارتی کەوانەی چرا | کارتا کەڤانا چرایێ |
| 3 | #32: `withLoveShort` (the cards' backs) | مع الحب | With love | بە خۆشەویستییەوە | ب ڤیان |

## Batch 80 — Golden Stitch (#32): the customer's own word for the occasion — ✅ AUTO-APPROVED (2026-11-26, owner checks in Admin → Translations)

A changeable word on the order form (wording `eventName`, default "wedding") used wherever the design said "wedding".
The lines that hold it now read with `{event}` in place of the word; the details title in Kurdish no longer names it.

| # | Where | Arabic | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|---|
| 1 | #32: order form label | اسم المناسبة (بدل «زفاف») | The occasion (instead of "wedding") | ناوی بۆنەکە (لە جیاتی «زەماوەند») | ناڤێ بۆنێ (ل جهێ «داوەت») |
| 2 | #32: its default | زفاف | wedding | زەماوەند | داوەت |
| 3 | #32: `request` | يتشرّفون بدعوتكم لحضور حفل {event} | Request the honor of your presence at the {event} celebration of | شانازی بە بانگهێشتکردنتان دەکەن بۆ ئاهەنگی {event} | شانازیێ ب داخوازکرنا هەوە دکەن بۆ ئاهەنگا {event} |
| 4 | #32: `detailsTitle` | تفاصيل الحفل | {Event} Details | وردەکاریی ئاهەنگ | هوورگلیێن ئاهەنگێ |
| 5 | #32: `weddingOf` (cards) | حفل {event} | The {Event} of | ئاهەنگی {event} | ئاهەنگا {event} |

## Batch 81 — Occasion wording (Nishani, Henna night, own words) — ✅ AUTO-APPROVED (2026-11-26, owner checks in Admin → Translations)

Order form, «What is the occasion?» (`store.event.*`), and the
phrases the designs use for a Nishani or a henna night (`src/catalog/occasion-wording.ts`).

| Key | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| store.event.heading | بۆنەکە چییە؟ | بۆنە چیە؟ |
| store.event.wedding / engagement | هاوسەرگیری / دەستگیرانی | داوەت / دەزگرانی |
| store.event.asChosen | وەک دیزاینەکە | وەکی دیزاینێ |
| store.event.nishani / henna | نیشانی / شەوی خەنەبەندان | نیشانی / شەڤا خەنێ |
| store.event.custom | بە وشەی خۆمان… | ب پەیڤێن مە… |
| store.event.help | هەموو ئەو دێڕانەی بانگهێشتنامە و کارتەکە کە ناوی بۆنەکە دەهێنن دەگۆڕێن. | هەمی ئەو دێڕێن داخوازنامێ و کارتێ یێن ناڤێ بۆنێ دئینن دێ هێنە گوهۆڕین. |
| store.event.nameLabel / namePlaceholder | ناوی بۆنەکەتان / نموونە: ئاهەنگی مارەبڕینمان | ناڤێ بۆنا هەوە / نموونە: ئاهەنگا مارەبڕینا مە |
| store.event.nameRequired / nameTooLong | ناوی بۆنەکە بنووسن. / لە ٤٠ پیت زیاتر نەبێت. | ناڤێ بۆنێ بنڤیسن. / ژ ٤٠ پیتان پتر نەبیت. |
| Nishani: name / invitation / details | ئاهەنگی نیشانی / بانگهێشتنامەی نیشانی / زانیارییەکانی ئاهەنگی نیشانی | ئاهەنگا نیشانیێ / داخوازناما نیشانیێ / زانیاریێن ئاهەنگا نیشانیێ |
| Nishani: invited / on the occasion | بانگهێشتتان دەکەین بۆ بەشداریکردن لە ئاهەنگی نیشانیمان / بە بۆنەی نیشانیمان | مە هوین داخواز کرینە بۆ پشکداریێ د ئاهەنگا نیشانیا مە دا / ب بۆنا نیشانیا مە |
| Henna: name / invitation / details | شەوی خەنەبەندان / بانگهێشتنامەی شەوی خەنەبەندان / زانیارییەکانی شەوی خەنەبەندان | شەڤا خەنێ / داخوازناما شەڤا خەنێ / زانیاریێن شەڤا خەنێ |
| Henna: invited / on the occasion | بانگهێشتتان دەکەین بۆ بەشداریکردن لە شەوی خەنەبەندانمان / بە بۆنەی شەوی خەنەبەندانمان | مە هوین داخواز کرینە بۆ پشکداریێ د شەڤا خەنا مە دا / ب بۆنا شەڤا خەنا مە |
| Keepsake subtitles | نامەی خێزان و خۆشەویستان لە ڕۆژی نیشانیماندا / لە شەوی خەنەبەندانماندا | نامێن مالباتێ و هەڤالان د ڕۆژا نیشانیا مە دا / د شەڤا خەنا مە دا |

## Batch 82 — Receipt: whether the opening animation is ready — ✅ AUTO-APPROVED (2026-11-26, owner checks in Admin → Translations)

| Key | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| receipt.filmStatus.ready | دەستپێکە جووڵاوەکەی بانگهێشتنامەکەتان ئامادەیە. | دەستپێکا لڤۆک یا داخوازناما هەوە یا ئامادەیە. |
| receipt.filmStatus.making | دەستپێکە جووڵاوەکەی بانگهێشتنامەکەتان ئامادە دەکرێت. نزیکەی ١٠ خولەک دەخایەنێت؛ ئەم پەڕەیە نوێ بکەنەوە بۆ دڵنیابوون. | دەستپێکا لڤۆک یا داخوازناما هەوە دهێتە ئامادەکرن. نێزیکی ١٠ خولەکان دڤێت؛ ڤێ پەڕێ نووژەن بکەن دا پشتڕاست ببن. |
| receipt.filmStatus.late | دەستپێکە جووڵاوەکەی بانگهێشتنامەکەتان لە ئاسایی زیاتر کات دەخایەنێت. تیمەکەمان بەدواداچوونی بۆ دەکات. | دەستپێکا لڤۆک یا داخوازناما هەوە ژ ئاسایی پتر دەم دڤێت. تیما مە یا ل سەر کار دکەت. |

## Batch 83 — Guest signatures and the signature board — ✅ AUTO-APPROVED (2026-11-27, owner checks in Admin → Translations)

The guest form's signature pad (`invitation.sign*`), the order form's add-on (`store.signatureBoard.*`) and the
couple's board on the receipt (`receipt.navBoard`, `receipt.board.*`).

| Key | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| invitation.signHere / signClear / signHint | لێرە واژۆ بکە (ئارەزوومەندانە) / سڕینەوە / واژۆکەت بە پەنجەت بکێشە | ل ڤێرە واژۆ بکە (ب دلێ خۆ) / ژێبرن / واژۆیا خۆ ب تبلا خۆ بکێشە |
| store.signatureBoard.addOn / title | زیادکراو / تابلۆی واژۆکان | زێدەکری / تابلۆیا واژۆیان |
| store.signatureBoard.help | هەموو نامەکانی میوانان بە ناو و واژۆیانەوە لەسەر تابلۆیەکی گەورەی چاپکراو… | هەمی نامێن مێهڤانان ب ناڤ و واژۆیێن وان ل سەر تابلۆیەکا مەزن یا چاپکری… |
| store.signatureBoard.error | تابلۆی واژۆکان بۆ ئەم دیزاینە بەردەست نییە. | تابلۆیا واژۆیان بۆ ڤێ دیزاینێ بەردەست نینە. |
| receipt.navBoard / board.title | تابلۆی واژۆکان | تابلۆیا واژۆیان |
| receipt.board.help | نامەکانی میوانەکانتان بە ناو و واژۆیانەوە. هەر نامەیەک ڕابکێشن… | نامێن مێهڤانێن هەوە ب ناڤ و واژۆیێن وان. هەر نامەکێ بکێشن… |
| receipt.board.board / selected / moveTo | تابلۆی {n} / نامەی {name} / گواستنەوە بۆ تابلۆی {n} | تابلۆیا {n} / نامەیا {name} / ڤەگوهاستن بۆ تابلۆیا {n} |
| receipt.board.turnLeft / turnRight / turnHandle | ⟲ سووڕاندن / سووڕاندن ⟳ / سووڕاندنی نامەکە | ⟲ زڤڕاندن / زڤڕاندن ⟳ / زڤڕاندنا نامێ |
| receipt.board.rearrange / rearrangeConfirm / rearrangeYes / cancel | دووبارە ڕێکخستنی خۆکار / … / بەڵێ، دووبارە ڕێکی بخە / هەڵوەشاندنەوە | دووبارە رێکخستنا خۆکار / … / بەلێ، دووبارە رێک بێخە / هەلوەشاندن |
| receipt.board.saving / saved / saveFailed | پاشەکەوت دەکرێت… / پاشەکەوت کرا / پاشەکەوت نەکرا… | پاشەکەفت دبیت… / پاشەکەفت بوو / پاشەکەفت نەبوو… |
| receipt.board.empty / selectHint | هێشتا هیچ نامەیەک نەگەیشتووە… / لەسەر نامەیەک لە تابلۆکە دابگرن… | هێشتا چ نام نەگەهشتینە… / ل سەر نامەکێ ل تابلۆیێ بدەن… |
| receipt.board.downloadPdf / downloadPng / filesNote | داگرتنی تابلۆکان (PDF بۆ چاپ) / داگرتنی تابلۆی یەکەم (وێنە) / فایلەکان لە تابلۆکان دروست دەکرێن… | داگرتنا تابلۆیان (PDF بۆ چاپێ) / داگرتنا تابلۆیا ئێکێ (وێنە) / فایل ژ تابلۆیان دهێنە چێکرن… |

## Batch 84 — Receipt: how long until the opening animation is ready; the date in English — ✅ AUTO-APPROVED (2026-11-28, owner checks in Admin → Translations)

| Key | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| receipt.filmStatus.makingEta | دەستپێکە جووڵاوەکەی بانگهێشتنامەکەتان ئامادە دەکرێت و نزیکەی {minutes} خولەکی تر ئامادە دەبێت؛ ئەم پەڕەیە نوێ بکەنەوە بۆ دڵنیابوون. | دەستپێکا لڤۆک یا داخوازناما هەوە دهێتە ئامادەکرن و دێ پشتی نێزیکی {minutes} خولەکان ئامادە بیت؛ ڤێ پەڕێ نووژەن بکەن دا پشتڕاست ببن. |
| store.dateLanguage.heading | زمانی بەروار | زمانێ دیرۆکێ |
| store.dateLanguage.help | بەروار و کات چۆن لەسەر بانگهێشتنامە و کارتەکانتان دەنووسرێت. دواتر دەتوانن بیگۆڕن. | دیرۆک و دەم چاوا ل سەر داخوازنامە و کارتێن هەوە دهێنە نڤیسین. پاشان دشێن بگوهۆڕن. |
| store.dateLanguage.invitation | بە زمانی بانگهێشتنامەکە | ب زمانێ داخوازنامێ |
| store.dateLanguage.en | بە ئینگلیزی | ب ئینگلیزی |
| store.dateLanguage.cards | بە ئینگلیزی تەنها لەسەر کارتە چاپکراوەکان | ب ئینگلیزی تنێ ل سەر کارتێن چاپکری |
| store.dateLanguage.cardsNote | بانگهێشتنامە ئۆنلاینەکە بە زمانی خۆی دەمێنێتەوە. | داخوازناما ئۆنلاین ب زمانێ خۆ دمینیت. |

## Batch 85 — Embroidered Garden (#6) v4: the congratulations section — ✅ AUTO-APPROVED (2026-11-28, owner checks in Admin → Translations)

The design's own wording (`themes/embroidered-garden/v4/copy.ts`, `FORM_COPY`).

| Key | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| title | نامەکانی پیرۆزبایی | نامێن پیرۆزباهیێ |
| intro | وشە جوانەکانتان لەگەڵمان بەش بکەن بۆ پێشوازیکردن لە منداڵە تازەکەمان. | پەیڤێن خۆ یێن جوان دگەل مە پارڤە بکەن بۆ پێشوازیکرنا زارۆکێ مە یێ نوو. |
| relation | خزمایەتی (ئارەزوومەندانە) | مرۆڤاتی (ب دلێ خۆ) |
| messagesTitle | نامەکانی خزم و خۆشەویستان | نامێن مرۆڤ و خوشتڤیان |

## Batch 86 — Bluebird Garden (#7) v7: the congratulations section — ✅ AUTO-APPROVED (2026-11-28, owner checks in Admin → Translations)

The design's own wording (`themes/bluebird-garden/v7/copy.ts`, `FORM_COPY`), the same words as #6 (batch 85).

| Key | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| title | نامەکانی پیرۆزبایی | نامێن پیرۆزباهیێ |
| intro | وشە جوانەکانتان لەگەڵمان بەش بکەن بۆ پێشوازیکردن لە منداڵە تازەکەمان. | پەیڤێن خۆ یێن جوان دگەل مە پارڤە بکەن بۆ پێشوازیکرنا زارۆکێ مە یێ نوو. |
| relation | خزمایەتی (ئارەزوومەندانە) | مرۆڤاتی (ب دلێ خۆ) |
| messagesTitle | نامەکانی خزم و خۆشەویستان | نامێن مرۆڤ و خوشتڤیان |

## Batch 87 — Rosebird Garden (#8) v7: the congratulations section — ✅ AUTO-APPROVED (2026-11-28, owner checks in Admin → Translations)

The design's own wording (`themes/rosebird-garden/v7/copy.ts`, `FORM_COPY`), the same words as #6 and #7 (batches 85–86).

| Key | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| title | نامەکانی پیرۆزبایی | نامێن پیرۆزباهیێ |
| intro | وشە جوانەکانتان لەگەڵمان بەش بکەن بۆ پێشوازیکردن لە منداڵە تازەکەمان. | پەیڤێن خۆ یێن جوان دگەل مە پارڤە بکەن بۆ پێشوازیکرنا زارۆکێ مە یێ نوو. |
| relation | خزمایەتی (ئارەزوومەندانە) | مرۆڤاتی (ب دلێ خۆ) |
| messagesTitle | نامەکانی خزم و خۆشەویستان | نامێن مرۆڤ و خوشتڤیان |

## Batch 88 — Swan Garden (#9) v3: the congratulations section — ✅ AUTO-APPROVED (2026-11-28, owner checks in Admin → Translations)

The design's own wording (`themes/swan-garden/v3/copy.ts`, `FORM_COPY`), the same words as #6–#8 (batches 85–87).

| Key | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| title | نامەکانی پیرۆزبایی | نامێن پیرۆزباهیێ |
| intro | وشە جوانەکانتان لەگەڵمان بەش بکەن بۆ پێشوازیکردن لە منداڵە تازەکەمان. | پەیڤێن خۆ یێن جوان دگەل مە پارڤە بکەن بۆ پێشوازیکرنا زارۆکێ مە یێ نوو. |
| relation | خزمایەتی (ئارەزوومەندانە) | مرۆڤاتی (ب دلێ خۆ) |
| messagesTitle | نامەکانی خزم و خۆشەویستان | نامێن مرۆڤ و خوشتڤیان |

## Batch 89 — Referrals and rewards (codes, the invitation's note, My rewards, the order's one discount) — ✅ AUTO-APPROVED (2026-12-02, owner checks in Admin → Translations)

| Key | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| invitation.referralNote | بۆ بۆنەی خۆتان پلان دادەنێن؟ {percent}٪ داشکاندن لەسەر یەکەم بانگهێشتنامەتان بە کۆدی | هوین بۆ بۆنا خۆ پلانێ دادنێن؟ {percent}٪ داشکاندن ل سەر ئێکەمین داخوازناما هەوە ب کۆدێ |
| invitation.referralLink | بەهجە | بەهجە |
| store.discountLabel | داشکاندن | داشکاندن |
| store.discountUseCode | کۆدی داشکاندن یان کۆدی هاوڕێ | کۆدێ داشکاندنێ یان کۆدێ هەڤالەکی |
| store.discountUseRewards | خەڵاتەکانم | خەلاتێن من |
| store.couponLabel | کۆدی داشکاندن (ئارەزوومەندانە) | کۆدێ داشکاندنێ (ب دلێ خۆ) |
| store.couponHint | کۆدی ئۆفەرێک، یان کۆدی هاوڕێیەک لە خوارەوەی بانگهێشتنامەکەی (داشکاندن لەسەر یەکەم داواکاریتان). تەنها یەک داشکاندن بۆ هەر داواکارییەک. | کۆدێ ئۆفەرەکێ، یان کۆدێ هەڤالەکی ژ بنێ داخوازناما وی (داشکاندن ل سەر ئێکەمین داخوازیا هەوە). تنێ ئێک داشکاندن بۆ هەر داخوازییەکێ. |
| store.errors.oneDiscountOnly | تەنها یەک داشکاندن بۆ هەر داواکارییەک: کۆدێک یان خەڵاتەکانتان، نەک هەردووکیان. | تنێ ئێک داشکاندن بۆ هەر داخوازییەکێ: کۆدەک یان خەلاتێن هەوە، نە هەردوو. |
| store.errors.selfReferral | ناتوانن کۆدی خۆتان لەسەر داواکاری خۆتان بەکاربهێنن. | هوین نەشێن کۆدێ خۆ ل سەر داخوازیا خۆ ب کار بینن. |
| store.errors.referralFirstOrderOnly | کۆدی هاوڕێ تەنها بۆ یەکەم داواکارییە، و ئەم ژمارەیە پێشتر یەکێکی بەکارهێناوە. | کۆدێ هەڤالی تنێ بۆ ئێکەمین داخوازییە، و ڤێ ژمارێ بەری نوکە ئێک ب کار ئینایە. |
| store.errors.rewardsNotVerified | سەرەتا ژمارەی تەلەفۆنەکەتان پشتڕاست بکەنەوە بۆ بەکارهێنانی خەڵاتەکانتان. | پێشی ژمارا تەلەفونا خۆ پشتڕاست بکەن دا خەلاتێن خۆ ب کار بینن. |
| store.errors.noRewards | هێشتا هیچ خەڵاتێک بۆ ئەم ژمارەیە نییە. | هێشتا چ خەلات بۆ ڤێ ژمارێ نینن. |
| receipt.discountRewards | خەڵاتەکانتان ({percent}٪) | خەلاتێن هەوە ({percent}٪) |
| receipt.discountReferral | کۆدی هاوڕێ {code} ({percent}٪) | کۆدێ هەڤالی {code} ({percent}٪) |
| footer.rewards | خەڵاتەکانم | خەلاتێن من |
| rewards.title | خەڵاتەکانم | خەلاتێن من |
| rewards.subtitle | کۆدەکەتان بۆ هاوبەشکردن و ئەوەی لە هاوڕێکانتانەوە بەدەستتان هێناوە، بەبێ هەژمار. | کۆدێ هەوە بۆ پارڤەکرنێ و ئەوا هەوە ژ هەڤالێن خۆ ب دەست ڤە ئینای، بێ هەژمار. |
| rewards.phone | ئەو ژمارە تەلەفۆنەی داواکاریتان پێکرد | ئەو ژمارا تەلەفونێ یا هەوە داخوازی پێ کری |
| rewards.help | کۆدێکتان لە واتسئاپ بۆ دەنێرین، یان ژمارەی بانگهێشتنامەی داواکارییەکی پێشووتر دەنووسن. | ئەم کۆدەکێ ل واتسئاپێ بۆ هەوە دفرێکین، یان هوین ژمارا داخوازناما داخوازییەکا بەری نوکە دنڤیسن. |
| rewards.check | پشتڕاستکردنەوەی ژمارەکەم | پشتڕاستکرنا ژمارا من |
| rewards.checking | پشتڕاست دەکرێتەوە… | دهێتە پشتڕاستکرن… |
| rewards.codeSent | کۆدێکی 6 ژمارەییمان بۆ واتسئاپەکەتان نارد. لێرە بینووسن: | مە کۆدەکێ 6 ژمارەیی بۆ واتسئاپا هەوە فرێکر. ل ڤێرێ بنڤیسن: |
| rewards.askNumber | ژمارەی بانگهێشتنامە لە پسوولەی یەکێک لە داواکارییە پارەدراوەکانتان بنووسن: | ژمارا داخوازنامێ ژ پسوولا ئێک ژ داخوازییێن خۆ یێن پارە دای بنڤیسن: |
| rewards.confirm | دڵنیاکردنەوە | پشتڕاستکرن |
| rewards.useNumberInstead | لە جیاتی ئەوە ژمارەی بانگهێشتنامە بەکاربهێنە | ل شوینا وێ ژمارا داخوازنامێ ب کار بینە |
| rewards.checkoutHint | خەڵاتەکانتان لە هاوڕێکانتانەوە لە جیاتی هەر کۆدێکی داشکاندن بەکاردێن. | خەلاتێن هەوە ژ هەڤالێن هەوە ل شوینا هەر کۆدەکێ داشکاندنێ ب کار دئێن. |
| rewards.checkoutApplied | {percent}٪ لەم داواکارییە کەم دەکرێتەوە. | {percent}٪ دێ ژ ڤێ داخوازیێ کێم بیت. |
| rewards.noneYet | هێشتا هیچ خەڵاتێک نییە. کۆدەکەتان لەگەڵ کەسێک هاوبەش بکەن کە بەم زووانە ئاهەنگ دەگێڕێت. | هێشتا چ خەلات نینن. کۆدێ خۆ دگەل کەسەکێ کو نێزیک ئاهەنگێ دگێڕیت پارڤە بکەن. |
| rewards.available | داشکاندنتان لەسەر داواکاری داهاتووتان | داشکاندنا هەوە ل سەر داخوازیا هەوە یا بێت |
| rewards.availableHelp | لە کاتی داواکردندا «خەڵاتەکانم» هەڵبژێرن بۆ بەکارهێنانی. | دەمێ داخوازیێ «خەلاتێن من» هەلبژێرن دا ب کار بینن. |
| rewards.yourCode | کۆدەکەتان | کۆدێ هەوە |
| rewards.codeHelp | بۆ هەر هاوڕێیەک کە یەکەم داواکاری بە کۆدەکەتان پارە بدات {reward}٪ وەردەگرن، تا {max}٪ لەسەر یەک داواکاری. | بۆ هەر هەڤالەکێ کو ئێکەمین داخوازیا خۆ ب کۆدێ هەوە پارە بدەت هوین {reward}٪ وەردگرن، هەتا {max}٪ ل سەر ئێک داخوازی. |
| rewards.copyLink | لینکەکە کۆپی بکە | لینکێ کۆپی بکە |
| rewards.noCode | کۆدەکەتان دوای پارەدانی یەکەم داواکاریتان دێت. | کۆدێ هەوە پشتی پارەدانا ئێکەمین داخوازیا هەوە دئێت. |
| rewards.historyTitle | هاوڕێکانتان | هەڤالێن هەوە |
| rewards.status.PENDING | چاوەڕێی پارەدان | ل هیڤیا پارەدانێ |
| rewards.status.EARNED | +{percent}٪ بەدەستهات | +{percent}٪ هاتە ب دەست ڤە ئینان |
| rewards.status.USED | {percent}٪ بەکارهات | {percent}٪ هاتە ب کار ئینان |
| rewards.status.VOID | پارە نەدرا | پارە نەهاتە دان |
| rewards.status.REVOKED | گەڕێندرایەوە | هاتە زڤڕاندن |
| rewards.errors.invalidPhone | سەرەتا ژمارە تەلەفۆنێکی دروست بنووسن. | پێشی ژمارەکا تەلەفونێ یا دروست بنڤیسن. |
| rewards.errors.rateLimited | هەوڵی زۆر. تکایە کەمێکی تر هەوڵ بدەنەوە. | هەولێن زۆر. هیڤییە پشتی کێمەکێ دیسا هەول بدەن. |
| rewards.errors.wrong | ئەو کۆدە یان ژمارەیە دروست نییە. | ئەو کۆد یان ژمارە نە دروستە. |

## Batch 90 — «Quick look» on every design card — ✅ AUTO-APPROVED (2026-12-02, owner checks in Admin → Translations)

| Key | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| quickLook.button | سەیرێکی خێرا | بەرچاڤدانەکا لەز |
| quickLook.title | سەیرێکی خێرا: {name} | بەرچاڤدانەکا لەز: {name} |
| quickLook.close | داخستن | گرتن |
| quickLook.loading | بارکردن… | دهێتە بارکرن… |
| quickLook.unavailable | ئەم دیزاینە ئێستا بەردەست نییە. | ئەڤ دیزاینە نوکە بەردەست نینە. |
| quickLook.preview | بانگهێشتنامەکە وەک میوانەکانتان دەیبینن | داخوازنامە وەکی میڤانێن هەوە دێ بینن |
| quickLook.previewHint | هەمان بانگهێشتنامە بە ناوی نموونە. تاقیی بکەنەوە. | هەمان داخوازنامە ب ناڤێن نموونە. تاقی بکەن. |
| quickLook.comesWith | ئەوەی لەگەڵیدا دێت لە «{pkg}» | ئەوا دگەل دئێت د «{pkg}» دا |
| quickLook.cards | کارتە چاپکراوەکان | کارتێن چاپکری |
| quickLook.packages | پاکێجەکان | پاکێج |
| quickLook.choose | پاکێجێک هەڵبژێرە | پاکێجەکێ هەلبژێرە |

## Batch 91 — Nishani / Henna night / own words on Olive Ring Box v3, Royal Olive Crest v5, Royal Rose Crest v3 — ✅ AUTO-APPROVED (2026-12-02, owner checks in Admin → Translations)

The printed card's thank-you line, when the customer kept the design's default and chose another event (`{event}` is the event's own phrase, e.g. «ئاهەنگی نیشانیمان» / «ئاهەنگا نیشانیا مە»). Written in the design code (`themes/royal-*-crest/*/copy.ts`, `cardThanksFor`).

| Where | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| Card thank-you line | سوپاس بۆ ئامادەبوونتان لە {event} | سوپاس بۆ ئامادەبوونا هەوە ل {event} |

## Batch 92 — Test orders' sample words (Admin → the design → Test orders) — ✅ AUTO-APPROVED (2026-12-03, owner checks in Admin → Translations)

Sample data only, never shown to customers: what the owner's test orders are filled with (`src/catalog/test-orders.ts`).
Admin's own words for the section are Arabic and English only.

| Where | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| Long texts (repeated to the letter limit) | زۆر خۆشحاڵ دەبین ئەگەر لەم ڕۆژە تایبەتەدا لەگەڵمان بن و پێکەوە لەگەڵ خێزان و هاوڕێیان بە خۆشەویستی و سوپاسەوە ئاهەنگ بگێڕین | گەلەک دلخۆش دبین ئەگەر د ڤێ رۆژا تایبەت دا دگەل مە بن و پێکڤە دگەل مالباتێ و هەڤالان ب حەژێکرن و سوپاسیێ ئاهەنگێ بگێرین |
| Short text | بە خۆشەویستییەوە بانگهێشتتان دەکەین بۆ خۆشیمان | ب حەژێکرن داخوازا هەوە دکەین بۆ خۆشیا مە |
| Tiny text | بەخێربێن | بخێرهاتن |
| Guests' messages | پیرۆزە، هیوای هەموو خۆشییەکتان بۆ دەخوازم · زۆر دڵخۆشین بۆتان، لەگەڵ خۆشەویستیمان · ڕۆژەکانتان پڕ بێت لە خۆشی و پێکەنین · هەواڵێکی زۆر خۆشە، لە دڵەوە پیرۆزە · گەرمترین هیواکانمان و خۆشەویستیمان بۆتان · خوا بتانپارێزێت و هەمیشە دڵخۆش بن | پیرۆز بیت، هیڤیا هەمی خۆشیان بۆ هەوە دخوازم · گەلەک دلخۆشین بۆ هەوە، دگەل حەژێکرنا مە · رۆژێن هەوە تژی خۆشی و کەنی بن · نووچەیەکا گەلەک خۆشە، ژ دلی پیرۆز بیت · گەرمترین هیڤی و حەژێکرنا مە بۆ هەوە · خودێ هەوە بپارێزیت و هەردەم دلخۆش بن |

## Batch 93 — Separate printable cards and Add ons (a card or the photo QR bought alone) — ✅ AUTO-APPROVED (2026-12-06, owner checks in Admin → Translations)

The separate card add-on in the order form, its files on the receipt, the home page's «Add ons» section and the
card-only / photo-QR-only order pages. Admin's own words (Admin → Cards) are Arabic and English only.

| Key | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| home.addons.title | زیادکراوەکان | زێدەکری |
| home.addons.subtitle | تەنها تایبەتمەندیی جیات دەوێت؟ لە خوارەوە هەڵبژێرە. | تەنێ تایبەتمەندیێن جودا دڤێت؟ ل خوارێ هەلبژێرە. |
| home.addons.cardTitle | کارتی چاپکراو | کارتێن چاپکری |
| home.addons.cardBody | دیزاینی کارت و پەرەگرافێک هەڵبژێرە، ناو و وردەکارییەکانتان لەسەری دەنووسین. | دیزاینا کارتێ و پەرەگرافەکێ هەلبژێرە، ئەم ناڤ و هویرگلیێن هەوە ل سەر دنڤیسین. |
| home.addons.qrTitle | کۆدی QRی وێنە | کۆدێ QR یێ وێنەیان |
| home.addons.qrBody | میوانان سکانی دەکەن و وێنەکانی ڕۆژەکەتان بۆ دەنێرن. | میڤان سکان دکەن و وێنەیێن ڕۆژا هەوە بۆ هەوە دهنێرن. |
| home.addons.from | لە | ژ |
| receipt.navExtraCard | کارت | کارت |
| receipt.extraCard.title | کارتە جیاکەت | کارتا تە یا جودا |
| receipt.extraCard.help | ئامادەیە بۆ چاپ: فایلی PDF هەردوو ڕووەکەی تێدایە، هەر ڕوویەکیش وێنەیەکە. | بۆ چاپێ ئامادەیە: فایلا PDF هەردوو ڕوو تێدانە، هەر ڕوویەک ژی وێنەیەکە. |
| receipt.extraCard.front | ڕووی پێشەوەی کارت | ڕوویێ پێشیێ یێ کارتێ |
| receipt.extraCard.back | پشتەوەی کارت | پشتا کارتێ |
| receipt.extraCard.pdf | داگرتنی PDF | داگرتنا PDF |
| receipt.extraCard.png.front | ڕووی پێشەوە (PNG) | ڕوویێ پێشیێ (PNG) |
| receipt.extraCard.png.back | پشتەوە (PNG) | پشت (PNG) |
| store.extraCard.addOn | زیادکراو | زێدەکری |
| store.extraCard.title | کارتی چاپکراوی جیا | کارتا چاپکری یا جودا |
| store.extraCard.help | کارتێکی زیادە جگە لە کارتی دیزاینەکەت: یەکێک لە دیزاینی کارتەکانمان هەڵبژێرە، پەرەگرافی پشتەوەی و کۆدەکانی QR لەسەری. وەک PDF و PNG بۆ چاپکردن وەریدەگریت. | کارتەکا زێدە ژبلی کارتا دیزاینا تە: ئێک ژ دیزاینێن کارتێن مە هەلبژێرە، پەرەگرافا پشتێ وێ و کۆدێن QR ل سەر. وەکی PDF و PNG بۆ چاپکرنێ وەردگری. |
| store.extraCard.from | لە | ژ |
| store.extraCard.step1 | ١. کارتێک هەڵبژێرە | ١. کارتەکێ هەلبژێرە |
| store.extraCard.step2 | ٢. پەرەگرافی پشتەوە | ٢. پەرەگرافا پشتێ |
| store.extraCard.step3 | ٣. کۆدەکانی QR لەسەر کارتەکە | ٣. کۆدێن QR ل سەر کارتێ |
| store.extraCard.writeOwn | خۆم دەینووسم | ئەز ب خۆ دنڤیسم |
| store.extraCard.ownPlaceholder | وشەکانت بۆ پشتەوەی کارتەکە | پەیڤێن تە بۆ پشتا کارتێ |
| store.extraCard.qrInvitation | کۆدی QRی بانگهێشتی ئۆنلاین | کۆدێ QR یێ داخوازیا ئۆنلاین |
| store.extraCard.qrPhotos | کۆدی QRی وێنەکانی میوانان | کۆدێ QR یێ وێنەیێن میڤانان |
| store.extraCard.preview | پێشبینین | پێشدیتن |
| store.extraCard.previewNote | بە ناوەکانتان وەک دەینووسن. نیشانەی ئاوی دوای پارەدان لادەبرێت. | ب ناڤێن هەوە وەکی هوین دنڤیسن. نیشانا ئاڤێ پشتی پارەدانێ دهێتە ڕاکرن. |
| store.extraCard.front | ڕووی پێشەوە | ڕوویێ پێشیێ |
| store.extraCard.back | پشتەوە | پشت |
| store.extraCard.cardError | ئەم کارتە ئیتر بەردەست نییە. تکایە یەکێکی تر هەڵبژێرە. | ئەڤ کارتە ئێدی بەردەست نینە. هیڤییە ئێکا دی هەلبژێرە. |
| store.extraCard.paragraphError.required | پەرەگرافێک هەڵبژێرە یان هی خۆت بنووسە. | پەرەگرافەکێ هەلبژێرە یان یا خۆ بنڤیسە. |
| store.extraCard.paragraphError.tooLong | پەرەگرافەکە بۆ کارتەکە زۆر درێژە. | پەرەگراف بۆ کارتێ زێدە درێژە. |
| store.addonOrder.continue | بەردەوامبە | بەردەوام بە |
| store.addonOrder.qrName | ناوێک بۆ وێنەکان (بۆ نموونە ناوەکانتان) | ناڤەک بۆ وێنەیان (بۆ نموونە ناڤێن هەوە) |
| store.addonOrder.name1 | ناو | ناڤ |
| store.addonOrder.name2 | ناوی دووەم (ئارەزوومەندانە) | ناڤێ دووێ (ب دلێ خۆ) |
| store.addonOrder.card.title | کارتێکی چاپکراو | کارتەکا چاپکری |
| store.addonOrder.card.subtitle | ناو و وردەکارییەکانتان لەسەر کارتێک کە خۆتان هەڵیدەبژێرن لەگەڵ پەرەگرافێک لە پشتەوەی، ئامادە بۆ چاپ بە PDF و PNG. | ناڤ و هویرگلیێن هەوە ل سەر کارتەکا هەوە هەلبژارتی دگەل پەرەگرافەکێ ل پشتێ، بۆ چاپێ ئامادە ب PDF و PNG. |
| store.addonOrder.qr.title | کۆدی QRی وێنەکانی میوانان | کۆدێ QR یێ وێنەیێن میڤانان |
| store.addonOrder.qr.subtitle | کۆدێکی QR بۆ چاپکردن یان هاوبەشکردن: میوانان سکانی دەکەن، ناویان دەنووسن و وێنەکانیان بۆ دەنێرن، ئێوەش لە پەڕەی پسوولەکەوە دایاندەگرن. | کۆدەکێ QR بۆ چاپکرنێ یان پارڤەکرنێ: میڤان سکان دکەن، ناڤێ خۆ دنڤیسن و وێنەیێن خۆ بۆ هەوە دهنێرن، هوین ژ پەڕا پسوولێ دادگرن. |
| store.addonOrder.qrReview | کۆدی QR و پەڕەی داگرتنی وێنەکانی میوانانتان هەر کە پارەتان دا لە پەڕەی پسوولەکەدایە. | کۆدێ QR و پەڕا داگرتنا وێنەیێن میڤانێن هەوە هەر کو هوین پارەی ددەن ل پەڕا پسوولێ نە. |

Words written in code (the owner can change the ready paragraphs in Admin → Cards → General paragraphs, or per card):

| Where | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| Ready paragraph 1 (`src/catalog/extra-cards.ts`) | بە هەموو خۆشەویستی و شادییەوە بانگهێشتتان دەکەین بۆ بەشداربوون لە خۆشیماندا، ئامادەبوونتان خۆشیمان تەواو دەکات. | ب هەمی حەژێکرن و شادیێ ڤە مە هوین داخوازکرن بۆ بەشداربوونێ د خۆشیا مە دا، هاتنا هەوە خۆشیا مە تەمام دکەت. |
| Ready paragraph 2 | شانازی و خۆشحاڵیمانە کە لەو ڕۆژەدا لەگەڵمان بن کە بە تامەزرۆییەوە چاوەڕێی دەکەین. | شانازی و دلخۆشیا مەیە کو هوین د وێ ڕۆژێ دا دگەل مە بن یا ئەم ب هیڤی چاڤەڕێ دکەین. |
| Ready paragraph 3 | لەگەڵ خێزانەکانمان بانگهێشتتان دەکەین بۆ ئاهەنگگێڕان بە دەستپێکی ژیانی نوێمان. | دگەل مالباتێن خۆ مە هوین داخوازکرن بۆ ئاهەنگگێڕانا دەستپێکا ژیانا مە یا نوو. |
| Package: separate card (`src/catalog/addons.ts`) | کارتی جیا | کارتا جودا |
| Package: guest photos QR code | کۆدی QRی وێنەکانی میوانان | کۆدێ QR یێ وێنەیێن میڤانان |
| Section «Add ons» (hidden, `src/server/catalog/seed.ts`) | زیادکراوەکان | زێدەکری |
| Platform design title (`themes/addons/v1/manifest.ts`, Admin only) | زیادکراوەکان (پلاتفۆرم) | زێدەکری (پلاتفۆرم) |

Added the same day, on the card-alone and photo-QR-alone order pages:

| Key | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| store.addonOrder.details | زانیارییەکانتان | زانیاریێن هەوە |
| store.addonOrder.language.card | زمانی کارتەکە | زمانێ کارتێ |
| store.addonOrder.language.qr | زمانی پەڕەی میوانان | زمانێ پەڕا میڤانان |
| store.extraCard.helpAlone | یەکێک لە دیزاینی کارتەکانمان هەڵبژێرە، پەرەگرافی پشتەوەی و ئایا کۆدی QRی وێنەکانی میوانان لەسەری بێت. وەک PDF و PNG بۆ چاپکردن وەریدەگریت. | ئێک ژ دیزاینێن کارتێن مە هەلبژێرە، پەرەگرافا پشتێ وێ و ئەرێ کۆدێ QR یێ وێنەیێن میڤانان ل سەر بیت. وەکی PDF و PNG بۆ چاپکرنێ وەردگری. |
| store.addonOrder.reviewTitle | داواکارییەکەتان پێدا بچنەوە | داخوازیا خۆ پێدا بچنەڤە |
| store.addonOrder.reviewSubtitle | پێش پارەدان دڵنیا بن لە زانیارییەکانتان. بەستەری پێشبینین ٢٤ کاتژمێر دوای دوایین دەستکاری کار دەکات. | بەری پارەدانێ پشتراست بن ژ زانیاریێن خۆ. لینکا پێشدیتنێ ٢٤ دەمژمێران پشتی دوماهیک گوهۆڕینێ کار دکەت. |

## Batch 94 — Test orders: a design's «son of» line at its longest — ✅ AUTO-APPROVED (2026-12-07, owner checks in Admin → Translations)

Sample data only, never shown to customers: what a `max` test order writes in a design's own «son of» / «daughter of»
line before the father's name (`TEST_LINES` in `src/catalog/test-orders.ts`; the longest that fits the line is used).

| Where | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| Son of (longest first) | کوڕە ئازیزەکەی · کوڕی ئازیزی · کوڕی | کوڕێ ئازیزێ · کوڕێ |
| Daughter of (longest first) | کچە ئازیزەکەی · کچی ئازیزی · کچی | کچا ئازیزا · کچا |

## Batch 95 — The Nishan section — ✅ AUTO-APPROVED (2026-12-10, owner checks in Admin → Translations)

The owner's own words for the new section (owner wrote «نيشاني» for both; written here with the Kurdish «ی»). Its name,
fields and order are the owner's in Admin → Sections once created.

| Where | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| Section «Nishan» (`src/server/catalog/seed.ts`) | نیشانی | نیشانی |
| store.event.nishan (the order form's «What is the occasion?», first choice on a Nishan design) | نیشانی | نیشانی |
| Section fields (same as the wedding's): groom's name / bride's name / hall name | ناوی زاوا · ناوی بووک · ناوی هۆڵ | ناڤێ زاڤای · ناڤێ بویکێ · ناڤێ هۆلێ |

## Batch 96 — Golden Stitch v5: «Tap to open» and «Play the film» when the phone won't start the film — ✅ AUTO-APPROVED (2026-12-11, owner checks in Admin → Translations)

Shown on the film's first frame when the phone refuses to start a video by itself (iPhone Low Power Mode, some battery
savers). The same words other designs already use for their opening tap (e.g. Erbil Hewler, Cherry Confetti).

| Where | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| `themes/golden-stitch/v5/copy.ts` tapToOpen | دەست بنێ بۆ کردنەوە | دەستێ بدە بۆ ڤەکرنێ |
| `themes/golden-stitch/v5/copy.ts` playFilm («Play the film», on the names page when an Android battery saver or reduced motion opened it without the film) | ڤیدیۆکە لێبدە | ڤیدیۆیێ لێبدە |

## Batch 97 — Suggested paragraphs — ✅ AUTO-APPROVED (2026-12-11, owner checks in Admin → Translations)

The «Suggest a paragraph» button and its ready paragraphs (none names the occasion, so they suit every design; a newborn's
have their own). The owner saw every paragraph before they went live. Each suggestion has a long version (a little
shorter than the box's limit, given wherever it fits) and a short one for designs whose box holds less.

| Where | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| store.suggestParagraph (button under the paragraph boxes) | پێشنیاری بڕگەیەک | پێشنیارا بڕگەکێ |
| Invitation paragraph 1 (`src/catalog/suggested-paragraphs.ts`) | بە دڵێکی پڕ لە خۆشی و خۆشەویستی بانگهێشتتان دەکەین بۆ خۆشیمان، ئامادەبوونتان ڕۆژەکەمان تەواو دەکات. | ب دلەکێ پڕ ژ کەیف و حەزژێکرن، ئەم هەوە داخواز دکەین بۆ کەیفا مە، ئامادەبوونا هەوە ڕۆژا مە تەمام دکەت. |
| Invitation paragraph 2 (`src/catalog/suggested-paragraphs.ts`) | هەندێک ساتەوەخت تەنها لەگەڵ ئازیزان تەواو دەبن، خۆشحاڵ دەبین ئێوەش لەگەڵمان بن لەم بۆنە خۆشەدا. | هندەک دەم ب تنێ دگەل خۆشتڤییان تەمام دبن، ئەم دێ کەیفخۆش بین هوین ژی دگەل مە بن د ڤێ بۆنەیا خۆش دا. |
| Invitation paragraph 3 (`src/catalog/suggested-paragraphs.ts`) | خۆشەویستی کۆی کردینەوە، شانازی دەکەین بە ئامادەبوون و بەشداریتان لە خۆشیی ئەم ڕۆژە تایبەتەدا. | حەزژێکرنێ ئەم کۆمکرین، و ئەم شانازیێ ب ئامادەبوون و پشکداریا هەوە دکەین د ڤی ڕۆژێ تایبەت دا. |
| Card's back message 1 (`src/catalog/suggested-paragraphs.ts`) | ئامادەبوونتان جوانترین دیارییە بۆمان، سوپاس بۆ بەشداریتان. | ئامادەبوونا هەوە جوانترین دیاریە بۆ مە، سوپاس بۆ هەوە. |
| Card's back message 2 (`src/catalog/suggested-paragraphs.ts`) | سوپاس کە بەشێک بوون لە ڕۆژە خۆشەکەمان. | سوپاس کو هوین بوونە پشکەک ژ ڕۆژا مە یا خۆش. |
| Card's back message 3 (`src/catalog/suggested-paragraphs.ts`) | بە خۆشەویستی و سوپاسەوە بۆ ئامادەبوون و خۆشەویستیتان. | ب حەزژێکرن و سوپاسیێ بۆ ئامادەبوون و خۆشتڤیا هەوە. |
| Newborn invitation paragraph 1 (`src/catalog/suggested-paragraphs.ts`) | خودا بە دیارییەکی جوان ماڵ و دڵمانی پڕ کرد لە خۆشی، خۆشحاڵ دەبین بەشداری خۆشیمان بن. | خودێ ب دیاریەکا جوان مال و دلێ مە پڕ کرن ژ کەیفێ، ئەم دێ کەیفخۆش بین هوین پشکداریا کەیفا مە بکەن. |
| Newborn invitation paragraph 2 (`src/catalog/suggested-paragraphs.ts`) | بە دڵێکی پڕ لە سوپاس پێشوازی لە جوانترین دیاریی خودا دەکەین و بانگهێشتتان دەکەین بۆ خۆشیمان. | ب دلەکێ پڕ سوپاس، ئەم پێشوازیێ ل جوانترین دیاریا خودێ دکەین و هەوە بۆ کەیفا مە داخواز دکەین. |
| Newborn card's back message 1 (`src/catalog/suggested-paragraphs.ts`) | سوپاس بۆ بەشداریتان لە خۆشیی جوانترین دیاریی خودا. | سوپاس بۆ پشکداریا هەوە د کەیفا جوانترین دیاریا خودێ دا. |
| Newborn card's back message 2 (`src/catalog/suggested-paragraphs.ts`) | خۆشەویستی و دوعاکانتان زۆر بەنرخن بۆ خێزانەکەمان. | حەزژێکرن و دوعایێن هەوە گەلەک ب بها نە بۆ خێزانا مە. |
| Invitation paragraph 1, long (`LONG_SUGGESTED_PARAGRAPHS`) | بە دڵێکی پڕ لە خۆشی و سوپاس، بانگهێشتتان دەکەین بۆ بەشداریکردن لە یەکێک لە جوانترین ڕۆژەکانی ژیانمان. ئامادەبوونتان زۆر بەلامانەوە گرنگە، و کۆبوونەوەمان لەگەڵ خێزان و ئازیزان و هاوڕێیانی خۆشەویست ئەم ڕۆژە خۆشە تەواو دەکات. بە پەرۆشەوە چاوەڕێتانین. | ب دلەکێ پڕ ژ کەیف و سوپاسیێ، ئەم هەوە داخواز دکەین بۆ پشکداریێ د ئێک ژ جوانترین ڕۆژێن ژیانا مە دا. ئامادەبوونا هەوە گەلەک گرنگە بۆ مە، و کۆمبوونا مە دگەل مالباتێ و خۆشتڤی و هەڤالێن ئازیز ڤی ڕۆژێ خۆش تەمام دکەت. ب حەزژێکرن چاڤەڕێیا هەوە دکەین. |
| Invitation paragraph 2, long (`LONG_SUGGESTED_PARAGRAPHS`) | هەندێک ساتەوەخت زۆر بەنرخترن لەوەی بە تەنها بیانژین، و ئەمە یەکێکە لەوانە. لە نێو ئەو کەسانەی خۆشمان دەوێن، شانازی دەکەین ئێوەش لەگەڵمان بن کاتێک لاپەڕەیەکی نوێی ژیانمان دەست پێ دەکەین. وەرن با پێکەوە پێبکەنین و یادگاری جوان دروست بکەین کە هەمیشە لە دڵماندا دەمێنێتەوە. | هندەک دەم گەلەک ب بهاترن ژ هندێ کو ب تنێ بژین، و ئەڤە ئێکە ژ وان. د ناڤ وان کەسان دا یێن ئەم حەز ژێ دکەین، ئەم شانازیێ دکەین هوین ژی دگەل مە بن دەمێ ئەم دەستپێکا پەڕەکا نوی یا ژیانا خۆ دکەین. وەرن دا پێکڤە بکەنین و بیرهاتنێن جوان چێکەین کو هەمی دەمان د دلێ مە دا بمینن. |
| Invitation paragraph 3, long (`LONG_SUGGESTED_PARAGRAPHS`) | خۆشەویستی کۆی کردینەوە، و ئێستا حەز دەکەین ئێوەش بەشێک بن لە خۆشیمان. میهرەبانی و هاوڕێیەتیتان هەمیشە پشتیوانمان بووە لە هەموو هەنگاوێکدا، و خۆشیمان تەواو نابێت بەبێ بەشداریتان لەم ڕۆژە تایبەتەدا. شانازی دەکەین بە ئامادەبوونتان و چاوەڕێین پێکەوە ئاهەنگ بگێڕین. | حەزژێکرنێ ئەم کۆمکرین، و نوکە ئەم حەز دکەین هوین ژی پشکەک بن ژ کەیفا مە. دلۆڤانی و هەڤالینیا هەوە هەمی دەمان پشتەڤانا مە بوویە د هەر گاڤەکێ دا، و کەیفا مە تەمام نابیت بێی پشکداریا هەوە د ڤی ڕۆژێ تایبەت دا. ئەم شانازیێ ب ئامادەبوونا هەوە دکەین و چاڤەڕێ دکەین پێکڤە ئاهەنگێ بگێڕین. |
| Card's back message 1, long (`LONG_SUGGESTED_PARAGRAPHS`) | ئامادەبوونتان جوانترین دیارییە کە بمانەوێت. سوپاس بۆ بەشداریتان لە خۆشیمان و بۆ قسە جوان و دوعا دڵسۆزەکانتان. ڕۆژەکەمان بە بوونی ئێوە جوانتر بوو، و هەمیشە ئەو خۆشەویستییەمان لە یاد دەمێنێت کە لەم ڕۆژە خۆشەدا پێتان بەخشین. | ئامادەبوونا هەوە جوانترین دیاریە کو مە دڤیا. سوپاس بۆ پشکداریا هەوە د کەیفا مە دا و بۆ گۆتنێن جوان و دوعایێن دلسۆز. ڕۆژا مە ب هەبوونا هەوە جوانتر بوو، و هەمی دەمان دێ وێ حەزژێکرنێ ل بیرا خۆ ئینین یا هەوە د ڤی ڕۆژێ خۆش دا دایە مە. |
| Card's back message 2, long (`LONG_SUGGESTED_PARAGRAPHS`) | سوپاس کە بەشێک بوون لە ڕۆژە خۆشەکەمان. زەردەخەنە و قسە گەرمەکان و هاوڕێیەتیتان زیاتر لەوەی وشە دەریببڕێت بەلامانەوە بەنرخ بوو. سوپاسی خودا دەکەین بۆ بوونی کەسانێکی وەک ئێوە لە ژیانماندا، و ئەم یادگارییە جوانانە هەتاهەتایە لە دڵماندا دەپارێزین. | سوپاس کو هوین بوونە پشکەک ژ ڕۆژا مە یا خۆش. کەنینێن هەوە و گۆتنێن گەرم و هەڤالینیا هەوە پتر ژ هندێ کو پەیڤ بێژن بۆ مە ب بها بوون. ئەم سوپاسیا خودێ دکەین بۆ هەبوونا کەسێن وەکی هەوە د ژیانا مە دا، و دێ ڤان بیرهاتنێن جوان هەتا هەتایێ د دلێ خۆ دا پارێزین. |
| Card's back message 3, long (`LONG_SUGGESTED_PARAGRAPHS`) | بە هەموو خۆشەویستی و سوپاسێکەوە، سوپاس بۆ ئاهەنگگێڕانتان لەگەڵمان. هەموو ساتێک خۆشتر بوو چونکە ئێوە لەوێ بوون بۆ بەشداریکردنی. هیوادارین خودا ژیانتان پڕ بکات لە بەختەوەری وەک چۆن ئێوە ڕۆژەکەمانتان پڕ کرد لە خۆشی. بە هەموو خۆشەویستییەکەوە. | ب هەمی حەزژێکرن و سوپاسیێ، سوپاس بۆ ئاهەنگگێڕانا هەوە دگەل مە. هەر دەمەک خۆشتر بوو چونکی هوین ل وێرێ بوون بۆ پشکداریێ. ئەم هیڤی دکەین خودێ ژیانا هەوە پڕ بکەت ژ بەختەوەریێ هەروەکی هەوە ڕۆژا مە پڕ کری ژ کەیفێ. ب هەمی حەزژێکرنا مە. |
| Newborn invitation paragraph 1, long (`LONG_SUGGESTED_PARAGRAPHS`) | خودا بە دیارییەکی جوان ماڵ و دڵمانی پڕ کرد لە خۆشی، و دوای چاوەڕوانییەکی زۆر شیرینترین دیاریمان پێ بەخشرا. بە دڵێکی پڕ لە سوپاس پێشوازی لە منداڵە ئازیزەکەمان دەکەین، و خۆشحاڵ دەبین بەشداری خۆشیمان بن، چونکە ئامادەبوون و دوعاکانتان خۆشیمان تەواو دەکات. | خودێ ب دیاریەکا جوان مال و دلێ مە پڕ کرن ژ کەیفێ، و پشتی چاڤەڕێیەکا درێژ شرینترین دیاری دا مە. ب دلەکێ پڕ سوپاس پێشوازیێ ل زارۆکێ مە یێ ئازیز دکەین، و ئەم دێ کەیفخۆش بین هوین پشکداریا کەیفا مە بکەن، چونکی ئامادەبوون و دوعایێن هەوە کەیفا مە تەمام دکەن. |
| Newborn invitation paragraph 2, long (`LONG_SUGGESTED_PARAGRAPHS`) | بە دڵێکی پڕ لە سوپاس، پێشوازی لە جوانترین دیاریی خودا دەکەین. بچووکەکەمان ماڵەکەمانی پڕ کرد لە خۆشەویستی و ڕۆژەکانمانی ڕووناک کردەوە، و خۆشحاڵ دەبین ئێوەش بەشداری ئەم بەختەوەرییەمان بن. وەرن با پێکەوە ئاهەنگ بۆ ئەم سەرەتا نوێیەی خێزانەکەمان بگێڕین. | ب دلەکێ پڕ سوپاس، ئەم پێشوازیێ ل جوانترین دیاریا خودێ دکەین. بچویکێ مە مالا مە پڕ کر ژ حەزژێکرنێ و ڕۆژێن مە ڕۆنی کرن، و ئەم دێ کەیفخۆش بین هوین ژی پشکداریا ڤێ بەختەوەریا مە بکەن. وەرن دا پێکڤە ئاهەنگێ بۆ ڤێ دەستپێکا نوی یا مالباتا مە بگێڕین. |
| Newborn card's back message 1, long (`LONG_SUGGESTED_PARAGRAPHS`) | سوپاس بۆ بەشداریتان لە خۆشیی جوانترین دیاریی خودا. سەردان و پیرۆزبایی و دوعا دڵسۆزەکانتان زۆر بەنرخن بۆ خێزانەکەمان. سوپاسی خودا دەکەین بۆ خۆشەویستیتان، و هیوادارین بچووکەکەمان لە نێو کەسانی میهرەبانی وەک ئێوەدا گەورە بێت. خودا بتانپارێزێت. | سوپاس بۆ پشکداریا هەوە د کەیفا جوانترین دیاریا خودێ دا. سەرەدان و پیرۆزبایی و دوعایێن هەوە یێن دلسۆز گەلەک ب بها نە بۆ مالباتا مە. ئەم سوپاسیا خودێ دکەین بۆ حەزژێکرنا هەوە، و هیڤی دکەین بچویکێ مە د ناڤ کەسێن دلۆڤان وەکی هەوە دا مەزن ببیت. خودێ هەوە بپارێزیت. |
| Newborn card's back message 2, long (`LONG_SUGGESTED_PARAGRAPHS`) | خۆشەویستی و دوعاکانتان زۆر بەنرخن بۆ خێزانەکەمان. سوپاس بۆ بەشداریتان لە خۆشیمان و بۆ پێشوازیکردنی بچووکەکەمان بەو هەموو گەرمی و میهرەبانییە. خودا بەرەکەت بخاتە ژیانی ئێوە و ئازیزانتان، و ماڵەکانتان هەمیشە پڕ بێت لە خۆشی و تەندروستی و خۆشەویستی. | حەزژێکرن و دوعایێن هەوە گەلەک ب بها نە بۆ مالباتا مە. سوپاس بۆ پشکداریا هەوە د کەیفا مە دا و بۆ پێشوازیکرنا بچویکێ مە ب ڤی هەمی گەرماتی و دلۆڤانیێ. خودێ بەرەکەتێ بێخیتە ژیانا هەوە و ئازیزێن هەوە، و مالێن هەوە هەمی دەمان پڕ بن ژ کەیف و ساخلەمی و حەزژێکرنێ. |

## Batch 98 — Jardin de Soie (#34) — ✅ AUTO-APPROVED (2026-12-13, owner checks in Admin → Translations)

The new design from the owner's Jardin-Drape.html and its two printed cards: its title, its own wording
(`themes/jardin-drape/v1/copy.ts`) and its order-form lines (`themes/jardin-drape/v1/manifest.ts`).

| Where | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| Design title | باخچەی ئاوریشم | باخچێ ئاڤریشمی |
| Welcome heading | بەخێربێن / بۆ ئاهەنگی زەماوەندەکەمان | ب خێر بێن / بۆ ئاهەنگا داوەتا مە |
| Welcome heading, before a Nishani / henna night / own words | بەخێربێن بۆ | ب خێر بێن بۆ |
| Countdown title | تا ڕۆژی ئاهەنگ | هەتا ڕۆژا ئاهەنگێ |
| Above the names | لەگەڵ هەردوو بنەماڵەکەمان | دگەل هەردوو مالباتێن مە |
| Under the names | بانگهێشتتان دەکەین بۆ بەشداریکردن لە ئاهەنگی زەماوەندەکەمان | ئەم هەوە داخواز دکەین بۆ پشکداریێ د ئاهەنگا داوەتا مە دا |
| Card front, under the names | بانگهێشتتان دەکەین بۆ ئاهەنگی زەماوەندەکەمان | هەوە داخواز دکەین بۆ ئاهەنگا داوەتا مە |
| Venue title | ڕێوڕەسم / و پێشوازی | ڕێوڕەسم / و پێشوازی |
| Under the venue title | شوێنی ئاهەنگەکەمان | جهێ ئاهەنگا مە |
| Add to calendar | زیادکردن بۆ ڕۆژژمێر | زێدەکرن بۆ ڕۆژژمێرێ |
| Dress code title (also the order-form line's label) | جلوبەرگی ئاهەنگ | جلکێن ئاهەنگێ |
| Our story | چیرۆکەکەمان | چیرۆکا مە |
| Thank you | سوپاس | سوپاس |
| Thank-you note | بەشداریکردنتان لەم ڕۆژەدا دیارییەکە هەمیشە لەگەڵمان دەمێنێت. سوپاس کە بەشێکن لە چیرۆکەکەمان. | پشکداریا هەوە د ڤی ڕۆژی دا دیاریەکە دێ هەمی دەمان دگەل مە مینیت. سوپاس کو هوین پشکەکن ژ چیرۆکا مە. |
| With love, | بە خۆشەویستییەوە، | ب حەزژێکرن، |
| Brand | بەهجە | بەهجە |
| Replay opening | دووبارە بینینی کردنەوەکە | دووبارە دیتنا ڤەکرنێ |
| Keepsake subtitle | پیرۆزبایی خێزان و خۆشەویستان | پیرۆزباهیێن مالباتێ و هەڤالان |
| Keepsake closing | بە سوپاسێکی بێپایان بۆ هەموو ئەوانەی بەشداری خۆشیمان بوون | ب سوپاسەکا زۆر بۆ هەمی ئەوێن پشکداری د شاهیا مە دا کری |
| Order form: symbol between the initials on the seal | هێمای نێوان دوو پیتەکە لەسەر مۆر | نیشانا د ناڤبەرا هەردوو تیپان دا ل سەر مۆرێ |
| Order form: dress code (default) | جلوبەرگی فەرمی | جلکێن فەرمی |
| Order form: note under the dress code (label) | تێبینی ژێر جلوبەرگی ئاهەنگ | تێبینی ل ژێر جلکێن ئاهەنگێ |
| Order form: note under the dress code (default) | ئاهەنگەکە لە باخچەدا دەبێت، بۆیە پێڵاوی ئاسوودە بۆ سەر چیمەن پێشنیار دەکەین. | ئاهەنگ د باخچەی دا دبیت، لەوما ئەم پێڵاڤێن ئاسوودە بۆ سەر چیمەنی پێشنیار دکەین. |
| Scalloped card (shape name) | کارتی لێوار شەپۆلی | کارتا لێڤ شەپۆلی |

## Batch 99 — Jardin de Soie v2: the story's headline — ✅ AUTO-APPROVED (2026-12-13, owner checks in Admin → Translations)

The headline over the couple's story is now a line the customer may change on the order form
(`themes/jardin-drape/v2/manifest.ts`, `storyTitle`); its default is the heading already approved in batch 98.

| Where | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| Order form: headline of our story (label) | سەردێڕی چیرۆکەکەمان | سەرنڤیسا چیرۆکا مە |
| Order form: headline of our story (default) | چیرۆکەکەمان | چیرۆکا مە |

## Batch 100 — Website looks: the preview bar — ✅ AUTO-APPROVED (2026-12-12, owner checks in Admin → Translations)

The bar at the foot of the customer pages while the owner previews a website look (Admin → Website looks → Preview).
Only a signed-in admin who pressed Preview ever sees it.

| Where | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| looks.previewing | پێشبینینی ڕووکاری «{name}»: تەنها تۆ دەیبینیت. | پێشدیتنا ڕووکارێ «{name}»: ب تنێ تو دبینی. |
| looks.endPreview | کۆتاییهێنان بە پێشبینین | ب دوماهی ئینانا پێشدیتنێ |

## Batch 101 — KOUP's tour: talking to the waiter — ✅ AUTO-APPROVED (2026-12-15, owner checks in Admin → Translations)

The chat with the tour's waiter (owner, 2026-12-15). The buttons around the chat:

| Where | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| tour.talkWaiter | قسە لەگەڵ گارسۆن بکە | دگەل گارسۆنی باخڤە |
| tour.send | بینێرە | بنێرە |
| tour.codeLabel | کۆدەکەت | کۆدێ تە |
| tour.waiterName | گارسۆن | گارسۆن |

The waiter's own words are the owner's Badini (the approved mock-up, `src/catalog/waiter-talk.ts`), changed in Admin →
Tours → the tour → The waiter's words, not in Translations. New in them, written for this round: his pleas for mercy
(«تکایە نە! هێشتا مووچێ ڤێ هەیڤێ من وەرنەگرتیە!», «ل مالێ سێ پشیکێن من هەنە، کێ دێ خوارنێ دەتە وان؟»,
«بەس ڤێ جارێ ببورە، سۆز ددەم ل سەر کەفا قەهوا تە دلەکی بکێشم!», «ئەز تنێ گارسۆنم! هەمی گونەه یا باریستای یە!»),
the visitor's answers «باشە، ڤێ جارێ ببورە» / «نەخێر، چ دلۆڤانی نینە!», his thanks «سوپاس! دلێ تە ژ شەکرا مە شرینترە.»
and «خودان نوکە مژویلە، پشتی کێمەکێ دیسا تاقی بکە.» (no room for the scene just now).

## Batch 102 — The six card styles: card names and «at» before the time — ✅ AUTO-APPROVED (2026-12-16, owner checks in Admin → Cards)

The six separate cards from the owner's references (`src/catalog/card-styles.ts`). Their names are the cards' names
(change them in Admin → Cards → the card); «at» is written before the time on the front.

| Where | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| Blue sprig | لقی شین | چقلێ شین |
| Plum and gold | مۆر و زێڕین | مۆر و زێڕین |
| Ivory poppies | گوڵاڵەی عاجی | گولالێن عاجی |
| Rose arch | کەوانەی گوڵاوی | کەڤانێ گولاڤی |
| Slim cornflowers | گوڵە شینە درێژەکان | گولێن شین یێن درێژ |
| Cornflower frame | چوارچێوەی گوڵە شینەکان | چوارچوڤا گولێن شین |
| «at» before the time | کاتژمێر | دەمژمێر |

## Batch 103 — The White roses card: its name and the welcome on its front — ✅ AUTO-APPROVED (2026-12-16, owner checks in Admin → Cards)

The 7th card style (from Jegr & Rand's card, `src/catalog/card-styles.ts`): «Welcome to our Wedding» in three lines
over the names.

| Where | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| White roses (card name) | گوڵە سپییەکان | گولێن سپی |
| Welcome (line 1) | بەخێربێن | ب خێر بێن |
| to our (line 2) | بۆ ئاهەنگی | بۆ ئاهەنگا |
| Wedding (line 3) | هاوسەرگیریمان | هەڤژینیا مە |

## Batch 104 — The White roses card: its welcome for each occasion — ✅ AUTO-APPROVED (2026-12-17, owner checks in Admin → Cards)

The front's welcome follows the order's occasion (owner, 2026-12-17; `welcomeWords` in `src/catalog/card-styles.ts`).
Line 1 stays «بەخێربێن» / «ب خێر بێن». A Nishani or henna night is named with batch 81's phrases after «بۆ».

| Occasion | Sorani (ckb) lines 2 · 3 | Badini (bdn) lines 2 · 3 |
| --- | --- | --- |
| Engagement | بۆ ئاهەنگی · دەستگیرانیمان | بۆ ئاهەنگا · دەزگرانیا مە |
| Graduation | بۆ ئاهەنگی · دەرچوونم | بۆ ئاهەنگا · دەرچوونا من |
| Birthday | بۆ ئاهەنگی · ڕۆژی لەدایکبوونم | بۆ ئاهەنگا · ڕۆژبوونا من |
| Newborn | بۆ ئاهەنگی · کۆرپەکەمان | بۆ ئاهەنگا · زارۆکێ مە |
| Others (couples, friends, Add ons) | بۆ · ئاهەنگەکەمان | بۆ · ئاهەنگا مە |
| Nishani / henna night / own words | بۆ · (the event's name) | بۆ · (the event's name) |

## Batch 105 — The reference cards' own words, back on their fronts — ✅ AUTO-APPROVED (2026-12-18, owner checks in Admin → Cards)

The references' fixed lines (owner, 2026-12-18: «#C1 doesn't have "Together with their families" …»), following the
order's occasion (`occasionLines`, `TOGETHER_WORDS`, … in `src/catalog/card-styles.ts`). A Nishani, henna night or own
words is named with batch 81's phrases.

| Where | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| #C1 above the names (two names / one) | لەگەڵ هەردوو خێزانەکەیان · لەگەڵ خێزانەکەی | دگەل هەردوو مالباتێن وان · دگەل مالباتا خۆ |
| #C1 under the names, before the occasion | بانگهێشتتان دەکەن بۆ ئاهەنگی | داخوازا هەوە دکەن بۆ ئاهەنگا |
| #C1 occasion: wedding · engagement | هاوسەرگیرییان · دەستگیرانییان | هەڤژینیا وان · دەزگرانیا وان |
| #C1 occasion: graduation · birthday | دەرچوون · ڕۆژی لەدایکبوون | دەرچوونێ · ڕۆژبوونێ |
| #C1 occasion: newborn · others | لەدایکبوونی کۆرپەکەیان · بانگهێشتتان دەکەن بۆ ئاهەنگەکەیان | بوونا زارۆکێ وان · داخوازا هەوە دکەن بۆ ئاهەنگا وان |
| #C3 / #C6 «The wedding of» (wedding · engagement) | ئاهەنگی هاوسەرگیریی · ئاهەنگی دەستگیرانیی | ئاهەنگا هەڤژینیا · ئاهەنگا دەزگرانیا |
| #C3 / #C6 (graduation · birthday · newborn · others) | ئاهەنگی دەرچوونی · ئاهەنگی ڕۆژی لەدایکبوونی · ئاهەنگی لەدایکبوونی · ئاهەنگی | ئاهەنگا دەرچوونا · ئاهەنگا ڕۆژبوونا · ئاهەنگا بوونا · ئاهەنگا |
| #C2 / #C4 «We invite you to» (before the above) | بانگهێشتتان دەکەین بۆ | مە هوین داخواز کرینە بۆ |
| #C5 «We invite you» / «to our wedding» (line 2 = the White roses welcome's lines 2 and 3, batch 104) | بانگهێشتتان دەکەین | مە هوین داخواز کرینە |
| #C2 «With the blessings of God» | بە بەرەکەتی خودا | ب بەرەکەتا خودێ |
| #C2 «God willing, on» before the date | ئینشائەڵڵا لە ڕۆژی | ئینشائەڵڵا ل ڕۆژا |
| #C2 closing line | ئامادەبوون و دوعاکانتان خۆشییەکەمان زیاتر دەکەن | ئامادەبوون و دوعایێن هەوە دلخۆشیا مە زێدەتر دکەن |
| #C2 opening (Arabic, as said in Kurdish too) | بسم الله الرحمن الرحيم | بسم الله الرحمن الرحيم |

## Batch 106 — The album home page — ✅ AUTO-APPROVED (2026-12-18, owner checks in Admin → Translations)

The texts of the new album home page from the owner's designer (`album.*`), now the home page (owner approved it, 2026-12-18).

| English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| An invitation for every joy | بۆ هەر خۆشییەک، بانگهێشتێک لە خۆی بچێت | بۆ هەر خۆشییەکێ، داخوازنامەیەک وەکی وێ |
| Invitation designs | دیزاینی بانگهێشتنامەکان | دیزاینێن داخوازنامان |
| Explore the designs | دیزاینەکان ببینە | دیزاینان ببینە |
| Previous design | دیزاینی پێشوو | دیزاینێ بەری |
| Next design | دیزاینی دواتر | دیزاینێ پاشتر |
| Preview the invitation | پێشبینینی بانگهێشتنامە | پێشدیتنا داخوازنامێ |
| Pause the slideshow | ڕاگرتنی پیشاندانی خۆکار | ڕاوەستاندنا نیشاندانا خۆکار |
| Play the slideshow | دەستپێکردنی پیشاندانی خۆکار | دەستپێکرنا نیشاندانا خۆکار |
| What are we | چی | ئەم چ |
| celebrating? | ئاهەنگ دەگێڕین؟ | ئاهەنگ دگێڕین؟ |
| All designs | هەموو دیزاینەکان | هەمی دیزاین |
| The | کۆمەڵەی | کۆمەلا |
| Bahja collection | بەهجە | بەهجە |
| How to show the designs | شێوازی پیشاندانی دیزاینەکان | شێوازێ نیشاندانا دیزاینان |
| Album | ئەلبوم | ئەلبوم |
| Invitations | بانگهێشتنامەکان | داخوازنامە |
| Covers | بەرگەکان | بەرگ |
| Filter the designs | پاڵاوتنی دیزاینەکان | پاڵاوتنا دیزاینان |
| All | هەموو | هەمی |
| Favourites | دڵخوازەکان | دلخواز |
| Previous | پێشوو | بەری |
| Next | دواتر | پاشتر |
| Album pages | لاپەڕەکانی ئەلبوم | لاپەرێن ئەلبومێ |
| Design your invitation | بانگهێشتنامەکەت دیزاین بکە | داخوازناما خۆ دیزاین بکە |
| Design page | لاپەڕەی دیزاین | لاپەرێ دیزاینی |
| From | لە | ژ |
| Save {name} to favourites | {name} لە دڵخوازەکان پاشەکەوت بکە | {name} د دلخوازان دا پاشەکەفت بکە |
| Remove {name} from favourites | {name} لە دڵخوازەکان لابەرە | {name} ژ دلخوازان لابە |
| Added to favourites | دیزاینەکە زیادکرا بۆ دڵخوازەکان | دیزاین هاتە زێدەکرن بۆ دلخوازان |
| Removed from favourites | دیزاینەکە لە دڵخوازەکان لابرا | دیزاین ژ دلخوازان هاتە لابرن |
| Keep the designs you love | ئەو دیزاینانەی حەزت لێیانە هەڵیانبگرە | وان دیزاینێن تە حەز ژێ کرین بپارێزە |
| Tap the heart beside any design to find it here. | دڵەکەی تەنیشت هەر دیزاینێک دابگرە بۆ ئەوەی لێرە بیدۆزیتەوە. | دلێ ل تەنیشت هەر دیزاینەکێ بگرە دا ل ڤێرە ببینی. |
| Explore the designs | دیزاینەکان ببینە | دیزاینان ببینە |
| Add your | دەستی خۆتی | دەستێ خۆ |
| touch | لێ بدە | لێ بدە |
| Choose a design and see its real invitation here. Next, you write your names and details and see your whole invitation before you pay. | دیزاینێک هەڵبژێرە و بانگهێشتنامە ڕاستەقینەکەی لێرە ببینە. لە هەنگاوی دواتردا ناو و وردەکارییەکان دەنووسن و پێش پارەدان هەموو بانگهێشتنامەکەتان دەبینن. | دیزاینەکێ هەلبژێرە و داخوازناما وێ یا ڕاستەقینە ل ڤێرە ببینە. د پێنگاڤا پاشتر دا هوین ناڤ و هویربینیان دنڤیسن و بەری پارەدانێ هەمی داخوازناما خۆ دبینن. |
| Choose the design | دیزاین هەڵبژێرە | دیزاینی هەلبژێرە |
| Browse the collection | سەیری کۆمەڵەکە بکە | بەرێ خۆ بدە کۆمەلێ |
| Live preview | پێشبینینی ڕاستەوخۆ | پێشدیتنا ڕاستەوخۆ |
| Frequently asked | پرسیارە | پسیارێن |
| questions | باوەکان | بەربەلاڤ |
| Close the preview | داخستنی پێشبینین | گرتنا پێشدیتنێ |
| From Bahja, with love | لە بەهجەوە، بە هەموو خۆشەویستییەوە | ژ بەهجە، ب هەمی ڤیانێ |
| Bahja | بەهجە | بەهجە |
| {count, plural, =0 {No designs} one {# design} other {# designs}} | {count, plural, =0 {هیچ دیزاینێک نییە} one {# دیزاین} other {# دیزاین}} | {count, plural, =0 {چ دیزاین نینن} one {# دیزاین} other {# دیزاین}} |

## Batch 107 — Signatures on the separate card's back; real QR codes after payment — ✅ AUTO-APPROVED (2026-12-22, owner checks in Admin → Translations)

The separate card's signature step (`store.extraCard.*`): signatures go on the card's back in place of the names; the preview note says the real QR codes come after payment.

| English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| 4. Sign the card (optional) | ٤. کارتەکە واژۆ بکەن (ئارەزوومەندانە) | ٤. کارتێ ئیمزا بکەن (ب دلێ خۆ) |
| Draw your signature, or both of yours: it's written on the back of the card in place of your names. Leave it empty to keep the names. | واژۆکەت یان هەردوو واژۆکەتان بکێشن: لە پشتی کارتەکە لە جیاتی ناوەکانتان دەنووسرێت. بەتاڵی بهێڵنەوە بۆ ئەوەی ناوەکان بمێننەوە. | ئیمزایا خۆ یان هەردوو ئیمزایێن خۆ بکێشن: ل پشتا کارتێ ل جهێ ناڤێن هەوە دهێتە نڤیسین. ڤالا بهێلن دا ناڤ بمینن. |
| The signatures you drew above are written on the back of the card in place of your names. | ئەو واژۆیانەی لە سەرەوە کێشاتان لە پشتی کارتەکە لە جیاتی ناوەکانتان دەنووسرێن. | ئەو ئیمزایێن هەوە ل سەری کێشاین ل پشتا کارتێ ل جهێ ناڤێن هەوە دهێنە نڤیسین. |
| Put my signature(s) on the card | واژۆکان بخەنە سەر کارتەکە | ئیمزایان بێخنە سەر کارتێ |
| With your names as you type them. The watermark is removed and the real QR codes are added after payment. | بە ناوەکانتان وەک دەینووسن. دوای پارەدان نیشانەی ئاوی لادەبرێت و کۆدە QRە ڕاستەقینەکان زیاد دەکرێن. | ب ناڤێن هەوە وەکی هوین دنڤیسن. پشتی پارەدانێ نیشانا ئاڤێ دهێتە ڕاکرن و کۆدێن QR یێن ڕاستەقینە دهێنە زێدەکرن. |

## Batch 108 — The card styles: the references' other lines — ✅ AUTO-APPROVED (2026-12-18, owner checks in Admin → Cards)

The rest of the reference cards' fixed lines (owner, 2026-12-18: «add them all»; `cardLines` in
`src/catalog/card-styles.ts`), after batch 105's. Any line can be hidden in Admin → Cards → Move texts → Hide piece.
«Kindly RSVP» and «Confirm attendance» appear only with the invitation's QR code, never for a newborn.

| Line | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| #C1 «reception to follow» / #C2 «Followed by a reception» | دواتر پێشوازی دەکرێت | پشتی هنگێ پێشوازی دبیت |
| #C1 «Kindly RSVP» | تکایە ئامادەبوونتان دووپات بکەنەوە | هیڤییە ئامادەبوونا خوە پشتڕاست بکەن |
| #C1 «Scan the QR code on the back to RSVP» | کۆدی QR لە پشتەوە سکان بکەن بۆ دووپاتکردنەوە | کۆدێ QR ل پشتێ سکان بکەن بۆ پشتڕاستکرنێ |
| #C5 «Guests gather at» (time) | پێشوازی میوانان کاتژمێر | پێشوازیا میڤانان دەمژمێر |
| #C5 «Confirm attendance →» | دووپاتکردنەوەی ئامادەبوون ← | پشتڕاستکرنا ئامادەبوونێ ← |
| #C7 «Thank you for being here to celebrate this day with us» | سوپاس بۆ ئامادەبوونتان لەگەڵمان لەم ڕۆژەدا | سوپاس بۆ ئامادەبوونا هەوە دگەل مە د ڤی ڕۆژیدا |

## Batch 109 — The «Bahja · New Year 2027» website design — ✅ AUTO-APPROVED (2026-12-23, owner checks in Admin → Translations)

The header, phone menu, home page and the New Year greeting of the owner's new website design (the wording is the
designer's own, from the handoff's `language.js`).

| Key | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| `nav.faq` | پرسیارە باوەکان | پرسیارێن بەربەلاڤ |
| `nav.favourites` | دڵخوازەکان | دڵخواز |
| `nav.help` | یارمەتی | هاریکاری |
| `album.studioNote` | دیزاینێک هەڵبژێرە و ناو و وردەکارییەکان زیاد بکە بۆ بینینی بانگهێشتەکەت پێش پارەدان. | دیزاینەکێ هەلبژێرە و ناڤ و هویرکارییان زێدە بکە دا بانگهێشتا خۆ بەری پارەدانێ ببینی. |
| `album.chooseCard` | کارت هەڵبژێرە | کارتەکێ هەلبژێرە |
| `album.getQr` | داوای کۆد بکە | داخوازییا کۆدی بکە |
| `album.newYear` | ساڵی نوێتان پیرۆز بێت | ساڵا نووی ل وە پیرۆز بیت |

## Batch 110 — Museum for Two (#35): the visit and the customer's form — ✅ AUTO-APPROVED (2026-12-24, owner checks)

The website's own texts (`voice_note`, `textsMissing`, `unsupportedAudio`) can be corrected in Admin → Translations. The
rest live in the design (`themes/museum-for-two/v1`): tell us the correction.

### The website

| English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| Your own voice note (up to a minute) | نامەیەکی دەنگی بە دەنگی خۆتان (تا خولەکێک) | نامەیەکا دەنگی ب دەنگێ هەوە (هەتا خولەکەکێ) |
| Some of what this design needs is still empty. Go back and finish it before continuing. | هەندێک لەوەی ئەم دیزاینە پێویستی پێیەتی هێشتا بەتاڵە. تکایە بگەڕێنەوە و پێش بەردەوامبوون تەواوی بکەن. | هندەک ژ وان تشتێن ئەڤ دیزاینە پێدڤی پێ هەی هێشتا ڤالانە. هیڤیە بزڤڕن و بەری بەردەوامبوونێ تەمام بکەن. |
| We couldn’t read this recording. Try another one. | نەمانتوانی ئەم تۆمارە بخوێنینەوە. یەکێکی تر تاقی بکەنەوە. | مە نەشیا ڤێ تۆمارێ بخوینین. ئێکا دی تاقی بکەن. |

### The design's own words (the customer can change most of them)

| English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| Museum for Two | مۆزەخانەیەک بۆ دوو کەس | مۆزەخانەیەک بۆ دوو کەسان |
| Enter the museum | بچۆ ناو مۆزەخانەکە | وەرە د ناڤ مۆزەخانێ دا |
| I saved you a ticket. Fourteen rooms, just for the two of us. | بلیتێکم بۆت هەڵگرتووە. چواردە ژوور، تەنها بۆ هەردووکمان. | من بلیتەک بۆ تە هەلگرتیە. چاردە ژوور، بتنێ بۆ مە هەردووکان. |
| Turn your phone sideways to walk through the museum | مۆبایلەکەتان بە پانی بسووڕێنن بۆ گەڕان لە مۆزەخانەکەدا | مۆبایلا خۆ ب پانی بزڤڕینن بۆ گەڕیانێ د مۆزەخانێدا |
| This museum has closed | ئەم مۆزەخانەیە داخرا | ئەڤ مۆزەخانەیە هاتە گرتن |
| Thank you for visiting. These rooms are no longer open. | سوپاس بۆ سەردانەکەت. ئەم ژوورانە ئیتر کراوە نین. | سوپاس بۆ سەرەدانا تە. ئەڤ ژوورە ئێدی ڤەکری نینن. |
| A date that matters to you | بەروارێک کە بۆتان گرنگە | بەروارەکێ بۆ هەوە گرنگ |
| 2027-02-14 | 2027-02-14 | 2027-02-14 |
| The question on the ticket | پرسیاری سەر بلیتەکە | پرسیارا سەر بلیتێ |
| Will you come inside with me? | لەگەڵم دێیتە ژوورەوە؟ | دێ دگەل من هێیە ژوور؟ |
| Name of the painting | ناوی تابلۆکە | ناڤێ تابلۆیێ |
| A moment I’d keep forever | ساتێک کە بۆ هەمیشە دەیپارێزم | دەمەکێ ئەز هەردەم دپارێزم |
| Words under the statue | نووسینی ژێر پەیکەرەکە | نڤیسینا بن پەیکەری |
| The two of us | هەردووکمان | ئەم هەردوو |
| The dinosaur’s joke | نوکتەی دایناسۆرەکە | یاریا دایناسۆری |
| Even a T. rex would’ve found a way to hug you. And look at those arms. | تەنانەت تی-ڕێکسیش ڕێگەیەکی دەدۆزییەوە بۆ ئەوەی باوەشت پێدا بکات. سەیری باڵەکانی بکە! | هەتا تی-ڕێکس ژی دا ڕێکەکێ بینیت کو تە هەمبێز بکەت. بەرێ خوە بدە دەستێن وی! |
| Your city | شارەکەتان | باژێرێ هەوە |
| Erbil | هەولێر | هەولێر |
| What the meter says | پێوەرەکە چی دەڵێت | پیڤەر چ دبێژیت |
| Still getting butterflies. | هێشتا دڵم لێدەدات بۆت. | هێشتا دلێ من بۆ تە لێددەت. |
| The word written in lights | ئەو وشەیەی بە ڕووناکی نووسراوە | پەیڤا ب ڕوناهیێ نڤیسی |
| Always | هەمیشە | هەردەم |
| Your letter | نامەکەت | نامەیا تە |
| My love, ⏎ If I could hang one ordinary day in a museum, I’d choose the one we spent walking with nowhere to be. ⏎ I hope we get a thousand more. | خۆشەویستەکەم، ⏎ ئەگەر بمتوانیبایە ڕۆژێکی ئاسایی لە مۆزەخانەیەکدا هەڵبواسم، ئەو ڕۆژەم هەڵدەبژارد کە بەبێ هیچ مەبەستێک پیاسەمان کرد. ⏎ هیوادارم هەزار ڕۆژی دیکەی لەو جۆرەمان هەبێت. | ئەڤینا من، ⏎ ئەگەر من شیابا ڕۆژەکا ئاسایی د مۆزەخانەیەکێ دا هەلاویسم، دا وێ ڕۆژێ هەلبژێرم یا ئەم بێ چ ئارمانج تێدا پیاسە کرین. ⏎ هیڤیدارم هزار ڕۆژێن دی یێن وەسا بۆ مە هەبن. |
| A home | ماڵێک | مالەک |
| A little home with a green door | ماڵێکی بچووک بە دەرگایەکی سەوز | خانیەکێ بچووک ب دەرگەهەکێ کەسک |
| A journey | گەشتێک | گەشتەک |
| One summer by the sea | هاوینێک لە کەنار دەریا | هاڤینەک ل بەر دەریایێ |
| A little companion | هاوڕێیەکی بچووک | هەڤالەکێ بچووک |
| A dog who steals both our shoes | سەگێک کە پێڵاوی هەردووکمان بدزێت | سەیەکێ کو پێلاڤێن مە هەردووکان بدزیت |
| Words in the stars | وشەکانی ناو ئەستێرەکان | پەیڤێن ناڤ ستێران |
| Written in the stars | لە ئەستێرەکاندا نووسراوە | د ستێران دا یا نڤیسی |
| Words in the garden | وشەکانی ناو باخچەکە | پەیڤێن ناڤ باغچەی |
| One more minute here with you. | خولەکێکی دیکە لێرە لەگەڵت. | خولەکەکا دی ل ڤێرێ دگەل تە. |
| Your last words | دوا وشەکانت | دووماهیک پەیڤێن تە |
| You’re my favorite part of every day. | تۆ خۆشترین بەشی هەموو ڕۆژێکمی. | تو خۆشترین پشکا هەر ڕۆژەکا منی. |
| A question at the end | پرسیارێک لە کۆتاییدا | پرسیارەک ل دووماهیکێ |
| Another museum date? | ژوانێکی دیکە لە مۆزەخانە؟ | ژڤانەکێ دی ل مۆزەخانێ؟ |
| You: character | تۆ: کەسایەتی | تو: کەسایەتی |
| You: hair (woman) | تۆ: قژ (ژن) | تو: پرچ (ژن) |
| You: hair (man) | تۆ: قژ (پیاو) | تو: پرچ (زەلام) |
| You: beard | تۆ: ڕیش | تو: ڕه |
| You: glasses | تۆ: چاویلکە | تو: بەرچاڤک |
| You: clothes | تۆ: جل | تو: جلک |
| You: colour of the clothes | تۆ: ڕەنگی جلەکان | تو: ڕەنگێ جلکان |
| Your guest: character | میوانەکەت: کەسایەتی | مێهڤانێ تە: کەسایەتی |
| Your guest: hair (woman) | میوانەکەت: قژ (ژن) | مێهڤانێ تە: پرچ (ژن) |
| Your guest: hair (man) | میوانەکەت: قژ (پیاو) | مێهڤانێ تە: پرچ (زەلام) |
| Your guest: beard | میوانەکەت: ڕیش | مێهڤانێ تە: ڕه |
| Your guest: glasses | میوانەکەت: چاویلکە | مێهڤانێ تە: بەرچاڤک |
| Your guest: clothes | میوانەکەت: جل | مێهڤانێ تە: جلک |
| Your guest: colour of the clothes | میوانەکەت: ڕەنگی جلەکان | مێهڤانێ تە: ڕەنگێ جلکان |
| The statue’s pose | شێوازی وەستانی پەیکەرەکە | ڕاوەستیانا پەیکەری |
| The two lights | دوو ڕووناکییەکە | هەردوو ڕوناهی |
| The dance | سەماکە | سەما |
| The gift | دیارییەکە | دیاری |
| Your portrait | وێنەی ئێوە | وێنێ هەوە |
| The asteroid was dramatic, but you should’ve seen me waiting for your first reply. | نەیزەکەکە دراماتیکی بوو، بەڵام خۆزگە منت دەبینی کاتێک چاوەڕێی یەکەم وەڵامت بووم. | نەیزەک یا دراماتیک بوو، بەلێ خوزی تە ئەز دیتبام دەمێ ل هیڤیا ئێکەم بەرسڤا تە. |
| Scientists found two sets of footprints. Mine led to you. Yours led to the gift shop. | زانایان دوو شوێنپێیان دۆزییەوە: هی من بەرەو لای تۆ دەچوو، هی تۆش بەرەو دوکانی دیارییەکان. | زانایان دوو شوینپێ دیتن: یێن من بەر ب تە ڤە دچوون، یێن تە ژی بەر ب دکانا دیارییان ڤە. |

### The visit

| English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| A museum for two | مۆزەخانەیەک بۆ دوو کەس | مۆزەخانەیەک بۆ دوو کەسان |
| A date for two | ژوانێک بۆ دوو کەس | ژڤانەک بۆ دوو کەسان |
| A ticket is waiting for you | بلیتێک چاوەڕێی تۆیە | بلیتەک ل هیڤیا تەیە |
| The west gallery | هۆڵی ڕۆژئاوا | هۆلا ڕۆژئاڤا |
| Lighting the gallery… | هۆڵەکە ڕووناک دەکەینەوە… | ئەم هۆلێ ڕوهن دکەین… |
| Private admission | چوونەژوورەوەی تایبەت | چوونەژوورا تایبەت |
| {guest}, I saved you a ticket. | {guest}، بلیتێکم بۆت هەڵگرتووە. | {guest}، من بلیتەک بۆ تە هەلگرتیە. |
| I saved you a ticket. | بلیتێکم بۆت هەڵگرتووە. | من بلیتەک بۆ تە هەلگرتیە. |
| Yes, let’s go | بەڵێ، با بڕۆین | بەلێ، دا بچین |
| No | نەخێر | نەخێر |
| Please? | تکایە؟ | هیڤیە؟ |
| I need you on this date. | پێویستم بە تۆیە لەم ژوانەدا. | ئەز د ڤی ژڤانی دا پێدڤی تە مە. |
| I even saved you the best seat. | باشترین شوێنیشم بۆت گرتووە. | من باشترین جهـ ژی بۆ تە گرتیە. |
| Maybe later | لەوانەیە دواتر | بەلکی پاشی |
| I’ll keep your ticket. | بلیتەکەت بۆ هەڵدەگرم. | ئەز دێ بلیتا تە هەلگرم. |
| Come back whenever you feel like it. | هەر کاتێک حەزت کرد وەرەوە. | هەر دەمێ تە ڤیا وەرە. |
| Open the ticket | بلیتەکە بکەرەوە | بلیتێ ڤەکە |
| Carry on from room {n} | لە ژووری {n}ەوە بەردەوام بە | ژ ژوورا {n} بەردەوام بە |
| Back to the last photograph | گەڕانەوە بۆ دوا وێنە | ڤەگەڕە وێنێ دووماهیکێ |
| Your museum passport | پاسپۆرتی مۆزەخانەکەت | پاسپۆرتا تە یا مۆزەخانێ |
| {n} of 14 stamps collected | {n} لە ١٤ مۆر کۆکرایەوە | {n} ژ ١٤ مۆران هاتنە کۆمکرن |
| Less movement | جووڵەی کەمتر | لڤینا کێمتر |
| More movement | جووڵەی زیاتر | لڤینا زێدەتر |
| Start over | لە سەرەتاوە دەستپێبکەرەوە | ژ نوی دەستپێبکە |
| Your stamps will be cleared and the museum starts again from the ticket. | مۆرەکانت دەسڕێنەوە و مۆزەخانەکە لە بلیتەکەوە دەست پێدەکاتەوە. | مۆرێن تە دێ هێنە ژێبرن و مۆزەخانە دێ ژ بلیتێ دەستپێکەتەڤە. |
| Clear and start again | بیسڕەوە و دەستپێبکەرەوە | ژێببە و ژ نوی دەستپێبکە |
| Keep my visit | سەردانەکەم بهێڵەوە | سەرەدانا من بهێلە |
| Room {n} of 14 | ژووری {n} لە ١٤ | ژوورا {n} ژ ١٤ |
| Opening the room… | ژوورەکە دەکەینەوە… | ئەم ژوورێ ڤەدکەین… |
| Let’s try that again | با دووبارە هەوڵ بدەینەوە | دا جارەکا دی هەول بدەین |
| Your stamps are safe. | مۆرەکانت پارێزراون. | مۆرێن تە پاراستینە. |
| Try again | دووبارە هەوڵ بدەرەوە | جارەکا دی هەول بدە |
| Back to the ticket | گەڕانەوە بۆ بلیتەکە | ڤەگەڕە بلیتێ |
| Close | داخستن | گرتن |
| Continue | بەردەوام بە | بەردەوام بە |
| Collect the stamp | مۆرەکە وەربگرە | مۆرێ وەرگرە |
| Just the two of you. | تەنها ئێوەی دووان. | بتنێ هوین هەردوو. |
| A voice note from {you} | نامەیەکی دەنگی لە {you}ەوە | نامەیەکا دەنگی ژ {you} |
| Stand up | با هەستین | دا ڕابین |
| The plate is lit. | تابلۆکە ڕووناک بووەوە. | تابلۆ هاتە ڕوهنکرن. |
| Read the plate | تابلۆکە بخوێنەرەوە | تابلۆیێ بخوینە |
| A rare discovery | دۆزینەوەیەکی دەگمەن | دیتنەکا دەگمەن |
| The guards bow as your crest comes together. | پاسەوانەکان کڕنۆش دەبەن کاتێک نیشانەکەتان یەک دەگرێت. | زێرەڤان خوە دچەمینن دەمێ نیشانا هەوە دبیتە ئێک. |
| Off the scale | لە پێوەر دەرچوو | ژ پیڤەری دەرکەفت |
| Two paths of light, one inscription. | دوو ڕێگەی ڕووناکی، یەک نووسین. | دوو ڕێکێن ڕوناهیێ، ئێک نڤیسین. |
| For {guest} | بۆ {guest} | بۆ {guest} |
| A letter for you | نامەیەک بۆ تۆ | نامەیەک بۆ تە |
| Take all the time you want. | هەرچەندێک کاتت دەوێت. | هندی تە دڤێت دەمی وەرگرە. |
| Break the seal | مۆرەکە بشکێنە | مۆرێ بشکێنە |
| Fold the letter | نامەکە بپێچەرەوە | نامەیێ بپێچە |
| One more star | یەک ئەستێرەی دیکە | ستێرەکا دی |
| Connect it, and see what the stars say. | بیبەستەرەوە و بزانە ئەستێرەکان چی دەڵێن. | گرێ بدە، و ببینە ستێر چ دبێژن. |
| Connect our stars | ئەستێرەکانمان ببەستەرەوە | ستێرێن مە گرێ بدە |
| Our constellation | کۆمەڵە ئەستێرەی ئێمە | کۆما ستێرێن مە |
| Under the wisteria | لەژێر گوڵەکاندا | ل بن گولان |
| Share a hug | با یەکتر لە باوەش بگرین | دا ئێکدوو هەمبێز بکەین |
| One more turn? | سوڕێکی دیکە؟ | سەمایەکا دی؟ |
| Dance again | با دووبارە سەما بکەین | دا جارەکا دی سەما بکەین |
| Dream {i} of {n} | خەونی {i} لە {n} | خەونا {i} ژ {n} |
| Lift the curtain when you’re ready. | کاتێک ئامادە بوویت پەردەکە لابدە. | دەمێ تو ئامادە بووی پەردەیێ ڕاکە. |
| Lift the curtain | پەردەکە لابدە | پەردەیێ ڕاکە |
| Next dream | خەونی دواتر | خەونا دی |
| A surprise for you | سوپرایزێک بۆ تۆ | سوپرایزەک بۆ تە |
| Chosen by {you}. | {you} هەڵیبژاردووە. | {you} هەلبژارتیە. |
| Choose a souvenir | یادگارییەک هەڵبژێرە | بیرهاتنەکێ هەلبژێرە |
| Your name is on it. | ناوی تۆی لەسەرە. | ناڤێ تە یێ ل سەر. |
| Unwrap it | بیکەرەوە | ڤەکە |
| This one | ئەمەیان | ئەڤە |
| It’s yours. You will carry it into the last photograph. | هی خۆتە. تا دوا وێنە لەگەڵ خۆتدا دەیبەیت. | یا تەیە. تو دێ هەتا وێنێ دووماهیکێ دگەل خوە بەی. |
| Yes | بەڵێ | بەلێ |
| Later | دواتر | پاشی |
| Your answer stays on this phone unless you send it. | وەڵامەکەت لەسەر ئەم مۆبایلە دەمێنێتەوە، مەگەر بینێریت. | بەرسڤا تە ل سەر ڤێ مۆبایلێ دمینیت، هەکە تو نەهنێری. |
| Send my answer | وەڵامەکەم بنێرە | بەرسڤا من بهنێرە |
| “{question}” {answer} | «{question}» {answer} | «{question}» {answer} |
| Ready? | ئامادەیت؟ | ئامادەی؟ |
| Take the photo | وێنەکە بگرە | وێنەی بگرە |
| Your photograph | وێنەکەتان | وێنێ هەوە |
| Keep this photo | ئەم وێنەیە بهێڵەوە | ڤی وێنەی بهێلە |
| Take another | یەکێکی دیکە بگرە | ئێکێ دی بگرە |
| Stamp {n} of 14 | مۆری {n} لە ١٤ | مۆرا {n} ژ ١٤ |
| Fourteen stamps, and one photograph to keep. | چواردە مۆر، و یەک وێنە بۆ هەڵگرتن. | چاردە مۆر، و ئێک وێنە بۆ هەلگرتنێ. |
| Your keepsakes | یادگارییەکانت | بیرهاتنێن تە |
| Open your keepsakes | یادگارییەکانت بکەرەوە | بیرهاتنێن خوە ڤەکە |
| Walk again | دووبارە بگەڕێ | جارەکا دی بگەڕە |
| The way is open | ڕێگەکە کراوەیە | ڕێک یا ڤەکریە |
| Walk on | با بڕۆین | دا بچین |
| Save the photograph | وێنەکە پاشەکەوت بکە | وێنەی پاشەکەفت بکە |
| The two of you, in pixels | ئێوەی دووان بە پیکسڵ | هوین هەردوو ب پیکسلان |
| Save the sticker | ستیکەرەکە پاشەکەوت بکە | ستیکەری پاشەکەفت بکە |
| Your souvenir | یادگارییەکەت | بیرهاتنا تە |
| Your stamped passport | پاسپۆرتە مۆرکراوەکەت | پاسپۆرتا تە یا مۆرکری |
| Save the passport | پاسپۆرتەکە پاشەکەوت بکە | پاسپۆرتێ پاشەکەفت بکە |
| If saving doesn’t start, press and hold the picture. The stickers have no background, ready for your stories. | ئەگەر پاشەکەوتکردن دەستی پێنەکرد، پەنجە لەسەر وێنەکە ڕابگرە. ستیکەرەکان بێ پاشبنەمان و ئامادەن بۆ ستۆرییەکانت. | هەکە پاشەکەفتکرن دەست پێنەکر، تبلا خوە ل سەر وێنەی بگرە. ستیکەر بێ پاشبنەمانە و ئامادەنە بۆ ستۆریێن تە. |
| Fourteen stamps | چواردە مۆر | چاردە مۆر |
| Teddy bear | ورچی بچووک | هرچێ بچووک |
| Bouquet | چەپکە گوڵ | دەستەکا گولان |
| Snow globe | تۆپی بەفرین | تۆپا بەفرێ |
| Heart charm | دڵی هەڵواسراو | دلێ هەلاویستی |
| Model car | ئۆتۆمبێلی بچووک | ترومبێلا بچووک |
| Leather key ring | میداڵیای چەرم | میدالیا چەرمی |
| Kurdish govend | هەڵپەڕکێی کوردی | گۆڤەندا کوردی |
| Iraqi chobi | چۆبی عێراقی | چۆبیا عیراقی |
| Slow waltz | واڵسی هێمن | والسا هێدی |
| January | کانوونی دووەم | کانوونا دووێ |
| February | شوبات | شوبات |
| March | ئازار | ئادار |
| April | نیسان | نیسان |
| May | ئایار | گولان |
| June | حوزەیران | حزیران |
| July | تەممووز | تیرمەه |
| August | ئاب | تەباخ |
| September | ئەیلوول | ئیلون |
| October | تشرینی یەکەم | چریا ئێکێ |
| November | تشرینی دووەم | چریا دووێ |
| December | کانوونی یەکەم | کانوونا ئێکێ |
| The invitation | بانگهێشتەکە | بانگهێشتن |
| Ticket | بلیت | بلیت |
| Take my hand | دەستم بگرە | دەستێ من بگرە |
| A ticket for two. | بلیتێک بۆ دوو کەس. | بلیتەک بۆ دوو کەسان. |
| The lights come on over the doors. | ڕووناکی سەر دەرگاکان دادەگیرسێت. | ڕوناهی ل سەر دەرگەهان هەلدبن. |
| The portrait bench | کورسی تابلۆکە | کورسیکا تابلۆیێ |
| Gilded frame | چوارچێوەی زێڕین | چارچووڤێ زێڕین |
| Sit together | با پێکەوە دابنیشین | دا پێکڤە ڕوینین |
| A little time on the velvet bench. | کەمێک کات لەسەر کورسییە مەخمەڵییەکە. | پیچەک دەم ل سەر کورسیکا مەخمەلی. |
| Two brass lamps glow along the walk. | دوو چرای زەرد ڕێگەکە ڕووناک دەکەنەوە. | دوو چرایێن زەر ڕێکێ ڕوهن دکەن. |
| The marble couple | جووتە مەڕمەڕەکە | جووتێ مەڕمەڕی |
| Marble bust | پەیکەری مەڕمەڕ | پەیکەرێ مەڕمەڕی |
| Unveil the statue | پەردە لەسەر پەیکەرەکە لابدە | پەردەیێ ژ سەر پەیکەری ڕاکە |
| Two figures are waiting behind the curtain. | دوو کەس لە پشت پەردەکەوە چاوەڕێن. | دوو کەس ل پشت پەردەیێ ل هیڤیێنە. |
| A curved gate opens on the stairs. | دەروازەیەکی چەماوە بەرەو پلیکانەکان دەکرێتەوە. | دەرگەهەکێ چەمیای ل سەر دەرەجان ڤەدبیت. |
| The dinosaur hall | هۆڵی دایناسۆر | هۆلا دایناسۆری |
| Fossil footprint | شوێنپێی بەردبوو | شوینپێیا بەربووی |
| Follow the footprints | دوای شوێنپێکان بکەوە | ل دویڤ شوینپێیان هەڕە |
| A trail of gold leads beneath the skeleton. | شوێنێکی زێڕین بە ژێر ئێسکەپەیکەرەکەدا دەڕوات. | شوینەکا زێڕین د بن هەستیکان ڕا دچیت. |
| Gold tracks lead through a fossil tunnel. | شوێنپێی زێڕین بە تونێلی بەردبووەکاندا دەڕوات. | شوینپێیێن زێڕین د تونێلا بەربوویان ڕا دچن. |
| The hall of knights | هۆڵی سوارچاکەکان | هۆلا سوارچاکان |
| Shield | قەڵغان | مەتال |
| Join the crest | نیشانەکە یەک بخە | نیشانێ بکە ئێک |
| Two halves of a crest. One way through. | دوو نیوەی نیشانەیەک، یەک ڕێگە. | دوو نیڤێن نیشانەکێ، ئێک ڕێک. |
| Torchlight turns into a line of electricity. | ڕووناکی مەشخەڵەکان دەبێتە هێڵێکی کارەبا. | ڕوناهیا مەشخەلان دبیتە هێلەکا کارەبێ. |
| The plasma globe | تۆپی پلازما | تۆپا پلازمایێ |
| Spark | پریشک | چریسک |
| Touch the globe | دەست لە تۆپەکە بدە | دەستێ خوە بدە تۆپێ |
| Meet in the middle of the glass. | لە ناوەڕاستی شووشەکەدا یەک بگرنەوە. | ل ناڤەراستا شویشەی بگەهنە ئێک. |
| Two coloured threads cross the dark. | دوو داوی ڕەنگاوڕەنگ بە تاریکیدا تێدەپەڕن. | دوو داڤێن ڕەنگین د تاریێ ڕا دبۆرن. |
| The room of lights | ژووری ڕووناکییەکان | ژوورا ڕوناهیان |
| Woven lights | ڕووناکی چنراو | ڕوناهیێن چناندی |
| Step into the circle | بچۆ ناو بازنەکە | وەرە د ناڤ بازنەی دا |
| Follow the two threads of light. | دوای دوو داوە ڕووناکییەکە بکەوە. | ل دویڤ هەردوو داڤێن ڕوناهیێ هەڕە. |
| The light turns from blue to gold. | ڕووناکییەکە لە شینەوە دەبێتە زێڕین. | ڕوناهی ژ شین دبیتە زێڕین. |
| The love letter | نامەی خۆشەویستی | نامەیا ئەڤینێ |
| Wax seal | مۆری مۆم | مۆرا شەمێ |
| Lift the glass | شووشەکە هەڵبگرە | شویشەی ڕاکە |
| There is an envelope under glass. | زەرفێک لەژێر شووشەدایە. | زەرفەک یا ل بن شویشەی. |
| A brass lift rises through the evening. | ئاسانسێرێکی زەرد بە ئێوارەدا سەردەکەوێت. | ئاسانسۆرەکا زەر د ئێڤاریێ ڕا بلند دبیت. |
| Our dreams | خەونەکانمان | خەونێن مە |
| House key | کلیلی ماڵ | کلیلا مالێ |
| Open a dream | خەونێک بکەرەوە | خەونەکێ ڤەکە |
| Your future, one curtain at a time. | داهاتووتان، پەردە بە پەردە. | پاشەڕۆژا هەوە، پەردە ب پەردە. |
| Light escapes into a passage of stars. | ڕووناکی دەڕژێتە ناو ڕێڕەوێکی ئەستێرە. | ڕوناهی د ڕێڕەوەکێ ستێران دا دڕژیت. |
| The planetarium | ئەستێرەخانە | ستێرخانە |
| Constellation | کۆمەڵە ئەستێرە | کۆما ستێران |
| Find the first star | یەکەم ئەستێرە بدۆزەرەوە | ستێرا ئێکێ ببینە |
| Choose two points of light. | دوو خاڵی ڕووناکی هەڵبژێرە. | دوو خالێن ڕوناهیێ هەلبژێرە. |
| A terrace, under the same sky. | بەرهەیوانێک لەژێر هەمان ئاسماندا. | بەربانکەک ل بن هەمان عەسمانی. |
| The garden | باخچەکە | باغچە |
| Blossom | گوڵ | گول |
| Light the lantern | فانۆسەکە دابگیرسێنە | فانۆسی هەلکە |
| One lantern is still dark. | هێشتا فانۆسێک کوژاوەیە. | هێشتا فانۆسەک یێ ڤەمریە. |
| Vines lift from the gate. | لقەکان لەسەر دەروازەکە بەرز دەبنەوە. | چەق ژ سەر دەرگەهی بلند دبن. |
| The dance hall | هۆڵی سەما | هۆلا سەمایێ |
| Dancing shoes | پێڵاوی سەما | پێلاڤێن سەمایێ |
| Take the floor | با سەما بکەین | دا سەما بکەین |
| The floor is yours. | هۆڵەکە هی ئێوەیە. | هۆل یا هەوەیە. |
| Velvet parts on a mirrored arcade. | مەخمەڵ لەسەر ڕێڕەوێکی ئاوێنە لادەچێت. | مەخمەل ل سەر ڕێڕەوەکێ خودیکان ڤەدبیت. |
| The souvenir shop | دوکانی یادگاری | دکانا بیرهاتنان |
| Gift bow | شریتی دیاری | شریتا دیاریێ |
| Open the display | پیشانگاکە بکەرەوە | پێشانگەهێ ڤەکە |
| Something to take home. | شتێک بۆ ئەوەی لەگەڵ خۆت بیبەیتەوە. | تشتەک دا دگەل خوە ببەیە مال. |
| A glass bridge, over the fountain at night. | پردێکی شووشە بەسەر فوارەکەوە لە شەودا. | پرەکا شویشەی ل سەر فوارێ ب شەڤ. |
| The last photograph | دوا وێنە | وێنێ دووماهیکێ |
| Double heart | دوو دڵ | دوو دل |
| Take our photograph | با وێنەکەمان بگرین | دا وێنێ خوە بگرین |
| One last view over the fountain. | دوا سەیرکردنی فوارەکە. | دووماهیک دیتنا فوارێ. |

### The form

| English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| Step {i} of {n}. | هەنگاوی {i} لە {n}. | پێنگاڤا {i} ژ {n}. |
| Last step. | دوا هەنگاو. | پێنگاڤا دووماهیکێ. |
| 1 step still needs you | هێشتا یەک هەنگاو پێویستی بە تۆیە | هێشتا ئێک پێنگاڤ پێدڤی تەیە |
| {n} steps still need you | هێشتا {n} هەنگاو پێویستیان بە تۆیە | هێشتا {n} پێنگاڤ پێدڤی تەنە |
| Everything needed is in | هەموو شتە پێویستەکان تەواون | هەمی تشتێن پێدڤی تەمامن |
| All steps | هەموو هەنگاوەکان | هەمی پێنگاڤ |
| Needs you | پێویستی بە تۆیە | پێدڤی تەیە |
| Done | تەواو | تەمام |
| Ready | ئامادەیە | ئامادەیە |
| Ready. Change it only if you like | ئامادەیە. تەنها ئەگەر حەزت کرد بیگۆڕە | ئامادەیە. بتنێ هەکە تە ڤیا بگوهۆڕە |
| optional | ئارەزوومەندانە | ب دلێ خوە |
| Back | گەڕانەوە | ڤەگەڕیان |
| Next: {name} | دواتر: {name} | پاشی: {name} |
| e.g. {text} | بۆ نموونە: {text} | بۆ نموونە: {text} |
| Saving… | پاشەکەوت دەکرێت… | دهێتە پاشەکەفتکرن… |
| Saved | پاشەکەوت کرا | هاتە پاشەکەفتکرن |
| Not saved. Check your connection. | پاشەکەوت نەکرا. ئینتەرنێتەکەت بپشکنە. | نەهاتە پاشەکەفتکرن. ئینتەرنێتا خوە بپشکنە. |
| The museum room for: {name} | ژووری مۆزەخانە: {name} | ژوورا مۆزەخانێ: {name} |
| The ticket | بلیتەکە | بلیت |
| Your guest opens this ticket first. Your names hang over the museum’s entrance. | میوانەکەت سەرەتا ئەم بلیتە دەکاتەوە. ناوەکانتان لەسەر دەرگای مۆزەخانەکە هەڵدەواسرێن. | مێهڤانێ تە ئێکەم جار ڤێ بلیتێ ڤەدکەت. ناڤێن هەوە ل سەر دەرگەهێ مۆزەخانێ دهێنە هەلاویستن. |
| The two of you | ئێوەی دووان | هوین هەردوو |
| These two walk through the museum hand in hand. Dress each one the way you like. | ئەم دووانە دەست لە دەست بە مۆزەخانەکەدا دەگەڕێن. هەریەکەیان بەو شێوەیە بڕازێنەرەوە کە حەزت لێیەتی. | ئەڤ هەردووە دەست د دەستێن ئێک دا د مۆزەخانێ دا دگەڕن. هەر ئێکی وەکی تە دڤێت بخەملینە. |
| Your portrait | تابلۆکەتان | تابلۆیا هەوە |
| You sit together on the velvet bench and see your photo hanging as an oil painting. | پێکەوە لەسەر کورسییە مەخمەڵییەکە دادەنیشن و وێنەکەتان وەک تابلۆیەکی ڕۆنی دەبینن. | هوین پێکڤە ل سەر کورسیکا مەخمەلی دڕوینن و وێنێ خوە وەکی تابلۆیەکا ڕۆنی دبینن. |
| Your statue | پەیکەرەکەتان | پەیکەرێ هەوە |
| A curtain opens on the two of you, carved in marble. | پەردەیەک لەسەر ئێوەی دووان لادەچێت، لە مەڕمەڕ داتاشراون. | پەردەیەک ل سەر هەوە هەردووکان ڤەدبیت، ژ مەڕمەڕی هاتینە تراشین. |
| The dinosaur | دایناسۆرەکە | دایناسۆر |
| Your names are on a plate under the skeleton. A tap on it opens your joke. | ناوەکانتان لەسەر تابلۆیەکی ژێر ئێسکەپەیکەرەکەن. دەستلێدانێک نوکتەکەت دەکاتەوە. | ناڤێن هەوە ل سەر تابلۆیەکێ ل بن هەستیکانن. دەستلێدانەک یاریا تە ڤەدکەت. |
| Shield and lights | قەڵغان و ڕووناکی | مەتال و ڕوناهی |
| Three rooms share these: a knight’s shield, a plasma globe and a room of lights. | سێ ژوور ئەمانە بەکاردەهێنن: قەڵغانی سوارچاکێک، تۆپێکی پلازما و ژوورێکی ڕووناکی. | سێ ژوور ڤان ب کار دئینن: مەتالێ سوارچاکەکی، تۆپەکا پلازمایێ و ژوورەکا ڕوناهیان. |
| Your guest lifts the glass, breaks the seal and reads this alone, for as long as they like. | میوانەکەت شووشەکە هەڵدەگرێت، مۆرەکە دەشکێنێت و بە تەنها دەیخوێنێتەوە، هەرچەندێک بیەوێت. | مێهڤانێ تە شویشەی ڕادکەت، مۆرێ دشکێنیت و ب تنێ دخوینیت، هندی بڤێت. |
| Your dreams | خەونەکانتان | خەونێن هەوە |
| Up to three things you hope for together. Each hides behind its own curtain. | تا سێ شت کە پێکەوە هیوای بۆ دەخوازن. هەریەکەیان لە پشت پەردەی خۆیەتی. | هەتا سێ تشتان یێن هوین پێکڤە هیڤی دکەن. هەر ئێک ل پشت پەردەیا خوەیە. |
| Stars and garden | ئەستێرە و باخچە | ستێر و باغچە |
| You find your own constellation, then hug under the flowers. | کۆمەڵە ئەستێرەی خۆتان دەدۆزنەوە، پاشان لەژێر گوڵەکاندا یەکتر لە باوەش دەگرن. | هوین کۆما ستێرێن خوە دبینن، پاشی ل بن گولان ئێکدوو هەمبێز دکەن. |
| Your dance | سەماکەتان | سەمایا هەوە |
| The curtains open and the two of you dance. The hall takes the colours of your dance. | پەردەکان دەکرێنەوە و ئێوەی دووان سەما دەکەن. هۆڵەکە ڕەنگی سەماکەتان وەردەگرێت. | پەردە ڤەدبن و هوین هەردوو سەما دکەن. هۆل ڕەنگێن سەمایا هەوە وەردگریت. |
| At the souvenir shop your guest gets a gift with their name on it, and carries it to the end. | لە دوکانی یادگاری میوانەکەت دیارییەک بە ناوی خۆیەوە وەردەگرێت و تا کۆتایی لەگەڵ خۆیدا دەیبات. | ل دکانا بیرهاتنان مێهڤانێ تە دیاریەکێ ب ناڤێ خوە وەردگریت و هەتا دووماهیکێ دگەل خوە دبەت. |
| One last picture of you two, with the gift. Your guest can save it. | دوا وێنەی ئێوەی دووان لەگەڵ دیارییەکە. میوانەکەت دەتوانێت پاشەکەوتی بکات. | دووماهیک وێنێ هەوە هەردووکان دگەل دیاریێ. مێهڤانێ تە دشێت پاشەکەفت بکەت. |
| Check your museum | مۆزەخانەکەت بپشکنە | مۆزەخانا خوە بپشکنە |
| Tap any room to change it. | دەست لە هەر ژوورێک بدە بۆ گۆڕینی. | دەستێ خوە بدە هەر ژوورەکێ دا بگوهۆڕی. |
| Add both names | هەردوو ناوەکە زیاد بکە | هەردوو ناڤان زێدە بکە |
| Add a photo of you two | وێنەیەکی خۆتان زیاد بکە | وێنەکێ خوە زێدە بکە |
| Write your letter | نامەکەت بنووسە | نامەیا خوە بنڤیسە |
| Write at least one dream | لانیکەم یەک خەون بنووسە | ب کێمی خەونەکێ بنڤیسە |
| No question | بێ پرسیار | بێ پرسیار |
| Your name | ناوی تۆ | ناڤێ تە |
| Their name | ناوی میوانەکەت | ناڤێ مێهڤانێ تە |
| You | تۆ | تو |
| Your guest | میوانەکەت | مێهڤانێ تە |
| Your guest’s name | ناوی میوانەکەت | ناڤێ مێهڤانێ تە |
| The person who will open the museum. | ئەو کەسەی مۆزەخانەکە دەکاتەوە. | ئەو کەسێ دێ مۆزەخانێ ڤەکەت. |
| Language of the museum | زمانی مۆزەخانەکە | زمانێ مۆزەخانێ |
| Shown under the dinosaur and in the night sky. | لەژێر دایناسۆرەکە و لە ئاسمانی شەودا دەردەکەوێت. | ل بن دایناسۆری و ل عەسمانێ شەڤێ دیار دبیت. |
| They can answer Yes, or tap a No that keeps running away. | دەتوانێت بە «بەڵێ» وەڵام بداتەوە، یان هەوڵی «نەخێر»ێک بدات کە هەر ڕادەکات. | دشێت ب «بەلێ» بەرسڤێ بدەت، یان «نەخێر»ەکێ بگریت یا هەر دڕەڤیت. |
| Character | کەسایەتی | کەسایەتی |
| Man | پیاو | زەلام |
| Woman | ژن | ژن |
| Hair | قژ | پرچ |
| Long, wavy | درێژی شەپۆلاوی | درێژا پێلدار |
| Long, straight | درێژی ڕاست | درێژا ڕاست |
| Long, curly | درێژی لوول | درێژا خەلەک |
| Shoulder length | تا سەر شان | هەتا سەر ملان |
| Bob with fringe | کورت بە پرچەوە | کورت ب کەزی |
| Ponytail | کلکە ئەسپ | کوریا هەسپی |
| Bun | گرێدراو لە سەرەوە | گرێدای ل سەری |
| Headscarf | سەرپۆش | سەرپۆش |
| Swept back | بۆ دواوە | بەر ب پاش ڤە |
| Side part | لا دابەشکراو | ل ڕەخەکی ڤەکری |
| Fade | پلەپلە | پلەپلە |
| Curly | لوول | خەلەک |
| Wavy, longer | شەپۆلاوی درێژتر | پێلدارا درێژتر |
| Tied back | بەستراو | گرێدای |
| Buzz cut | زۆر کورت | گەلەک کورت |
| Bald | بێ قژ | بێ پرچ |
| Beard | ڕیش | ڕه |
| None | بێ ڕیش | بێ ڕه |
| Moustache | سمێڵ | سمبێل |
| Stubble | ڕیشی کەم | ڕهێن کێم |
| Goatee | ڕیشی چەناگە | ڕهێن ئەرزنکێ |
| Short beard | ڕیشی کورت | ڕهێن کورت |
| Full beard | ڕیشی پڕ | ڕهێن تژی |
| Glasses | چاویلکە | بەرچاڤک |
| None | بێ چاویلکە | بێ بەرچاڤک |
| Clothes | جلوبەرگ | جلک |
| Everyday | ڕۆژانە | ڕۆژانە |
| Formal | فەرمی | فەرمی |
| Kurdish | کوردی | کوردی |
| Iraqi | عێراقی | عیراقی |
| Colour of the clothes | ڕەنگی جلەکان | ڕەنگێ جلکان |
| Ivory | عاجی | عاجی |
| Black | ڕەش | ڕەش |
| Beige | بێجی | بێجی |
| Brown | قاوەیی | قەهوەیی |
| Navy | سورمەیی | سورمەیی |
| Sky blue | شینی ئاسمانی | شینێ عەسمانی |
| Burgundy | شەرابی | شەرابی |
| Emerald | زمرودی | زمرودی |
| Your photo | وێنەکەتان | وێنێ هەوە |
| Choose a photo | وێنەیەک هەڵبژێرە | وێنەکی هەلبژێرە |
| Change the photo | وێنەکە بگۆڕە | وێنەی بگوهۆڕە |
| One photo of the two of you. We turn it into a painting for you. | یەک وێنەی ئێوەی دووان. بۆتان دەیکەین بە تابلۆ. | ئێک وێنێ هەوە هەردووکان. ئەم بۆ هەوە دکەینە تابلۆ. |
| Your photo goes here | وێنەکەتان لێرە دەبێت | وێنێ هەوە دێ ل ڤێرێ بیت |
| Uploading… | باردەکرێت… | دهێتە بارکرن… |
| Zoom in | نزیککردنەوە | نێزیککرن |
| Move it sideways | بۆ لای ڕاست و چەپ بیجووڵێنە | بەر ب ڕاستێ و چەپێ ڤە بلڤینە |
| Move it up or down | بۆ سەرەوە و خوارەوە بیجووڵێنە | بەر ب سەر و خوار ڤە بلڤینە |
| Your voice | دەنگی تۆ | دەنگێ تە |
| Record a voice note | نامەیەکی دەنگی تۆمار بکە | نامەیەکا دەنگی تۆمار بکە |
| Stop and keep it | بیوەستێنە و بیهێڵەوە | ڕاوەستینە و بهێلە |
| Recording… {s} seconds left | تۆمار دەکرێت… {s} چرکە ماوە | دهێتە تۆمارکرن… {s} چرکە ماینە |
| Upload a recording | تۆمارێک باربکە | تۆمارەکێ بار بکە |
| Remove it | لایببە | ژێ ببە |
| Up to a minute. It plays by the painting only when your guest taps Play. | تا یەک خولەک. تەنها کاتێک لێدەدرێت کە میوانەکەت لای تابلۆکە دەست لە لێدان بدات. | هەتا خولەکەکێ. بتنێ دەمێ مێهڤانێ تە ل دەڤ تابلۆیێ دەستێ خوە بدەتە لێدانێ دهێتە بهیستن. |
| The microphone is not available. Allow it in your browser, or upload a recording. | مایکرۆفۆنەکە بەردەست نییە. لە وێبگەڕەکەتەوە ڕێگەی پێ بدە، یان تۆمارێک باربکە. | مایکرۆفۆن بەردەست نینە. د وێبگەڕا خوە دا ڕێکێ بدێ، یان تۆمارەکێ بار بکە. |
| How should you stand? | چۆن بوەستن؟ | هوین چاوا ڕاوەستن؟ |
| Holding hands | دەست لە دەست | دەست د دەستی دا |
| Foreheads touching | نێوچەوان بە نێوچەوان | ئەنی ب ئەنیێ ڤە |
| Hugging | لە باوەشی یەکتردا | هەمبێزکری |
| Words on the stand | نووسینی ژێر پەیکەرەکە | نڤیسینا بن پەیکەری |
| Pick a joke | نوکتەیەک هەڵبژێرە | یاریەکێ هەلبژێرە |
| Or write your own | یان هی خۆت بنووسە | یان یا خوە بنڤیسە |
| When they tap the plate | کاتێک دەست لە تابلۆکە دەدات | دەمێ دەستێ خوە ددەتە تابلۆیێ |
| Shown beside your names. Leave it empty and we use your date. | لەتەنیشت ناوەکانتان دەردەکەوێت. بەتاڵی بهێڵەرەوە، بەروارەکەتان بەکاردەهێنین. | ل ڕەخ ناڤێن هەوە دیار دبیت. ڤالا بهێلە، دێ بەروارێ هەوە ب کار ئینین. |
| Globe | تۆپ | تۆپ |
| Lights | ڕووناکی | ڕوناهی |
| Your two light colours | دوو ڕەنگی ڕووناکیتان | هەردوو ڕەنگێن ڕوناهیا هەوە |
| Colour pair {n} | جووتە ڕەنگی {n} | جووتێ ڕەنگان {n} |
| One is yours, one is theirs. They meet in the globe and lead you into the next room. | یەکێکیان هی تۆیە و یەکێکیان هی ئەو. لە تۆپەکەدا یەک دەگرنەوە و دەتانبەنە ژووری دواتر. | ئێک یا تەیە و ئێک یا وی. د تۆپێ دا دگەهنە ئێک و هەوە دبەنە ژوورا دی. |
| The meter swings past the end, then says | پێوەرەکە لە کۆتایی دەردەچێت، پاشان دەڵێت | پیڤەر ژ دووماهیکێ دەردکەڤیت، پاشی دبێژیت |
| Word written in lights | وشەی بە ڕووناکی نووسراو | پەیڤا ب ڕوناهیێ نڤیسی |
| Leave it empty for your initials. | بەتاڵی بهێڵەرەوە بۆ پیتی یەکەمی ناوەکانتان. | ڤالا بهێلە بۆ پیتێن ئێکێ یێن ناڤێن هەوە. |
| Your lines stay exactly as you write them. | دێڕەکانت ڕێک وەک خۆیان دەمێننەوە. | ڕێزکێن تە وەکی خوە دمینن. |
| My love, | خۆشەویستەکەم، | ئەڤینا من، |
| Suggest a letter | نامەیەکم بۆ پێشنیار بکە | نامەیەکێ بۆ من پێشنیار بکە |
| Inside the envelope | ناو زەرفەکە | د ناڤ زەرفێ دا |
| Write at least one. An empty one is left out of the museum. | لانیکەم یەکێک بنووسە. ئەوەی بەتاڵ بێت لە مۆزەخانەکەدا نییە. | ب کێمی ئێکێ بنڤیسە. یا ڤالا د مۆزەخانێ دا دیار نابیت. |
| Night sky | ئاسمانی شەو | عەسمانێ شەڤێ |
| Garden | باخچە | باغچە |
| Leave it empty and we use your date, or your initials. | بەتاڵی بهێڵەرەوە، بەروارەکەتان یان پیتی یەکەمی ناوەکانتان بەکاردەهێنین. | ڤالا بهێلە، دێ بەروارێ هەوە یان پیتێن ئێکێ یێن ناڤێن هەوە ب کار ئینین. |
| Choose the dance | سەماکە هەڵبژێرە | سەمایێ هەلبژێرە |
| Who chooses it? | کێ هەڵیدەبژێرێت؟ | کی هەلدبژێریت؟ |
| My guest picks | میوانەکەم | مێهڤانێ من |
| I choose, as a surprise | من، وەک سوپرایز | ئەز، وەکی سوپرایز |
| Your guest chooses | میوانەکەت هەڵیدەبژێرێت | مێهڤانێ تە هەلدبژێریت |
| What they will see on the shelf | ئەوەی لەسەر ڕەفەکە دەیبینێت | یا دێ ل سەر ڕەفێ بینیت |
| Choose the gift | دیارییەکە هەڵبژێرە | دیاریێ هەلبژێرە |
| {gift}, from you | {gift}، لە تۆوە | {gift}، ژ تە |
| Last words | دوا وشەکان | دووماهیک پەیڤ |
| Question | پرسیار | پرسیار |
| Your last words to them | دوا وشەکانت بۆی | دووماهیک پەیڤێن تە بۆ وی |
| Ask them something | شتێکی لێ بپرسە | تشتەکی ژێ بپرسە |
| They can answer Yes, No or Later. You only see the answer if they choose to send it. | دەتوانێت بە بەڵێ، نەخێر یان دواتر وەڵام بداتەوە. تەنها ئەگەر بینێرێت وەڵامەکە دەبینیت. | دشێت ب بەلێ، نەخێر یان پاشی بەرسڤێ بدەت. بتنێ هەکە بهنێریت تو بەرسڤێ دبینی. |
| Your question | پرسیارەکەت | پرسیارا تە |
| Still missing: {list} | هێشتا ماوە: {list} | هێشتا مایە: {list} |
| Everything else is ready. | هەموو شتەکانی دیکە ئامادەن. | هەمی تشتێن دی ئامادەنە. |
| Try it first | سەرەتا تاقی بکەرەوە | ئێکەم جار تاقی بکە |
| Walk through the whole museum yourself. Your guest’s visit stays untouched. | خۆت بە هەموو مۆزەخانەکەدا بگەڕێ. کار لە سەردانی میوانەکەت ناکات. | تو ب خوە د هەمی مۆزەخانێ دا بگەڕە. کارتێکرنێ ل سەرەدانا مێهڤانێ تە ناکەت. |
| Walk through it | پێیدا بگەڕێ | تێدا بگەڕە |
| After you pay | دوای پارەدان | پشتی پارەدانێ |
| You get a private link to send on WhatsApp. When your guest opens it, the museum begins with their ticket. | بەستەرێکی تایبەت وەردەگریت بۆ ناردن بە واتساپ. کاتێک میوانەکەت دەیکاتەوە، مۆزەخانەکە بە بلیتەکەی دەست پێدەکات. | لینکەکا تایبەت دگەهیتە تە دا ب واتساپێ بهنێری. دەمێ مێهڤانێ تە ڤەدکەت، مۆزەخانە ب بلیتا وی دەست پێدکەت. |
| Go to what’s missing | بڕۆ بۆ ئەوەی ماوە | هەڕە یا مای |
| Continue to your order | بەردەوام بە بۆ داواکارییەکەت | بەردەوام بە بۆ داخوازیا خوە |
| Colour of the hijab | ڕەنگی سەرپۆشەکە | ڕەنگێ سەرپۆشێ |
| Rose | پەمەیی | پەمبەیی |
| Cream | کرێمی | کرێمی |
| Beige | بێجی | بێجی |
| Grey | خۆڵەمێشی | خوەلیکی |
| Olive | زەیتوونی | زەیتوونی |
| Skin tone | ڕەنگی پێست | ڕەنگێ پیستی |
| Fair | زۆر کاڵ | گەلەک ڤەکری |
| Light | کاڵ | ڤەکری |
| Golden | زێڕین | زێڕین |
| Tan | گەنمڕەنگ | گەنمڕەنگ |
| Brown (skin) | ئەسمەر | ئەسمەر |
| Deep brown | ئەسمەری تۆخ | ئەسمەرێ تاری |

### Room 3, the marble couple (2026-12-24)

| English | Sorani | Badini |
| --- | --- | --- |
| See it again | دووبارە بیبینە | جارەکا دی ببینە |
| We’ll turn your two characters into a marble sculpture in this pose. Your message and date will appear on its base. | هەردوو کارەکتەرەکەتان بەم وەستانە دەکەین بە پەیکەرێکی مەڕمەڕ. نووسینەکەت و ڕێکەوتەکە لەسەر بنکەکەی دەردەکەون. | ئەم دێ هەردوو کەسایەتیێن هەوە ب ڤێ ڕاوەستیانێ کەینە پەیکەرەکێ مەڕمەڕی. نڤیسینا تە و ڕێکەفت دێ ل سەر بنێ وی دیار بن. |

### Room 4, the dinosaur hall (2026-12-24)

| English | Sorani | Badini |
| --- | --- | --- |
| Your names and the joke will appear beneath the T. rex. Add a place or a date that means something to you, or leave that line blank. | ناوەکانتان و نوکتەکە لەژێر تی-ڕێکسەکە دەردەکەون. شوێنێک یان بەروارێک زیاد بکە کە بۆتان گرنگە، یان ئەو دێڕە بەتاڵ بهێڵەرەوە. | ناڤێن هەوە و یاری دێ ل بن تی-ڕێکسی دیار بن. جهەکی یان بەروارەکێ زێدە بکە کو بۆ هەوە گرنگە، یان وێ ڕێزێ ڤالا بهێلە. |
| On the plaque, under the T. rex | لەسەر تابلۆکە، لەژێر تی-ڕێکسەکە | ل سەر تابلۆیێ، ل بن تی-ڕێکسی |
| Shown under your names. Leave it empty and we use your date, if you gave one. | لەژێر ناوەکانتان دەردەکەوێت. بەتاڵی بهێڵەرەوە، ئەگەر بەروارتان نووسیبێت، ئەو بەکاردەهێنین. | ل بن ناڤێن هەوە دیار دبیت. ڤالا بهێلە، ئەگەر هەوە بەروار نڤیسی بیت، دێ وی ب کار ئینین. |

### Room 5, the hall of knights (2026-12-24)

| English | Sorani | Badini |
| --- | --- | --- |
| The knights bow as your crest comes together. | سوارچاکەکان کڕنۆش دەبەن کاتێک نیشانەکەتان یەک دەگرێت. | سوارچاک خوە دچەمینن دەمێ نیشانا هەوە دبیتە ئێک. |
| Your initials will appear on a shield. When your guest touches their star, both of your characters will join the two halves. | پیتی یەکەمی ناوەکانتان لەسەر قەڵغانێک دەردەکەوێت. کاتێک میوانەکەت دەست لە ئەستێرەکەی دەدات، هەردوو کارەکتەرەکەتان دوو نیوەکە پێکەوە دەبەستنەوە. | پیتا ئێکێ یا ناڤێن هەوە دێ ل سەر مەتالەکێ دیار بیت. دەمێ مێهڤانێ تە دەستێ خوە ددەتە ستێرا خوە، هەردوو کەسایەتیێن هەوە دێ هەردوو نیڤان کەنە ئێک. |

### Rooms 6 and 7, the plasma globe and the woven lights (2026-12-24)

| English | Sorani | Badini |
| --- | --- | --- |
| Your two colours meet inside the globe. When the needle passes 100, your message appears beneath the dial. | هەردوو ڕەنگەکەتان لەناو تۆپەکەدا بەیەک دەگەن. کاتێک میلەکە لە ١٠٠ تێدەپەڕێت، پەیامەکەت لەژێر پێوەرەکە دەردەکەوێت. | هەردوو ڕەنگێن هەوە د ناڤ تۆپێ دا دگەهنە ئێک. دەمێ میل ژ ١٠٠ دەرباز دبیت، پەیاما تە ل بن پیڤەری دیار دبیت. |
| Your word or date appears between the two lights. Leave it empty for your initials. | وشەکەت یان بەروارەکە لەنێوان دوو ڕووناکییەکە دەردەکەوێت. بەتاڵی بهێڵەرەوە بۆ پیتی یەکەمی ناوەکانتان. | پەیڤا تە یان بەروار دێ د ناڤبەرا هەردوو ڕوناهیان دا دیار بیت. ڤالا بهێلە بۆ پیتێن ئێکێ یێن ناڤێن هەوە. |
| Weave the lights | ڕووناکییەکان بچنن | ڕوناهیان ڤەهینن |
| Two lights, almost touching. | دوو ڕووناکی، نزیکن بەیەک بگەن. | دوو ڕوناهی، نێزیکن بگەهنە ئێک. |

### A button in every room (2026-12-25)

| English | Sorani | Badini |
| --- | --- | --- |
| Look up | سەیری سەرەوە بکەن | بەرێ خوە بدەنە سەری |
| Light the threads | داوەکان داگیرسێنن | داڤان هلکەن |

### Room 8, the love letter (2026-12-25)

| English | Sorani | Badini |
| --- | --- | --- |
| The brass lift | ئاسانسۆرە برۆنزییەکە | ئاسانسۆرا برۆنزی |
| Ride the lift | بە ئاسانسۆرەکە سەربکەون | ب ئاسانسۆرێ سەرکەڤن |
| Read it again | دووبارە بیخوێنەوە | دووبارە بخوینە |
| Your guest will open this letter at the writing desk. Include your greeting and signature. | میوانەکەت ئەم نامەیە لەسەر مێزی نووسین دەکاتەوە. سڵاو و واژۆکەشت بنووسە. | مێهڤانێ تە دێ ڤێ نامەیێ ل سەر مێزا نڤیسینێ ڤەکەت. سلاڤ و واژۆیا خوە ژی بنڤیسە. |

### Room 9, future memories (2026-12-25)

| English | Sorani | Badini |
| --- | --- | --- |
| Write at least one. Each caption opens its own curtain. Leave a caption blank to skip it. Add a photo to replace the miniature. | لانیکەم یەکێک بنووسە. هەر نووسینێک پەردەی خۆی هەیە. ئەوەی بەتاڵ بێت پیشان نادرێت. وێنەیەک زیاد بکە بۆ ئەوەی شوێنی دیمەنە بچووکەکە بگرێتەوە. | ب کێمی ئێکێ بنڤیسە. هەر نڤیسینەکێ پەردەیا خۆ هەیە. یا ڤالا ناهێتە نیشاندان. وێنەکی زێدە بکە دا جهێ دیمەنێ بچووک بگریت. |
| Add a photo | وێنەیەک زیاد بکە | وێنەکی زێدە بکە |
| Remove the photo | وێنەکە لاببە | وێنەی ژێ ببە |

### Room 10, the planetarium (2026-12-25)

| English | Sorani | Badini |
| --- | --- | --- |
| Lean back. The first star is yours. | پاڵ بدەنەوە. یەکەم ئەستێرە هی ئێوەیە. | پال بدەن. ستێرا ئێکێ یا هەوەیە. |
| See the whole sky | هەموو ئاسمان ببینە | هەمی عەسمانی ببینە |
| Back to our swans | گەڕانەوە بۆ قووەکانمان | زڤڕین بۆ قوویێن مە |
| Save our sky | ئاسمانەکەمان پاشەکەوت بکە | عەسمانێ مە پاشەکەفت بکە |
| Your date and dedication will appear below the swans. Leave the date blank to use your initials. | بەروارەکەتان و نووسینەکەت لەژێر قووەکاندا دەردەکەون. بەروارەکە بەتاڵ بهێڵەرەوە بۆ ئەوەی پیتی یەکەمی ناوەکانتان بەکاربێت. | بەروارێ هەوە و نڤیسینا تە ل بن قوویان دیار دبن. بەرواری ڤالا بهێلە دا پیتێن ئێکێ یێن ناڤێن هەوە بهێنە بکارئینان. |
| Wherever we go, the same sky. | بۆ هەر کوێ بچین، هەمان ئاسمان. | کیڤە بچین ژی، هەمان عەسمان. |

### Room 11, the garden (2026-12-25)

| English | Sorani | Badini |
| --- | --- | --- |
| Through the flowers, to the music. | بەناو گوڵەکاندا، بەرەو مۆسیقاکە. | د ناڤ گولان ڕا، بەرەڤ مۆزیکێ. |
| Stay a while | کەمێک بمێننەوە | پیچەکێ بمینن |
| The garden isn’t in a hurry. | باخچەکە پەلەی نییە. | باغچە یا ب لەز نینە. |
| One more hug | باوەشێکی دیکە | هەمبێزەکا دی |
| They’ll read this under the wisteria before the hug. Leave it blank to skip the message. | پێش باوەشەکە ئەمە لەژێر گوڵە شۆڕەکاندا دەخوێنرێتەوە. بەتاڵی بهێڵەرەوە بۆ ئەوەی نامەکە پیشان نەدرێت. | بەری هەمبێزێ ئەڤە ل بن گولێن شۆڕ دێ هێتە خواندن. ڤالا بهێلە دا پەیام نەهێتە نیشادان. |
| I’d take the long way home with you every time. | هەموو جارێک ڕێگا درێژەکەی ماڵەوە لەگەڵ تۆ هەڵدەبژێرم. | هەر جار دێ دگەل تە ڕێکا درێژتر یا مالێ هەلبژێرم. |

### Room 12, the dance hall (2026-12-25)

| English | Sorani | Badini |
| --- | --- | --- |
| They’ll see this room and dance when they take your hand. | کاتێک دەستت دەگرن، ئەم هۆڵە و ئەم سەمایە دەبینن. | دەمێ دەستێ تە دگرن، دێ ڤێ هۆلێ و ڤێ سەمایێ بینن. |

### Room 14, the last photograph, and the new passport (2026-12-25)

| English | Sorani | Badini |
| --- | --- | --- |
| They read this on the bridge, just before the photograph. | لەسەر پردەکە دەیخوێنێتەوە، ڕێک پێش وێنەکە. | ل سەر پرێ دخوینیت، ڕاست بەری وێنەی. |
| Passport | پاسپۆرت | پاسپۆرت |
| Museum Visas | ڤیزاکانی مۆزەخانە | ڤیزایێن مۆزەخانێ |
| All fourteen memories | هەر چواردە یادەوەرییەکە | هەر چاردە بیرهاتن |
| {n} of 14 memories | {n} لە ١٤ یادەوەری | {n} ژ ١٤ بیرهاتنان |
| Your passport | پاسپۆرتەکەت | پاسپۆرتا تە |
| Save the page of stamps | لاپەڕەی مۆرەکان پاشەکەوت بکە | لاپەرێ مۆران پاشەکەفت بکە |
| Save both pages | هەردوو لاپەڕەکە پاشەکەوت بکە | هەردوو لاپەران پاشەکەفت بکە |
| The passport’s colour | ڕەنگی پاسپۆرتەکە | ڕەنگێ پاسپۆرتێ |
| Jade | سەوز | کەسک |
| Night | شەو | شەڤ |

### The answers on the receipt (2026-12-25)

| English | Sorani | Badini |
| --- | --- | --- |
| {you} will see your answer. | {you} وەڵامەکەت دەبینێت. | {you} دێ بەرسڤا تە بینیت. |
| Your answer went to {you}. | وەڵامەکەت گەیشت بە {you}. | بەرسڤا تە گەهشتە {you}. |
| Your answer didn’t go through. Please try again. | وەڵامەکەت نەنێردرا. تکایە دووبارە هەوڵ بدەرەوە. | بەرسڤا تە نەهاتە هنارتن. هیڤیە جارەکا دی هەول بدە. |
| Carry on without sending | بەردەوامبە بێ ناردن | بەردەوام بە بێ هنارتن |
| They can answer Yes, No or Later. Every answer appears on your receipt page. | دەتوانێت بە بەڵێ، نەخێر یان دواتر وەڵام بداتەوە. هەموو وەڵامێک لە پەڕەی پسوولەکەتدا دەبینیت. | دشێت ب بەلێ، نەخێر یان پاشی بەرسڤێ بدەت. هەر بەرسڤەکێ دێ ل لاپەرێ پسوولا خۆ بینی. |
| Answers | وەڵامی پرسیار | بەرسڤێن پرسیارێ |
| Answers to your question | وەڵامەکانی پرسیارەکەت | بەرسڤێن پرسیارا تە |
| No answer yet. Each one appears here as soon as it’s given. | هێشتا وەڵام نییە. هەر وەڵامێک هەر کە درا لێرە دەردەکەوێت. | هێشتا چ بەرسڤ نینن. هەر بەرسڤەک هەر کو هاتە دان دێ ل ڤێرە دیار بیت. |
| Someone may answer more than once. Every answer is listed, newest first. | لەوانەیە کەسێک زیاتر لە جارێک وەڵام بداتەوە. هەموو وەڵامەکان لێرەن، نوێترینیان یەکەم. | دبیت کەسەک پتر ژ جارەکێ بەرسڤێ بدەت. هەمی بەرسڤ ل ڤێرە نە، یا نوی ل دەستپێکێ. |
| Yes | بەڵێ | بەلێ |
| No | نەخێر | نەخێر |
| Later | دواتر | پاشی |
| In designs that ask your guest a question: their answer and its time, shown to you on your receipt page and deleted with the guest replies. | لەو دیزاینانەدا کە پرسیارێک لە میوانەکەت دەکەن: وەڵامەکەی و کاتەکەی، لە پەڕەی پسوولەکەتدا پیشانت دەدرێن و لەگەڵ وەڵامی میوانەکاندا دەسڕدرێنەوە. | د وان دیزاینان دا یێن پرسیارەکێ ژ مێڤانێ تە دکەن: بەرسڤا وی و دەمێ وێ، ل لاپەرێ پسوولا تە بۆ تە دهێنە نیشادان و دگەل بەرسڤێن مێڤانان دهێنە ژێبرن. |

### Room 8, the letter read on its own paper (2026-12-26)

| English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| Next page | لاپەڕەی دواتر | لاپەرێ دی |
| Previous page | لاپەڕەی پێشوو | لاپەرێ بەری |

### The entrance: the ticket at the museum's doors (2026-12-26)

| English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| Museum for Two | مۆزەخانەیەک بۆ دوو کەس | مۆزەخانەیەک بۆ دوو کەسان |
| The museum’s doors | دەرگاکانی مۆزەخانەکە | دەرگەهێن مۆزەخانێ |
| ADMITTED | پێشوازی کرا | هاتە وەرگرتن |
| Any day you like | هەر ڕۆژێک | هەر ڕۆژەکێ |
| Your ticket will be here when you’re ready. | بلیتەکەت لێرە دەبێت کاتێک ئامادە بوویت. | بلیتا تە دێ ل ڤێرێ بیت دەمێ تو بەرهەڤ بی. |
| Open my ticket | بلیتەکەم بکەرەوە | بلیتا من ڤەکە |
| ADMIT | چوونەژوور | چوونەژوور |
| TWO | بۆ دووان | بۆ دووان |
| Wait… | چاوەڕێ بە… | راوەستە… |
| Seriously? | بەڕاستی؟ | ب ڕاستی؟ |
| Catch me! | من خێراترم! | ئەز لەزترم! |
| Duck! | سەرت! | سەرێ تە! |
| Please? | تکایە؟ | هیڤیە؟ |
| Oh, come on! | ئەی خوایە! | ئەی خودێ! |
| Not again! | دیسان؟! | دیسان؟! |
| I need you! | پێویستم پێتە! | من پێدڤی ب تە هەیە! |
| My hair! | قژم! | پرچا من! |
| Over here! | لێرەم! | ئەز ل ڤێرێمە! |
| One date? | یەک ژوان؟ | ب تنێ ژڤانەک؟ |
| I give up… | وازم هێنا… | من هێلا… |
| Will you come to the museum with me? (example) | لەگەڵم دێیت بۆ مۆزەخانە؟ | دێ دگەل من هێیە مۆزەخانێ؟ |
| Your guest opens this ticket first, at the museum’s doors. You stand there and ask. | میوانەکەت سەرەتا ئەم بلیتە دەکاتەوە، لەبەر دەرگاکانی مۆزەخانەکە. تۆ لەوێ وەستاویت و دەپرسیت. | مێهڤانێ تە ئێکەم جار ڤێ بلیتێ ڤەدکەت، ل بەر دەرگەهێن مۆزەخانێ. تو ل وێرێ ڕاوەستیایی و پسیار دکەی. |

### Coming back to a visit (2026-12-26)

| English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| Welcome back. Your visit is just as you left it. | بەخێربێیتەوە. سەردانەکەت وەک خۆی ماوە. | ب خێر بێیەڤە. سەرەدانا تە وەکی خۆ مایە. |
| Start from the first room | لە ژووری یەکەمەوە دەستپێبکە | ژ ژوورا ئێکێ دەستپێبکە |

### The new clothes, hair and mirror (2026-12-26)

| English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| Kurdish suit | جلی کوردی | جلکێن کوردی |
| Sweater | بلوز | بلوز |
| Kurdish gown | کراسی کوردی | کراسێ کوردی |
| Evening dress | کراسی ئێوارە | کراسێ ئێڤاری |
| Low bun | گرێدراو لە پشتەوە | گرێدای ل پشتێ |
| Long beard | ڕیشی درێژ | ڕهێن درێژ |
| Hair colour | ڕەنگی قژ | ڕەنگێ پرچێ |
| Espresso · Black · Chestnut · Honey · Silver | قاوەیی تۆخ · ڕەش · شابەڕوویی · هەنگوینی · زیوی | قەهوەییێ تاری · ڕەش · شاهبەڕوویی · هنگڤینی · زیڤی |
| The two of you, live | هەردووکتان ئێستا | هەردووک نوکە |
| Both · Outfit · Face | هەردووک · جلەکان · ڕوو | هەردووک · جلک · ڕوی |
| Turn | بیسووڕێنە | بزڤڕینە |
| Drag to turn them. | ڕایبکێشە بۆ ئەوەی بیانسووڕێنیت. | ڕابکێشە دا بزڤڕینی. |

## Batch 111 — Customer view (the owner's look at a design before it is on sale) — ✅ AUTO-APPROVED (2026-12-26, owner checks in Admin → Translations)

| English | Sorani | Badini |
| --- | --- | --- |
| Customer view: «{name}» as your customers will see it, even before it is on sale. Only you see this; paying makes a test order. | بینینی کڕیار: «{name}» وەک ئەوەی کڕیارەکانت دەیبینن، تەنانەت پێش ئەوەی بخرێتە فرۆشتن. تەنها تۆ ئەمە دەبینیت؛ پارەدان داواکارییەکی تاقیکاری دروست دەکات. | دیتنا کڕیاری: «{name}» وەکی کڕیارێن تە دێ بینن، هەتا بەری بکەڤیتە فرۆتنێ. بتنێ تو ڤێ دبینی؛ پارەدان داخوازەکا تاقیکرنێ چێدکەت. |
| Back to Admin | گەڕانەوە بۆ بەڕێوەبردن | زڤڕین بۆ ڕێڤەبرنێ |
| Leave customer view | دەرچوون لە بینینی کڕیار | دەرکەفتن ژ دیتنا کڕیاری |

## Batch 112 — Christmas Museum for Two — ✅ AUTO-APPROVED (2026-12-28, owner checks in Admin → Translations)

| English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| Christmas Museum for Two | مۆزەخانەی کریسمس بۆ دوو کەس | مۆزەخانەیا کریسمسێ بۆ دوو کەسان |
| The Christmas garden | باخچەی کریسمس | باغچەیێ کریسمسێ |
| Light the trees | دارەکان ڕووناک بکەنەوە | داران ڕوون بکەن |
| Two trees are waiting for you, still dark. | دوو دار چاوەڕێتانن، هێشتا تاریکن. | دوو دار ل هیڤیا هەوە نە، هێشتا تاری نە. |
| Christmas for two | کریسمسێک بۆ دوو کەس | کریسمسەک بۆ دوو کەسان |
| You find your own constellation, then light the Christmas trees and hug between them. | کۆمەڵە ئەستێرەی خۆتان دەدۆزنەوە، پاشان دارەکانی کریسمس ڕووناک دەکەنەوە و لەنێوانیاندا یەکتر لە باوەش دەگرن. | هوین کۆما ستێرێن خوە دبینن، پاشی دارێن کریسمسێ ڕوون دکەن و د ناڤبەرا وان دا ئێکدوو هەمبێز دکەن. |
| They’ll read this once the Christmas trees are lit, just before the hug. | دوای ڕووناکبوونەوەی دارەکانی کریسمس، پێش باوەشەکە، ئەمە دەخوێنرێتەوە. | پشتی دارێن کریسمسێ ڕوون دبن، بەری هەمبێزێ، ئەڤە دێ هێتە خواندن. |


## Batch 113 — Privacy policy: advertising (Meta and TikTok pixels; a DRAFT the owner publishes) — ✅ AUTO-APPROVED (2026-12-29, owner checks in Admin → Legal policies)

| English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| On the website's public pages only, we also use advertising cookies from Meta (Facebook and Instagram) and TikTok, as explained below. | تەنها لە پەڕە گشتییەکانی ماڵپەرەکەدا، کووکیزی ڕیکلامی مێتا (فەیسبووک و ئینستاگرام) و تیکتۆکیش بەکاردەهێنین، وەک لە خوارەوە ڕوونکراوەتەوە. | بتنێ ل سەر لاپەرێن گشتی یێن مالپەری، ئەم کووکیزێن ڕیکلامێ یێن مێتا (فەیسبووک و ئینستاگرام) و تیکتۆکێ ژی بکار دئینین، وەکی ل خوارێ هاتییە ڕوونکرن. |
| ## Advertising | ## ڕیکلام | ## ڕیکلام |
| To measure our ads, the website's public pages (home, designs, the order form) tell Meta (Facebook and Instagram) and TikTok when a page is visited, which design is viewed and when an order is started, and your receipt tells them once that an order was paid, with its amount in Iraqi dinars. | بۆ پێوانەکردنی ڕیکلامەکانمان، پەڕە گشتییەکانی ماڵپەرەکە (سەرەکی، دیزاینەکان، فۆرمی داواکاری) بە مێتا (فەیسبووک و ئینستاگرام) و تیکتۆک ڕادەگەیەنن کە پەڕەیەک سەردان کراوە، کام دیزاین بینراوە و کەی داواکارییەک دەستی پێکردووە، و پەڕەی پسوولەکەت یەک جار پێیان ڕادەگەیەنێت کە پارەی داواکارییەکە دراوە، لەگەڵ بڕەکەی بە دیناری عێراقی. | بۆ پیڤانا ڕیکلامێن مە، لاپەرێن گشتی یێن مالپەری (سەرەکی، دیزاین، فۆرما داخوازیێ) ب مێتا (فەیسبووک و ئینستاگرام) و تیکتۆکێ ددەنە زانین کو لاپەرەک هاتییە سەرەدانکرن، کیژ دیزاین هاتییە دیتن و کەنگی داخوازیەک دەست پێکرییە، و لاپەرێ پسوولا تە جارەکێ ب وان ددەتە زانین کو پارەیێ داخوازیێ هاتییە دان، دگەل بڕێ وێ ب دینارێ عێراقی. |
| They receive no names, phone numbers, email addresses, invitation details or private links, and nothing is sent from the invitations guests open. | هیچ ناو، ژمارەی تەلەفۆن، ئیمەیڵ، وردەکاری بانگهێشتنامە یان بەستەری تایبەتییان پێناگات، و هیچ شتێک لەو بانگهێشتنامانەوە نانێردرێت کە میوانەکان دەیانکەنەوە. | چ ناڤ، ژمارێن تەلەفۆنێ، ئیمەیل، هوورگلیێن داخوازنامێ یان لینکێن تایبەت ناگەهنە وان، و چ تشت ژ وان داخوازنامان ناهێتە هنارتن یێن مێڤان ڤەدکەن. |
| Meta and TikTok may use their own cookies and the device information they receive to measure and show ads, under their own privacy policies. You can block these cookies in your browser or in your Facebook, Instagram and TikTok ad settings; the website works the same without them. | لەوانەیە مێتا و تیکتۆک کووکیزی خۆیان و ئەو زانیارییانەی ئامێرەکە کە پێیان دەگات بۆ پێوانەکردن و پیشاندانی ڕیکلام بەکاربهێنن، بەپێی سیاسەتی تایبەتمەندی خۆیان. دەتوانیت ئەم کووکیزانە لە وێبگەڕەکەتدا یان لە ڕێکخستنەکانی ڕیکلامی فەیسبووک و ئینستاگرام و تیکتۆکدا ڕابگریت؛ ماڵپەرەکە بەبێ ئەوانیش هەر بە هەمان شێوە کار دەکات. | بەلکی مێتا و تیکتۆک کووکیزێن خۆ و وان زانیاریێن ئامیری یێن دگەهنە وان بۆ پیڤان و نیشاندانا ڕیکلامان بکار بینن، ل دویڤ سیاسەتێن تایبەتمەندیێ یێن خۆ. تو دشێی ڤان کووکیزان د وێبگەڕێ خۆ دا یان د ڕێکخستنێن ڕیکلامێ یێن فەیسبووک و ئینستاگرام و تیکتۆکێ دا ڕابگری؛ مالپەر بێی وان ژی هەر ب هەمان شێوە کار دکەت. |

## Batch 114 — The museums: language and music — ✅ AUTO-APPROVED (2026-12-31, owner checks in Admin → Translations)

| English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| Language | زمان | زمان |
| Play the music | مۆسیقاکە لێبدە | مۆسیقایێ لێبدە |
| Stop the music | مۆسیقاکە بوەستێنە | مۆسیقایێ ڕاوەستینە |

## Batch 115 — The museums: the names under the statue — ✅ AUTO-APPROVED (2026-12-31, owner checks in Admin → Translations)

| English | Sorani (ckb) | Badini (bdn) |
| --- | --- | --- |
| Names on the stand | ناوەکان لەسەر بنکەکە | ناڤ ل سەر بنی |
| A line of their own above your words. Leave it empty to show only the words. | دێڕێکی تایبەت لەسەرووی نووسینەکەت. بەتاڵی بهێڵەرەوە بۆ ئەوەی تەنها نووسینەکە دەربکەوێت. | ڕێزەکا تایبەت ل سەر نڤیسینا تە. ڤالا بهێلە دا بتنێ نڤیسین دیار ببیت. |
| Aram & Noor (example) | ئارام و نوور | ئارام و نوور |

## Batch 116 — Museum for Two between friends: the first question and the doors — ✅ AUTO-APPROVED (2027-01-02, draft v7)

| # | Key | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|
| 1 | `forWhom.title` | Who is this museum for? | ئەم مۆزەخانەیە بۆ کێیە؟ | ئەڤ مۆزەخانەیە بۆ کێ یە؟ |
| 2 | `forWhom.sub` | Choose first. The rooms, the words and the ending change with it. | سەرەتا هەڵیبژێرە. ژوورەکان و وشەکان و کۆتاییەکە بەپێی هەڵبژاردنەکەت دەگۆڕێن. | ل دەستپێکێ هەلبژێرە. ژوور و پەیڤ و دووماهیک ل دویڤ هەلبژارتنا تە دهێنە گوهۆڕین. |
| 3 | `forWhom.couples` | Couples | بۆ هاوسەران | بۆ هەڤژینان |
| 4 | `forWhom.couplesSub` | For the one you love | بۆ ئەو کەسەی خۆشت دەوێت | بۆ وی کەسێ تو حەز ژێ دکەی |
| 5 | `forWhom.friends` | Friends | بۆ هاوڕێیان | بۆ هەڤالان |
| 6 | `forWhom.friendsSub` | For your best friend | بۆ نزیکترین هاوڕێت | بۆ نێزیکترین هەڤالێ تە |
| 7 | `forWhom.change` | Change | گۆڕین | گوهۆڕین |
| 8 | `mode (label)` | Who it is for | بۆ کێیە | بۆ کێ یە |
| 9 | `occasion` | A day out for two | گەشتێک بۆ دوو کەس | گەشتەک بۆ دوو کەسان |
| 10 | `admission` | Just for you two | تەنها بۆ ئێوە | بتنێ بۆ هەوە |
| 11 | `name` | Friends Pass | بلیتی هاوڕێیان | بلیتا هەڤالان |
| 12 | `yes` | Let’s go in | دەی با بچینە ژوورەوە | دا بچینە ژوور |
| 13 | `pleas.1` | Why not? | بۆ نا؟ | بۆچی نە؟ |
| 14 | `pleas.2` | Not even me? | تەنانەت منیش؟ | هەتا ئەز ژی؟ |
| 15 | `pleas.3` | Think about it | بیری لێ بکەرەوە | هزرا خوە تێدا بکە |
| 16 | `pleas.4` | I’ll be upset! | تووڕە دەبم ها! | دێ سل بم ها! |
| 17 | `pleas.5` | Last chance | دوا دەرفەت | دووماهیک دەرفەت |
| 18 | `pleas.6` | Still here? | هێشتا لێرەیت؟ | هێشتا تو ل ڤێرێی؟ |
| 19 | `line (start)` | Are we going in, or staying at the door? | بچینە ژوورەوە یان لەبەر دەرگاکە بمێنینەوە؟ | دێ چینە ژوور یان دێ ل بەر دەرگەهی مینین؟ |
| 20 | `stops.1.action` | Say hello | با سڵاو لە یەکتر بکەین | دا سلاڤێ ل ئێکدوو بکەین |

## Batch 117 — Museum for Two between friends: the rooms, the form and the keepsakes — ✅ AUTO-APPROVED (2027-01-02, draft v7)

| # | Key | English | Sorani (ckb) | Badini (bdn) |
|---|---|---|---|---|
| 1 | `meter` | The friendship meter | پێوەری هاوڕێیەتی | پیڤەرێ هەڤالینیێ |
| 2 | `holdText` | Hold on for two seconds, and don’t let go of each other. | دوو چرکە پەنجەت لەسەر تۆپەکە ڕابگرە. | دوو چرکان تبلا خوە ل سەر تۆپێ بگرە. |
| 3 | `hold` | Hold the globe | تۆپەکە ڕابگرە | تۆپێ بگرە |
| 4 | `avatars` | Two matching pictures, one for each of you | دوو وێنەی هاوشێوە، یەک بۆ هەریەکەتان | دو وێنەیێن وەکهەڤ، ئێک بۆ هەر ئێکێ |
| 5 | `saveAvatar` | Save {name}’s picture | وێنەی {name} پاشەکەوت بکە | وێنێ {name} پاشەکەفت بکە |
| 6 | `titles.life` | Friends for life | هاوڕێی تەمەن | هەڤالێ ژیێ |
| 7 | `titles.crime` | Partners in crime | هاوبەشی تاوان | شریکێ تاوانان |
| 8 | `gifts.duck` | The little duck | مراوییە بچووکەکە | وەردەکا بچووک |
| 9 | `gifts.cup` | A cup with your name | کوپێک بە ناوی تۆ | کوپەک ب ناڤێ تە |
| 10 | `gifts.bracelets` | Friendship bracelets | بازنەکانی هاوڕێیەتی | بازنێن هەڤالینیێ |
| 11 | `gifts.pizza` | Our pizza | پیتزاکەمان | پیتزایا مە |
| 12 | `gifts.teddy` | A teddy with your name | ورچێک بە ناوی تۆ | هرچەک ب ناڤێ تە |
| 13 | `dances.freestyle` | Freestyle | سەمای ئازاد | سەمایا ئازاد |
| 14 | `friends.bow` | The knights raise their swords to your friendship. | سوارچاکەکان شمشێرەکانیان بۆ هاوڕێیەتیتان بەرز دەکەنەوە. | سوارچاک شیرێن خوە بۆ هەڤالینیا هەوە بلند دکەن. |
| 15 | `friends.wisteria` | Nobody’s watching | کەس سەیرمان ناکات | کەس بەرێ خوە نادەتە مە |
| 16 | `friends.hug` | Our secret handshake | سڵاوە نهێنییەکەمان | سلاڤا مە یا نهێنی |
| 17 | `friends.ourSwans` | Back to our ducks | گەڕانەوە بۆ مراوییەکانمان | زڤڕین بۆ مراویێن مە |
| 18 | `friends.stayAwhile` | Nobody else knows it | کەسی دیکە نایزانێت | کەسێ دی پێ نزانیت |
| 19 | `friends.hugAgain` | Do it again | دووبارەی بکەینەوە | دا دووبارە بکەین |
| 20 | `friends.memory` | Plan {i} of {n} | پلانی {i} لە {n} | پلانا {i} ژ {n} |
| 21 | `friends.dreams.1` | Our place | شوێنی خۆمان | جهێ مە |
| 22 | `friends.dreams.3` | An adventure | سەرکێشییەک | سەرکێشیەک |
| 23 | `friends.nextDream` | Next plan | پلانی دواتر | پلانا دی |
| 24 | `friends.stops.3.title` | The marble friends | هاوڕێ مەڕمەڕەکان | هەڤالێن مەڕمەڕی |
| 25 | `friends.stops.6.cue` | Let’s see how strong this friendship is. | با بزانین ئەم هاوڕێیەتییە چەند بەهێزە. | دا بزانین ئەڤ هەڤالینیە چەند ب هێزە. |
| 26 | `friends.stops.7.title` | The hall of lights | هۆڵی ڕووناکییەکان | هۆلا ڕوناهیان |
| 27 | `friends.stops.8.title` | The letter | نامەکە | نامە |
| 28 | `friends.stops.9.title` | Our next adventures | سەرکێشییەکانی داهاتوومان | سەرکێشیێن مە یێن داهاتی |
| 29 | `friends.stops.9.action` | Lift the first curtain | یەکەم پەردە لابدە | پەردەیا ئێکێ ڕاکە |
| 30 | `friends.stops.9.cue` | The trips and the trouble still to come. | گەشت و بەسەرهاتەکانی داهاتوو. | گەشت و سەرهاتیێن داهاتی. |
| 31 | `friends.stops.11.title` | The secret garden | باخچە نهێنییەکە | باغچێ نهێنی |
| 32 | `friends.stops.14.stamp` | High five | دەست لێکدان | دەست لێکدان |
| 33 | `friends.giant.stops.4.title` | The giant’s hall | هۆڵی زەبەلاحەکە | هۆلا زەبەلاحی |
| 34 | `friends.giant.stops.4.cue` | Somebody very big is waiting for you. | کەسێکی زۆر گەورە چاوەڕێتانە. | ئێکێ گەلەک مەزن ل هیڤیا هەوەیە. |
| 35 | `friends.giant.stops.4.path` | Gold tracks lead through the tunnel. | شوێنپێی زێڕین بە تونێلەکەدا دەڕوات. | شوینپێیێن زێڕین د تونێلێ ڕا دچن. |
| 36 | `guide.friends.steps.2.sub` | These two walk through the museum side by side. Dress each one the way you like. | ئەم دووانە شان بە شانی یەک بە مۆزەخانەکەدا دەگەڕێن. هەریەکەیان بەو شێوەیە بڕازێنەرەوە کە حەزت لێیەتی. | ئەڤ هەردووە مل ب مل د مۆزەخانێ دا دگەڕن. هەر ئێکی وەکی تە دڤێت بخەملینە. |
| 37 | `guide.friends.steps.5.name` | The giant | زەبەلاحەکە | زەبەلاح |
| 38 | `guide.friends.steps.5.sub` | Pick who is waiting for you both, then what it says under your names. | هەڵبژێرە کێ چاوەڕێتانە، پاشان لەژێر ناوەکانتاندا چی دەڵێت. | هەلبژێرە کی ل هیڤیا هەوەیە، پاشی ل بن ناڤێن هەوە چ دبێژیت. |
| 39 | `guide.friends.steps.6.sub` | Three rooms share these: a knight’s shield, a friendship meter and a room of lights. | سێ ژوور ئەمانە بەکاردەهێنن: قەڵغانی سوارچاکێک، پێوەری هاوڕێیەتی و ژوورێکی ڕووناکی. | سێ ژوور ڤان ب کار دئینن: مەتالێ سوارچاکەکی، پیڤەرێ هەڤالینیێ و ژوورەکا ڕوناهیان. |
| 40 | `guide.friends.steps.8.name` | Your next adventures | سەرکێشییەکانی داهاتووتان | سەرکێشیێن هەوە یێن داهاتی |
| 41 | `guide.friends.steps.8.sub` | Up to three things you want to do together. Each hides behind its own curtain. | تا سێ شت کە دەتانەوێت پێکەوە بیکەن. هەریەکەیان لە پشت پەردەی خۆیەتی. | هەتا سێ تشتان یێن هەوە دڤێت پێکڤە بکەن. هەر ئێک ل پشت پەردەیا خوەیە. |
| 42 | `guide.friends.steps.9.sub` | You find two ducks in the stars, then do your secret handshake in the garden. | دوو مراوی لە ئەستێرەکاندا دەدۆزنەوە، پاشان سڵاوە نهێنییەکەتان لە باخچەکەدا دەکەن. | هوین دو وەردەکان د ستێران دا دبینن، پاشی سلاڤا خوە یا نهێنی ل باغچەی دکەن. |
| 43 | `guide.friends.steps.12.sub` | A high five, a wave, and one last picture of you two with the gift. Your guest can save it. | دەست لێدانێک، دەستڕاوەشاندنێک و دوا وێنەی ئێوەی دووان لەگەڵ دیارییەکە. میوانەکەت دەتوانێت پاشەکەوتی بکات. | دەست لێدانەک، دەست هەژاندنەک و دووماهیک وێنێ هەوە هەردووکان دگەل دیاریێ. مێهڤانێ تە دشێت پاشەکەفت بکەت. |
| 44 | `guide.friends.writeDream` | Write at least one plan | لانیکەم یەک پلان بنووسە | ب کێمی پلانەکێ بنڤیسە |
| 45 | `guide.friends.dateHelp` | Shown in room 4 and in the night sky. | لە ژووری ٤ و لە ئاسمانی شەودا دەردەکەوێت. | ل ژوورا ٤ و د ئەسمانێ شەڤێ دا دیار دبیت. |
| 46 | `guide.friends.photoHelp` | This photo will become a painting in the museum. | ئەم وێنەیە دەبێتە تابلۆیەک لە مۆزەخانەکەدا. | ئەڤ وێنە دێ بیتە تابلۆیەک د مۆزەخانێ دا. |
| 47 | `guide.friends.poses.back` | Back to back | پشت لە پشت | پشت ب پشت |
| 48 | `guide.friends.poses.heroes` | Superheroes | پاڵەوانە سەرسوڕهێنەرەکان | قەهرەمانێن مەزن |
| 49 | `guide.friends.onPlate` | On the plaque | لەسەر تابلۆکە | ل سەر تابلۆیێ |
| 50 | `guide.friends.shieldViews.2` | Meter | پێوەر | پیڤەر |
| 51 | `guide.friends.shieldNote` | Your initials will appear on a shield. When your guest touches their star, the knights raise their swords to you. | پیتی یەکەمی هەردوو ناوەکە لەسەر قەڵغانێک دەردەکەون. کاتێک میوانەکەت دەست لە ئەستێرەکەی دەدات، سوارچاکەکان شمشێرەکانیان بۆتان بەرز دەکەنەوە. | پیتا ئێکێ یا هەردوو ناڤان ل سەر مەتالەکی دیار دبیت. دەمێ مێهڤانێ تە دەستێ خوە ددەتە ستێرا خوە، سوارچاک شیرێن خوە بۆ هەوە بلند دکەن. |
| 52 | `guide.friends.lightsHelp` | One is yours, one is theirs. They fill the meter and lead you into the next room. | یەکێکیان هی تۆیە و یەکێکیان هی میوانەکەت. پێوەرەکە پڕ دەکەن و بەرەو ژووری داهاتووتان دەبەن. | ئێک یا تەیە و ئێک یا مێهڤانێ تەیە. پیڤەری تژی دکەن و هەوە بەر ب ژوورا بهێت ڤە دبەن. |
| 53 | `guide.friends.wordHelp` | Your word or date appears with the lights. Leave it empty for your initials. | وشەکەت یان بەروارەکەت لەگەڵ ڕووناکییەکاندا دەردەکەوێت. بەتاڵی بهێڵەرەوە بۆ پیتی یەکەمی ناوەکانتان. | پەیڤا تە یان بەروارێ تە دگەل ڕوناهیان دیار دبیت. ڤالا بهێلە بۆ پیتا ئێکێ یا ناڤێن هەوە. |
| 54 | `guide.friends.glowHelp` | Your guest holds the globe until the friendship meter is full, then this appears. | میوانەکەت تۆپەکە دەگرێت تا پێوەری هاوڕێیەتی پڕ دەبێت، پاشان ئەمە دەردەکەوێت. | مێهڤانێ تە تۆپێ دگریت هەتا پیڤەرێ هەڤالینیێ تژی دبیت، پاشی ئەڤە دیار دبیت. |
| 55 | `guide.friends.letterHelp` | This is how your letter looks when it is opened. Include your greeting and signature. | نامەکەت کاتێک دەکرێتەوە بەم شێوەیە دەردەکەوێت. سڵاو و واژۆکەشت بنووسە. | نامەیا تە دەمێ ڤەدبیت هۆسا دیار دبیت. سلاڤ و ئیمزایا خوە ژی بنڤیسە. |
| 56 | `guide.friends.letterStart` | My friend, | هاوڕێکەم، | هەڤالێ من، |
| 57 | `guide.friends.skyHelp` | Your date and dedication will appear below the two ducks. Leave the date blank to use your initials. | بەروارەکەتان و پێشکەشکردنەکەت لەژێر دوو مراوییەکەدا دەردەکەون. بەروارەکە بەتاڵ بهێڵەرەوە بۆ پیتی یەکەمی ناوەکانتان. | بەروارێ هەوە و پێشکەشکرنا تە ل بن هەردوو وەردەکان دیار دبن. بەرواری ڤالا بهێلە بۆ پیتا ئێکێ یا ناڤێن هەوە. |
| 58 | `guide.friends.gardenHelp` | They’ll read this under the wisteria before your secret handshake. Leave it blank to skip the message. | پێش سڵاوە نهێنییەکەتان ئەمە لەژێر گوڵە شۆڕەکاندا دەخوێنرێتەوە. بەتاڵی بهێڵەرەوە بۆ ئەوەی نامەکە پیشان نەدرێت. | بەری سلاڤا هەوە یا نهێنی ئەڤە ل بن گولان دهێتە خواندن. ڤالا بهێلە دا نامە دیار نەبیت. |
| 59 | `guide.friends.danceHelp` | The curtain opens and you both dance this. The hall takes its colours. | پەردەکە دەکرێتەوە و هەردووکتان ئەم سەمایە دەکەن. هۆڵەکە ڕەنگەکانی وەردەگرێت. | پەردە ڤەدبیت و هوین هەردوو ڤێ سەمایێ دکەن. هۆل ڕەنگێن وێ وەردگریت. |
| 60 | `guide.friends.giant` | Who is waiting in room 4? | کێ لە ژووری ٤ چاوەڕێتانە؟ | کی ل ژوورا ٤ ل هیڤیا هەوەیە؟ |
| 61 | `guide.friends.giants.dinosaur` | T. rex | تی-ڕێکس | تی-ڕێکس |
| 62 | `guide.friends.giants.duck` | Giant duck | مراوییەکی زەبەلاح | وەردەکەکا زەبەلاح |
| 63 | `guide.friends.giants.capybara` | Giant capybara | کاپیبارایەکی زەبەلاح | کاپیبارایەکا زەبەلاح |
| 64 | `guide.friends.giants.penguin` | Giant penguin | پەنگوینێکی زەبەلاح | پەنگوینەکێ زەبەلاح |
| 65 | `guide.friends.shape` | What should the lights draw? | ڕووناکییەکان چی بکێشن؟ | ڕوناهی چ بکێشن؟ |
| 66 | `guide.friends.shapes.star` | A star | ئەستێرە | ستێر |
| 67 | `guide.friends.shapes.infinity` | Infinity | بێکۆتایی | بێ دووماهی |
| 68 | `guide.friends.paper` | The envelope | زەرفەکە | زەرف |
| 69 | `guide.friends.papers.airmail` | Airmail | پۆستی ئاسمانی | پۆستا ئەسمانی |
| 70 | `guide.friends.papers.classic` | Classic | کلاسیک | کلاسیک |
| 71 | `guide.friends.passport` | Your title on the passport | نازناوتان لەسەر پاسپۆرتەکە | ناسناڤێ هەوە ل سەر پاسپۆرتی |
| 72 | `guide.friends.passportHelp` | At the end they can save a friendship passport with both your characters, your names and this title. | لە کۆتاییدا دەتوانێت پاسپۆرتێکی هاوڕێیەتی پاشەکەوت بکات، بە کارەکتەرەکانتان و ناوەکانتان و ئەم نازناوەوە. | ل دووماهیکێ دشێت پاسپۆرتەکا هەڤالینیێ پاشەکەفت بکەت، ب کارەکتەر و ناڤێن هەوە و ڤی ناسناڤی. |
| 73 | `guide.friends.shake` | Your handshake | تەوقەکردنتان | دەستدانا هەوە |
| 74 | `guide.friends.shakeHelp` | This is how you greet each other in the first room. | لە یەکەم ژووردا بەم شێوەیە سڵاو لە یەکتر دەکەن. | د ژوورا ئێکێ دا هوین ب ڤی ڕەنگی سلاڤێ ل ئێک دکەن. |
| 75 | `guide.friends.shakes.spark` | Fist bump | مشت لە مشت | مست ل مستێ |
| 76 | `guide.friends.shakes.switchback` | High and low | سەرەوە و خوارەوە | سەر و بن |
| 77 | `guide.friends.shakes.orbit` | Spin and jump | سووڕانەوە و بازدان | زڤڕین و بازدان |
| 78 | `guide.friends.jokeHelp` | They’ll see this when they tap the animal. | کاتێک دەست لە ئاژەڵەکە دەدەن ئەمە دەردەکەوێت. | دەمێ هوین دەستێ خوە ددەنە گیانەوەری ئەڤە دیار دبیت. |
| 79 | `label.giant` | The giant of room 4 | زەبەلاحەکەی ژووری ٤ | زەبەلاحێ ژوورا ٤ |
| 80 | `label.shape` | What the lights draw | شێوەی ڕووناکییەکان | شێوێ ڕوناهیان |
| 81 | `label.paper` | The letter’s paper | کاغەزی نامەکە | کاغەزا نامەیێ |
| 82 | `label.shake` | The handshake of room 1 | تەوقەکردنەکەی ژووری ١ | دەستدانا ژوورا ١ |
| 83 | `label.title` | The title on the passport | نازناوی سەر پاسپۆرتەکە | ناسناڤێ سەر پاسپۆرتی |
| 84 | `start.joke` | Who said “five minutes, I’m on my way”? I’ve been waiting for two hours! | کێ وتی پێنج خولەک و دەگەم؟ دوو کاتژمێرە چاوەڕێم! | کێ گۆت پێنج خولەک و دێ گەهم؟ دوو دەمژمێرە ئەز ل هیڤیێمە! |
| 85 | `start.letter` | My friend,<br>If this museum kept every laugh we’ve had, it would need a hundred more rooms.<br>Thank you for always being there. Here’s to the next adventure. | هاوڕێکەم،<br>ئەگەر ئەم مۆزەخانەیە هەموو پێکەنینەکانمانی هەڵبگرتایە، سەد ژووری دیکەی پێویست دەبوو.<br>سوپاس کە هەمیشە لێرەیت. تا سەرکێشییەکی دیکە. | هەڤالێ من،<br>ئەگەر ڤێ مۆزەخانێ هەمی کەنیێن مە پاراستبان، سەد ژوورێن دی پێدڤی دبوون.<br>سوپاس کو تو هەردەم یێ ل وێرێی. هەتا سەرکێشیەکا دی. |
| 86 | `start.dreamHome` | A house where we all end up every Thursday | ماڵێک کە هەموو پێنجشەممەیەک تێیدا کۆببینەوە | خانیەک کو هەر پێنجشەمبی لێ کۆم ببین |
| 87 | `start.dreamJourney` | A road trip to the sea, with no plan at all | گەشتێک بۆ دەریا، بەبێ هیچ پلانێک | گەشتەک بۆ دەریایێ، بێ چ پلان |
| 88 | `start.dreamCompanion` | A dog who comes along on every adventure | سەگێک کە لە هەموو سەرکێشییەکدا لەگەڵمان بێت | سەیەک کو د هەمی سەرکێشیان دا دگەل مە بیت |
| 89 | `start.garden` | Getting lost is better with you. | تەنانەت ونبوونیش لەگەڵ تۆ خۆشترە. | خۆ بەرزەبوون ژی دگەل تە خۆشترە. |
| 90 | `start.closing` | The best stories are the ones we haven’t lived yet! | خۆشترین بەسەرهات ئەوانەن کە هێشتا نەمانژیاون! | خۆشترین سەرهاتی ئەون یێن مە هێشتا نەژیاین! |
| 91 | `start.question` | Same again next week? | هەفتەی داهاتوو دووبارەی بکەینەوە؟ | حەفتیا بهێت دووبارە بکەین؟ |
| 92 | `start.glow` | This friendship broke the meter! | هاوڕێیەتیتان لە پێوەر دەرچوو! | هەڤالینیا هەوە پیڤەر شکاند! |
| 93 | `joke.1` | I’ve witnessed everything you two get up to, but nobody will believe me. | من شایەتی هەموو بەسەرهاتەکانتانم، بەڵام کەس باوەڕم پێ ناکات. | ئەز شاهدێ هەمی سەرهاتیێن هەوەمە، بەلێ کەس باوەر ژ من ناکەت. |
| 94 | `joke.2` | If you get lost in the museum, I’m the biggest landmark here. | ئەگەر لە مۆزەخانەکەدا ون بوون، من گەورەترین نیشانەی ئێرەم. | ئەگەر هوون د مۆزەخانێ دا بەرزە بوون، ئەز مەزنترین نیشانا ڤێرێمە. |
