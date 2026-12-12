---
title: How to Reduce the File Size of a Word, PowerPoint or Excel File
description: Shrink a DOCX, PPTX or XLSX by downsizing the photos inside, in your browser. Text and layout stay as they are. Free, no upload; works for ODT, ODP and ODS too.
date: 2026-12-11
tool: compress-office
image: cover.jpg
---

To reduce the size of a Word, PowerPoint or Excel file, open [toowl's Compress Word, PowerPoint & Excel](/compress-office/), drop the file in, choose **Light**, **Medium** or **Strong**, and press **Compress**. The tool shrinks the pictures inside the file and leaves everything else (text, formatting, slides, formulas, layout) exactly as it was. You see the size before and after, then press **Download**. The file is processed in your browser, not uploaded.

This guide shows a real 3.2 MB presentation shrinking to under 200 KB, explains why pictures are almost always the problem, and covers the files this won't help with.

{{cta}}

## Why Office files get so big

A Word document, presentation or spreadsheet with only text is tiny, usually well under 100 KB. When one is 10, 30 or 80 MB, the reason is almost always **photos pasted in at full camera resolution**. A phone photo is 4000 pixels wide and 2 to 5 MB, even when it's shown on a slide at the size of a postcard. Ten of those make a 30 MB deck.

Office keeps the full original unless you tell it otherwise. The fix is to resize each picture to what the page actually needs, which is what this tool does for every picture at once, without opening Word or PowerPoint.

You need it when:

- an email bounces because the attachment is over 20 or 25 MB,
- an upload portal (school, job application, tender) caps files at 5 or 10 MB,
- a deck is slow to open or to share in a chat app,
- you're archiving many documents and want them smaller.

## Step by step

1. **Open the tool** at [lab.covatom.com/compress-office/](/compress-office/).
2. **Add your file** by dragging it onto the page or pressing **Choose a file**. It accepts **DOCX, PPTX, XLSX** and the OpenDocument formats **ODT, ODP, ODS**. The top bar shows the original size.
3. **Choose the compression level:**
   - **Light**: pictures stay sharp for printing (2400 px max).
   - **Medium**: good on screens and projectors (1600 px max).
   - **Strong**: smallest, for email or WhatsApp (1100 px max).
4. **Press Compress.** You see the size before and after, the percentage saved, and how many pictures were shrunk.
5. **Press Download** (the button names the format, for example **Download PPTX**). The file keeps its format and gets `-compressed` added to its name.

## Example: a presentation full of photos

A six-slide deck with five photos, four of them straight from a phone at 4000 pixels wide, weighed 3.2 MB. At **Medium**:

![Compress Word, PowerPoint & Excel with team-offsite-photos.pptx loaded. Compression level Medium is selected with the hint Good on screens and projectors (1600 px max). The result: Before 3.2 MB, After 194 KB, minus 94 percent. Below: 5 of 5 pictures shrunk. Text, layout and picture sizes on the page are unchanged. A Download PPTX button.](compress-office-result.jpg)
*5 of 5 pictures shrunk, 3.2 MB down to 194 KB. The slides look the same; only the pictures' pixel counts changed.*

All three levels on the same file:

| Level | Longest side of each picture | Result |
| --- | --- | --- |
| Original | up to 4000 px | 3.2 MB |
| Light | 2400 px | 629 KB |
| Medium | 1600 px | 199 KB |
| Strong | 1100 px | 107 KB |

Our sample photos are simple, smooth images, which compress unusually well. Real photos with lots of detail (foliage, crowds, textures) shrink less, but a deck of full-size phone photos still typically drops to a small fraction of its size. We opened the compressed file in LibreOffice Impress to check: six slides, every picture in place, same size and position on the slide.

## Which level should I choose?

- **Light** when the document will be **printed**, or has detailed pictures people will zoom into (plans, screenshots of small text). 2400 px is enough for a full-page print.
- **Medium** for anything shown on a **screen or projector**: presentations, reports read as PDF, documents shared online. A 1080p projector is 1920 pixels wide, and a picture rarely fills the whole slide.
- **Strong** when the file just needs to be **small**: sending by email or chat, or squeezing under an upload limit.

You can try all three without reloading: pick another level and press **Compress** again.

## What changes and what doesn't

- **Pictures** in JPG and PNG format are scaled down to the level's maximum size and re-encoded. PNGs keep their transparency. A picture is replaced only if the new version is actually smaller, so small pictures and icons are left alone.
- **Everything else is untouched**: text, fonts, styles, tables, charts, formulas, slide layouts, animations, comments and tracked changes. The pictures keep their names and formats, so the document's structure doesn't change, and each picture's size on the page comes from the document itself, so the layout stays identical.
- **The file is re-zipped** at maximum compression, which saves a little extra.

## When it doesn't help much

- **No pictures, still large?** Then something else is big: embedded **video or audio** (common in presentations), **embedded fonts**, embedded **Excel workbooks** inside a Word file, or very large spreadsheets with hundreds of thousands of rows. This tool only shrinks JPG and PNG pictures. The tool tells you when a file "has no JPG/PNG pictures, so there is little to shrink."
- **Pictures already compact:** if someone already compressed the pictures in Office, the tool says "The pictures in this file are already compact."
- **Cropped pictures:** when you crop a picture in Office, the hidden part stays in the file. This tool downsizes the whole picture but doesn't remove the cropped part. In Word or PowerPoint, **Picture Format → Compress Pictures → Delete cropped areas of pictures** does that.
- **Old formats** (`.doc`, `.ppt`, `.xls`) aren't supported. Save them as `.docx`, `.pptx` or `.xlsx` first.

## Related jobs

- **A PDF that's too big**: [Compress PDF](/compress-pdf/) does the same for PDFs.
- **Single photos** before you put them into a document: [Compress Images](/compress-image/).
- **Turn the document into a PDF** for sending: [Word to PDF](/doc-to-pdf/), [PowerPoint to PDF](/ppt-to-pdf/), [Excel to PDF](/excel-to-pdf/).

## FAQ

**How do I make a PowerPoint file smaller?**
Compress it here at **Medium** for screen use or **Strong** for email. Photos are the usual cause, and they're shrunk to a sensible size while the slides stay the same.

**Will compressing change my document's layout?**
No. Pictures keep their size and position on the page; only their pixel count changes. Text and formatting aren't touched.

**Can I undo it?**
The original file isn't changed; the tool saves a new copy. Keep the original if you might need the full-resolution photos later.

**Does it work on Mac files (Pages, Keynote, Numbers)?**
No, only Office and OpenDocument formats. Export from Pages, Keynote or Numbers to `.docx`, `.pptx` or `.xlsx` first.

**Is my file uploaded?**
No. The file is opened, compressed and saved in your browser tab.

{{cta}}
