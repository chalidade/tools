---
title: How to Remove Location (GPS) and EXIF Data From Photos Before Sharing
description: See what a photo reveals (GPS location, date, camera) and save a clean copy without any metadata, at the same quality. Free, in your browser, nothing uploaded.
date: 2026-12-11
tool: strip-exif
image: cover.jpg
---

To remove the GPS location and other EXIF data from a photo, open [toowl's Remove Photo Metadata](/strip-exif/), drop in the picture, look at what it reveals, and press **Remove metadata & download**. You get a copy with no location, no date and no camera details, and for JPG, PNG and WebP the picture itself isn't re-compressed, so the quality is exactly the same. The photo is checked and cleaned in your browser; it's never uploaded.

Below: what's hidden in a photo, when it actually gets shared, and how to stop your phone from adding a location in the first place.

{{cta}}

## What a photo carries without you seeing it

Every photo from a phone or camera has a block of hidden information attached, called **EXIF**. Often there's more alongside it (XMP from editing apps, IPTC from news and stock workflows, plain-text comments). Typically:

- **GPS location:** latitude and longitude, often accurate to a few metres, and sometimes the altitude.
- **Date and time** the photo was taken, to the second.
- **Camera or phone model**, the lens, and the software version.
- **Shooting settings:** aperture, shutter speed, ISO, focal length.
- Sometimes the camera's serial number, the owner's name set in the camera, or editing history.

The location is the one that matters most. A photo of your new flat, your child's school uniform, or an item you're selling from home can tell a stranger exactly where you live.

## Step by step

1. **Open the tool** at [lab.covatom.com/strip-exif/](/strip-exif/) on your phone or computer.
2. **Add the photo** (JPG, PNG or WebP).
3. **Read the summary.** It shows which kinds of metadata were found ("Found: EXIF", "XMP", "IPTC", "comments/text") and, in red, **"This photo stores a GPS location."** if it does.
4. **Look at the details.** A table lists the camera, lens, date taken, software, aperture, shutter, ISO and focal length. If there's a location, you see its coordinates, a rough text map, and an **Open in map** button (it opens OpenStreetMap in a new tab only if you click it; nothing is looked up otherwise).
5. **Press Remove metadata & download.** The clean copy is saved with `-clean` in its name, for example `IMG_1234-clean.jpg`. That's the one to share.

![Remove Photo Metadata with a test photo loaded: Found EXIF, a red warning that the photo stores a GPS location, a table with camera, lens, date taken, aperture, shutter, ISO and focal length, and the coordinates 6.17539° S, 106.82715° E on a text map.](strip-exif-found.jpg)
*A test photo with location data we added ourselves: the tool shows the GPS position, camera and date before removing them.*

To check the result, open the cleaned file in the tool again: it should say "No metadata found."

## What gets removed, and what stays

The tool removes **everything that isn't needed to show the picture**:

- **JPG:** EXIF (including GPS), XMP, IPTC, comments, other app data, and the hidden extras phones attach after the image (such as small previews that carry their own copy of the EXIF).
- **PNG:** EXIF and text chunks (which also hold XMP), and the timestamp chunk.
- **WebP:** the EXIF and XMP chunks.

It **keeps** the colour profile, so colours look the same, and it doesn't touch the image data. For a JPG this matters: no re-compression means no quality loss, and the file is only smaller by the size of the metadata.

One exception: some photos are stored sideways with an "orientation" flag telling viewers to rotate them. Removing that flag would make the photo appear sideways, so those photos are re-saved upright at quality 95 instead. The tool tells you this on the page.

## Do apps remove it for me?

Sometimes, and it's easy to get wrong:

- **Social networks** such as Instagram and Facebook generally remove EXIF from the public copy when you post.
- **WhatsApp** generally removes it when you send a photo as a photo, but not when you send it **as a document**, which keeps the original file intact.
- **Email attachments, cloud-storage links, AirDrop, Bluetooth, and "send as file" in chat apps** usually send the original, location and all.
- **Marketplace and forum uploads** vary from site to site.

If you're not sure, clean it first. It takes seconds and costs nothing in quality.

## Stop your phone from adding a location

Cleaning photos one by one works, but the simplest fix is not to save the location at all:

- **iPhone:** Settings → Privacy & Security → Location Services → Camera → **Never**. Or, when sharing, tap **Options** at the top of the share sheet and turn off **Location** for that share.
- **Android:** open the Camera app's settings and turn off the option to save or tag location (its name varies by brand, for example "Save location" or "Location tags").

Keep in mind the location can be useful for your own photo library (maps, "photos from this trip"). Many people leave it on and clean only what they share.

## Tips

- **Sharing many photos?** [Compress Images](/compress-image/) also removes GPS data while it shrinks a batch for sending.
- **Documents carry metadata too.** Word, Excel, PowerPoint and PDF files store the author's name, company and edit times. [Remove PDF & Office Metadata](/strip-metadata/) cleans those.
- **Something visible in the photo itself** (a house number, a car plate, a face) isn't metadata. Blur it with [Censor Photo](/sensor-foto/) before sharing.

## Frequently asked questions

**Does removing EXIF reduce the photo's quality?**
No, for JPG, PNG and WebP the image data is copied unchanged. Only photos that rely on an orientation flag are re-saved, at quality 95.

**Is my photo uploaded to check it?**
No. The file is read and cleaned in your browser. The only optional network request is the map, and only if you press **Open in map**.

**Can I see where a photo was taken?**
Yes. If the photo has GPS data, the tool shows the coordinates, a rough map, and a link to open the exact spot on OpenStreetMap.

**Does it work for HEIC photos from an iPhone?**
Not directly. iPhones usually convert to JPG when you share or email a photo; clean that JPG. Or set the iPhone camera to "Most Compatible" (Settings → Camera → Formats) to shoot JPG.

{{cta}}
