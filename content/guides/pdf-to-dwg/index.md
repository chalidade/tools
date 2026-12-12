---
title: How to Convert a PDF to DWG (AutoCAD) at the Right Scale
description: Turn a vector PDF drawing into a DXF you can open in AutoCAD and save as DWG, with lines, circles and text at true size. Free, in your browser, no upload.
date: 2026-12-11
tool: pdf-to-dwg
image: cover.jpg
---

To convert a PDF to DWG, open [toowl's PDF to DWG](/pdf-to-dwg/), drop the PDF onto the page, click the pages you want, set **Drawing scale in the PDF** to the scale printed on the sheet (for example **1:100**) and the **Output units** to **mm**, then press **Download DXF**. Open the `.dxf` in AutoCAD, BricsCAD, DraftSight or LibreCAD, and use **Save As → DWG** if you need a `.dwg`. Lines, curves, circles and text come out as editable CAD objects, measured in real-world units. This works for PDFs exported from CAD software; a scanned drawing has no lines to extract. The PDF is read in your browser, not uploaded.

This guide converts a 1:100 floor plan, shows how to check that the scale came out right, and explains what to expect from the result.

{{cta}}

## When you need PDF to DWG

Drawings travel as PDFs because anyone can open them. The trouble starts when you need to work on one: an architect sends a plan as PDF and you have to draw the electrical layout over it, a supplier's product drawing has to go into your assembly, or the original CAD file of an old project has been lost and only the PDF set remains.

Tracing the drawing by hand takes hours. If the PDF came out of a CAD program, though, the lines are still inside it as vectors, with exact coordinates. This tool reads those vectors and writes them into a DXF file, so you start from the real geometry.

## Step by step

1. **Open the tool** at [lab.covatom.com/pdf-to-dwg/](/pdf-to-dwg/).
2. **Drop the PDF** onto the page, or press **Choose a file**. Thumbnails of every page appear below the settings.
3. **Pick the pages** by clicking their thumbnails. Page 1 is selected to start with; **Select all** takes every page. Several pages are laid side by side in one drawing.
4. **Set Drawing scale in the PDF.** This is the scale the drawing was plotted at, usually printed in the title block: **1:1**, **1:20**, **1:50**, **1:100**, **1:200**, **1:500** or **1:1000**. The line under the settings explains what it does, for example "a 10 mm line on paper becomes 1,000 mm".
5. **Set Output units:** **mm**, **cm** or **m**, whatever your drawing template uses. Architectural drawings are usually in mm.
6. **Choose what to do with Filled areas.** **Keep (outlines)** puts the edge of every filled shape (solid walls, hatched areas, colored blocks) on its own layer, PDF_ISIAN. **Skip** leaves them out, which is cleaner when fills are just shading.
7. **Press Download DXF.** A summary shows what was saved, for example "15 lines · 5 circles · 11 texts".

![PDF to DWG with studio-flat-plan-1-100.pdf loaded: 2 pages, 1 selected. Drawing scale in the PDF is set to 1:100, Output units mm, Filled areas Keep (outlines). The note says sizes in the result are size on paper × 100. A green box says Saved: 15 lines, 5 circles, 11 texts, 0 fills, and lists the layers PDF_GARIS, PDF_TEKS, PDF_ISIAN and PDF_HALAMAN. Below, page 1 (the floor plan) is selected and page 2 (an elevation) is not.](pdf-to-dwg-options.jpg)
*An A3 floor plan plotted at 1:100. With the scale set to 1:100, the DXF comes out in real millimetres.*

## Check the scale before you draw on it

The PDF itself doesn't know what scale it was plotted at; it only knows sizes on paper. That's why you have to tell the tool. Getting it right means you can measure the result directly.

To check: in your CAD program, measure something whose size you know (a dimension line, a door, a grid spacing). In the sample, the plan's overall dimension reads 9000, and the outer wall in the DXF measures exactly 9000 mm; the round table has a radius of 600 mm, the same as in the original. If your measurement is off by a round factor (10×, 100×), the scale or units setting was wrong: convert again, or use AutoCAD's **SCALE** command with the factor.

If the sheet has no scale, or it says "not to scale", convert at **1:1**, measure a known length, and scale the drawing by the ratio.

## The result

Here's the downloaded DXF opened in [toowl's DWG to PDF](/dwg-to-pdf/) viewer:

![The DXF shown on an A3 sheet in the DWG to PDF tool: the sheet border, the studio flat plan with its walls as double lines, the kitchen counter in red, the round table with four chairs, two blue door swings, the room names, the 9000 and 6000 dimensions, and the title block reading STUDIO FLAT - GROUND FLOOR, Scale 1:100 @ A3, Drawing A-101.](pdf-to-dwg-result.jpg)
*The converted plan: walls, furniture, door swings, text and title block, with the colors of the original.*

What you get in the DXF:

- **Lines and polylines** for every stroked path, on layer **PDF_GARIS**. Curves (door swings, rounded corners) are turned into short straight segments.
- **Circles** stay true circles, so you can snap to their centers.
- **Text** as single-line TEXT objects on **PDF_TEKS**, at the right height and angle (the vertical 6000 dimension stays vertical).
- **Colors** matched to the nearest AutoCAD color index. Black becomes color 7, which shows black on paper and white on a dark screen.
- **The sheet edge** as a rectangle on **PDF_HALAMAN**, so you can see where the page was and delete it in one go.

The file is an AutoCAD R12 DXF, the plainest version of the format. Every CAD program opens it, and it saves as a modern DWG without complaint.

## Things to know

- **Only vector PDFs work.** If the PDF is a scan or a photo of a drawing, there are no lines inside it, only a picture, and the tool will say it found nothing on the page. Raster images inside a vector PDF (logos, photos) are left out too.
- **No blocks, dimensions or hatches as objects.** A PDF only keeps what the drawing looked like: a dimension becomes lines plus text, a hatch becomes many lines or a fill outline, and a block becomes loose geometry. Layers from the original drawing aren't in the PDF either; you get the four layers above.
- **Solid fills become outlines.** In the sample, the grey filled walls came across as their outlines only. Add a SOLID hatch in CAD if you want them filled again.
- **Fonts become the CAD program's standard font.** Text keeps its position and height, but long strings may run slightly longer or shorter than in the PDF.
- **Text drawn as outlines stays as lines.** Some CAD programs export text as curves ("TrueType as geometry"). That text arrives as lots of small lines and can't be edited as words.
- **Why DXF and not DWG?** DWG is a closed format, and no browser library writes it reliably. DXF is AutoCAD's own exchange format: opening it and saving as DWG takes a few seconds and loses nothing.

## FAQ

**Is the PDF uploaded?**
No. pdf.js reads the drawing in your browser and the DXF is written there too. Nothing about the drawing is sent anywhere.

**Can I convert a password-protected PDF?**
Not directly. If you know the password, remove it first with [Unlock PDF](/unlock-pdf/), then convert.

**Can I convert several sheets at once?**
Yes. Select several pages and they are placed side by side in one DXF, with a gap between them. To get one DXF per sheet, convert each page on its own.

**Does it work with drawings from Revit, SketchUp or SolidWorks?**
Yes, as long as the PDF was exported as vectors, which is the default for these programs. A PDF "printed" through a raster printer driver won't have vectors.

**How do I go the other way, DWG to PDF?**
Use [DWG to PDF](/dwg-to-pdf/): it opens DWG and DXF files and makes a vector PDF at the paper size and scale you choose.

{{cta}}
