---
title: How to Convert JPG to DNG (and Why Not JPG to ARW)
description: Turn a JPG, PNG or HEIC photo into a DNG you can edit in Lightroom, Photoshop or Snapseed with RAW presets. Free, in your browser, and nothing is uploaded.
date: 2026-12-11
tool: image-to-dng
image: cover.jpg
---

To convert a JPG to DNG, open [toowl's Image to DNG](/image-to-dng/), drop in one or more photos (JPG, PNG, WebP or iPhone HEIC), and press **Download** (or **Download all** for a ZIP). Each photo becomes a DNG, Adobe's open RAW format, which opens in Lightroom, Lightroom Mobile, Photoshop's Camera Raw, Snapseed, darktable and RawTherapee. The conversion happens in your browser; nothing is uploaded.

People often search for "JPG to ARW" or "JPG to CR2" for the same reason. This guide explains why DNG is the format that actually works, and what a DNG made from a JPG can and can't do.

{{cta}}

## Why people want a RAW file from a JPG

The usual reasons:

- **Lightroom presets** bought or downloaded for RAW files look wrong on JPGs, or the mobile app only offers some tools for RAW.
- **A photo editing course or a contest** asks for RAW files.
- **A consistent workflow:** you want phone photos and camera photos edited the same way.
- **No more quality loss:** every time a JPG is edited and saved again it loses a little; a DNG is stored losslessly.

## Why "JPG to ARW" doesn't exist

ARW (Sony), CR2/CR3 (Canon) and NEF (Nikon) are not just file formats; they are the raw sensor readings of one specific camera model: one brightness value per pixel behind a colour filter, plus that camera's own metadata. A JPG has none of that. It's a finished picture.

A converter that claims to turn a JPG into an ARW can only produce a fake file with the wrong structure, which Lightroom and other RAW apps reject or misread. The tool explains this right on its page.

**DNG is different.** It's an open RAW format that can store either sensor data or already-processed ("linear") image data. That's what this tool writes, and RAW editors accept it as a real RAW file.

## Step by step

1. **Open the tool** at [lab.covatom.com/image-to-dng/](/image-to-dng/).
2. **Add your photos.** JPG, PNG, WebP, AVIF, BMP, GIF, or HEIC from an iPhone. You can add many at once.
3. **Wait for "Ready".** Each row shows a progress percentage while its DNG is made, then the size before and after and the pixel dimensions, for example `459.7 KB → 12.69 MB · 3000×2000`.
4. **Download.** With one photo, **Download** saves `photo.dng`. With several, **Download all** saves one ZIP called `dng-images.zip`. Each row also has its own download button. **Add** brings in more photos; **Remove all** starts over.
5. **Open it in your editor.** In Lightroom Classic: **File → Import**. In Lightroom Mobile: add the photo from Files. In Photoshop, the DNG opens in Camera Raw.

![Image to DNG with two photos converted: landscape.dng (459.7 KB → 12.69 MB, 3000×2000) and plant.dng (124.5 KB → 3.08 MB, 2400×1800), a Download all (2) button, and the note explaining why JPG to ARW isn't possible.](image-to-dng-result.jpg)
*Two test images turned into DNGs. The note below them explains the ARW question.*

## What's inside the DNG

For the curious (and for checking it opens correctly):

- The picture is stored as **16-bit linear sRGB**, the form RAW editors work in internally, so sliders like Exposure, Highlights and White Balance behave the way they do on a RAW file.
- It's compressed **losslessly** (lossless JPEG in 256×256 tiles), so saving it never loses anything more.
- It carries the colour information editors need (a colour matrix for sRGB under D65 daylight, a neutral white balance and a linear tone curve), plus a small preview for thumbnails.
- Transparent areas in a PNG become white.

That's why the DNG is much larger than the JPG: 16 bits per channel with lossless compression versus 8 bits thrown away selectively.

## What it can't do

A DNG made from a JPG is honest about its source: **it does not bring back detail or dynamic range that the JPG already lost.** Blown-out skies stay white, crushed shadows stay black, and JPEG artefacts are still there. Pulling the Highlights slider down won't reveal clouds that were never saved.

What you gain is a file that fits a RAW workflow: presets apply, the editing tools you expect are available, and nothing more is lost when you save. For photos that need real recovery, shoot in RAW on your camera or phone next time (many phones have a "RAW" or "ProRAW" option).

## Tips

- **Have a real RAW file and want a JPG?** That's the opposite direction: [ARW to JPG](/arw-to-jpg/) develops ARW, CR2, NEF, RAF and DNG files into JPG or PNG.
- **Want a quick look instead of a full edit?** [Photo Editor & Presets](/edit-foto/) applies filters directly to the JPG in your browser.
- **Photos too small for the edit you want?** [Upscale Image](/upscale-image/) enlarges them 2× or 4× first; then convert to DNG.

## Frequently asked questions

**Will Lightroom accept the DNG?**
Yes. The tool writes a standard DNG with linear image data, which Lightroom, Photoshop/Camera Raw, Snapseed, darktable and RawTherapee open as a RAW file.

**Is a DNG from a JPG "real RAW"?**
It's a real DNG file, but the data inside is the JPG's picture, not sensor data. It edits like RAW; it doesn't have RAW's extra range.

**Why is the file so big?**
16-bit data per colour, stored without lossy compression. How big depends on the photo: smooth images compress well, detailed ones less. Our 6 MP test image went from 460 KB as a JPG to 12.7 MB as a DNG.

**Is it free and private?**
Yes. No account, no limit, and the photos are converted on your device.

{{cta}}
