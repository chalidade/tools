---
title: How to Extract Images From a PDF in Original Quality
description: Save every photo, logo and picture inside a PDF as its own file, at full resolution. JPEGs come out byte for byte. Free, in your browser, no upload.
date: 2026-12-11
tool: pdf-extract-images
image: cover.jpg
---

To extract images from a PDF, open [toowl's Extract Images from PDF](/pdf-extract-images/) and drop the PDF in. Every picture stored in the file appears as a card with its size in pixels, its format and the page it's on. Download them one by one, or press **Download all (ZIP)**. Photos stored as JPEG come out **byte for byte identical** to what was put into the PDF, so there's no quality loss at all. Everything happens in your browser; the PDF isn't uploaded.

This guide explains how that differs from a screenshot or a page export, shows a real example, and covers the PDFs where it finds nothing.

{{cta}}

## Extracting is not the same as exporting a page

There are two ways to get a picture out of a PDF, and they give very different results:

- **Exporting or screenshotting the page** renders the whole page at some resolution. The photo comes out at whatever size it happened to have on the page, mixed with the text around it, and re-compressed.
- **Extracting the image** takes the picture file that's stored inside the PDF, at the resolution it was embedded at. A 3000 × 2000 photo shown small on a brochure page comes out as 3000 × 2000.

So extracting is the right choice when you want the photos themselves: product shots from a catalogue, pictures from a brochure or a report, a logo from a letterhead, the photos a colleague put into a PDF instead of sending the originals. If you want the page as it looks, with text and layout, use [PDF to JPG](/pdf-to-jpg/) instead.

## Step by step

1. **Open the tool** at [lab.covatom.com/pdf-extract-images/](/pdf-extract-images/).
2. **Add your PDF** by dragging it onto the page or pressing **Choose a file**. The tool reads every image in the file; the top bar shows the count and total size, for example "4 images (748.8 KB)."
3. **Look through the cards.** Each shows a preview, the pixel size and format (for example **3000×2000 · JPG**), the page it's used on and its file size. Images are listed in page order.
4. **Download.** The download icon on a card saves that image. **Download all (ZIP)** saves them all, named after the PDF with the page and number, for example `lakeside-brochure-p1-2.jpg`.

## Example: photos from a brochure

Here's a two-page brochure for a holiday rental: a logo and a large photo on page 1, two photos side by side on page 2. All four are found:

![Extract Images from PDF with lakeside-brochure.pdf loaded. The top bar says 4 images (748.8 KB). Four cards: a round green logo, 400×400 PNG, page 1, 7.6 KB; a lake and mountains photo, 3000×2000 JPG, page 1, 459.7 KB; a similar photo with a pole, 1800×1200 JPG, page 2, 157.1 KB; and a potted plant, 2400×1800 JPG, page 2, 124.5 KB.](pdf-extract-images-list.jpg)
*Four images from a two-page brochure, at the resolution they were embedded at.*

We checked the result against the originals that went into the brochure: the three JPEGs that came out were **identical, byte for byte**, to the photos used to make it. The logo, which had a transparent background, came out as a PNG with its transparency intact.

Note how big the photos are compared to how they appear on the page: the 3000 × 2000 landscape fills only the bottom half of an A4 page. A page export at 150 dpi would have given you about 1000 pixels across.

## What comes out, and in which format

- **JPEG images** (most photos) are saved exactly as stored, as `.jpg`. No decoding, no recompression.
- **Everything else** (images stored losslessly: logos, screenshots, diagrams, graphics) is decoded and saved as **PNG**, which is lossless too. A transparent background (a "soft mask" in PDF terms) is kept.
- **An image used on several pages** (a logo in every header, for example) is stored once in the PDF and listed once.
- **The whole image** comes out, even if the PDF shows only part of it. Designers often crop a photo on the page by masking it; the extracted file is the full, uncropped picture.

## When it finds nothing (or less than you expect)

- **Scanned PDFs**: each page of a scan is one big image, so you'll get one image per page. That's often useful (the scan at its original resolution), but there are no separate photos to pull out of a scanned page.
- **Vector artwork**: charts, logos and illustrations drawn with lines and shapes (as most PDFs exported from design or office software do for charts) aren't images at all. The tool says "No images could be taken from this PDF." Use [PDF to JPG](/pdf-to-jpg/) to render the page, or open the PDF in a vector editor.
- **Special formats** are skipped, and the tool tells you how many: JPEG 2000 and JBIG2 (used by some scanners and archives), and a few unusual color spaces.
- **JPEGs with a transparency mask** come out as plain JPEGs without the transparency, because JPEG can't hold it.
- **CMYK photos** from print-ready PDFs are saved exactly as stored; some image viewers show CMYK JPEGs with odd colors. Opening and re-saving them in an image editor fixes that.
- **Password-protected PDFs** must be unlocked first with [Unlock PDF](/unlock-pdf/).

## A note on using extracted images

The images inside a PDF belong to whoever made them. Extracting your own photos from your own documents, or pictures you have permission to use, is fine; reusing someone else's photos from their brochure usually isn't. When in doubt, ask.

## Related jobs

- **Shrink the extracted photos** for a website or an email: [Compress Images](/compress-image/).
- **Convert them to another format** (for example WebP or PNG): [Convert Image Format](/convert-image/).
- **Make a PDF smaller** by shrinking the photos inside it instead of taking them out: [Compress PDF](/compress-pdf/).

## FAQ

**How do I save a picture from a PDF without losing quality?**
Extract it instead of taking a screenshot. JPEG photos come out as the exact file that was embedded; other images come out as lossless PNG.

**Can I extract images from a PDF on my phone?**
Yes. It works in mobile browsers. Tap the download icon on a card to save one image; on iPhone it can then go to Photos from the share sheet.

**Why is the extracted image bigger than it looks in the PDF?**
PDFs often show large photos at a small size. Extraction gives you the full resolution that was stored, not the size on the page.

**Why are some images missing?**
They're either drawn as vectors (not stored as pictures), in a format the tool skips (JPEG 2000, JBIG2), or part of a scanned page. The tool reports skipped images below the list.

**Is the PDF uploaded?**
No. The file is read in your browser tab, and the images are saved from there.

{{cta}}
