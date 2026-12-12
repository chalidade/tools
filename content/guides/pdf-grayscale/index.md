---
title: How to Convert a PDF to Grayscale or Black and White to Save Ink
description: Make a PDF grayscale or pure black and white before printing, with tinted backgrounds turned white, in your browser. Free, no upload, no account.
date: 2026-12-11
tool: pdf-grayscale
image: cover.jpg
---

To convert a PDF to grayscale, open [toowl's Ink-Saver PDF](/pdf-grayscale/), drop the PDF in, choose **Grayscale** (with **Make light backgrounds white** ticked) or **Black & white**, pick a resolution, and press **Convert PDF**, then **Download PDF**. Every page is redrawn without color, and pale tinted boxes and backgrounds become plain white paper, which is where most of the ink goes. It runs in your browser, so the PDF isn't uploaded.

This guide shows the result on a real slide deck, explains when it saves ink (and the one case where it doesn't), and what you give up: the pages become images.

{{cta}}

## Why not just press "black and white" in the print dialog?

Most print dialogs have a grayscale or "black only" option, and when it's there, use it. But it often isn't:

- **Print shops and copy services** print the file as it is, in color, and charge for color pages.
- **Many home printers** still use color cartridges for "black" (composite black), or ignore the setting for some files.
- **Phone printing** rarely offers it.
- **Shared or school printers** may only accept a PDF from a USB stick or an upload.

And even in grayscale, a light green or beige panel still prints as a gray area that uses toner. Turning those pale areas into white is what actually saves ink, and print dialogs don't do it.

## Step by step

1. **Open the tool** at [lab.covatom.com/pdf-grayscale/](/pdf-grayscale/).
2. **Add your PDF** by dragging it onto the page or pressing **Choose a file**.
3. **Choose the mode:**
   - **Grayscale** turns colors into shades of gray. Keep **Make light backgrounds white** ticked to turn pale fills, tinted boxes and off-white paper into pure white.
   - **Black & white** makes every pixel either black or white, like a photocopy. The **Black threshold** slider decides where the cut is: move it right to make more of the page black (darker text, heavier lines), left for less.
4. **Choose the resolution:** **100 dpi · small**, **150 dpi · standard** or **200 dpi · sharp**. 150 dpi prints text cleanly at normal sizes; use 200 dpi for small print.
5. **Press Convert PDF.** A progress bar follows the pages; when it's done you see the file size before and after.
6. **Press Download PDF** and print it as usual.

![Ink-Saver PDF with composting-workshop.pdf loaded. Mode Grayscale, Resolution 150 dpi standard, and Make light backgrounds white is ticked. A note says pages are re-rendered as images, so the text in the result can no longer be selected or searched.](pdf-grayscale-options.jpg)
*The settings for a four-slide workshop deck. The note below them is the main trade-off.*

## What it does to real pages

Here are two slides from the deck, before and after each mode:

![Two slides in three versions. Top row: a slide with a light green panel and a beige panel; in grayscale with light backgrounds white, both panels become white and only the text remains; in black and white, the same. Bottom row: a title slide with a full dark green background; in grayscale it becomes dark gray, in black and white it becomes solid black.](pdf-grayscale-compare.jpg)
*Top: pale panels disappear, which saves ink. Bottom: a dark full-page background stays dark, and in black & white becomes solid black.*

The top slide is the ideal case. The tinted panels (pale green and beige) became white paper in both modes; only the text and a thin line are left to print.

The bottom slide shows the limit. **A dark background is not a light background**, so it isn't removed. In grayscale it becomes dark gray, and in **Black & white** it turns into solid black, which uses *more* toner than before. The tool doesn't invert colors. For decks with dark title slides, either skip those pages when printing or take them out first with [Split PDF](/split-pdf/) or [Organize PDF Pages](/organize-pdf/).

## Grayscale or black & white?

- **Grayscale** is right for most documents: reports, slides, handouts with charts and photos. Shades stay visible, so a chart with several colors remains readable as different grays.
- **Black & white** suits pure text and line work: contracts, forms, worksheets, sheet music, scanned letters with a gray or yellowed background. It prints crisply, photocopies well, and gives the smallest files. Photos and shaded areas turn into hard black blotches, so avoid it for anything with pictures.

## The trade-off: pages become images

To change every color on a page reliably, each page is rendered and rebuilt as an image. That has consequences:

- **Text can no longer be selected, copied or searched** in the result. Keep the original for reading on screen; use the ink-saver copy only for printing.
- **Links and form fields** are gone.
- **The file can get bigger.** Our four-slide deck grew from 26 KB to 196 KB in grayscale (64 KB in black & white), because text stored as text is tiny and a page image isn't. For scanned PDFs and photo-heavy documents it's often the other way round. Black & white at 100 dpi gives the smallest files.

None of this matters for printing, which is what the tool is for.

## Other things to know

- **Password-protected PDFs** must be unlocked first with [Unlock PDF](/unlock-pdf/).
- **Long documents** take a while, since every page is rendered on your device; there's a **Cancel** button while it runs.
- **Save paper too:** after converting, put 2 or 4 pages on each sheet with [Save Paper: Pages per Sheet](/pdf-n-up/).

## FAQ

**How do I print a PDF in black and white when my printer only prints color?**
Convert the PDF here with **Grayscale** or **Black & white** and print the new file. The file itself no longer contains color, so the printer has none to print.

**Does grayscale really save ink?**
Partly. A gray area still uses ink or toner (and some inkjets mix gray from color inks). Turning light backgrounds white is what makes the biggest difference, and that's on by default here.

**Why did my dark slides turn black?**
Dark backgrounds are kept dark; only light backgrounds are whitened. In **Black & white**, anything darker than the threshold becomes black. Leave dark title slides out when printing.

**Can I convert just some pages?**
The tool converts every page. Take out the pages you need first with [Split PDF](/split-pdf/), or print only a page range from the result.

**Is my PDF uploaded?**
No. Pages are rendered and converted in your browser tab.

{{cta}}
