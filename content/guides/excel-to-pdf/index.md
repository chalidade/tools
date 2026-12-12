---
title: How to Convert Excel to PDF That Fits the Page
description: Turn an .xlsx or CSV into a tidy PDF table in your browser, with colors, number formats and dates kept and wide sheets fitted to the page. Free, no upload.
date: 2026-12-11
tool: excel-to-pdf
image: cover.jpg
---

To convert Excel to PDF, open [toowl's Excel to PDF](/excel-to-pdf/), drop the `.xlsx` or `.csv` file in, choose the paper size, orientation and scale, tick the sheets you want, and press **Download PDF**. Cell colors, bold text, borders, number formats (currency, percentages, dates) and merged cells come along, and the text in the PDF is real, selectable text. Columns are fitted to the page width so you don't get a sheet printed in slices across several pages. The workbook is read in your browser; it isn't uploaded.

This guide converts a two-sheet expenses workbook, explains each setting, and lists what to check in the result.

{{cta}}

## Why Excel to PDF goes wrong so often

Printing a spreadsheet to PDF straight from Excel is notorious for bad results: the last column lands alone on page 2, the page is portrait when the sheet is wide, gridlines vanish, or a tiny print area cuts the table in half. Fixing it means digging through page layout settings.

This tool lays the sheet out as a table from scratch: it measures the columns, picks portrait or landscape to fit them, shrinks the table to the page width if needed, and continues long tables onto as many pages as it takes, so you get a readable PDF in one click. Typical uses: sending an invoice, a price list, a timetable, a budget or a report to someone who doesn't use Excel, or attaching a spreadsheet to an application that only accepts PDF.

## Step by step

1. **Open the tool** at [lab.covatom.com/excel-to-pdf/](/excel-to-pdf/).
2. **Add your workbook** by dragging the `.xlsx` or `.csv` file onto the page or pressing **Choose a file**. The top bar shows the sheets found, for example "2 sheets · 2 selected".
3. **Set the page:**
   - **Paper size:** **A4** or **Letter**.
   - **Orientation:** **Auto** (landscape when the table is too wide for portrait), **Portrait** or **Landscape**.
   - **Scale:** **Fit page width** shrinks wide sheets so every column fits; **Actual size** keeps the text at its size and lets wide tables continue onto extra pages.
   - **Gridlines:** **Show** draws light cell borders everywhere, like Excel's gridlines; **Hide** keeps only the borders you set in the sheet.
4. **Choose the sheets** under **Sheets to include in the PDF**. Every sheet is ticked to start with; untick the ones you don't want. Each sheet starts on a new page.
5. **Check the preview.** Switch between sheets with the tabs above it. The label at the right shows the orientation that will be used.
6. **Press Download PDF.** The file is named after the workbook, for example `household-expenses-2026.pdf`.

![Excel to PDF with household-expenses-2026.xlsx loaded. The top bar says 2 sheets · 2 selected. Settings: A4, Auto, Fit page width, Gridlines Show. Both sheets, Expenses and By category, are ticked. The preview of the Expenses sheet shows a green title, a dark green header row with white text, dates, categories, payment types and dollar amounts, with alternate rows shaded.](excel-to-pdf-options.jpg)
*A two-sheet workbook. The preview shows the Expenses sheet with its header colors, shaded rows and dollar formats.*

## The result

The first page of the downloaded PDF:

![The first page of the PDF in landscape: the Household expenses 2026 title, the green header row, 27 expense rows with dates such as 03 Jan 2026, amounts such as $108.30, alternate shaded rows, and a bold Total of $2,364.49 with a double line above it.](excel-to-pdf-result.jpg)
*Page 1: the Expenses sheet with its formats intact, down to the double line above the total. Page 2 holds the By category sheet.*

What came across from the workbook:

- **Number formats**: `$108.30`, `34.5%`, and dates shown as `03 Jan 2026`, exactly as formatted in Excel (dates aren't printed as raw serial numbers).
- **Styles**: the dark header with white text, the shaded rows, bold text, font colors and the double border above the total.
- **Text is real text** in the PDF: you can search it and copy from it.

## Getting a better layout

- **Long titles widen column A.** Column widths are measured from the longest value in each column, like Excel's auto-fit. A long title in cell A1 makes column A as wide as the title. Merge the title across the table's columns in Excel (merged cells are supported), or put it in a cell of its own above an empty row, to keep columns tight.
- **Too many columns?** Choose **Landscape** and **Fit page width**. If the text gets too small to read, hide columns you don't need in Excel first: hidden columns and rows are left out of the PDF.
- **Want it bigger?** **Actual size** keeps the text at its normal size; wide sheets then continue on extra pages.
- **A sheet you don't want** (calculations, raw data): untick it under **Sheets to include in the PDF**.

## Things to know

- **Formulas show their saved result.** Excel stores the last calculated value with each formula, and that's what's printed. Files created by scripts (for example with Python's openpyxl) sometimes contain formulas without saved results; those cells come out empty. Open and save the file once in Excel, LibreOffice or Google Sheets to fix that.
- **Charts, images and shapes** in the sheet aren't included; the PDF contains the cell table. To include a chart, export it from Excel as an image and add it to a document.
- **Print areas, headers and footers** set in Excel's page layout aren't used; the tool makes its own layout.
- **Old formats** (`.xls` from Excel 97–2003, `.ods`) aren't supported yet. Open them in Excel or LibreOffice, save as `.xlsx`, and convert that.
- **CSV files** have no formatting, so they become a plain, clean table.

## Related jobs

- **The other way round**, tables in a PDF back into a spreadsheet: [PDF to Excel](/pdf-to-excel/).
- **Several documents into one PDF** (the spreadsheet plus a cover letter): [Merge PDF](/merge-pdf/).
- **Word files to PDF**: [Word to PDF](/doc-to-pdf/).
- **Protect the PDF** with a password before sending a budget or a payroll table: [Protect PDF](/protect-pdf/).

## FAQ

**How do I convert Excel to PDF and fit all columns on one page?**
Choose **Fit page width** (the default) and, for wide sheets, **Landscape**. Every column then fits across the page.

**How do I convert only one sheet?**
Untick the other sheets under **Sheets to include in the PDF** before downloading.

**Will the colors and formatting stay?**
Yes: fills, font colors, bold and italic, borders, alignment, merged cells and number formats are kept. Charts and pictures aren't.

**Can I convert a CSV to PDF?**
Yes. Drop the `.csv` file in and it becomes a table in the PDF.

**Is my spreadsheet uploaded?**
No. The workbook is read and the PDF is written in your browser tab.

{{cta}}
