---
title: How to Convert a GIF to MP4 (and a Video Clip to a GIF)
description: Turn a heavy GIF into an MP4 a fraction of the size, or cut a few seconds of video into a GIF for chat. A 7.8 MB GIF became a 556 KB MP4. Free, no upload.
date: 2026-12-11
tool: gif-mp4
image: cover.jpg
---

To convert a GIF to MP4, open [toowl's GIF ⇄ MP4](/gif-mp4/), drop the `.gif` onto the page, choose how many times the animation should repeat, and press **Convert to MP4**, then **Download MP4**. In the example below a 7.8 MB GIF became a 556 KB MP4 that plays three loops. The same page works the other way: drop a video, mark 2–6 seconds, choose the smoothness and width, and press **Make GIF**. Both directions run in your browser; nothing is uploaded.

This guide converts a GIF to MP4, makes a GIF from a phone video, and explains how to keep GIFs small and why videos don't loop on their own.

{{cta}}

## Why convert a GIF to MP4?

GIF compresses badly. Each frame is a 256-colour picture, and a few seconds of animation weighs megabytes. An MP4 with H.264 video holds the same animation in full colour at a fraction of the size, because it stores mostly the changes between frames. Reasons to switch:

- **Instagram, TikTok and WhatsApp Status** accept video, not GIFs.
- **Websites** load faster with a short muted looping video than with a large GIF.
- **Presentations and video editors** handle MP4 better than GIF.
- **Upload limits**: a 15 MB GIF can become a 1 MB video.

## Step by step: GIF to MP4

1. **Open the tool** at [lab.covatom.com/gif-mp4/](/gif-mp4/).
2. **Drop the GIF** onto the page, or press **Choose a file**. The top bar shows its size, frame count, length and file size, for example "GIF 640×360 · 60 frames · 4.0 s · 7.8 MB → MP4".
3. **Choose Background for transparent areas:** **White** or **Black**. Video has no transparency, so see-through parts of a sticker or logo GIF get this colour.
4. **Choose Repeat animation:** **1×**, **2×**, **3×** or **5×**. The note below shows the resulting video length.
5. **Press Convert to MP4.** The result plays below with the before and after sizes.
6. **Press Download MP4.** The file is named after the GIF, for example `sunset-loop.mp4`.

![GIF ⇄ MP4 with sunset-loop.gif loaded: GIF 640×360, 60 frames, 4.0 s, 7.8 MB → MP4. Background for transparent areas is White, Repeat animation is 3×, and a note says the video will be 12.0 s long, that videos don't loop on their own like GIFs, and that WhatsApp and Instagram often reject videos under about 3 seconds. The result below reads 7.8 MB → 556 KB with a Download MP4 button.](gif-mp4-to-mp4.jpg)
*A 7.8 MB GIF repeated three times as a 12-second MP4 of 556 KB, about 14 times smaller.*

### Why "Repeat animation"?

A GIF loops forever by itself. A video plays once and stops, unless the player is told to loop it (websites can, with `loop` on the video tag). Repeating the animation inside the video gives a short GIF enough length to feel like a loop when shared, and gets past apps that reject very short clips: WhatsApp Status and Instagram often refuse videos under about 3 seconds.

## Step by step: video to GIF

1. **Drop a video** (MP4, MOV, WebM) onto the page. A player and a timeline appear.
2. **Mark the part** you want by dragging the two lime markers, or type **Start** and **End** times and press Enter. Keep it short: 2–6 seconds is the sweet spot for chat.
3. **Choose Motion smoothness:** **8 fps**, **12 fps**, **15 fps** or **24 fps**. 12 fps looks smooth enough for most reactions and keeps the size down; 24 fps is for fast motion.
4. **Choose the Width:** **240**, **320**, **480**, **640** or **800 px** (only sizes smaller than the video are offered). 480 px is right for most chats.
5. **Read the frame count** under the settings. It turns red with a warning when the GIF would be very large.
6. **Press Make GIF**, then **Download GIF**.

![GIF ⇄ MP4 with a 20-second 1920×1080 phone video. The player is paused at 0:04; the timeline selection runs from 0:04.00 to 0:08.00, Duration 0:04.00. Motion smoothness is 12 fps and Width 480 px. A note reads 48 frames (0:04.00): GIFs are much larger than video; a 2–6 second clip at 480 px is usually right for chat.](gif-mp4-to-gif.jpg)
*Four seconds at 12 fps and 480 px: 48 frames.*

The result was a 480 × 270 GIF with 48 frames that loops forever, at 2.8 MB. That's the trade-off: the same four seconds as MP4 would be a few hundred kilobytes. If 2.8 MB is too much for where you're posting it, try **320 px** or **8 fps**, or run it through [Compress GIF](/compress-gif/).

## How big will my GIF be?

GIF size grows with width × height × frames, and with detail. Halving the width cuts the pixels per frame to a quarter; going from 24 to 12 fps halves the frames. So the measured 2.8 MB for 4 seconds at 480 px and 12 fps would be roughly 1.2 MB at 320 px, and about 0.8 MB at 320 px and 8 fps. Treat those as estimates: flat graphics, screen recordings and cartoons come out much smaller than film with noise or grain.

## Things to know

- **GIF to MP4 is H.264**, the format every phone, browser and social network plays.
- **Sound:** GIFs have none, so the MP4 is silent. Videos converted to GIF lose their sound too.
- **Colour:** GIFs are limited to 256 colours per frame, so gradients (skies, skin) can show bands in a GIF made from video. The MP4 direction doesn't have that limit.
- **Browser support:** it uses WebCodecs, in Chrome, Edge, Safari 16.4+ and Firefox 130+.
- **Long clips:** the frame warning is there for a reason; a 20-second GIF can reach tens of megabytes. For anything long, share the video instead.

## FAQ

**Is my file uploaded?**
No. The GIF frames are read and encoded into a video, or the video frames into a GIF, by your browser. Nothing goes to a server.

**Can I keep the transparent background?**
Not in MP4, which has no transparency. Pick the background colour that matches where the video will be shown.

**Can I trim the video precisely first?**
Yes, the timeline here does that. For a longer edit, use [Trim Video & Audio](/trim-media/) first, then make the GIF from the result.

**How do I post a GIF on Instagram?**
Instagram doesn't take GIF files. Convert the GIF to MP4 here with **Repeat animation** at **3×** or more so it's long enough, and post the video.

{{cta}}
