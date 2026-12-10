---
title: How to Convert a PDF to PDF/A for Free (Without Uploading It)
description: Turn a PDF into PDF/A-2b for archives, courts and tender portals, in your browser. Text stays text when possible. Free, no upload, no account.
date: 2026-12-11
tool: pdf-to-pdfa
image: cover.jpg
---

To convert a PDF to PDF/A for free, open [toowl's PDF to PDF/A](/pdf-to-pdfa/), drop the file in, leave **Method** on **Automatic**, and press **Convert to PDF/A**. The tool adds what the standard requires, removes what it forbids, and tells you whether the text was kept or the pages had to become images. Press **Download PDF/A** to save the file. It runs in your browser, so the document isn't uploaded.

This guide explains what PDF/A is, why a portal rejects an ordinary PDF, what this tool changes in the file, and why some PDFs come out as images.

{{cta}}

## What PDF/A is, and why you're being asked for it

PDF/A is a version of PDF made for **long-term archiving** (the A stands for archive). It's an ISO standard (ISO 19005) with one goal: the file must look exactly the same when it's opened in 20 or 50 years, on software that doesn't exist yet. To make that possible, a PDF/A file has to be self-contained:

- **every font is embedded** in the file, so text never falls back to a different font,
- **colors are defined** with an embedded color profile,
- **metadata** (title, dates, the PDF/A version) is stored in a standard format inside the file,
- and anything that depends on the outside world or could change the content is **forbidden**: JavaScript, links that launch programs, embedded files, encryption, audio and video.

That's why it's required by court e-filing systems, public tender and procurement portals, national archives, some universities for theses, and many companies for records they must keep. If a portal says "the file is not PDF/A" or "the document does not comply with ISO 19005", it means your PDF is missing one of the things above.

There are several versions. **PDF/A-1** is the oldest (2005, based on PDF 1.4), **PDF/A-2** (2011) allows transparency, layers and JPEG 2000, and **PDF/A-3** (2012) also allows attached files. Each comes in levels: **b** (basic: it looks right) is the most common; **a** (accessible) and **u** (Unicode text) add requirements. This tool makes **PDF/A-2b**, which is what most portals accept.

## Step by step

1. **Open the tool** at [lab.covatom.com/pdf-to-pdfa/](/pdf-to-pdfa/).
2. **Add your PDF** by dragging it onto the page or pressing **Choose a file**.
3. **Choose the method:**
   - **Automatic** (recommended) keeps the text as text whenever the file allows it, and falls back to images only when it must.
   - **Pages as images** always turns each page into a picture. It's the surest to pass validation, but the text can no longer be selected or searched.
4. **Press Convert to PDF/A.** When it's done, a result line shows **PDF/A-2b** and the new file size, plus a note on what happened (explained below).
5. **Press Download PDF/A.** The file is saved with `-pdfa` added to its name.

## Example 1: text kept

A report exported from a word processor normally has all its fonts embedded. Converting it in **Automatic** mode keeps everything as it was:

![PDF to PDF/A after converting quarterly-report.pdf (33 KB) in Automatic mode. The result reads PDF/A-2b · 32 KB, Text, fonts and links stay as they were, with a Download PDF/A button.](pdfa-vector.jpg)
*Fonts were embedded already, so the text, fonts and links stay. The size barely changes.*

The result looks identical and the text is still selectable and searchable. What changed is inside the file: PDF/A metadata, an sRGB color profile, a file ID, and the removal of anything PDF/A forbids.

## Example 2: pages became images

Some PDFs use fonts without embedding them. That's common with files made by older software, some online form builders and some scanners' "PDF with text" output. The standard fonts Helvetica and Times are a frequent case: PDF readers have always supplied them, so programs often leave them out.

PDF/A doesn't allow that, and a font can't be embedded after the fact without the font file. So in **Automatic** mode the tool turns those pages into images and tells you why:

![PDF to PDF/A after converting library-volunteer-form.pdf (18 KB). The result reads PDF/A-2b · 84 KB, The pages became images because of fonts that aren't embedded (Helvetica, Helvetica-Bold).](pdfa-images.jpg)
*Two fonts weren't embedded, so the pages became images. The file still passes as PDF/A, but its text can't be selected any more.*

The same happens when a file uses **CMYK colors** (typical for print-ready files from design software), because the tool's color profile is RGB.

Pages made into images are rendered at **150 dpi** as JPEG. That's sharp enough to read on screen and to print at normal size, but:

- **text isn't selectable or searchable** any more,
- **links and form fields** are gone (they're part of the picture),
- **the file usually gets bigger**: 18 KB to 84 KB in this example, and much more for long documents. If a portal's size limit is a problem, try [Compress PDF](/compress-pdf/) on the original first, or split long documents with [Split PDF](/split-pdf/).

If you need the text kept, the real fix is at the source: export the document again with fonts embedded. In Microsoft Word, **Save As → PDF → Options → ISO 19005-1 compliant (PDF/A)** does this. In LibreOffice, **Export as PDF → Archive (PDF/A)**.

## What the tool changes

In **Automatic** mode, when the text can be kept:

- **Adds** XMP metadata matching the document's title and dates, declaring PDF/A-2b; an sRGB output intent (color profile); and a document ID.
- **Removes** JavaScript and actions that launch programs, embedded files, XFA form data, and settings PDF/A forbids (image interpolation, transfer functions, annotations without an appearance).
- **Doesn't touch** the page content: text, images and layout stay as they are.

The conversion was tested with veraPDF, the open-source reference validator for PDF/A.

## Things to know

- **Password-protected PDFs** can't become PDF/A, because the standard forbids encryption. Remove the password first with [Unlock PDF](/unlock-pdf/) (you need the password).
- **Digital signatures** become invalid, because the file changes. Convert to PDF/A first, then sign.
- **If a portal wants PDF/A-1 or PDF/A-3 specifically,** this file is PDF/A-2b and may be rejected by a strict check. Most portals accept any PDF/A level b, but read the requirement carefully.
- **Validation is your safety net.** Many portals validate on upload and tell you what's wrong. You can also check a file yourself with veraPDF (free, desktop) before submitting.
- **Merging after converting** can break PDF/A compliance. Merge with [Merge PDF](/merge-pdf/) first, then convert the merged file.

## FAQ

**How do I know if my PDF is already PDF/A?**
Open its document properties in a PDF reader: Adobe Reader shows a blue "This file claims compliance with the PDF/A standard" bar. A validator such as veraPDF gives a definite answer.

**Is PDF/A the same as a "searchable PDF"?**
No. PDF/A is about long-term reliability. A PDF/A file can be searchable (when text is kept) or not (when pages are images or it's a scan without OCR).

**Why did my file get bigger?**
Either fonts were added (small increase), or the pages became images (larger increase). The result line tells you which.

**Does this work for scanned documents?**
Yes. Scans are already images, so they usually convert in Automatic mode without any loss.

**Is my document uploaded?**
No. The conversion happens in your browser tab. Courts and tenders often involve confidential documents, so you can check this in your browser's developer tools on the **Network** tab.

{{cta}}
