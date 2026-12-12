---
title: How to Convert a PDF to Markdown (for Notes, Docs or AI)
description: Turn a PDF into clean Markdown with headings, bold, lists and tables, ready for Obsidian, Notion, GitHub or a chatbot. Free, in your browser, no upload.
date: 2026-12-11
tool: pdf-to-markdown
image: cover.jpg
---

To convert a PDF to Markdown, open [toowl's PDF to Markdown](/pdf-to-markdown/) and drop the PDF onto the page. The Markdown appears right away: headings become `#` and `##`, bold and italic become `**` and `*`, bullet and numbered lists become Markdown lists, and tables become pipe tables. Press **Download .md** to save it, or **Copy** to paste it into Obsidian, Notion, a GitHub README or a chatbot. The PDF is read in your browser and never uploaded. It works on PDFs that contain text; a scan needs OCR first.

This guide converts a two-page policy document, shows the Markdown it produces, and explains how headings and tables are recognized and where it can go wrong.

{{cta}}

## Why Markdown instead of plain text?

Copying text out of a PDF gives you a wall of words: headings look like ordinary sentences, lists lose their structure, and tables collapse into one column of cells. Markdown keeps that structure in plain text, which is why so many tools use it:

- **Note apps** (Obsidian, Logseq, Bear, Notion) show Markdown headings and lists as formatted notes, and a Markdown heading becomes a section you can link to.
- **Docs and wikis** (GitHub, GitLab, Docusaurus, MkDocs) are written in Markdown.
- **AI chatbots and RAG pipelines** understand a document better when headings and tables are marked. A table pasted as Markdown stays a table to the model, while raw PDF text can mix up the columns. Markdown is also much smaller than the PDF, so more of a long document fits in a prompt.

## Step by step

1. **Open the tool** at [lab.covatom.com/pdf-to-markdown/](/pdf-to-markdown/).
2. **Drop the PDF** onto the page, or press **Choose a file**. Reading takes a second or two per page.
3. **Read the result** in the box. The top bar says how many pages were read and how many lines of Markdown came out.
4. **Choose Page breaks** if it matters where each page ended: **None** runs the text on, **Rule (---)** puts a horizontal rule at every page boundary.
5. **Save it:** **Download .md** saves a file named after the PDF, for example `research-data-policy.md`. **Copy** puts the whole text on your clipboard.

Here's the first page of the sample PDF, a data handling policy with a title, numbered sections, a bullet list, a numbered list and a table:

![Page 1 of research-data-policy.pdf: the title Research Data Handling Policy, a line with Version 2.1 in bold and a date in italics, sections 1. Purpose, 2. Storage rules with three bullet points, 3. Before you share data with four numbered steps, and 4. Retention periods with a four-row table of data types, how long to keep them and what to do after.](pdf-to-markdown-source.jpg)
*The source PDF. Page 2 holds sections 5 and 6.*

And the Markdown the tool made from it:

![PDF to Markdown after reading research-data-policy.pdf: 2 pages, 38 lines of Markdown, with Download .md, Copy and Another file buttons and Page breaks set to None. The text box shows # Research Data Handling Policy, **Version 2.1** with the date in *italics*, ## 1. Purpose and its paragraph, ## 2. Storage rules with three lines starting with a dash, ## 3. Before you share data with lines numbered 1 to 4, and ## 4. Retention periods.](pdf-to-markdown-result.jpg)
*The same document as Markdown. The table below section 4 comes out as a pipe table.*

## What came across

From the sample, with nothing corrected by hand:

- **Headings:** the title became `#`, the six section titles `##`.
- **Bold and italic:** `**Version 2.1**`, `*1 January 2027*`, `**within 24 hours**`.
- **Lists:** the bullets became `- ` items and the steps a `1.` to `4.` list.
- **The table:** four rows with a header, as a Markdown pipe table:

```
| Data type | Keep for | Then |
| --- | --- | --- |
| Signed consent forms | 10 years | Shred |
| Raw survey responses | 5 years | Delete |
```

- **Escaping:** the file name pattern `project_date_initials` came out as `project\_date\_initials`, so the underscores aren't read as italics. That's correct Markdown; it shows as the plain name once rendered.

## How headings and tables are recognized

A PDF has no idea what a heading is. It only stores text at positions, in fonts and sizes. The tool works out the body text size (the size most of the characters use), then compares every line with it: text at least 1.6 times the body size becomes `#`, at least 1.3 times `##`, and slightly larger `###`. A short line set entirely in bold at body size, not ending in a full stop or colon, also becomes a `###` heading, because that's how many reports mark their sub-sections. Lines over 120 characters and bullet items are never headings.

Tables are found by their column gutters: when several lines in a row have gaps at the same horizontal positions, that block is read as a table, with one Markdown column per gap. This is the same engine as [PDF to Excel](/pdf-to-excel/).

## Things to know

- **Scanned PDFs have no text.** The tool says "This PDF has no text" for a scan or a photo. Run the pages through OCR first (for a single page, [OCR — Photo to Text](/ocr/) reads a photo or screenshot).
- **Images are left out.** Markdown can only link to pictures, and the PDF's pictures have no address to link to. To keep them, pull them out separately with [Extract Images from PDF](/pdf-extract-images/).
- **Bullets drawn as shapes are missed.** Most PDFs from Word or Google Docs store a bullet as a "•" character, which is recognized. Some programs, including web browsers printing a page, draw the bullet as a small filled circle instead. Those items come out as a run-on paragraph, and you'll need to add the `- ` yourself.
- **Multi-column layouts** (newsletters, academic papers) are read column by column in most cases, but a heading that spans both columns or a sidebar can land in the middle of a paragraph. Check the order on those.
- **Headers, footers and page numbers** repeat on every page and come out as text. Delete them after converting, or turn on **Rule (---)** so they're easy to spot at each page break.
- **Tables without clear gutters** (very tight columns, cells that wrap onto several lines) may come out as ordinary paragraphs.
- **Password-protected PDFs** need unlocking first with [Unlock PDF](/unlock-pdf/), if you know the password.

## FAQ

**Is my PDF uploaded?**
No. pdf.js reads the PDF in your browser and the Markdown is built there. That makes it safe for contracts, reports and other private documents you want to bring into a notes app or a local AI tool.

**Does it keep links?**
Not yet: linked text comes out as plain text. Add the links back where you need them.

**Can I convert Markdown back into a PDF?**
Yes, with [Markdown, Text & HTML to PDF](/markdown-to-pdf/). It can also save a Word file.

**What about Word?**
If you want an editable document rather than plain text, use [PDF to Word](/pdf-to-word/), which keeps fonts, sizes and layout.

{{cta}}
