---
title: How to Add Page Numbers to a PDF for Free (and Skip the Cover)
description: Number the pages of a PDF in your browser: pick 1, 1 / 10 or Page 1, the corner, and where numbering starts. No upload, no account, no watermark.
date: 2026-12-11
tool: page-numbers
image: cover.jpg
---

To add page numbers to a PDF for free, open [toowl's PDF Page Numbers](/page-numbers/), drop the file in, pick a format (**1**, **1 / 10**, **Page 1** or **- 1 -**), a position and a size, and press **Number & download**. To leave the cover unnumbered, set **Start on page** to 2 (or 3, to skip a contents page too). The numbers are added in your browser, so the file isn't uploaded, and nothing else on the page changes.

This guide covers the settings with a real 12-page handbook, the "skip the cover" setup most documents need, and how to keep numbering going across several files.

{{cta}}

## Why add page numbers after the fact

Page numbers are easy to forget until someone needs them: a reviewer wants to say "see page 7", a printed stack falls on the floor, or a thesis office, court or tender portal requires numbered pages. Often the PDF was put together from several sources (a Word file, scans, a merged bundle) and no single original has the right numbers.

Adding them to the finished PDF solves all of that in one go, and you don't need the original Word file or an Acrobat subscription.

## Step by step

1. **Open the tool** at [lab.covatom.com/page-numbers/](/page-numbers/).
2. **Add your PDF** by dragging it onto the page or pressing **Choose a file**. The first page appears as a preview.
3. **Pick a format:**
   - **1**: just the number.
   - **1 / 10**: the number and the total, which helps readers see if a page is missing.
   - **Page 1**: the word "Page" in front.
   - **- 1 -**: the number between dashes, a classic book style.
4. **Choose the position:** **Bottom** or **Top**, and **Left**, **Center** or **Right**. Numbers sit about 1 cm (28 points) from the edge of the page.
5. **Choose the size:** **Small** (9 pt), **Medium** (11 pt) or **Large** (14 pt). Medium matches most body text.
6. **Set where numbering starts** with **Start on page** and **First number** (explained below).
7. **Press Number & download.** The file is saved with `-numbered` added to its name, for example `field-methods-handbook-numbered.pdf`.

![PDF Page Numbers with a 12-page handbook loaded. Format Page 1, Bottom, Center, Medium are selected, Start on page and First number are both 1, and the preview of the cover shows "Page 1" centered at the bottom.](page-numbers-settings.jpg)
*The preview shows the first page with its number, so you can check the position and size before saving.*

## Skipping the cover and contents pages

Most documents shouldn't have a number on the cover, and many start counting at the first real page of content. Two settings handle this:

- **Start on page** is the first page in the file that gets a number. Pages before it stay clean.
- **First number** is the number printed on that page.

For the handbook in this example, the cover is page 1 and the contents are page 2, so the first chapter is page 3. Setting **Start on page** to 3 and leaving **First number** at 1 numbers the chapter pages 1, 2, 3 and so on, and the top bar confirms it: "12 pages — 10 will be numbered."

![The same handbook with format 1 / 10, Bottom, Right, Start on page 3 and First number 1. The top bar reads 12 pages — 10 will be numbered, and a note under the preview says page 1 is not numbered, so the preview shows none.](page-numbers-skip.jpg)
*Cover and contents left unnumbered. The preview shows page 1, which now has no number.*

In the saved file, page 3 says **1 / 10** and the last page says **10 / 10**. The total in the **1 / 10** format counts the numbered pages, not the pages in the file, so it stays correct when you skip the front pages.

If you'd rather count the cover even though it doesn't show a number (common in reports, where the first visible number is 2), set **Start on page** to 2 and **First number** to 2.

## Numbering across several files

**First number** also lets you continue numbering from one file to the next. If part 1 of a report ends on page 40, open part 2 and set **First number** to 41.

Often the simpler route is to combine the parts first with [Merge PDF](/merge-pdf/) and number the merged file once. If the order of the pages isn't right yet, fix it with [Organize PDF Pages](/organize-pdf/) before you number. Numbers are part of the page after saving, so moving pages around afterwards will put them out of order.

## Things to know

- **The numbers are dark gray text.** They read well on white or light pages. On a page with a dark background at the number's position, they'll be hard to see.
- **Every numbered page gets the same position.** There's no left-on-even, right-on-odd option for printed books yet, and no Roman numerals (i, ii, iii) for front matter.
- **Existing numbers aren't removed.** If the PDF already has numbers in the same corner, the new ones will overlap them. Pick another position, or another corner, to avoid the clash.
- **Rotated and landscape pages** get their number at the bottom of the page as you see it, not as it's stored in the file.
- **Text and quality don't change.** The number is added as a small piece of text; nothing on the page is redrawn or compressed.
- **Locked PDFs:** a file that only restricts printing or copying opens normally. One that needs a password to open must be unlocked first with [Unlock PDF](/unlock-pdf/).

## FAQ

**How do I add page numbers to a PDF without Acrobat?**
Open the PDF in this tool, choose the format and position, and press **Number & download**. It runs in any modern browser, including on a phone.

**How do I start page numbering from page 3?**
Set **Start on page** to 3. Pages 1 and 2 stay unnumbered. Leave **First number** at 1 if page 3 should say "1", or set it to 3 if it should say "3".

**Can I use "Page 1 of 10"?**
The closest format is **1 / 10**, which shows the same information. The total is calculated for you from the pages you number.

**Can I put the number at the top?**
Yes. Choose **Top** under **Vertical position**, then Left, Center or Right.

**Is there a limit on pages or file size?**
No limit is set by the tool. Very large files depend on your device's memory, since the work happens on your device and not on a server.

{{cta}}
