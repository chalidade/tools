---
title: How to Upscale an Image 4x for Free Without Uploading It
description: Enlarge a small or pixelated photo 2x or 4x with Real-ESRGAN AI running in your browser. Free, no watermark, no sign-up, and the image never leaves your device.
date: 2026-12-11
tool: upscale-image
image: cover.jpg
---

To upscale an image 4x for free, open [toowl's Upscale Image](/upscale-image/), drop in the picture, keep **4×**, press **Upscale 4×**, and then **Download**. An AI model (Real-ESRGAN) runs on your own device and redraws the picture at four times the width and height, so edges stay crisp instead of turning into blurry squares. Nothing is uploaded and there's no watermark.

This guide explains when AI upscaling helps and when it can't, how big an image can be, and how to get the best result.

{{cta}}

## What "upscaling" actually does

Enlarging an image in a normal editor just stretches the pixels you have: each pixel becomes a 4×4 block, or the editor blurs the blocks together. Either way the picture gets bigger without getting any more detailed.

An AI upscaler is trained on millions of pairs of small and large images, so it has learned what edges, textures and gradients usually look like up close. Given your small image, it paints a plausible large version: sharp outlines, smooth gradients and cleaned-up JPEG blockiness. The extra detail is an informed guess, not a recovery of something the camera never captured, which is why it works best on images that are small rather than badly blurred.

The model here is **realesr-general-x4v3**, a compact Real-ESRGAN model made for real-world photos (with noise and compression), under a permissive open-source licence. It's only about 5 MB, small enough to load in a browser.

## Step by step

1. **Open the tool** at [lab.covatom.com/upscale-image/](/upscale-image/).
2. **Add the image.** JPG, PNG and WebP work. The top bar shows the size now and the size you'll get, for example `480×360 → 1920×1440 px`.
3. **Choose Enlarge: 2× or 4×.** 4× is the default.
4. **Choose Format: PNG or JPG.** The tool picks the same kind as your file (PNG for a PNG, JPG for a photo); PNG keeps transparency and is lossless but larger.
5. **Press Upscale 4×** (or 2×). The first time, "Loading the AI model…" appears for a moment. Then the image is processed in tiles ("Processing tile 3/12…") and you can **Cancel** at any point.
6. **Compare.** The result appears with a slider: drag it to see **Original** on the left and the AI version on the right. Zoom the page in (Ctrl/⌘ and +) to look at the detail.
7. **Download.** The file is saved with `-4x` or `-2x` added to its name.

![Upscale Image after enlarging a 480×360 JPG to 1920×1440: the comparison slider shows the original on the left and the 4× AI result on the right, with Download JPG above.](upscale-image-result.jpg)
*A 480×360 test image enlarged 4× to 1920×1440 (105 KB as JPG). The right side is the AI result.*

## How large can the image be?

The result has to fit in your browser's memory, so there's a limit on the input:

- **4×:** up to **2 megapixels** in (for example 1600×1200), which gives up to 32 MP out.
- **2×:** up to **4 megapixels** in (for example 2400×1600), which gives up to 16 MP out.

If your image is larger, the tool tells you and suggests 2× or shrinking it first with [Crop & Resize Image](/crop-resize-image/). In practice that's rarely a problem: images that need upscaling are usually small to begin with.

**2× is not a different, weaker model.** The model always works at 4×; a 2× result is that 4× output reduced with high-quality smoothing, which is sharper than enlarging twice with a simple method.

## How long it takes

On a laptop or phone with **WebGPU** (recent Chrome and Edge, and newer Safari), the graphics chip does the work and a small image takes seconds. Without it, the tool runs on the processor, which can take a few minutes for a large image on an older device. The progress bar shows the time remaining; leave the tab open meanwhile.

## What works well, and what doesn't

**Good candidates:**

- Small photos saved from a chat app or an old phone
- Product photos that are too small for a marketplace's minimum size
- Low-resolution logos and graphics (although for a logo, [Image to SVG](/image-to-svg/) gives a result you can scale without limit)
- Thumbnails, screenshots and frames from a video that you want to print or reuse
- Old scanned photos at low resolution

**Poor candidates:**

- **Very blurry photos** (motion blur, missed focus). The AI sharpens edges it can see; it can't invent a face that isn't there.
- **Small text.** If letters are only a few pixels tall, the model can turn them into different letters. Check text in the result carefully.
- **Faces at tiny sizes.** Faces may come out smooth or slightly changed. This model is a general one, not a face-restoration model.

## Tips

- **Upscale once, from the best source.** Upscaling an already-upscaled image just adds AI guesses on top of guesses.
- **Crop first.** If you only need part of the picture, crop it with [Crop & Resize Image](/crop-resize-image/) before upscaling: a smaller input means a faster run and a larger possible enlargement.
- **For print**, 4× of a 1000 px wide image gives 4000 px, enough for an A4 print at about 340 dpi.
- **File too big afterwards?** Save as JPG, or shrink it with [Compress Images](/compress-image/). A 4× PNG can be large.

## Frequently asked questions

**Is it really free?**
Yes. No account, no watermark, no credits, and no daily limit on the website.

**Is my image uploaded?**
No. The AI model is downloaded from this site once and runs on your device. Your image stays in the browser tab.

**Can I upscale on my phone?**
Yes. On a phone without WebGPU it's slower; start with 2× or a small image.

**Does it keep transparency?**
Yes, if you save as PNG. The transparent areas are enlarged smoothly along with the picture.

**What's the difference between this and "Enhance" in photo apps?**
Enhance filters adjust contrast and sharpness at the same size. An upscaler makes the image larger and fills in the detail the extra pixels need.

{{cta}}
