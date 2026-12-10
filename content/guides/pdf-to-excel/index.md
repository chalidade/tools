---
title: How to Convert a PDF Table to Excel Without Retyping It
description: Turn tables in a PDF into an Excel sheet with real numbers you can sum, in your browser. Multi-page tables join up. Free, no upload, no account.
date: 2026-12-11
tool: pdf-to-excel
image: cover.jpg
---

To convert a PDF table to Excel, open [toowl's PDF to Excel](/pdf-to-excel/), drop the PDF in, check the preview, and press **Download Excel**. Columns are rebuilt from where the text sits on the page, amounts such as `$1,155.00` or `12,5%` become real numbers you can add up, and a table that runs over several pages is joined into one sheet. The PDF is read in your browser; it isn't uploaded.

This guide converts a two-page sales report, explains the two settings, and is honest about the layouts that need a little cleanup afterwards.

{{cta}}

## Why copy and paste doesn't work

Copying a table out of a PDF usually gives you one long column of text, or every row crammed into a single cell. That's because a PDF doesn't contain tables. It contains pieces of text placed at x/y positions, and lines drawn around them. The "table" exists only to the eye.

So converting a PDF table means working out the table again: which pieces share a line (rows), and which vertical gaps stay empty all the way down (column boundaries). That's what this tool does, page by page. Then it writes a real `.xlsx` file with ExcelJS, in your browser.

It's useful for bank and credit card statements, invoices and price lists, financial reports, timetables, exported reports from systems that only give you PDF, and research tables in papers.

## Step by step

1. **Open the tool** at [lab.covatom.com/pdf-to-excel/](/pdf-to-excel/).
2. **Add your PDF** by dragging it onto the page or pressing **Choose a file**. The top bar shows what was found, for example "2 pages · 2 tables detected · 29 rows".
3. **Check the preview.** It looks like a spreadsheet, with column letters and row numbers. Values shown in **blue** were read as numbers.
4. **Adjust the two settings** if needed (explained below): **Sheets** and **Numbers**.
5. **Press Download Excel.** The file is named after the PDF, for example `sales-by-region-h1-2026.xlsx`. It opens in Excel, Google Sheets, LibreOffice Calc and Numbers.

## Example: a two-page sales report

Here's a sales report with 24 rows of data split over two pages, with the header row repeated on page 2 and a total line at the end:

![PDF to Excel with sales-by-region-h1-2026.pdf loaded. The top bar says 2 pages · 2 tables detected · 29 rows. Settings Merge into one and Convert to numbers are selected. The preview shows a sheet with the report title in row 1, column headers Month, Region, Product, Units, Unit price, Revenue in row 3, and data rows below; Units, Unit price and Revenue are shown in blue.](pdf-to-excel-preview.jpg)
*Every row lands in the right column, and the three number columns are real numbers (in blue).*

In the downloaded file:

- the header row appears **once**: the copy at the top of page 2 was recognized and dropped,
- **Units** are whole numbers, and **Unit price** and **Revenue** are numbers with a `$#,##0.00` format, so they still look like the PDF,
- `=SUM(F4:F28)` over the Revenue column gives **86,503.45**, exactly the total printed at the bottom of the report.

That last check is worth doing on every conversion: add up a column and compare it with the PDF's own total. If it matches, nothing was lost or split.

## The two settings

**Sheets**

- **Merge into one** (default) puts everything in one sheet, in page order, with a repeated table header kept only once. Best for a statement or a report where one table continues across pages.
- **One per page** gives each page its own sheet. Best when each page holds a different table, like a set of separate price lists.

**Numbers**

- **Convert to numbers** (default) turns text that looks like an amount into a real number: thousands separators, currency symbols (`$`, `€`, `Rp`), percentages and both decimal styles (`1,155.00` and `1.155,00`) are handled. The original look is kept through a number format.
- **Keep as text** leaves every cell exactly as written. Use it for columns that only look like numbers: account numbers, ID numbers, phone numbers, postal codes, product codes with leading zeros. Excel would otherwise drop a leading zero or show a long number in scientific notation.

## Layouts that need a little cleanup

The tool is reading positions, not a table structure, so some layouts come out less tidy. The tool itself notes that "complex layouts (overlapping columns, tables with no spacing) may not merge quite right." In practice:

- **Text wrapped onto two lines inside a cell** (a long description) can become two rows. Merge them back in Excel.
- **Columns with almost no gap between them** can be read as one column. Split it with Excel's **Data → Text to Columns**.
- **Dates stay as text** (for example "Jan 2026" or "03 Nov"), because their format varies too much to guess safely. Excel's **Text to Columns** or `DATEVALUE` converts them when you need real dates.
- **Titles, notes and totals** outside the table come along as plain rows. Delete what you don't need.
- **Two tables side by side** on one page may be merged into one wide table.

## When it can't help

- **Scanned PDFs and photos of documents** have no text layer, only a picture of text. The tool says "This PDF has no text." For a short table, [OCR — Photo to Text](/ocr/) can read the text from an image of it; for the page image, use [PDF to JPG](/pdf-to-jpg/) first.
- **Password-protected PDFs** need to be unlocked first with [Unlock PDF](/unlock-pdf/).
- **Charts** are drawings, not data. The numbers behind a chart aren't in the PDF unless they're also printed as text.

## Related jobs

- **The whole document, not only tables**, into an editable file: [PDF to Word](/pdf-to-word/).
- **Each page as a slide**: [PDF to PowerPoint](/pdf-to-ppt/).
- **The other way round**, a spreadsheet into a tidy PDF: [Excel to PDF](/excel-to-pdf/).

## FAQ

**How do I convert a bank statement PDF to Excel?**
Open it here, keep **Merge into one** so all pages become one list, and download. Use **Keep as text** if the statement has account or reference numbers you need exactly as written; otherwise keep numbers on so you can sum the amounts.

**Will my numbers be real numbers or text?**
Real numbers, shown in blue in the preview, unless you choose **Keep as text**. You can sum, sort and chart them straight away.

**Does it keep colors, fonts and borders?**
Rows that belong to a detected table get borders and bold text stays bold, but colors, cell backgrounds and fonts from the PDF aren't copied. The aim is clean, usable data.

**Is my PDF uploaded?**
No. Statements and reports are exactly the files you shouldn't send to unknown servers. Here the PDF is read in your browser tab and the Excel file is written there too.

**Can it convert a PDF to Google Sheets?**
Download the `.xlsx` and open it in Google Sheets (**File → Import**, or drop it into Google Drive). Everything carries over.

{{cta}}
