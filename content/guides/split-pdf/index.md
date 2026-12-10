---
title: How to Split a PDF or Extract Pages, Free and Without Uploading
description: Take pages out of a PDF, cut it into ranges, or break it every N pages, right in your browser. No upload, no sign-up, no page limit, no watermark.
date: 2026-12-11
tool: split-pdf
image: cover.jpg
---

To split a PDF without uploading it, open [toowl's Split PDF](/split-pdf/), drop the file in, and choose how to cut it: **Pick pages** (click the pages you want and save them as one new PDF), **Ranges** (type something like `3-5, 6-8, 9-11` and get one PDF per range), or **Every N pages** (break a long file into equal parts). One result downloads as a PDF; several come together in a ZIP. The work happens in your browser tab, so the document never leaves your device.

This guide walks through each mode with a real example, explains how to write ranges, and covers what to expect from file sizes, locked PDFs and links.

{{cta}}

## When you need to split a PDF

Most people split a PDF for one of a few reasons:

- **Sending only what was asked for.** A form wants "the signed page" or "pages 4 to 6 of your contract", not the whole 30-page file.
- **Breaking up a scanned bundle.** A scanner or phone app often puts a whole stack of paper into one PDF. Splitting turns it back into separate documents: the invoice, the letter, the receipt.
- **Getting under an upload limit.** Portals that cap files at 2 MB or 5 MB will accept the same document in two or three parts.
- **Handing out chapters.** A teacher shares chapter 2 of a handbook with one group and chapter 3 with another.

Those files are often private (contracts, statements, medical letters, ID scans), which is why it matters that this tool doesn't send them anywhere. You can check: open your browser's developer tools on the **Network** tab while you split, and you'll see no upload.

## Step by step

1. **Open the tool** at [lab.covatom.com/split-pdf/](/split-pdf/).
2. **Add your PDF** by dragging it onto the page or pressing **Choose a file**. Every page appears as a thumbnail with its number, and the bar at the top shows the total, for example "12 pages".
3. **Choose how to split** under **How to split**: Pick pages, Ranges or Every N pages. Each mode is explained below.
4. **Check the preview.** The thumbnails show what will be saved: picked pages get a tick, and in the other modes each page carries a label such as **PDF 1** or **PDF 2** showing which file it goes into. Pages without a label are left out.
5. **Download.** The button tells you what you'll get: **Split & download** for one file, or **Split into 3 PDFs** when there are several. More than one file arrives as a ZIP.

The examples below use a 12-page course handbook: a cover, a contents page, three chapters of three pages each, and a one-page field sheet at the end.

### Pick pages: take some pages out as one PDF

This is the mode to use when someone asks for "just pages 6 to 8" or when you want to pull a few scattered pages into one file. Click each page you want. Click again to deselect it, or use **Select all** at the top right and then untick the few you don't need.

![Split PDF in Pick pages mode with a 12-page handbook loaded. Pages 6, 7 and 8 are ticked and highlighted, the other pages are dimmed, and the button reads Split & download.](split-pdf-pick.jpg)
*Pages 6, 7 and 8 (chapter 2) picked. They will be saved as one PDF.*

The picked pages are always saved in their original order, whatever order you clicked them in. If you need them in a different order, rearrange the result afterwards with [Organize PDF Pages](/organize-pdf/).

The file is named after the original plus the pages, for example `field-methods-handbook-pages-6-8.pdf`.

### Ranges: one PDF per range

Use this when one file has to become several. Type the ranges in the box, separated by commas, and each range becomes its own PDF.

![Split PDF in Ranges mode. The range box reads 3-5, 6-8, 9-11, and the page thumbnails are labelled PDF 1, PDF 2 and PDF 3. Pages 1, 2 and 12 have no label. The button reads Split into 3 PDFs.](split-pdf-ranges.jpg)
*Three chapters, three files. The cover, contents and field sheet are left out.*

How to write ranges:

| You type | You get |
| --- | --- |
| `1-3` | one PDF with pages 1, 2 and 3 |
| `5` | one PDF with page 5 alone |
| `1-3, 5, 8-10` | three PDFs: pages 1–3, page 5, pages 8–10 |
| `8-` | one PDF from page 8 to the end |
| `1-2, 1-6` | two PDFs; ranges may overlap, so page 1 and 2 appear in both |

If a range doesn't make sense, for example `14` in a 12-page file or `9-4`, a note under the box tells you which part is wrong and nothing is saved until it's fixed.

With the handbook, `3-5, 6-8, 9-11` gave a ZIP called `field-methods-handbook-split.zip` holding `…-pages-3-5.pdf`, `…-pages-6-8.pdf` and `…-pages-9-11.pdf`, one per chapter.

### Every N pages: equal parts

Type how many pages each file should have. With 12 pages and 3 per file you get four PDFs (1–3, 4–6, 7–9, 10–12). If the count doesn't divide evenly, the last file is shorter: 10 pages by 3 gives 1–3, 4–6, 7–9 and 10.

Set it to **1** to get every page as its own PDF. That's handy for a scanned bundle where each page is a separate receipt or form.

## What the split files keep

Each page is copied into the new files as it is:

- **Text stays text**, still selectable and searchable. Nothing is turned into an image.
- **Quality doesn't change.** Images on the page aren't re-compressed.
- **Page size and rotation are kept**, so landscape pages stay landscape.

A few things don't come along. Bookmarks (the outline panel) aren't carried over, and fillable form fields may stop working in the parts. If you need to fill a form, do that first with [Fill PDF Form](/fill-pdf/), then split.

### Why the parts can add up to more than the original

Each new PDF has to carry the fonts and images its pages use. When several parts use the same fonts, each part gets its own copy. In our test the 73 KB handbook split into three files of 48 KB, 40 KB and 39 KB. That's normal and the same with any splitter. If a single part is still too big for an upload form, run it through [Compress PDF](/compress-pdf/).

## Locked PDFs

PDFs that only restrict printing or copying (but open without a password) are split as normal. A PDF that asks for a password to open can't be read until you unlock it. Use [Unlock PDF](/unlock-pdf/) with the password, then split the unlocked copy. To lock the parts again before sending them, use [Protect PDF](/protect-pdf/).

## Related jobs

- **Join the pieces again**, or combine parts of different files: split out the pages you need, then put them together with [Merge PDF](/merge-pdf/).
- **Delete a few pages and keep the rest** in one file: [Organize PDF Pages](/organize-pdf/) is quicker than splitting.
- **Turn pages into pictures** for a slide or a chat message: [PDF to Images](/pdf-to-image/).

## FAQ

**How do I extract one page from a PDF?**
Use **Pick pages**, click that page, and press **Split & download**. Or type the page number in **Ranges**. You get a one-page PDF.

**Can I split a PDF into single pages?**
Yes. Choose **Every N pages** and set it to 1. Every page becomes its own PDF, all in one ZIP.

**Is there a page or size limit?**
There's no limit set by the tool. Because the work happens on your device, very large files (hundreds of pages, or scans of a few hundred MB) depend on your device's memory. A laptop handles far more than a phone.

**Does splitting reduce the quality?**
No. Pages are copied as they are, without re-rendering or re-compressing anything.

**Can I split a PDF on my phone?**
Yes. The tool works in mobile browsers. Tap pages to pick them, or type ranges. On iPhone the ZIP opens in the Files app.

{{cta}}
