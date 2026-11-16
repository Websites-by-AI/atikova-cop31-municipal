# بستهٔ پرامپت برای ساخت ویدیوی تلویزیونی با هوش مصنوعی

**برای:** Veo 3 · Runway Gen-4 · Kling 2 · Sora · Pika (هر کدام که در دسترس است)
**خروجی هدف:** ۱۶:۹ · ۱۹۲۰×۱۰۸۰ · ۲۵ یا ۳۰ فریم · ۹۰ ثانیه · زیرنویس چسبیدهٔ فارسی + نسخهٔ انگلیسی
**قاعدهٔ طلایی:** پرامپت‌ها را **انگلیسی** بده (مدل‌ها انگلیسی را بهتر می‌فهمند)، متن روی تصویر و گفتار را **جدا** اضافه کن.

---

## ۰) بلوکِ سبک (این را به ابتدای هر پرامپت اضافه کن)

```
STYLE BLOCK — apply to every shot:
documentary realism, cinematic, shot on 35mm, shallow depth of field, natural light,
cool teal-and-grey colour grade, subtle film grain, 24fps motion blur, no on-screen text,
no logos, no flags, no identifiable faces (faces out of focus or turned away),
handheld or slow dolly only, no zoom punches, no lens flares, no drones over crowds.
```

```
NEGATIVE PROMPT — paste into every generation:
text, watermark, subtitles, logo, flag, brand, celebrity, identifiable face,
cartoon, anime, 3D render look, oversaturated, HDR glow, distorted hands,
extra fingers, war footage, weapons, dead bodies, political symbols
```

---

## ۱) هفت نما (Shot list)

### Shot 01 — سالن خالی (۸ ثانیه)
```
Empty climate-conference plenary hall before delegates arrive. Rows of dark seats,
empty name plates with no writing, cold blue-grey light from high windows,
a single aisle light on. Camera: slow dolly forward, waist height, 35mm, f/2.
Mood: anticipation and absence. No people, no text, no logos.
```

### Shot 02 — باسکول (۸ ثانیه)
```
Close-up of an industrial weighbridge platform in a recycling yard at dawn,
a heavy truck rolling onto the steel plate, digital indicator glow out of focus,
dust in the air, condensation on metal. Camera: static, slow rack focus from
the plate to the indicator. Colour: steel grey with warm sodium highlights.
```

### Shot 03 — امضای بارنامه (۸ ثانیه)
```
A worker's gloved hands holding a rugged tablet, signing a digital manifest with a
stylus; the screen shows an abstract route map (no readable text), soft daylight through
a corrugated roof. Camera: over-the-shoulder, macro, f/1.8, shallow focus.
Face not visible. Avoid any readable UI text.
```

### Shot 04 — شهر و تفکیک (۸ ثانیه)
```
Aerial-to-ground transition over a dense city at morning rush: rows of separated
waste containers on a pavement, a municipal truck arriving, pedestrians blurred.
Camera: gentle descent, stabilised. Colour: cool concrete and green container accents.
No visible signage or brand names.
```

### Shot 05 — کارگران غیررسمی (۸ ثانیه)
```
Documentary portrait fragment: two informal waste collectors sorting plastic at a
sorting yard near sunset, backlit silhouettes, only hands and shoulders in frame,
bales of compressed plastic behind, warm rim light, dust motes.
Camera: handheld, 50mm, respectful distance, no faces identifiable.
```

### Shot 06 — متان (۶ ثانیه)
```
Landfill at dusk: low methane flare burning with a small clean orange flame against
a violet sky, gas wells in rows, a thin plume. Camera: static wide, slow exposure feel.
Mood: quiet, industrial, sober. No people, no text.
```

### Shot 07 — راوی / کارت پایانی (۱۰ ثانیه)
```
Studio portrait framing for a talking-head shot: seated person, medium shot,
lens 50mm, soft key light from camera left, dark teal seamless background,
subtle rim light. Leave 15% headroom and right-side negative space for a lower-third.
(For AI generation: generate the BACKGROUND ONLY — the presenter is filmed for real.)
```

---

## ۲) گفتار راوی — متن آمادهٔ TTS فارسی

> برای ElevenLabs / Azure / Google TTS: صدا **مردانه یا زنانه، آرام، خبری**، سرعت ۰٫۹۵×، بدون هیجان تبلیغاتی. جمله‌ها کوتاه‌اند تا TTS مکث درست بگذارد.

