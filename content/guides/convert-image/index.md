---
title: How to Convert HEIC to JPG (and WebP, PNG, SVG) on Any Device
description: Convert iPhone HEIC photos to JPG, WebP to PNG, or SVG to a sharp PNG, many files at once, right in your browser. Works on Windows and Android. Free, no upload.
date: 2026-12-11
tool: convert-image
image: cover.jpg
---

To convert HEIC to JPG, open [toowl's Convert Image Format](/convert-image/), drop your iPhone photos onto the page, and choose **JPG** under **Convert to**. Each photo is converted as soon as it's added; press **Download all** to get them in one ZIP, or the download icon next to any single photo. The same page turns WebP, AVIF, PNG, GIF, BMP and SVG into JPG, PNG or WebP. Everything happens in your browser, so your photos never leave your device, and it works on Windows, Android and Chromebooks, where HEIC usually won't open.

This guide converts three iPhone photos from HEIC to JPG, then a logo from SVG to a high-resolution PNG, and explains which format to pick when.

{{cta}}

## Why HEIC causes trouble

iPhones save photos as HEIC (High Efficiency Image Container) by default. It's a good format: about half the size of a JPG at similar quality. But outside Apple's world it's poorly supported:

- **Windows** needs paid or optional extensions to show HEIC, and many apps still can't open it.
- **Websites and forms** (job portals, government sites, print shops, online stores) often accept only JPG or PNG and reject a `.heic` upload.
- **Android phones and older software** may show nothing at all.

Converting to JPG makes the photo open everywhere. Doing it in the browser means you don't have to upload personal photos to a conversion site.

## Step by step: HEIC to JPG

1. **Open the tool** at [lab.covatom.com/convert-image/](/convert-image/).
2. **Drop the photos** onto the page, or press **Choose a file** and select several at once. You can add more later with **Add**.
3. **Choose Convert to: JPG.** The conversion starts right away; the top bar says "Converting…" and then "Ready".
4. **Adjust Quality** if you like. 90 (the default) looks identical to the original for photos; 80 makes noticeably smaller files with little visible difference.
5. **Download.** **Download all (3)** saves a ZIP named `converted-images.zip`; the arrow next to a photo saves just that one. Files keep their names with the new extension, `IMG_5530.HEIC` becoming `IMG_5530.jpg`.

![Convert Image Format with three iPhone photos. The top bar says 3 images, Ready, with Download all (3), Add and Remove all. Convert to is set to JPG and Quality to 90, with a note that JPG has no transparency. The list shows IMG_5530.HEIC 349.9 KB to 266.8 KB, 4000×3000; IMG_5531.HEIC 1.35 MB to 504.1 KB, 4000×2667; IMG_5532.HEIC 138.3 KB to 120.2 KB, 2400×1800.](convert-image-heic.jpg)
*Three HEIC photos converted to JPG at full resolution. Each row shows the size before and after.*

The JPGs have the same pixel dimensions as the HEIC originals (4000 × 3000 stays 4000 × 3000). Here they came out smaller than the HEIC files because the default quality is 90 and the sample photos are simple; with detailed photos, a JPG is usually larger than the HEIC it came from. That's the price of compatibility.

## Step by step: SVG to PNG at any size

SVG is a vector format: it can be drawn at any size without getting blurry. Many places (social media, Word, email signatures, app stores) need a PNG instead. When you drop an SVG, an extra **SVG size** choice appears:

![Convert Image Format with bakery-logo.svg added. Convert to is PNG and SVG size is 4×. The row shows bakery-logo.svg, 520 B to 36.5 KB, 960×480, with a preview of the Crumb Bakery logo.](convert-image-svg.jpg)
*A 240 × 120 SVG logo drawn at 4× as a 960 × 480 PNG with a transparent background.*

**1×** draws the SVG at its own declared size; **2×**, **4×** and **8×** multiply it. For a logo that will be shown large or on high-resolution screens, 4× is a good choice. Pick **PNG** or **WebP** to keep a transparent background; JPG fills it with white.

## Which format should you choose?

| Format | Best for | Transparency | File size |
| --- | --- | --- | --- |
| **JPG** | Photos, anything you'll upload to a form or print shop | No (turns white) | Small for photos |
| **PNG** | Screenshots, logos, text, graphics with sharp edges | Yes | Large for photos, small for flat graphics |
| **WebP** | Web pages and apps, both photos and graphics | Yes | Smallest of the three |

If a site or person asks for "an image" without saying which, JPG for photos and PNG for everything else is the safe choice.

## Things to know

- **Inputs:** HEIC and HEIF, WebP, AVIF, PNG, JPG, GIF, BMP and SVG. HEIC is decoded by a built-in decoder, so it works in every browser, not only Safari.
- **Animated GIF and WebP** become a single still image (the first frame). To keep the animation, use [GIF ⇄ MP4](/gif-mp4/) or [Compress GIF](/compress-gif/).
- **Live Photos and HEIC bursts:** only the main still image is converted. The video part of a Live Photo is a separate file.
- **Metadata** (camera, date, GPS location) isn't carried into the converted files, because each image is redrawn. That's usually welcome when sharing; keep the originals if you want the dates for your photo library.
- **Transparency:** PNG and WebP keep it; JPG can't, so transparent areas become white.
- **A file that fails** is marked "Can't be read or converted" and skipped; the rest still convert. This happens with damaged files or a format your browser can't decode.

## FAQ

**Are my photos uploaded?**
No. They're decoded and re-encoded in your browser. You can convert a whole camera roll of personal photos without them going anywhere.

**How do I stop my iPhone from saving HEIC?**
Settings → Camera → Formats → **Most Compatible**. New photos will be JPG. When sending photos by email or AirDrop to a non-Apple device, iOS often converts them automatically too.

**How many photos can I convert at once?**
As many as you like; they're converted one after another. Very large batches on a phone may take a while.

**Can I also resize them?**
Not here. To resize while converting, use [Compress Images](/compress-image/) (its **Max size** setting), or [Crop & Resize Image](/crop-resize-image/) for one photo at exact pixels.

{{cta}}
