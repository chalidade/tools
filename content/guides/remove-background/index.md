---
title: How to Remove an Image Background for Free (No Upload)
description: Cut out the subject of a photo and save a transparent PNG, or put it on white, red, blue or a blur. Free, no watermark, and the photo never leaves your device.
date: 2026-12-11
tool: remove-background
image: cover.jpg
---

To remove a background from an image for free, open [toowl's Remove Background](/remove-background/), add the photo, press **Remove background automatically (AI)**, tidy the edge if needed, and press **Download PNG**. The AI model runs inside your browser, so the photo is never uploaded, and the result has no watermark.

Below: the one-tap way, the manual tools for when the AI misses a bit, how to put the subject on a white or coloured background (for product photos and ID photos), and what the tool can't do.

{{cta}}

## Why not just use any background remover?

Most background removers send your photo to a server and send the cut-out back. Many then give you a small preview for free and charge for full size, or add a watermark. For a product photo that may not matter; for a picture of your kids, your face for an ID, or a confidential document scan, it does.

Here, the cut-out is computed on your own device. The first time you use the AI, the page downloads the model and the engine that runs it (about 12 MB, from this site) and the browser keeps them. After that, removing a background doesn't touch the network at all.

## Step by step: remove a background with one tap

1. **Open the tool** at [lab.covatom.com/remove-background/](/remove-background/). It works on a computer and on a phone.
2. **Add a photo.** Drop it on the page or pick it. JPG, PNG and WebP all work.
3. **Press Remove background automatically (AI).** The first run shows "Loading the AI model…" while the model downloads; later runs only take a moment. The removed part turns into a checkerboard.
4. **Check the edge.** Switch **View** to **Review**: removed areas stay faintly visible in red, so you can see if a leaf, a strand of hair or a corner of the product went missing. Use **Zoom** (100%, 200%, 400%) to look closely.
5. **Fix what's wrong** with the tools on the left (next section). **Undo** steps back, **Reset** starts over.
6. **Download.** Press **Download PNG**. The file keeps its name with `-no-background` added, and the background is transparent.

![Remove Background after the one-tap AI cut-out: a potted plant on a transparent checkerboard, with the Wand, Color, Lasso, Box and Brush tools above and the Edges and New background options on the right.](remove-background-result.jpg)
*Our test photo after one tap: the wall and the table are gone, the plant and its pot are kept.*

## Fixing the edges by hand

The AI is good at "the obvious subject in the middle". It struggles when the subject and the background have similar colours, with very fine detail like flyaway hair, and with pictures that have no single subject. Five tools let you correct it. Each one works with an **Action**: **Erase** removes, **Restore** brings pixels back.

- **Wand:** click the background, and the connected area with a similar colour is selected. Good for a plain wall or sky. **Color tolerance** (default 25) decides how different a colour may be and still count.
- **Color:** click one colour and every similar pixel in the whole image is selected, even if it isn't connected. This is the one for the white background showing between the letters of a logo.
- **Lasso:** hold the click and draw around the object. Choose **Outside selection** to wipe everything around it in one go, or **Inside selection** to remove one thing.
- **Box:** the same, with a rectangle.
- **Brush:** paint to erase or restore. The **Brush size** slider sets the width. With **Restore**, paint over a leaf tip the AI cut off.

You don't have to use the AI at all. For a logo or a product on a plain background, the Wand or Color tool alone often gives a cleaner edge than the model.

## Cleaner edges: shrink and smooth

Two settings under **Edges** change how the border of the cut-out looks:

- **Shrink edges (remove leftover background color):** pulls the edge in by **1 px** (the default), **2 px** or **3 px**. If you see a thin white or green fringe around the subject after removing a background, raise this.
- **Smooth edges:** **Sharp**, **Smooth** (default), **Soft** or **Very soft**. Softer edges blend better when you put the cut-out on a new background; sharp is right for logos and graphics.

## Putting the subject on a new background

Under **New background**, choose what goes behind the subject:

- **Transparent:** the classic cut-out, saved as PNG.
- **White:** for marketplace product photos (many shops want a plain white background).
- **Red** or **Blue:** the standard colours for Indonesian ID and school photos. For a full passport or ID photo with the right size, [ID Photo](/pas-foto/) does the cropping and printing layout as well.
- **Other:** any colour from the colour picker.
- **Blurred:** keeps the original background but blurs it, like a phone's portrait mode. **Blur strength** goes from 1 to 10.

With a coloured or blurred background you can also pick the **Format**: **PNG** or **JPG** (smaller, good for upload forms).

![The same cut-out with New background set to White and the Format choice of PNG or JPG.](remove-background-white.jpg)
*Switching New background to White, ready for a shop listing.*

## Honest limits

- **Large photos are scaled down to 3000 px** on the longest side so the tool stays fast in a browser; the page tells you when that happened. That's still more than enough for web shops, social media and most prints.
- **Hair and fur** are the hardest case for any remover. Expect to touch up with the Brush and a softer edge.
- **Glass, smoke and see-through fabric** can't be "partly transparent" from a single photo; they come out either kept or removed.
- **Busy scenes** with several people or objects confuse the AI about what the subject is. Use the Lasso with **Outside selection** first, then the AI or the Brush.

## Tips

- **Shoot for it.** A subject in front of a plain, contrasting background gives a clean cut with almost no touch-up.
- **Remove an object instead of the background?** [Remove Object from Photo](/remove-object/) fills the hole with surrounding detail.
- **Making a sticker or a profile picture?** After the cut-out, [WhatsApp Sticker Maker](/stiker-wa/) and [Profile Picture Maker](/foto-profil/) take it from there.
- **Need a smaller file** for a website? Run the PNG through [Compress Images](/compress-image/).

## Frequently asked questions

**Is it really free, without a watermark?**
Yes. No account, no watermark, no credits, and the saved image is the size you see (up to 3000 px).

**Does it work on a phone?**
Yes. On a phone, the first AI run is slower while the model loads; after that it takes a few seconds.

**Is my photo uploaded?**
No. Only the AI model is downloaded, from this site, once. Your photo is processed on your device.

**Why is there a coloured outline around my subject?**
That is leftover background colour at the edge. Set **Shrink edges** to 2 or 3 px, and choose **Smooth** or **Soft** edges.

**Can I remove the background from many photos at once?**
Not in this tool: it edits one photo at a time so you can check each edge.

{{cta}}
