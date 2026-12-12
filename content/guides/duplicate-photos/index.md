---
title: How to Find Duplicate and Similar Photos (Free, No Upload)
description: Find exact copies, resized WhatsApp copies, edits and burst shots among your photos, keep the best of each and download them as a ZIP. Free, no upload.
date: 2026-12-11
tool: duplicate-photos
image: cover.jpg
---

To find duplicate photos, open [toowl's Find Duplicate Photos](/duplicate-photos/) and drop a folder's worth of photos onto the page (or pick several at once). Within seconds they're grouped: exact copies, the same photo at a smaller size, edited versions and near-identical burst shots. In each group the largest copy is ticked **Keep** and the others **Drop**; change the ticks if you prefer, then press **Download the kept photos** to get a ZIP without the duplicates. The photos are compared on your device and never uploaded.

This guide sorts twelve photos with four kinds of duplicates, explains the three similarity levels, and covers how to clean up afterwards.

{{cta}}

## Where duplicates come from

Photo folders fill up with copies without anyone meaning to:

- **The same file twice**, as `IMG_2041.jpg` and `IMG_2041 (1).jpg`, from downloading or importing twice.
- **Chat copies**: a photo sent through WhatsApp or Telegram and saved back is a smaller, recompressed file with a new name like `IMG-20261202-WA0007.jpg`.
- **Edits**: a brightened or filtered version saved next to the original.
- **Bursts and retakes**: five shots of the same moment, a fraction of a second apart.

A file-name or file-size comparison catches only the first kind. This tool compares what the photos *look like*.

## Step by step

1. **Open the tool** at [lab.covatom.com/duplicate-photos/](/duplicate-photos/).
2. **Add the photos:** drag them onto the page or press **Choose files** and select many at once (Ctrl+A or ⌘A in the file picker selects a whole folder). JPG, PNG, WebP and other formats your browser displays work.
3. **Wait for the comparison.** Each photo gets a small fingerprint ("Hashing…"), then they're compared ("Comparing photos…").
4. **Choose How similar:**
   - **Identical**: only the same picture, even if the file was renamed or saved again.
   - **Similar** (a good default): also resized and recompressed copies, light edits and burst shots.
   - **Loosely**: also stronger edits and shots taken a moment apart. Check these groups carefully.
5. **Go through the groups.** Each shows its photos with name, pixel size and file size. The best copy (most pixels, then the largest file) is ticked **Keep**; click a photo to switch it between **Keep** and **Drop**.
6. **Press Download the kept photos.** You get a ZIP with every photo you kept: the ungrouped ones plus the **Keep** from each group.

![Find Duplicate Photos with How similar set to Similar: 12 photos, 4 groups of matches. Group 1 pairs IMG_2044.jpg (3000×2000, 1.2 MB, Keep) with IMG-20261202-WA0007.jpg (1280×853, 30 KB, Drop). Group 2 pairs IMG_2041 (1).jpg and IMG_2041.jpg, both 3000×2000 and 1.2 MB, one kept. Below, a Download the kept photos (8) button and a note that the tool cannot delete files on your device.](duplicate-photos-groups.jpg)
*A WhatsApp copy and a renamed duplicate, found among twelve photos. Groups 3 and 4 (an edit and a burst shot) are further down.*

## What it found

The twelve test photos contained eight different pictures and four kinds of duplicates. At **Similar**, all four were found:

| Group | Kept | Dropped | Kind of duplicate |
| --- | --- | --- | --- |
| 1 | IMG_2044.jpg, 3000×2000 | IMG-20261202-WA0007.jpg, 1280×853 | Resized, recompressed chat copy |
| 2 | IMG_2041 (1).jpg | IMG_2041.jpg | Same file, two names |
| 3 | IMG_2043.jpg | IMG_2043_edit.jpg | Brightened by 12% |
| 4 | IMG_2046.jpg | IMG_2046_burst.jpg | Burst shot, framing shifted slightly |

At **Identical**, only group 2 remained. None of the eight different photos was grouped by mistake. The ZIP held the eight kept photos.

In group 2 the two files are byte-for-byte the same, so it doesn't matter which one is kept. If you care about the name, tick the one without "(1)".

## How the comparison works

Each photo is shrunk to a tiny 9 × 8 greyscale image, and the tool records, for every pixel, whether it's brighter than its neighbour to the right. That gives a 64-bit fingerprint (a *difference hash*, dHash). Resizing, recompressing and moderate brightness changes barely change it, because the overall pattern of light and dark stays the same; a different photo gives a very different one. **Identical** groups photos whose fingerprints match exactly, **Similar** allows up to 6 of the 64 bits to differ, and **Loosely** up to 12.

Because it only needs a tiny version of each photo, the comparison is quick, and it runs in a background worker so the page stays responsive with hundreds of photos.

## Things to know

- **It can't delete files on your device.** Browsers don't allow websites to delete your files, for good reason. The workflow is: download the ZIP of kept photos, check it, then delete or archive the old folder yourself.
- **Looks, not content.** Two different photos of the same place taken from different spots won't be grouped, and two very simple pictures (a plain sky, a black frame) can be grouped even if they're different shots. Glance at each group before dropping.
- **Rotation and mirroring** count as different. A photo rotated 90° isn't matched with the original.
- **Metadata isn't compared.** Dates and camera details don't affect grouping, and the ZIP contains your original files, untouched, metadata included.
- **Very large libraries:** a few thousand photos work on a laptop. For a whole phone backup, do it folder by folder.

## FAQ

**Are my photos uploaded?**
No. They're read and fingerprinted in your browser, and the ZIP is built there too. This makes it safe for family photos and documents.

**Does it work with iPhone HEIC photos?**
Only in browsers that can display HEIC (Safari). Elsewhere, convert them to JPG first with [Convert Image Format](/convert-image/).

**Can it find duplicate videos?**
No, only images.

**Can I shrink the photos I keep?**
Yes. Unzip them and run them through [Compress Images](/compress-image/), which also removes GPS data.

{{cta}}
