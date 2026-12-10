---
title: How to Print Multiple PDF Pages on One Sheet (or as a Booklet)
description: Put 2, 4 or 8 PDF pages on each sheet, or make a fold-in-half booklet, on A4, F4 or Letter. Free, in your browser, no upload; text stays sharp.
date: 2026-12-11
tool: pdf-n-up
image: cover.jpg
---

To print several PDF pages on one sheet, open [toowl's Save Paper: Pages per Sheet](/pdf-n-up/), drop the PDF in, choose **2 per sheet**, **4 per sheet** or **8 per sheet** and your paper size, and press **Arrange & download**. You get a new PDF where each page already holds 2, 4 or 8 of the original pages, so it prints the same way from any printer, phone or print shop. Choose **Booklet (fold)** instead to get sheets you print double-sided and fold into a small book. The file isn't uploaded; it's arranged in your browser.

This guide shows each layout with a 12-page handbook, how small the text gets, and how to print a booklet so the pages come out in the right order.

{{cta}}

## Why make a new PDF instead of using the print dialog?

Most print dialogs have a "pages per sheet" option, so why bother? A few good reasons:

- **Not every device has it.** Phone print dialogs, many printer apps and some browsers don't offer it, or offer only 2 per sheet.
- **Print shops print what you send.** If you hand a copy shop a 40-page PDF, you get 40 sheets. Send the arranged PDF and you get 10.
- **Booklets are hard to set up by hand.** Getting page 12 next to page 1 and page 2 next to page 11 is exactly the kind of thing a print dialog gets wrong.
- **You can check it first.** You see the result as a PDF before you waste paper.

Typical uses: lecture slides and handouts, reading packs, a long manual you only need for reference, practice exam papers, a zine or a programme for an event.

## Step by step

1. **Open the tool** at [lab.covatom.com/pdf-n-up/](/pdf-n-up/).
2. **Add your PDF** by dragging it onto the page or pressing **Choose a file**.
3. **Choose a layout:** **2 per sheet**, **4 per sheet**, **8 per sheet** or **Booklet (fold)**.
4. **Choose the paper:** **A4**, **F4 (215 × 330)** or **Letter**. Pick the paper you'll actually print on, not the size of the original pages.
5. **Keep or remove the outline.** **Thin outline around each page** draws a light border around every page, which makes cutting or reading easier. Untick it for a cleaner look.
6. **Check the preview.** It shows how the pages land on sheet 1, with page numbers, and the top bar says how many sheets you'll use, for example "12 pages → 3 sheets of paper."
7. **Press Arrange & download.** The new file is saved with `-nup` added to its name. Print it normally, at **100% / actual size** (not "fit to page", which can shrink it again).

![Save Paper: Pages per Sheet with a 12-page handbook loaded. Layout 4 per sheet and A4 are selected, Thin outline is ticked, and the preview shows sheet 1 with pages 1, 2, 3 and 4 in a two-by-two grid. The top bar says 12 pages → 3 sheets of paper.](pdf-n-up-4.jpg)
*4 per sheet on A4: 12 pages fit on 3 sheets. The preview numbers the pages so you can check the order.*

This is what the first sheet of the downloaded file looks like:

![The first sheet of the 4-per-sheet PDF: the handbook cover, the contents page and the first two chapter pages, each with a thin outline, on one portrait A4 page.](pdf-n-up-result.jpg)
*Sheet 1 of the result. The pages are real PDF content, not pictures, so they print sharply even at this size.*

## How small does the text get?

Pages are scaled down to fit, and kept centered in their space. The original text stays text (it's not turned into an image), so it prints as sharp as the printer allows. The question is only whether it's large enough to read. For an A4 original printed on A4:

| Layout | Sheet | Scale | 11 pt text becomes about |
| --- | --- | --- | --- |
| 2 per sheet | landscape | 66% | 7 pt |
| 4 per sheet | portrait | 46% | 5 pt |
| 8 per sheet | landscape | 33% | 3.5 pt |
| Booklet | landscape | 66% | 7 pt |

As a rule of thumb: **2 per sheet** is comfortable for reading anything. **4 per sheet** works for slides (which use big text) and for reference copies of documents. **8 per sheet** is for slides with very large text, or for an overview of a long document, not for reading body text.

If you need more space per page, print on a bigger sheet: F4 is a little taller than A4, and A3 printing in a copy shop doubles everything.

## Making a booklet

**Booklet (fold)** arranges the pages two per side so that when you print double-sided and fold the stack in half, you get a book in reading order. For the 12-page handbook, the first sheet has pages 12 and 1 on the front and 2 and 11 on the back.

![The Booklet (fold) layout selected on A4. The preview shows sheet 1 front with pages 12 and 1, and the back with pages 2 and 11. The note says to print double-sided flipping on the short edge, then fold the stack in half, and that the page count is rounded up to a multiple of 4 with blank pages.](pdf-n-up-booklet.jpg)
*Booklet: sheet 1 front (12, 1) and back (2, 11). Fold the printed stack in half and page 1 is the cover.*

To print it:

1. Print the booklet PDF **double-sided** with **flip on short edge** (sometimes called "short-edge binding" or "flip up"). This matters: flip on long edge turns every back side upside down.
2. Take the stack from the printer without reordering it.
3. **Fold the whole stack in half** along the middle. Page 1 is now on the front. Staple along the fold if you like.

Things to know:

- **The page count is rounded up to a multiple of 4** with blank pages at the end, because each sheet holds four pages. A 10-page PDF becomes a 12-page booklet with two blank pages at the back. The blanks always go at the end; if you'd rather have them after the cover, put a blank page there in your original document before arranging.
- **All sheets are nested** inside each other in one fold. That works well up to about 40 pages (10 sheets). Thicker booklets fold badly; split them into two or three parts with [Split PDF](/split-pdf/) and make a booklet of each.
- **No duplex printer?** Print the odd pages of the booklet PDF first, put the stack back in the tray, and print the even pages. Do a test with two sheets to see which way your printer needs the paper.

## Other things to know

- **Mixed page sizes** are fine. Each page is scaled to fit its space and centered, so a landscape page among portrait ones simply sits smaller in its cell.
- **Rotated pages** are placed the way you see them on screen.
- **Locked PDFs:** files that only restrict printing or copying open normally. One that needs a password to open must be unlocked first with [Unlock PDF](/unlock-pdf/).
- **Save ink too:** before arranging, make the PDF grayscale with [Ink-Saver PDF](/pdf-grayscale/), and number the pages with [PDF Page Numbers](/page-numbers/) so a dropped stack is easy to sort.

## FAQ

**How do I print 2 pages per sheet?**
Choose **2 per sheet** and your paper, download, and print the new PDF at actual size. Each landscape sheet holds two pages side by side.

**How do I print slides 4 or 6 to a page?**
Choose **4 per sheet** (or **8 per sheet** for big-text slides). There's no 6 per sheet layout; 4 is the most common choice for readable handouts.

**Why is the text sharp even at 8 per sheet?**
The pages are placed as real PDF content, not screenshots, so the printer draws the text at full resolution. Whether you can still read it is a matter of size, not quality.

**My booklet pages are upside down on the back.**
Your printer flipped on the long edge. Print again with **flip on short edge** (short-edge binding).

**Is anything uploaded?**
No. The PDF is arranged in your browser, and the result is downloaded from there.

{{cta}}
