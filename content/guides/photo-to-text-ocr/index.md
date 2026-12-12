---
title: How to Copy Text From a Photo or Screenshot (Free OCR, No Upload)
description: Turn a photo, screenshot or scanned page into text you can copy, edit or save as TXT. English and Indonesian, several images at once, all in your browser.
date: 2026-12-12
tool: ocr
image: cover.jpg
---

To copy text from a picture, open [toowl's OCR — Photo to Text](/ocr/), drop in the photo or screenshot, choose the text's language and press **Read text**. The words appear in an editable box: fix anything that was misread, then press **Copy** or **Download TXT**. The recognition runs in your browser with Tesseract, a well-known open-source OCR engine, so the image is never uploaded anywhere.

This guide covers the steps, how to read several images into one text, what makes a photo easy or hard to read, and the honest limits of OCR.

{{cta}}

## Step by step

1. **Open the tool.** Go to [lab.covatom.com/ocr/](/ocr/) on a phone or computer.
2. **Add your images.** Drop them onto the page or tap to pick them: photos (JPG, PNG, WebP, iPhone HEIC) and screenshots all work. Add more with **+ Add**; remove one with the × on its thumbnail.
3. **Pick the text language.** **Indonesian + English** (the default, good for mixed text), **Indonesian** or **English**. Matching the language helps the engine with words and accents.
4. **Press Read text.** The first time, the OCR engine is downloaded (about 6 MB, once; next time it starts at once). Then a progress bar shows which photo is being read.
5. **Check and edit.** The text appears in the box, one image after another with a blank line between them. Click into the box to correct mistakes.
6. **Copy or save.** **Copy** puts the text on your clipboard; **Download TXT** saves it as `ocr-text.txt`.

![OCR — Photo to Text with two images loaded, a screenshot of meeting notes and a photo of a café receipt. Indonesian + English is selected, and the box below shows the notes as plain, editable text, with Copy and Download TXT buttons.](ocr-result.jpg)
*A screenshot of notes and a photo of a receipt, read in one go. The screenshot came out word for word.*

## What reads well, and what doesn't

We tested two images. The **screenshot** of typed notes came out exactly right, including the date, the percentages and the dollar amounts. The **photo of a receipt**, slightly tilted and a bit soft, was mostly right, but "1.17" came out as "1517" and "Thank you!" as "Thank yoy!". That's typical: OCR is close to perfect on clean, sharp type and makes small slips on photos. Always read numbers back before you use them.

What helps:

- **Screenshots beat photos.** If the text is on a screen, take a screenshot instead of photographing the screen.
- **Sharp and well lit.** Tap to focus, avoid shadows and glare, and hold the phone still.
- **Straight on.** Photograph the page from above, not at an angle. For a document, run the photo through the [Document Scanner](/scan/) first and save it as JPG: it straightens the page and makes it black and white, which OCR reads much better.
- **Big enough.** Small text in a wide photo has too few pixels. Move closer or crop to the part you need.
- **Printed text.** Clear printed or typed letters read best.

What's hard: handwriting (often unreadable), stylised or decorative fonts, text on a busy photo background, very low contrast (light grey on white), and tables, whose columns come out as lines of text rather than a grid.

## Reading several pages into one text

Add all the images before pressing **Read text**. They're read in the order shown and joined into one text, separated by a blank line, so a three-page letter becomes one document you can paste into an email or a word processor. Reorder by removing an image and adding it again at the end.

{{cta}}

## Is it private?

Yes. The OCR engine and its language data are served from this site and run inside your browser. The image isn't sent to a server, there's no account, and nothing is kept when you close the page. That makes it a safe choice for receipts, IDs, letters and screenshots of private chats, where online OCR sites would need you to upload the file.

## Other uses

- **Copy a quote from a screenshot** of an article, a slide or a social post.
- **Turn a receipt into text** for an expense spreadsheet.
- **Get the text of a scanned PDF**: save the page as an image first with [PDF to Image](/pdf-to-image/), then read it here.
- **Grab text from a video frame**: pause, take a screenshot, read it.

## Honest limits

- **Languages:** English and Indonesian only. Other languages that use the Latin alphabet may partly work with the English setting, but accents and special letters will often be wrong; non-Latin scripts (Arabic, Chinese, Thai…) won't work.
- **Layout is not kept.** You get plain text: no bold, no columns, no tables, no images. Multi-column pages may mix columns together.
- **Handwriting** is rarely read well.
- **It needs a modern browser** that runs WebAssembly (any current Chrome, Safari, Edge or Firefox does).

## FAQ

**How do I copy text from an image on my phone?**
Open [lab.covatom.com/ocr/](/ocr/) in your phone's browser, pick the photo or screenshot, press **Read text** and then **Copy**. No app needed.

**Is this OCR free?**
Yes, with no limit on images, no watermark and no sign-up.

**Can it read a PDF?**
Not directly. Turn the PDF pages into images with [PDF to Image](/pdf-to-image/) first. If the PDF already has selectable text, you don't need OCR at all: [PDF to Word](/pdf-to-word/) or [PDF to Markdown](/pdf-to-markdown/) gets it out exactly.

**Why did it read some letters wrong?**
OCR guesses each letter from its shape, so blur, shadows, small type and unusual fonts cause slips like "5" for "." or "y" for "u". Use a sharper, straighter image, or correct the text in the box.

**Does it work offline?**
After the first use, the page and engine are cached, so it usually works without a connection too.
