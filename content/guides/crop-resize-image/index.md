---
title: How to Crop and Resize a Photo to an Exact Size in Pixels
description: Crop a photo to 1:1, 4:5, 16:9 or freely, then resize it to exact pixels such as 1080×1350. Rotate and flip too. Free, in your browser, nothing uploaded.
date: 2026-12-11
tool: crop-resize-image
image: cover.jpg
---

To crop and resize a photo to an exact size, open [toowl's Crop & Resize Image](/crop-resize-image/), drop the photo onto the page, pick a **Crop ratio** (for example **4:5**), drag the box over the part you want, set **Output size** to **Custom** and type the width in pixels (for example **1080**). The height follows the ratio, so you get 1080 × 1350. Then press **Download**. The photo is cropped and resized in your browser and never uploaded.

This guide crops a landscape photo into a 1080 × 1350 portrait for social media, explains each setting, and lists common sizes you might need.

{{cta}}

## Why crop and resize are separate steps

**Cropping** decides *which part* of the picture you keep, and its shape (the aspect ratio). **Resizing** decides *how many pixels* the result has. Most requests combine both: "a square profile picture, 400 × 400", "a 16:9 banner, 1920 × 1080", "a 4:5 post, 1080 × 1350". If you only resize a photo to a different shape, it gets squashed; if you only crop, the file stays huge.

This tool does both in one pass, so the picture is scaled once, from the original pixels, which keeps it sharp.

## Step by step

1. **Open the tool** at [lab.covatom.com/crop-resize-image/](/crop-resize-image/).
2. **Drop your photo** onto the page, or press **Choose a file**. JPG, PNG, WebP and other formats your browser can display work; for iPhone HEIC photos, see the last section.
3. **Choose the Crop ratio:** **Free**, **Original**, **1:1**, **4:3**, **3:2**, **16:9**, **4:5** or **9:16**. The crop box snaps to that shape, as large as fits.
4. **Place the crop.** Drag the box to move it; drag a white handle to make it smaller or larger (the ratio stays fixed unless you chose **Free**). The grid of thirds helps line up the horizon or a face. **Reset crop** starts over.
5. **Rotate or flip** if needed with the buttons above the photo: rotate left, rotate right, flip horizontally, flip vertically.
6. **Set the Output size:** **100%** keeps the cropped area's own pixels; **75%**, **50%** and **25%** shrink it; **Custom** lets you type **Width (px)** and **Height (px)**. With the link button on, typing one fills in the other.
7. **Pick the Format:** **Same** as the original, or **JPG**, **PNG** or **WebP**. JPG and WebP have a **Quality** slider (90 by default).
8. **Check the summary** at the top, for example "4000 × 2667 px · 1.34 MB → crop 2134 × 2667 → output 1080 × 1350 px", then press **Download JPG** (the button names the format).

![Crop & Resize Image with a 4000 × 2667 photo of mountains at sunset. The summary reads crop 2134 × 2667, output 1080 × 1350 px. A 4:5 crop box with a grid of thirds covers the middle of the photo. On the right: Crop ratio 4:5, Output size Custom with Width 1080 and Height 1350 linked, Format Same, Quality 90, and a Download JPG button at the top.](crop-resize-image-options.jpg)
*A wide photo cropped to a 4:5 portrait and resized to 1080 × 1350 pixels.*

The downloaded file is named after the original plus the new size, `IMG_20261201_081530-1080x1350.jpg`, so it doesn't overwrite your photo. It came out at exactly 1080 × 1350 pixels and 89 KB, down from 1.34 MB.

![The result: a portrait crop of the sunset photo showing two mountain peaks with the sun between them, the lake and the shore below.](crop-resize-image-result.jpg)
*The 1080 × 1350 result, shown smaller here.*

## Common sizes

| What it's for | Ratio | Pixels |
| --- | --- | --- |
| Square post or profile picture | 1:1 | 1080 × 1080 (profile: 400 × 400 is plenty) |
| Portrait social post | 4:5 | 1080 × 1350 |
| Story, Reel or TikTok cover | 9:16 | 1080 × 1920 |
| YouTube thumbnail, presentation slide | 16:9 | 1280 × 720 or 1920 × 1080 |
| Standard print (6 × 4 in, 15 × 10 cm) | 3:2 | 1800 × 1200 at 300 dpi |
| Website header | Free | Whatever the site asks, often 1920 wide |

Platforms change their recommendations now and then, so if a site states its own size, use that.

## Tips for a better result

- **Crop first, then shrink.** Don't upscale: if the cropped area is smaller than the size you type, the picture is stretched and gets soft. The summary shows the crop size, so you can see when that would happen. If you really need more pixels, use [Upscale Image](/upscale-image/) on the cropped picture.
- **Use the grid.** Putting the horizon on a third line and the subject on a crossing point usually looks better than centering everything.
- **PNG for graphics, JPG for photos.** PNG keeps screenshots, logos and text crisp and keeps transparency, but photos as PNG are large. JPG at quality 80–90 is ideal for photos. WebP is smaller still and works on all current browsers and most sites.
- **Need a file under a size limit?** After cropping, run it through [Compress Images](/compress-image/).

## Things to know

- **Photos are shown upright.** Phones store the camera's orientation as a tag; the tool applies it before cropping, so a sideways photo appears the right way up and is saved that way.
- **Metadata is not copied.** The picture is redrawn, so camera details, date and GPS location are left out of the result. That's usually a plus when you share it. To remove them without cropping, use [Remove Photo Metadata](/strip-exif/).
- **Transparency** is kept in PNG and WebP. JPG has none, so transparent areas turn white, as the note under the format choice says.
- **iPhone HEIC photos** may not open in browsers other than Safari. Convert them first with [Convert Image Format](/convert-image/), which reads HEIC everywhere.
- **One image at a time.** To shrink many photos at once to a maximum size, use [Compress Images](/compress-image/) and its **Max size** setting.

## FAQ

**Is my photo uploaded?**
No. The photo is decoded, cropped and resized by your browser on your own device. Nothing is sent anywhere.

**How do I crop without changing the size?**
Leave **Output size** at **100%**. The result has exactly the pixels inside the crop box.

**How do I resize without cropping?**
Choose **Original** as the ratio, keep the box at full size, and set the **Output size**.

**Can I make a circle crop for a profile picture?**
Crop to **1:1**. Profile pictures are stored square and shown as circles by the platform, so a square is what they expect.

{{cta}}
