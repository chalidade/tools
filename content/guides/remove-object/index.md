---
title: How to Remove People or Objects From a Photo for Free
description: Paint over a person, a pole, a sign or a stray object and let on-device AI fill the gap with the background. Free, no watermark, never uploaded.
date: 2026-12-11
tool: remove-object
image: cover.jpg
---

To remove a person or an object from a photo for free, open [toowl's Remove Object from Photo](/remove-object/), add the picture, paint over what you want gone (a little past its edges, shadow included), and press **Remove marked area**. The AI fills the area with what it thinks was behind it. Press **Download JPG** when you're happy. The model runs in your browser, so the photo stays on your device and there's no watermark.

This guide shows how to mark well, how to fix a result that isn't clean, and which photos this works on (and which it doesn't).

{{cta}}

## How it works, briefly

The tool uses MI-GAN, an open "inpainting" model from Picsart AI Research, trained on Places2, a large collection of photos of real places. You show it a hole; it paints what usually surrounds a hole like that, using the colours and textures next to it.

Each marked area is cut out with some surrounding context, filled by the model at 512×512 pixels, scaled back and blended in **only where you painted**. The rest of your photo isn't touched and keeps its full resolution. The model (about 26 MB) is downloaded from this site the first time and then kept by the browser.

## Step by step

1. **Open the tool** at [lab.covatom.com/remove-object/](/remove-object/).
2. **Add a photo:** JPG, PNG, WebP, AVIF or HEIC where the browser supports it. Photos larger than 4096 px on the long side are scaled down to that, and the page says so.
3. **Set the Brush size.** The slider is in pixels of the photo. Pick a size a bit wider than the thing you're removing.
4. **Paint over the object** with **Mark** selected. Cover it completely, go a little past its edges, and include its shadow and reflection. Marked areas show in lime.
5. **Correct the marking** if needed: **Unmark** erases marks, **Undo** / **Redo** step through strokes, **Clear marks** starts over.
6. **Press Remove marked area.** The first time, "Loading the AI model…" appears; then "Filling area 1/2…" while each area is filled. **Cancel** stops it.
7. **Compare.** Press and hold **Hold: see original** to flick between before and after.
8. **Touch up and download.** Mark any leftovers and remove again. When it looks right, pick **JPG** or **PNG** under **Format** and press **Download**.

![Remove Object from Photo with a lake at sunset: a power pole and its wires are painted over in lime with a 72 px brush, ready for Remove marked area.](remove-object-marked.jpg)
*Marking a power pole and its wires on a test picture. Go a little past the edges.*

![The same picture after Remove marked area: the pole is gone and the lake is filled in, but the mountain ridges where the wires crossed are visibly smudged.](remove-object-result.jpg)
*The result. The pole is gone and the water is clean, but the sharp mountain edges behind the wires came out smudged. That area needs a second pass with smaller marks, or it's a job for a desktop editor.*

## Getting a clean result

- **Mark generously.** A leftover outline of a person or the edge of a shadow is the most common flaw. Paint a few pixels into the background all round.
- **Include shadows and reflections.** A person removed from a beach but whose shadow stays behind looks stranger than the person did.
- **Work in pieces.** For a large object, remove one part, then the next. Smaller holes have more real background around them for the model to copy.
- **Repeat to touch up.** If a patch looks blurry or has a seam, mark just that patch and remove again.
- **Use the original for comparison** (hold the button) rather than trusting your memory of the photo.

## What it handles well, and what it doesn't

The tool says it plainly on the page: it works best for **small to medium objects on backgrounds like sky, walls, roads, sand, water or grass.**

**Good jobs:**

- A stranger walking through the back of a holiday photo
- Power lines and poles against the sky
- A rubbish bin, a cone, a parked scooter on a street
- Dust spots, small stains, stickers on a wall
- Date stamps and scribbles on a scanned photo

**Hard jobs:**

- **Large objects that fill a big part of the photo.** There isn't enough real background to borrow from.
- **Objects in front of detailed, structured things:** text, faces, patterned tiles, fences, building edges, sharp mountain ridges (as in the example above). The model makes these blurry or wobbly.
- **People close to the camera**, overlapping other people.

For a cut-out instead (keep the subject, drop everything else), use [Remove Background](/remove-background/). To hide something without pretending it wasn't there (a face, a number plate, an ID number), [Censor Photo](/sensor-foto/) blurs or covers it.

Please use it on your own photos. Removing watermarks or credits from other people's work isn't what it's for.

## Tips

- **On a phone**, zoom out the page so the whole photo fits, and use your finger to paint. A larger brush is easier than many small strokes.
- **Need a bigger version afterwards?** Run the cleaned photo through [Upscale Image](/upscale-image/).
- **Edit colours too?** [Photo Editor & Presets](/edit-foto/) handles brightness, contrast and filters.

## Frequently asked questions

**Is it free with no watermark?**
Yes. No account, no credits, and the photo is saved at its own size (up to 4096 px on the long side).

**Is my photo uploaded?**
No. The model is downloaded from this site once and runs on your device.

**How long does it take?**
With WebGPU (recent Chrome, Edge and Safari), a few seconds per area. Without it, the processor does the work and it can take noticeably longer.

**Why does the filled area look blurry?**
The area was large, or the background behind it was detailed. Mark less at a time and remove in several passes.

{{cta}}