**S1:** «۲۱ آبان ۱۴۰۵، آنتالیا. COP31. روزی که به پسماند اختصاص داشت.»
**S2:** «پنج نشست برگزار شد، یک میزگرد رهبران، و بیانیه‌ها خوانده شد. اما یک چیز اعلام نشد: هیچ تعهد تازه‌ای، هیچ پولی، هیچ سازوکاری.»
**S3:** «پیشنهاد ما یک صفحه است: یک جمله در تصمیم پایانی بیست نوامبر، و یک پایلوت دوازده ماهه با پنج شاخص عمومی.»
**S4:** «جمع‌آوری و حمل، شصت تا هفتاد درصد هزینهٔ سیستم است؛ سهم هزینه، نه سهم بازار. بازار سالی یک نقطه سه تا یک نقطه شش تریلیون دلار است، و یو‌ان‌ای‌پی با ایسوا می‌گویند صد و هشت نقطه پنج میلیارد دلار در سال قابل بازیافت است.»
**S5:** «پانزده تا بیست میلیون کارگر غیررسمی، پنجاه و هشت درصد پلاستیک بازیافتی دنیا را جمع می‌کنند. در هیچ آماری نیستند و هیچ‌کس برای آن‌ها بارنامه‌ای امضا نکرده است.»
**S6:** «من این کار را از یک کشور جنگ‌زده جلو می‌برم؛ بدون بودجه، بدون ویزای کار، و با متنی که دیگر رمق ندارد. [نام شرکت و جایزه]. با این حال، یک جمله را می‌توانم روی میز بگذارم.»
**S7:** «اگر یک امضا، یک شهر پایلوت و یک راستی‌زمای مستقل پیدا شود، این کار جلو می‌رود. اگر تا بیست نوامبر پاسخی ندهند، ثبت می‌کنیم: پاسخی دریافت نشد. سکوت هم یک تصمیم است.»

**نسخهٔ انگلیسی:** در فایل `TV_SCRIPT_FA.md`، بخش «نسخهٔ انگلیسی» آمده است (هفت خط، آمادهٔ TTS).

---

## ۳) زیرنویس

- فایل‌های آماده: `TV_SCRIPT_FA.srt` و `TV_SCRIPT_EN.srt` (تایم‌کدها با اسکریپت هم‌خوان‌اند).
- برای چسباندن در ffmpeg:
```
ffmpeg -i video.mp4 -vf "subtitles=TV_SCRIPT_FA.srt:force_style='FontName=Vazirmatn,FontSize=26,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BorderStyle=1,Outline=2,Shadow=1,Alignment=2,MarginV=60'" -c:a copy out.mp4
```
- نسخهٔ نرم (قابل خاموش‌کردن) هم بساز: `-c:s mov_text -metadata:s:s:0 language=per`.

---

## ۴) مونتاژ و صدا

| مورد | مقدار |
|---|---|
| ترتیب | ۰۱ → ۰۷ (حداکثر ۲ ثانیه سکوت ابتدا/انتها) |
| ریتم برش | هر ۶ تا ۸ ثانیه، هم‌زمان با پایان جمله |
| موسیقی | بدون کلام، ۶۰–۷۰ bpm، زیر −۲۲ LUFS تا راوی غالب باشد؛ **فقط موسیقی با مجوز** |
| بلندی صدا | −۱۶ LUFS (استاندارد پخش) · Peak −۱ dBTP |
| رنگ | یک LUT برای همهٔ نماها تا وحدت بصری حفظ شود |
| برچسب | گوشهٔ بالا-چپ: «تصویرسازی هوش مصنوعی» — در تمام مدت |
| پایین‌سوم | ۳ ثانیه در شات ۶: نام، شرکت، جایزه |
| کارت پایانی | ۳ ثانیه: «مستقل · محصول سازمان ملل نیست · تأیید نشده · صندوقی وجود ندارد» |

---

## ۵) پرامپت یک‌پاراگرافی (اگر ابزار فقط یک باکس دارد)

```
A 90-second television explainer about waste finance at COP31, documentary realism,
cool teal-grey grade, 35mm, shallow depth of field, no faces, no logos, no flags, no text.
Sequence: (1) empty plenary hall with chairs, slow dolly; (2) truck on a weighbridge at dawn,
rack focus to the indicator; (3) gloved hands signing a digital manifest on a rugged tablet;
(4) aerial descent to separated waste containers on a city street at rush hour;
(5) backlit informal waste collectors sorting plastic at sunset, hands and shoulders only;
(6) landfill methane flare at dusk, static wide; (7) clean studio background for a
talking-head, soft key light, negative space on the right. Calm pacing, cuts every 7 seconds,
restrained, sober, journalistic tone.
```

---

## ۶) هشدارهای حقوقی و اخلاقی (این‌ها را حذف نکن)

۱. **هیچ چهرهٔ واقعی، هیچ مقام واقعی، هیچ لوگوی سازمان ملل یا دولت** تولید یا بازسازی نشود.
۲. **هیچ «فیلم واقعی» جعل نشود**؛ ویدیو باید برچسب «تصویرسازی هوش مصنوعی» داشته باشد.
۳. **جایزه و شرکت** فقط با سند؛ در تلویزیون برای هر جایزه سؤال می‌پرسند.
۴. **بخش شخصی (جنگ، ویزا، بی‌پولی)** فقط با گفتهٔ خودت؛ من آن را ننوشتم چون نمی‌توانم برایت شهادت بسازم.
۵. **ادعای تأیید یا شراکت سازمان ملل نکن**؛ در سه سال گذشته این تنها چیزی است که پرونده‌های مشابه را سوزانده است.
