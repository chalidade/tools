---
title: How to Convert Markdown to PDF (or Word) in Your Browser
description: Paste or open a .md, .txt or HTML file, check the page preview, and download a PDF or a DOCX. Tables, code blocks and task lists included. Free, no upload.
date: 2026-12-11
tool: markdown-to-pdf
image: cover.jpg
---

To convert Markdown to PDF, open [toowl's Markdown, Text & HTML to PDF](/markdown-to-pdf/), paste your Markdown or drop a `.md` file onto the page, choose the paper size, margin and font, and press **Download PDF**. The preview below the editor is the page you'll get, with headings, tables, code blocks, quotes, numbered and bulleted lists and task boxes. For a PDF with selectable text, use **Print / Save PDF** instead. For a Word file you can keep editing, press **Download DOCX**. The text never leaves your browser.

This guide turns a set of meeting notes written in Markdown into a two-page PDF and a DOCX, explains the three ways to save, and lists what Markdown features come across.

{{cta}}

## When you need this

Markdown is pleasant to write and awkward to hand over. A `README.md`, meeting notes from Obsidian or Notion, an answer you copied from a chatbot, a changelog from a repository: they all look like plain text full of `#` and `**` to anyone who opens the raw file. A PDF looks the same for everyone, prints cleanly, and can be attached to an email or uploaded to a form that only takes PDF or Word.

The usual routes are heavy: installing Pandoc and a LaTeX engine, or a code editor extension. This tool needs only the browser. It also accepts plain `.txt` files (they're read as Markdown, so ordinary text stays as it is) and HTML files or snippets.

## Step by step

1. **Open the tool** at [lab.covatom.com/markdown-to-pdf/](/markdown-to-pdf/).
2. **Add your text.** Drag a `.md`, `.txt` or `.html` file onto the page (5 MB at most), or type and paste into the box under **Write or paste here**. **Fill with an example** loads a short sample if you want to see what's supported first.
3. **Check Content is.** **Markdown / text** for Markdown and plain text, **HTML** for HTML. A dropped `.html` file switches it for you.
4. **Set the page:**
   - **Paper:** **A4** or **Letter**.
   - **Margin:** **Narrow**, **Normal** or **Wide**.
   - **Font:** **Sans** (Helvetica/Arial) or **Serif** (Georgia/Times).
   - **Enter = new line:** off, a single line break inside a paragraph is ignored, as in standard Markdown; you need a blank line to start a new paragraph. Turn it on if your text was written with one sentence per line (chat answers, notes typed on a phone) and the lines run together in the preview.
5. **Read the preview.** It updates as you type and shows the page with its margins.
6. **Save** with one of the three buttons (next section).

![Markdown, Text & HTML to PDF with project-kickoff-notes.md loaded. The editor at the top shows the raw Markdown with # headings and **bold**. Settings: Markdown / text, A4, Normal margin, Sans, Enter = new line off. The page preview below shows the title, a numbered Goals list, a Decisions table with borders and a grey header row, an Action items task list with one ticked box and two empty ones, a quote, a nested bullet list and a grey code block.](markdown-to-pdf-editor.jpg)
*Meeting notes in Markdown, laid out on an A4 page. Everything in the preview ends up in the PDF.*

## Download PDF, Print / Save PDF or Download DOCX?

| Button | What you get | Text selectable? | Best for |
| --- | --- | --- | --- |
| **Download PDF** | A PDF saved right away, each page an image | No | Sending something that must look identical everywhere |
| **Print / Save PDF** | The browser's print dialog; choose "Save as PDF" | Yes | Documents people will search, copy from or read with a screen reader |
| **Download DOCX** | A Word document built from the Markdown | Yes, and editable | Text someone will keep editing in Word or Google Docs |

**Download PDF** draws each page as you see it in the preview, so the layout can't shift, but the result is a picture of text: you can't search it or copy from it, and the file is larger (the two-page example came out at 264 KB). **Print / Save PDF** sends the same page to your browser's printer, which writes real text. In the print dialog pick **Save as PDF** (Chrome, Edge) or **PDF** at the bottom left (Safari on a Mac), and leave headers and footers off if you don't want the date and address printed on every page.

**Download DOCX** is only offered for Markdown. It doesn't copy the preview; it rebuilds the document as Word headings, lists, a real Word table and a code style, so it stays easy to edit.

## The result

![The first page of the downloaded PDF on A4: the Project kickoff title with a rule under it, the date line in bold, a Goals list numbered 1 to 3, the Decisions table, the Action items with ☑ before the first item and ☐ before the other two, Jordan's quote with a grey bar, the Open questions bullets with two indented sub-points marked ◦, and the start of the Notes section with the CSV in a grey box.](markdown-to-pdf-result.jpg)
*Page 1 of the PDF. The code block continues onto page 2 with the last line of the notes.*

What the Markdown became:

- `#`, `##` and `###` **headings** got sizes and a rule under the first two levels.
- The **table** (GitHub-style, with `| --- |`) has borders and a shaded header row. Wide tables wrap their text to fit the page.
- `1.` lists kept their **numbers**, `-` lists got **bullets** (◦ for the nested level), and `- [x]` / `- [ ]` **task items** became ☑ and ☐.
- **Code** in backticks uses a monospace font on a grey background, and fenced code blocks keep their line breaks. Long code lines wrap instead of running off the page.
- The `>` **quote** has a grey bar on its left.
- **Links** stay clickable in the printed PDF and in the DOCX.

## Things to know

- **Images from the web aren't loaded.** A Markdown image like `![logo](https://…/logo.png)` shows its alt text in brackets instead. The page never fetches anything from the internet, which is what keeps your text private. Images embedded as `data:` URLs do show.
- **No syntax highlighting.** Code blocks are monochrome. That's usually what you want on paper.
- **No math or diagrams.** LaTeX math (`$…$`) and Mermaid blocks are printed as their source text.
- **HTML mode drops `<style>` sheets** and scripts, forms and embedded media. Inline `style="…"` attributes on elements are kept, so simple colored or centered text survives. A full web page saved from a browser will look plainer than in the browser.
- **Page breaks** fall where the page is full, and you can't force one from Markdown. With **Print / Save PDF**, headings stay with the paragraph after them and code blocks aren't split across pages.
- **Very long documents** take a while with **Download PDF**, since every page is drawn as an image. **Print / Save PDF** is faster for a long manual or a thesis chapter.

## FAQ

**Is my text uploaded anywhere?**
No. The Markdown is turned into a page by JavaScript in your browser, and the PDF and DOCX are created there too. Nothing you type is sent to a server.

**Can I convert a README from GitHub?**
Yes. Open the README, press **Raw**, copy everything and paste it in, or download the `.md` file and drop it on the page. Relative image links (`docs/screenshot.png`) won't load, for the reason above.

**How do I convert a ChatGPT or Claude answer to PDF?**
Use the copy button under the answer (it copies Markdown), paste it here and press **Download PDF** or **Download DOCX**. If the lines run together, turn on **Enter = new line**.

**Does it work on a phone?**
Yes. Paste the text, scroll down to check the preview, and press **Download PDF**. On iPhone, Safari saves it to the Downloads folder in the Files app.

**Can I go the other way, from PDF to Markdown?**
Yes, with [PDF to Markdown](/pdf-to-markdown/). For Word files to PDF, see [Word to PDF](/doc-to-pdf/).

{{cta}}
