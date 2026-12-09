---
title: How to Compress a PDF Without Uploading It (Free)
description: Make a PDF smaller for email or an upload form, for free, right in your browser. Pick a level or a target size like 500 KB. Your file never leaves your device.
date: 2026-12-09
tool: compress-pdf
image: cover.jpg
---

To compress a PDF without uploading it, open [toowl's Compress PDF](/compress-pdf/), drop in the file, pick **Medium** and press **Compress**, then **Download PDF**. Everything happens inside your browser, so the document never goes to a server, and the text stays sharp and selectable.

This guide covers both ways to use it (a compression level, or a size limit like "under 500 KB"), what actually gets smaller, and when a PDF simply can't shrink much.

{{cta}}

## Why compress a PDF in your browser?

Most "free PDF compressors" upload your file, process it on their servers, and send it back. For a menu or a flyer that's fine. For a contract, a payslip, a bank statement, a medical report or a scanned passport, it means handing a copy to a company you know nothing about.

toowl does the work on your own device. The tool loads once, and from then on your PDF is read, shrunk and rebuilt in the browser tab. You can check it: open your browser's developer tools, go to the **Network** tab, and compress a file. Nothing is sent.

## Step by step: compress with a level

1. **Open the tool.** Go to [lab.covatom.com/compress-pdf/](/compress-pdf/) on a computer or a phone.
2. **Add your PDF.** Drag it onto the page or tap to pick it. The tool shows its name and original size.
3. **Keep "Pick a level"** under **How to compress**.
4. **Choose a compression level.**
   - **Light** keeps images sharp, good for printing.
   - **Medium** is the balance: easy to read on screen, much smaller file. Start here.
   - **Strong** gives the smallest file; photos start to look rough when you zoom in.
5. **Press Compress.** A status line shows what it's doing ("Shrinking image 3/4…", "Rebuilding the PDF…").
6. **Check the result and download.** You see the size before and after, the percentage saved, and how many photos were shrunk. Press **Download PDF**; the file is saved with "-compressed" added to its name.

![Compress PDF with a 13.13 MB report loaded, Medium selected, and the result: 750 KB after compression, 94% smaller, 4 of 4 photos shrunk, text still selectable.](compress-pdf-level.jpg)
*A four-page sample report with large photos: 13.13 MB down to 750 KB on Medium.*

## Step by step: compress to a target size

Upload forms often have a hard limit: "max 500 KB", "under 2 MB". For those, switch **How to compress** to **Target size**.

1. Under **At most**, pick **100 KB**, **200 KB**, **300 KB**, **500 KB**, **1 MB** or **2 MB**, or type your own number in **Or type it (KB)** (20 KB or more).
2. Leave the box **"If shrinking photos isn't enough, turn the pages into images"** ticked if hitting the limit matters more than selectable text. Untick it to keep text as text no matter what.
3. Press **Compress to 500 KB** (the button names your target).

The tool then looks for the gentlest compression that fits. It tries up to eight steps, from barely touched to quite rough, and keeps the sharpest result that is under your limit. If the file is already smaller than the target, it tells you so and doesn't touch it.

![Target size mode: At most 500 KB selected, the page-to-image fallback ticked, and the result: 13.13 MB down to 422 KB, under the target with text still selectable.](compress-pdf-target-size.jpg)
*Asking for "at most 500 KB" gave 422 KB here: the photos alone were enough, so the text stayed selectable.*

## What actually gets smaller

A PDF is mostly two things: text (which is tiny) and pictures (which are usually most of the size). Compress PDF works on both, carefully:

- **Photos are scaled down and re-saved.** Each JPEG photo inside the PDF is resized so its longest side is at most 2400 px (Light), 1600 px (Medium) or 1100 px (Strong), and re-encoded at a lower quality. A photo is only replaced if that saves at least 10%; otherwise the original stays.
- **The file structure is tidied.** Every other part of the file is re-compressed and packed more tightly, using the open-source qpdf engine.
- **Text and vector drawings are not touched.** Text stays text: sharp at any zoom, searchable and selectable.
- **You never get a bigger file.** If the rebuilt PDF would be larger than the original, you get the original back.

Only in **Target size** mode, and only if you leave the box ticked, the last resort is to turn each page into an image (from 150 dpi down to 72 dpi), the way a scanner stores pages. That can shrink almost anything, but text is no longer selectable, and the tool says so clearly when it happens.

## When a PDF won't shrink much

The tool can't remove size that isn't there. You'll see little or no change when:

- **The PDF is mostly text.** A 40-page text report is often only a few hundred KB already. The tool will say "This PDF is already compact".
- **The pictures aren't JPEG photos.** Screenshots and diagrams stored PNG-style, and CMYK photos from print workflows, are left as they are, because browsers don't decode them reliably.
- **The size comes from fonts.** Some PDFs embed large font files; those stay, so the text keeps looking right.
- **The target is too small.** If even the roughest step can't reach your limit, you get the smallest readable result and a note. For a long document, [Split PDF](/split-pdf/) can break it into parts that each fit.

A protected PDF has to be opened first: if a file has a password or restrictions, the tool asks you to remove them with [Unlock PDF](/unlock-pdf/) (you need the password), then compress it.

## Tips for the best result

- **Start with Medium.** For on-screen reading it is hard to tell from the original. Go to Strong only if you need the space.
- **Printing it?** Use Light, so photos keep enough detail on paper.
- **Need it smaller still?** Remove pages nobody needs with [Organize PDF Pages](/organize-pdf/), then compress.
- **For black-and-white printing**, [Ink-Saver PDF](/pdf-grayscale/) turns a document grayscale.
- **Compressing photos, not a PDF?** Use [Compress Image](/compress-image/) on the JPGs before you put them in a document.

## Frequently asked questions

**Is it really free?**
Yes. No account, no watermark, and no daily limit on the website. The code is open source.

**Will my text get blurry?**
No. Text is kept as text and stays sharp. Only photos are resized, unless you choose Target size and allow pages to be turned into images.

**How small can I make it?**
It depends on what's inside. A PDF full of large photos can lose most of its size (the sample above went from 13.13 MB to 750 KB). A text-only PDF barely changes, because there's nothing big to shrink.

**Does it work on a phone?**
Yes, in a modern mobile browser. Very large files take longer on a phone and need more memory.

**Can I compress several PDFs into one smaller file?**
Combine them first with [Merge PDF](/merge-pdf/), then compress the result here.

{{cta}}
