---
title: How to Convert Sony ARW (RAW) Photos to JPG Without Lightroom
description: Turn Sony ARW files (and CR2, NEF, RAF, DNG) into full-size JPG or PNG for free in your browser. No Lightroom, no install, and no uploading your photos.
date: 2026-12-11
tool: arw-to-jpg
image: cover.jpg
---

To convert a Sony ARW file to JPG without Lightroom, open [toowl's ARW to JPG](/arw-to-jpg/), drop in one or more `.ARW` files, keep **JPG** and **Full**, and press **Download**. The RAW data is developed inside your browser with LibRaw, the same open-source engine many desktop RAW apps use, so your photos never leave your computer.

This guide walks through a single photo and a whole card's worth, explains the settings, and is honest about where a free browser converter stops and a real RAW editor begins.

{{cta}}

## What an ARW file is, and why it won't just open

An ARW is not a picture yet. It is what the sensor of a Sony camera recorded: one brightness value per pixel behind a red, green or blue filter, plus the settings you shot with. To get a photo out of it, a program has to "develop" it: fill in the two missing colours at every pixel (demosaicing), apply the white balance, convert to a standard colour space and squeeze it into 8 bits.

Windows Photos, Google Drive previews and most phones either can't do that or only show the small JPG preview the camera tucks inside the file. That's why an ARW often looks fine in a thumbnail and then refuses to open, or opens tiny.

## Step by step: convert ARW to JPG

1. **Open the tool.** Go to [lab.covatom.com/arw-to-jpg/](/arw-to-jpg/) in Chrome or Edge on a computer.
2. **Add your RAW files.** Drag them onto the page or click **Choose a file**. You can pick many at once; files that aren't RAW are ignored.
3. **Wait for "Ready".** Each file is developed one after another (a RAW can need a few hundred MB of memory, so they don't run in parallel). Each row shows the original size, the new size, the pixel dimensions and the camera model read from the file.
4. **Choose the output.**
   - **Save as:** **JPG** (small, shares anywhere) or **PNG** (lossless, much bigger).
   - **Size:** **Full** keeps every pixel. **Half (fast)** halves the width and height, which is about four times faster and still about 6 MP from a 24 MP camera, plenty for a phone or a web page.
   - **Quality** (JPG only): 60 to 100, default 92. Above 90 the difference is hard to see; lower it if the files must be small.
5. **Download.** With one photo, **Download** saves the JPG with the same name (`DSC01234.ARW` → `DSC01234.jpg`). With several, **Download all** gives you one ZIP called `raw-photos.zip`. Every row also has its own download button.

Changing a setting re-develops the files automatically, so you can switch from JPG to PNG, or from Full to Half, without adding them again.

![ARW to JPG with one RAW file developed: Save as JPG, Size Full, Quality 92, and the row showing 12.69 MB → 483.6 KB at 3000×2000.](arw-to-jpg-result.jpg)
*A 12.69 MB RAW (here a DNG made from our own test image) developed to a full-size 3000×2000 JPG of 484 KB.*

## Which cameras and files work

The tool reads the RAW formats LibRaw supports, which covers nearly every camera made in the last twenty years:

- **Sony:** ARW, SR2, SRF (a6000-series, a7 and a9 bodies, RX100, ZV-E10 and so on)
- **Canon:** CR2, CR3, CRW
- **Nikon:** NEF, NRW
- **Fujifilm:** RAF
- **Olympus / OM System:** ORF
- **Panasonic:** RW2, **Pentax:** PEF, **Samsung:** SRW, **Leica:** RWL and DNG
- **DNG** from any camera or phone, plus a handful of older formats (3FR, IIQ, X3F, MRW, ERF, KDC, DCR)

A very new camera model can arrive before LibRaw learns its file layout. If a file can't be developed, the row says "Not a RAW file this tool can read" and the others carry on.

## How the colours are decided

The tool develops each photo the neutral way, with no "look" added:

- **White balance as shot.** It uses the white balance your camera recorded, so a photo taken on Daylight stays warm at sunset and one taken on Auto matches what you saw on the camera's screen.
- **sRGB colour.** The output is in sRGB, the colour space browsers, phones and social apps expect, so colours don't shift when you post it.
- **AHD demosaicing** for clean detail, and **highlights clipped** rather than guessed, so blown skies stay white instead of turning pink.

What it does **not** do is apply the picture profile you chose on the camera (Sony's Creative Styles or Creative Looks, Fujifilm film simulations). Those are applied by the camera to its own JPG, not stored in the RAW. If your camera JPG looks punchier, that's why: the RAW version is flatter and has more room to edit.

## When you only get the camera's preview

Developing RAW in a web page needs a browser feature called shared WebAssembly memory. Chrome and Edge allow it here; some browsers don't. In those, the tool falls back to the JPG preview the camera stored inside the file and says so with a note ("camera preview"). That preview is the camera's own rendering and usually smaller, for example 1616×1080 on many Sony bodies.

If you see that note and want full size, open the same page in Chrome or Edge. Nothing else changes.

## ARW to JPG vs. editing in Lightroom

This tool is a converter, not an editor. Use it when you want normal JPGs out of RAW files quickly: sending photos to someone, posting a few shots, or getting at pictures on a computer with no photo software. It doesn't do exposure, crop, curves or noise reduction.

If you want to edit first:

- For light fixes after converting, [Photo Editor & Presets](/edit-foto/) handles brightness, contrast, crop and filters on the JPG.
- To shrink the JPGs further for email or a website, run them through [Compress Images](/compress-image/).
- Need the other direction, a JPG you can edit like a RAW in Lightroom or Snapseed? [Image to DNG](/image-to-dng/) wraps a JPG, PNG or HEIC in a DNG.

## Tips

- **Converting a full memory card?** Pick **Half (fast)** first to check which shots are worth keeping, then switch back to **Full** for the keepers. The files re-develop on their own.
- **Big files on a laptop with little memory:** close other heavy tabs. A 60 MP RAW needs a lot of memory while it is developed; the tool frees it after each file.
- **Keep the RAWs.** A JPG throws away most of the sensor's range. Keep the ARW as your master copy and treat the JPG as the print.
- **Want to strip location data before sharing?** RAW conversions here don't carry the camera's EXIF into the JPG, but if you also share camera JPGs, [Remove Photo Metadata](/strip-exif/) cleans those.

## Frequently asked questions

**Is it free?**
Yes, on the website: no account, no watermark, no limit on the number of files.

**Are my photos uploaded?**
No. The page downloads the LibRaw engine once and runs it on your device. You can confirm in your browser's developer tools (Network tab): converting a file sends nothing.

**Can I convert ARW to JPG on a phone?**
The page opens on a phone, but it's built for a computer: RAW files are large and developing them needs memory a phone browser may not give a single tab. On an iPhone or Android, the preview fallback may be what you get.

**Does it keep my EXIF data (date, lens, settings)?**
No. The JPG is a clean image without the original metadata. If you need the shooting data kept, use your camera maker's own software.

**Why is the JPG so much smaller than the ARW?**
The ARW stores 12 or 14 bits per pixel of raw sensor data; a JPG at quality 92 stores a finished 8-bit picture, compressed. A 25 MB ARW turning into a 5–8 MB JPG at full size is normal.

{{cta}}
