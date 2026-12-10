---
title: How to Compress Images to 100 KB, 200 KB or Any Size (Free)
description: Shrink many photos at once to a size limit like 100 KB or 200 KB, or by quality, as JPG or WebP. GPS data is removed, and the photos never leave your device.
date: 2026-12-11
tool: compress-image
image: cover.jpg
---

To compress an image to a size limit such as 200 KB, open [toowl's Compress Images](/compress-image/), drop in one or more photos, set **Format** to **JPG**, pick **200 KB** under **File size limit** (or type your own number), and press **Download all**. Each photo is shrunk to the best quality that fits under the limit. The work is done in your browser, so the photos are never uploaded, and the GPS location hidden in phone photos is removed on the way.

This guide covers upload forms with a size limit, compressing for a website, PNG screenshots, and how to get the smallest file without visible damage.

{{cta}}

## Two ways to compress

- **By size limit:** you say "under 200 KB", the tool finds the highest quality that fits. This is what upload forms need: job portals, school and university registrations, government applications, marketplaces.
- **By quality:** you choose a quality level and a maximum size in pixels, and get whatever file size that gives. This is what websites, blogs and sharing need.

Both work on many photos at once.

## Step by step: compress to a size limit

1. **Open the tool** at [lab.covatom.com/compress-image/](/compress-image/).
2. **Add your photos.** JPG, PNG, WebP, GIF, BMP, AVIF, and HEIC from an iPhone. Drop several at once.
3. **Set the Format.** **JPG** is the safest for upload forms (some don't accept WebP). **WebP** is smaller at the same quality, fine for websites and chat. **Same** keeps each file's own format.
4. **Pick the File size limit:** **50 KB**, **100 KB**, **200 KB**, **500 KB** or **1 MB**, or type any number in **or type your own** (up to 20,000 KB).
5. **Leave Max size at 1920 px** for most uses, or pick **Original**, **2560 px** or **1280 px**. Smaller dimensions leave more quality per pixel inside the same file size.
6. **Download.** Each row shows the size before and after, the new pixel size, and the percentage saved. **Download all** saves a ZIP called `compressed-images.zip`; each row has its own download button too.

![Compress Images with three phone photos: Format JPG, Max size 1920 px, File size limit 200 KB, and the results 1.34 MB → 172 KB, 549 KB → 141 KB and 1012 KB → 198 KB; 2.86 MB → 511 KB in total, 83% saved.](compress-image-200kb.jpg)
*Three 4000-pixel test photos squeezed under 200 KB each, as JPG: 83% smaller in total.*

Changing any setting re-compresses all the photos automatically, so you can try 100 KB, look at the result, and go back.

**If a photo still doesn't fit**, its row says "still over the size limit": the tool tried lower quality and smaller dimensions and couldn't get under it without wrecking the picture. Choose a lower **Max size** (1280 px) or a slightly higher limit.

## Step by step: compress by quality

Set **File size limit** to **Off**. A **Quality** slider appears (30 to 95; the default is 75).

- **75–85:** hard to tell from the original on screen. A good default for websites and sharing.
- **60–70:** noticeably smaller; fine for thumbnails and chat.
- **Below 50:** blocky edges around text and sharp lines.

Combine it with **Max size**: a 12-megapixel phone photo shown at 1920 px wide on a website is wasting most of its pixels. Scaling down to 1920 px often saves more than lowering the quality.

## What else happens to your photos

- **GPS location and camera data are removed.** Re-encoding drops all EXIF metadata, so a compressed phone photo doesn't reveal where it was taken. (Photos are rotated upright first, so they don't end up sideways.)
- **Transparency becomes white in JPG.** JPG has no transparency; PNG logos with a see-through background get a white one. Use WebP or **Same** to keep transparency.
- **PNG stays PNG with "Same"**, and is shrunk by reducing it to a colour palette (the trick tools like TinyPNG use), which can make screenshots and graphics much smaller. A size limit on a PNG switches it to WebP or JPG, because PNG has no quality setting to lower.
- **You never get a bigger file.** If the original was already well compressed and the result would be larger, the original is kept (minus its metadata), and the row says "already optimal".

## Common size limits

- **Job and government application forms** often ask for a photo under 100 KB or 200 KB, sometimes with a minimum too. Check whether they also require pixel dimensions; for passport-style photos, [ID Photo](/pas-foto/) crops and sizes them correctly.
- **Email:** a dozen photos at 500 KB each is a reasonable attachment; full-size phone photos aren't.
- **Websites:** aim for under 200–300 KB for a large banner and well under 100 KB for thumbnails, in WebP if your site supports it.

## Tips

- **Need exact pixel dimensions or a crop?** Use [Crop & Resize Image](/crop-resize-image/) first, then compress.
- **Need a different format, not a smaller file?** [Convert Image Format](/convert-image/) turns HEIC, WebP, AVIF or PNG into JPG, PNG or WebP.
- **Compressing a PDF instead?** [Compress PDF](/compress-pdf/) shrinks the photos inside a PDF.
- **Only want to remove GPS, without changing the quality at all?** [Remove Photo Metadata](/strip-exif/) does that losslessly.

## Frequently asked questions

**Is it free with no limit on the number of photos?**
Yes. No account, no watermark, and as many photos as your device's memory allows.

**Are my photos uploaded?**
No. They're compressed in your browser, on your device.

**How do I compress a photo to exactly 100 KB?**
You can't hit an exact number, and forms don't ask for one: they ask for "at most". Set the limit to 100 KB and the tool gets as close below it as it can.

**Does it work on a phone?**
Yes. Pick photos from your gallery; the compressed ones are saved to your downloads (as a ZIP when there are several).

{{cta}}
