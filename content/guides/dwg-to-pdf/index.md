---
title: How to Open a DWG File and Convert It to PDF Without AutoCAD
description: View an AutoCAD DWG or DXF drawing and save it as a sharp vector PDF on A4 to A0, to scale, in colour or black. Free, in your browser, and no upload.
date: 2026-12-11
tool: dwg-to-pdf
image: cover.jpg
---

To open a DWG file without AutoCAD and turn it into a PDF, go to [toowl's DWG to PDF](/dwg-to-pdf/), drop in the `.dwg` or `.dxf` file, check the preview, pick a paper size, and press **Download PDF**. The drawing is read by LibreDWG running inside your browser, so the file stays on your computer, and the PDF keeps lines and text as vectors, sharp at any zoom.

This guide is for anyone who's been sent a drawing and doesn't own CAD software: a client checking a floor plan, a contractor who needs a print, a student opening a lecturer's file. It covers the paper and scale settings, layers, and the honest list of what doesn't come across.

{{cta}}

## What you need

Only a browser. The first file you open loads the DWG reader (about 8 MB, from this site); after that, opening a drawing takes a moment. It works with both formats AutoCAD saves:

- **DWG**, AutoCAD's own format, including recent versions.
- **DXF**, the exchange format most CAD programs (and many CNC and laser-cutting tools) can export.

Nothing is installed and nothing is uploaded. That matters for drawings under an NDA, or plans of someone's home.

## Step by step

1. **Open the tool** at [lab.covatom.com/dwg-to-pdf/](/dwg-to-pdf/) on a computer (a phone works too, but a drawing is easier to check on a big screen).
2. **Add the drawing.** Drag the `.dwg` or `.dxf` file onto the page. The top bar shows the file name, its format, how many layers it has, and the page it will print on, for example "A3 landscape".
3. **Look at the preview.** It shows exactly what goes into the PDF, on white paper.
4. **Pick the Paper:** **A4**, **A3** (the default), **A2**, **A1** or **A0**.
5. **Pick the Orientation:** **Auto** turns the page to match the drawing's shape; or force **Portrait** or **Landscape**.
6. **Pick the Colour:** **As drawn** keeps the drawing's layer and object colours; **Black** prints every line in black, which is how most plans are plotted.
7. **Pick the Scale:** **Fit to page** (the default) or a fixed scale (next section).
8. **Press Download PDF.** The file keeps the drawing's name with `.pdf`.

![DWG to PDF with a floor plan loaded: Paper A3, Orientation Auto, Colour As drawn, Scale Fit to page, and a preview of the plan with rooms, doors and furniture.](dwg-to-pdf-preview.jpg)
*A test floor plan (DXF, six layers) on A3, fitted to the page with its own colours.*

## Printing to scale

**Fit to page** is right when you just want to see the whole drawing. When the PDF has to be measured with a scale ruler, choose a real scale: **1:1**, **1:20**, **1:50**, **1:100**, **1:200**, **1:500** or **1:1000**.

To print to scale, the tool needs to know what one drawing unit is. Most DWG files say it (AutoCAD's `INSUNITS` setting), and then the tool simply uses it. If the file doesn't, a **Drawing units** choice appears: **mm**, **cm**, **m** or **inch**. Architectural drawings in Indonesia and Europe are usually drawn in millimetres; American ones in inches.

If the drawing doesn't fit on the paper at that scale, the tool warns you that the edges are cut off. Pick a larger paper (A1 or A0 for a big plan at 1:50) or a smaller scale (1:100 instead of 1:50).

## Choosing layers

A DWG is organised in layers: walls, doors, furniture, dimensions, text, hatching, electrical, and so on. Click **Choose** next to **Layers** to see them all, and click a layer to hide it (it gets struck through). The preview and the PDF update straight away.

This is handy when someone needs "just the walls and dimensions", or when a furniture or reference layer makes the print too busy.

![The same plan in Black at 1:50, with the Layers list open and the FURNITURE layer switched off.](dwg-to-pdf-options.jpg)
*Black lines, a 1:50 scale, and the furniture layer hidden.*

## What comes across, and what doesn't

The tool draws the drawing's **Model space**, where the actual design lives: lines, polylines (including wide ones), circles, arcs, ellipses, splines, points, solids, text and multi-line text, dimensions, leaders, hatches and blocks (with their attributes). Line weights from the file are respected.

Be aware of these differences from a print made in AutoCAD:

- **Layouts (paper space) aren't printed.** If the sender prepared a title block and viewports in a layout tab, you get the model, not that sheet. Ask them for a PDF of the layout if the exact sheet matters.
- **Fonts become Helvetica.** Text keeps its position, height and angle, but not AutoCAD's SHX or TrueType font.
- **Some objects aren't drawn yet**, such as embedded raster images or 3D solids. The page lists them under "Not drawn (not supported yet)" so you know what's missing rather than wondering.
- **Very dense hatches** are drawn as a light tint instead of thousands of individual lines; it reads the same on paper and keeps the PDF small.
- **Objects far outside the drawing** (a stray point kilometres away is common in real files) are ignored when fitting the page, and the tool tells you how many.

## Tips

- **Getting a blank page?** The drawing may only be in a layout, or all its layers are off. The tool says so when there's nothing to draw in model space.
- **Combining several sheets?** Convert each drawing, then join the PDFs with [Merge PDF](/merge-pdf/).
- **Need to edit a plan you only have as a PDF?** [PDF to DWG](/pdf-to-dwg/) pulls the vector lines and text back into a DXF that AutoCAD opens.
- **Sending it by email?** A vector PDF of a plan is usually small already; if it's not, [Compress PDF](/compress-pdf/) helps.

## Frequently asked questions

**Can I open a DWG file without AutoCAD for free?**
Yes. This page shows the drawing and saves it as a PDF, free and without an account. It's a viewer and converter, not an editor: you can't change the drawing.

**Is the PDF a vector or an image?**
A vector PDF. Lines and text stay sharp at any zoom, and text stays selectable.

**Which DWG versions work?**
The reader is LibreDWG, which reads most DWG files, from older releases up to the 2018 format that current AutoCAD versions still save. If a file can't be read, saving it as DXF from the original program usually works.

**Is my drawing uploaded?**
No. The DWG reader is downloaded to your browser and the file is processed on your computer.

{{cta}}
