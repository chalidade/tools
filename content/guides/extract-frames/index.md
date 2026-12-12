---
title: How to Get a Still Image From a Video in Full Resolution
description: Save one exact frame from a video as a full-resolution PNG or JPG, or grab a frame every few seconds as a ZIP. Sharper than a screenshot. Free, no upload.
date: 2026-12-11
tool: extract-frames
image: cover.jpg
---

To get a still image from a video, open [toowl's Extract Video Frames](/extract-frames/), drop the video onto the page, pause on the moment you want (the **‹** and **›** buttons step one frame at a time), and press **Capture this frame**. The frame is saved at the video's full resolution, for example 1920 × 1080 or 3840 × 2160, not at the size of your screen. To grab many frames at once, use **Auto capture** with **Every N seconds** or **Number of frames** and download them as a ZIP. The video stays on your device.

This guide pulls six evenly spaced frames out of a 1080p phone video, explains manual capture, and compares the image formats.

{{cta}}

## Why not just take a screenshot?

A screenshot captures what's on your screen: the video scaled to the player's size, often with the play bar, subtitles or a pause icon on top, and blurred by the scaling. On a phone, a 4K video becomes a screenshot of roughly 1080 pixels wide at best.

Extracting the frame reads the picture straight from the video file. You get every pixel the camera recorded and nothing else. That matters when you want a photo from a video (a child's expression, a goal, a wildlife moment), a thumbnail for YouTube, a reference image for a design, frames for a report or a training dataset, or the exact frame where something happened.

## Step by step: one frame

1. **Open the tool** at [lab.covatom.com/extract-frames/](/extract-frames/).
2. **Drop the video** (MP4, MOV, WebM or MKV) onto the page, or press **Choose a file**. The top bar shows its resolution, frame rate, length and size, for example "1920×1080 · 30 fps · 0:20 · 44.1 MB".
3. **Find the moment.** Play the video and pause near it, or drag the player's progress bar.
4. **Fine-tune with ‹ and ›** (**Previous frame**, **Next frame**). Each press moves one frame, a thirtieth of a second at 30 fps, so you can land on the sharpest frame or the exact instant.
5. **Press Capture this frame.** A thumbnail appears below with its time code.
6. **Save it** with the download icon under the thumbnail.

## Step by step: many frames at once

1. **Pick the Image format** on the right: **PNG**, **JPG** or **WebP**.
2. **Under Auto capture, choose the Method:**
   - **Every N seconds**: type the **Interval (seconds)**, for example `1` for one frame a second or `0.5` for two.
   - **Number of frames**: type how many, and they're spread evenly over the video.
3. **Press Capture** (the button names the count, for example **Capture 6 frames**). Progress is shown; **Stop** ends it early and keeps what's done.
4. **Review the thumbnails.** **Jump to this time** takes the player to a frame; **Discard** removes one you don't want.
5. **Press Download all (.zip).**

![Extract Video Frames with a 1920×1080, 30 fps, 20-second phone video of a sunset. The player has Previous frame, Next frame and Capture this frame buttons and a note that frames are saved at the original resolution 1920×1080. On the right, Image format is JPG, Auto capture method Number of frames, 6, and a Capture 6 frames button. Below: 6 frames, 2.4 MB, Download all (.zip), and six thumbnails at 0:01.67, 0:05.00, 0:08.33, 0:11.67, 0:15.00 and 0:18.33.](extract-frames-result.jpg)
*Six frames spread evenly over a 20-second clip, each saved as a 1920 × 1080 JPG.*

The ZIP held six JPGs, each 1920 × 1080, named with the video's name and the time of the frame, for example `VID_20261128_170312-0m08.33s.jpg`. The time in the name makes it easy to find the moment in the video again.

Up to 300 frames can be captured at a time. For a long video, increase the interval so the count stays under that.

## PNG, JPG or WebP?

| Format | Use it for | Size of one 1080p frame |
| --- | --- | --- |
| **PNG** | Editing, print, screenshots of text or UI, machine learning datasets: no compression loss at all | Largest |
| **JPG** | Sharing, thumbnails, documents | About 400 KB in our test |
| **WebP** | Websites | Smaller than JPG at the same quality |

JPG and WebP frames are saved at quality 92, which looks identical to the frame in the video. Remember that the video itself is already compressed: PNG keeps the frame exactly as decoded, but it can't add back detail the video never had.

## Things to know

- **The frame is exact.** It's decoded from the file at the time you chose, not copied from the screen, and phone videos shot sideways are turned the right way up.
- **Motion blur** is part of the video. Fast action filmed at a normal shutter speed shows blur in single frames; step through a few frames with **‹** and **›** and pick the sharpest.
- **Formats:** MP4, MOV, WebM and MKV. It needs a browser with WebCodecs: Chrome, Edge, Safari 16.4+ or Firefox 130+.

## FAQ

**Is my video uploaded?**
No. Frames are decoded and saved in your browser with Mediabunny. Nothing leaves your device.

**Can I get a higher resolution than the video?**
No tool can recover detail that wasn't recorded. For a sharper, larger still, run the frame through [Upscale Image](/upscale-image/), which redraws it at 4× with an AI model.

**How do I make a YouTube thumbnail from my video?**
Capture the frame as PNG or JPG, then crop it to **16:9** and **1280 × 720** with [Crop & Resize Image](/crop-resize-image/).

**Can I turn a range of frames into a GIF instead?**
Yes, with [GIF ⇄ MP4](/gif-mp4/): mark a few seconds of the video and make a GIF from them.

{{cta}}
