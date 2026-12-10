---
title: How to Redact a PDF for Free (So the Text Is Really Gone)
description: Black out names, account numbers or whole rows in a PDF so they can't be copied back out. Free, in your browser, no upload. Why a black box alone isn't enough.
date: 2026-12-11
tool: redact-pdf
image: cover.jpg
---

To redact a PDF for free, open [toowl's Redact PDF](/redact-pdf/), drop the file in, and drag across each piece of information you want to hide. Every mark becomes a black box. Press **Redact**, then **Download PDF**. The pages you marked are re-rendered as images with the boxes burned in, so the hidden text is removed from the file, not just covered. It all happens in your browser, so the document isn't uploaded.

This guide shows a real redaction of a bank statement, explains why drawing a black rectangle in an ordinary editor doesn't redact anything, and lists what to check before you send the file.

{{cta}}

## Covering is not redacting

The most common redaction mistake is drawing a black box over text (in a PDF editor, in Word before exporting, or with a highlighter set to black) and thinking it's gone. It isn't. The box is a shape on top; the text underneath is still in the file. Anyone can:

- **select and copy** the "hidden" text and paste it somewhere,
- **search** for it with Ctrl+F,
- **delete or move the box** in any PDF editor,
- or extract all text with a converter.

This has gone wrong in public many times, with court filings, government reports and company documents whose blacked-out passages were readable by copying and pasting. Real redaction means the information is no longer in the file at all.

That's what this tool does: it renders the marked page as a picture, paints the black boxes into that picture, and replaces the original page with it. The text that was under the box (and the rest of that page's text layer) is gone from the PDF.

## When you need to redact

- **Proof of income or address:** a landlord or a visa office needs your bank statement, but not every transaction on it.
- **Sharing a contract or invoice** as an example, without the other party's name, prices or bank details.
- **ID copies:** hiding the ID number or photo on a copy where they're not needed.
- **Legal and HR documents:** removing names of third parties, medical details, or personal data before disclosure.
- **Screenshots of documents** for a blog post, a support ticket or a forum.

## Step by step

1. **Open the tool** at [lab.covatom.com/redact-pdf/](/redact-pdf/).
2. **Add your PDF** by dragging it onto the page or pressing **Choose a file**. Every page is shown.
3. **Mark what to hide.** Drag across each area on the page, in any direction. A black box appears where you dragged. Mark as many areas on as many pages as you need. Made a mistake? **Undo** above the page removes the last box on that page.
4. **Choose the resolution** of the redacted pages: **100 dpi · small**, **150 dpi · standard** (the default), or **200 dpi · sharp**. Higher means crisper text on those pages and a bigger file.
5. **Press Redact.** The button shows the count, for example **Redact 3 area(s)**. A progress bar follows the pages.
6. **Press Download PDF.** Check the result (see the checklist below) before sending it.

## Example: a bank statement as proof of income

Here a statement is redacted for a rental application: the landlord should see the salary coming in and the balance, but not the account holder's name and account number (the application already has those), or what the money was spent on.

![Redact PDF with a one-page bank statement. Three black marks cover the account holder name, the account number and four expense rows in the transactions table. The salary row, the opening and closing balances and the period stay visible. Below: the resolution choice set to 150 dpi standard, an amber note about pages being re-rendered as images, and a Redact 3 area(s) button.](redact-pdf-marked.jpg)
*Three areas marked: name, account number, and four expense rows. The salary and balances stay readable.*

The downloaded file looks like this. Copying text from it gives nothing, because the page is now one image:

![The redacted statement: Sample Bank header and the period are visible, the account holder and account number are solid black boxes, the salary and interest rows are visible, and a large black box replaces four transactions.](redact-pdf-result.jpg)
*The result. Underneath the black boxes there is nothing left to copy, search or uncover.*

Mark generously. A box that misses the top of a tall letter or the end of a number leaves a clue; extend each box a little past the text.

## What happens to the rest of the file

- **Only pages with marks are re-rendered.** Pages you didn't mark stay exactly as they were: real text, sharp at any zoom, searchable.
- **Redacted pages become images.** On those pages, text can no longer be selected, copied or searched, and links and form fields on them are gone. That's the price of real redaction. If you need the rest of that page to stay searchable, there's no way around it with this tool.
- **The file gets bigger.** A page image is larger than a page of text. Our one-page statement went from 34 KB to 90 KB at 150 dpi. For a long document with many marked pages, 100 dpi keeps the size down; text stays readable at that resolution on screen.

## Checklist before you send it

Redaction is only as good as what you remembered to mark. Before sending:

1. **Search for the information** in the downloaded file with Ctrl+F (⌘F): the name, the number, the word. It should not be found.
2. **Check every page.** The same account number often appears in a header or footer on every page. Each page needs its own marks.
3. **Check document properties.** The tool's note says it plainly: "Document properties (title, author) are left as they are." Open the file's properties in your PDF reader; if the title or author field contains a name you're hiding, that's a leak. Rename the file too: `statement-alex-morgan.pdf` gives away what the redaction hid.
4. **Look beyond the page.** Bookmarks, comments and attachments on unmarked pages stay in the file. If the document has those and they might contain sensitive information, ask for a clean copy or print the document to PDF first.

## Related jobs

- **Hiding faces or plates in a photo** instead of a PDF: [Censor Photo](/sensor-foto/).
- **Removing whole pages** instead of parts of them: [Organize PDF Pages](/organize-pdf/).
- **Adding a "copy for…" label** so a document can't be reused elsewhere: [Watermark PDF](/watermark-pdf/).
- **Locking the redacted file** with a password before emailing it: [Protect PDF](/protect-pdf/).

## FAQ

**How do I black out text in a PDF so it can't be copied?**
Mark the text in Redact PDF and download the result. The marked pages are rebuilt as images with the black boxes in them, so the text underneath is gone, not hidden.

**Can I redact a PDF in Edit PDF or Word instead?**
You can draw black boxes there, but the text underneath stays in the file. Edit PDF warns about this itself. Use Redact PDF for anything sensitive.

**Can someone undo the redaction?**
No. There is no hidden layer to remove: the black area is part of the page image, and the original text on that page has been removed from the file.

**Is the PDF uploaded?**
No. The pages are rendered and rebuilt in your browser tab. That matters here more than anywhere, since the whole point is that the information doesn't spread.

**Does it work on scanned PDFs?**
Yes. Mark the areas on the scan as usual. If the scan had a searchable text layer (OCR), that layer is removed on the pages you redact.

{{cta}}
