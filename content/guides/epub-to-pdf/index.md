---
title: How to Convert EPUB to PDF (and ODT to PDF) for Free
description: Turn an EPUB e-book or an ODT document into a PDF you can print or read on any device, with pictures and tables kept. Runs in your browser, no upload.
date: 2026-12-11
tool: epub-to-pdf
image: cover.jpg
---

To convert EPUB to PDF, open [toowl's EPUB & ODT to PDF](/epub-to-pdf/), drop the `.epub` file onto the page, choose **A4** or **Letter** and a **Serif** or **Sans** font, then press **Print / Save PDF** and pick "Save as PDF" in the print dialog. You get a PDF with real, searchable text, every chapter starting on a new page, and the book's pictures and tables in place. The same page converts `.odt` documents from LibreOffice and OpenOffice. The file is read in your browser and isn't uploaded. EPUBs locked with DRM by a book store can't be converted, here or with any honest tool.

This guide converts a short illustrated e-book, compares the two ways to save, and explains what changes between the e-book and the PDF.

{{cta}}

## Why turn an e-book into a PDF?

EPUB is built for reflowing: the text rearranges itself to fit whatever screen it's on, and the reader app decides the font and the page breaks. That's ideal on an e-reader and awkward everywhere else. A PDF has fixed pages, so you can:

- **Print** a manual, a course reader or a recipe collection.
- **Annotate** it in a PDF app or on a tablet with a pen, where EPUB support is poor.
- **Cite page numbers** that are the same for everyone in a class.
- **Open it anywhere**, including school portals and office computers that have no e-book reader.

ODT is the native format of LibreOffice Writer. Converting it here is handy when you've received an `.odt` and don't have LibreOffice installed, or you're on a phone or a borrowed computer.

## Step by step

1. **Open the tool** at [lab.covatom.com/epub-to-pdf/](/epub-to-pdf/).
2. **Drop the book** onto the page, or press **Choose a file** and pick the `.epub` or `.odt`. A progress line reads "Reading chapter 2/4…" while the chapters are unpacked.
3. **Check the title bar.** It shows the book's title from its metadata and the number of chapters found. If it's the wrong book, press **Another book**.
4. **Pick the paper:** **A4** or **Letter**.
5. **Pick the font:** **Serif** (the default, like most printed books) or **Sans**.
6. **Scroll through the preview** to check the pages. Each chapter starts on a new page.
7. **Save:**
   - **Print / Save PDF** opens your browser's print dialog. Choose **Save as PDF** (Chrome, Edge) or **PDF → Save as PDF** (Safari on a Mac), turn off "Headers and footers", and save.
   - **Download PDF (images)** saves a PDF directly, with each page as a picture. See below for when to use it.

![EPUB & ODT to PDF with The Small Balcony Garden loaded. The title bar says The Small Balcony Garden, 4 chapters, with an Another book button. Below are the Paper (A4 / Letter) and Font (Serif / Sans) choices, a lime Print / Save PDF button and a Download PDF (images) button, a note that Print / Save PDF suits books best, and a preview of the first page showing the book's cover picture.](epub-to-pdf-book.jpg)
*A four-part e-book opened. The cover picture, stored inside the EPUB, becomes the first page.*

## Print / Save PDF or Download PDF (images)?

**Print / Save PDF** is the one to use for almost every book. The browser writes the text as text, so the PDF stays small, you can search it and copy from it, a screen reader can read it, and it stays sharp at any zoom. It's also much faster on long novels.

**Download PDF (images)** draws each page as a picture and puts the pictures in a PDF. It saves with one click and looks exactly like the preview, but the text can't be selected or searched, and the file is bigger: the short sample book came out at 550 KB for four pages. Use it when the print dialog isn't available or misbehaves, for example in some in-app browsers on phones.

## The result

![Pages 2 and 3 of the PDF side by side on A4. Page 2: the chapter title 1. Choosing your pots, two paragraphs with an italic word, a What to look for subheading and three bullet points. Page 3: 2. Soil that drains, a picture of three pots labelled Gravel, Potting mix and Mulch, a numbered list of three steps and an indented quote with a grey bar.](epub-to-pdf-result.jpg)
*Chapters 1 and 2. Lists, the illustration and the quote come through; the book's green chapter headings don't.*

What the PDF keeps from the EPUB:

- **The text** of every chapter in reading order, including headings, bold, italics and links.
- **Pictures** inside the book: illustrations, diagrams, photos and the cover (also when the cover is wrapped in SVG, as many publishers do).
- **Lists, tables and quotes**, laid out with simple borders and indents.

What it doesn't keep:

- **The book's own styling.** EPUBs carry a stylesheet (CSS) for colors, fonts, drop caps and spacing. That's left out on purpose: the pages use one clean layout so every book prints readably, and a book's CSS can't affect this site. In the sample, the publisher's green chapter titles became black.
- **The table of contents page** generated by the reader app, and pages the book marks as "not in reading order", such as pop-up footnotes.
- **Embedded fonts.** The PDF uses your choice of Serif or Sans.

## Converting ODT documents

An `.odt` goes through the same page (there's also a page just for it, [ODT to PDF](/odt-to-pdf/)). Headings, paragraphs with bold, italic and underline, bulleted and numbered lists, tables, line breaks and pictures come across. The document's own page setup, fonts, colors, headers and footers don't: it's laid out fresh on A4 or Letter with 20 mm margins. If the exact look of the original matters, open it in LibreOffice and use **File → Export as PDF** instead. For Word documents, use [Word to PDF](/doc-to-pdf/), which keeps much more of the original layout.

## Things to know

- **DRM-protected books can't be opened.** EPUBs bought from Kindle, Kobo, Google Play Books, Apple Books or library lending apps are usually encrypted for their own apps. The tool says so instead of producing an empty PDF. Free books, DRM-free purchases and EPUBs you made yourself (from Calibre, Sigil, Pages, Google Docs or Vellum) all work. Removing DRM breaks the terms of most stores and is illegal in many countries; this tool doesn't do it.
- **MOBI, AZW and KFX** (Kindle formats) aren't supported. Only EPUB and ODT.
- **Fixed-layout EPUBs** (picture books, comics, some textbooks) are made of positioned pages. Their pictures come through, but the positioning doesn't, so text meant to sit on top of a picture won't.
- **Very long books** take a while with **Download PDF (images)**, since every page is drawn. **Print / Save PDF** is much quicker for a whole novel.

## FAQ

**Is my e-book uploaded?**
No. The EPUB is a ZIP file of web pages; it's unpacked and laid out by JavaScript in your browser, and the PDF is created there too. Nothing in the book is sent to a server.

**Can I convert EPUB to PDF on a phone?**
Yes. On iPhone, use **Print / Save PDF**, then in the print screen tap the share button and **Save to Files**. On Android, choose **Save as PDF** as the printer.

**Why are there blank spaces at the bottom of some pages?**
Each chapter starts on a new page, as in a printed book, so the last page of a short chapter is partly empty.

**Can I make the text bigger?**
Not in the tool itself. In the print dialog, open **More settings** and set **Scale** to 110–125% for larger text (with fewer words per page), or choose **Letter**, which is slightly wider than A4.

**Can I turn a PDF back into an e-book?**
Not here. To read a PDF comfortably on a phone instead, [PDF to Markdown](/pdf-to-markdown/) pulls out its text with headings and lists, ready to paste into a notes app.

{{cta}}
