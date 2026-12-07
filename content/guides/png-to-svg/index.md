---
title: How to Convert a PNG or JPG Logo to SVG for Free
description: Turn a PNG or JPG logo, icon or signature into a sharp SVG vector for free, in your browser. Colour or black & white, no upload, no account.
date: 2026-12-07
tool: image-to-svg
image: cover.jpg
---

To convert a PNG or JPG logo to SVG for free, open [toowl's Image to SVG](/image-to-svg/), drop in the picture, and press **Download SVG**. The tool traces the shapes and colours into a real vector that stays sharp at any size, and it does it on your own device: the image is never uploaded.

This guide shows how to get a clean trace, when to use colour or black & white, and which pictures convert well (and which don't).

{{cta}}

## What "converting to SVG" really means

A PNG or JPG is a grid of pixels. Blow it up for a banner or a T-shirt and the edges go soft and blocky. An SVG describes shapes instead: "a circle here, this curve there, filled orange". It can be printed on a billboard and still look crisp, and it's what cutting machines like Cricut, laser cutters and embroidery software want.

Renaming a file to `.svg`, or wrapping the PNG inside an SVG, doesn't change anything: it's still pixels. To get real shapes, the picture has to be **traced**. That's what Image to SVG does, using the open-source VTracer engine.

## Step by step

1. **Open the tool.** Go to [lab.covatom.com/image-to-svg/](/image-to-svg/) in any modern browser, on a computer or a phone.
2. **Add your image.** Drag it onto the page or tap to pick it. PNG, JPG and WebP work. Very large pictures are scaled down to 2000 px on the longest side first, to keep tracing quick; the SVG still scales to any size.
3. **Look at the preview.** The original sits on the left and the SVG on the right. The trace runs again by itself a moment after you change any setting, and a line under the preview shows the file size, the number of shapes and how long it took.
4. **Pick a mode.**
   - **Colour** keeps the colours of a logo or illustration.
   - **Black & white** keeps only the dark parts, as one colour. You can then pick any **Fill colour**.
5. **Pick an outline style.** **Curves** gives smooth edges (best for most logos), **Straight** gives straight segments, and **Pixels** keeps the square pixel look, for pixel art.
6. **Download.** Press **Download SVG**, or **Copy SVG code** to paste the markup straight into HTML or a design tool.

![Image to SVG with a sample logo loaded: the original PNG on the left, the traced SVG on the right, and the Mode, Outline, Colour detail, Merge similar colours, Remove specks and Sharp corners settings below.](image-to-svg-colour.jpg)
*A flat-colour logo traced in Colour mode: 13 shapes, 8.7 KB, done in a fraction of a second.*

## Colour or black & white?

Use **Colour** for a logo, an icon or a flat illustration where the colours matter. Two sliders control it:

- **Colour detail** (1 to 7): lower keeps fewer colours and gives a smaller, simpler file; higher keeps more shades.
- **Merge similar colours**: raise it if one colour turns into several stripes of almost the same shade.

Use **Black & white** for a signature, a stamp, a one-colour icon, a sketch or text, and for anything going to a cutting machine. One slider, **Darkness threshold**, decides what counts as ink: every pixel darker than it becomes part of the shape, the rest is left out. Tick **Trace the light parts** for a light logo on a dark background.

Black & white leaves the background transparent, which is usually what you want for a sticker or a vinyl cut.

![The same logo in Black & white mode: the dark navy parts are traced, the lighter orange circle falls under the darkness threshold and is left out.](image-to-svg-black-and-white.jpg)
*In Black & white, the threshold decides what is "ink". Here the orange circle is lighter than 128, so it's dropped; raise the threshold to keep it.*

## Tips for a clean trace

- **Start from the biggest, sharpest copy you have.** A 1000 px logo traces much better than a 100 px favicon. Blurry or heavily compressed JPGs give wobbly edges.
- **Raise "Remove specks"** if the SVG is full of tiny dots from JPG noise. It drops any blob smaller than the size you set (1 to 12 px).
- **Use "Sharp corners"** (Curves only) to choose which angles stay pointed. Lower values keep more corners; higher values round more of them off.
- **Watch the shape count.** A simple logo is often a few dozen shapes. If the count climbs into the thousands, the tool warns you: the picture is probably a photo or full of gradients.
- **Want a transparent background in colour?** In Colour mode a white background is traced as a shape too. Remove it first with [Remove Background](/remove-background/), or use Black & white if one colour is enough.
- **Press "Reset settings"** to go back to the defaults if you get lost.

## What it can't do

Tracing isn't magic, and it's worth being honest about the limits:

- **Photos don't convert well.** A photo becomes thousands of small patches and a file far bigger than the JPG, and it won't look like a clean illustration. SVG is the wrong format for photos.
- **Gradients and soft shadows** turn into bands of flat colour.
- **Text is traced as shapes**, not as editable text. You can scale and recolour it, but not retype it. If you need to change the wording, retype it in a design tool.
- **Tiny or blurry logos** lose detail. For a very small source, try making it bigger first with [Upscale Image](/upscale-image/), then trace it.
- **Very complex pictures can time out.** If a trace takes more than 90 seconds the tool stops and suggests black & white, less colour detail, or more speck removal.

## How it works (in short)

When you add a picture, your browser draws it onto a hidden canvas and reads its pixels. VTracer, compiled to WebAssembly so it runs at near-native speed, groups neighbouring pixels of similar colour into areas, follows the edge of each area, and fits smooth curves to those edges. The result is stacked as SVG paths, from the background up.

All of this happens on your own device in a background worker. Nothing is sent to a server, so it's safe for a client's logo or a signature you'd rather not hand to a website.

## Frequently asked questions

**Is it really free?**
Yes. No account, no watermark and no limit on the number of images on the website. The code is open source.

**Will the SVG work in Cricut Design Space, Illustrator, Inkscape or Figma?**
It's a standard SVG made of paths with a viewBox, so it opens in all of them. For a cutting machine, Black & white usually gives the cleanest cut lines.

**Why is my SVG bigger than the PNG?**
Because the picture has many shapes, usually from a photo, noise or gradients. Lower the colour detail, raise "Remove specks", or switch to Black & white.

**Can I turn the SVG back into a PNG?**
Yes, at any size: use [SVG to PNG](/svg-to-png/), which redraws it sharp at 2×, 4× or 8×.

**I have a signature on paper. Is this the right tool?**
If you need a vector, yes: photograph it and use Black & white. If you just need a transparent picture to paste into a document, [Signature to PNG](/signature-png/) is quicker.

{{cta}}
