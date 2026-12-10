---
title: How to Compress a Video for Email, WhatsApp or Discord
description: Shrink a video to fit a limit like 10, 16 or 25 MB, or pick a quality level, with your device's own encoder. Free, no watermark, nothing uploaded.
date: 2026-12-11
tool: compress-video
image: cover.jpg
---

To compress a video to a size limit, open [toowl's Compress Video](/compress-video/), drop in the video, choose **Target size**, pick a limit such as **16 MB** or **25 MB** (or type your own), and press **Compress to 16 MB**. When it's done, press **Download video**. The encoding is done by your device's own video encoder in the browser, so the video isn't uploaded anywhere, it's fast, and there's no watermark.

This guide covers both modes (a size limit or a quality level), which numbers to pick for email, Discord and chat apps, and how to keep a long video watchable when the limit is tight.

{{cta}}

## Why compress it yourself?

Phone videos are big: a minute of 1080p is often 100 MB or more, 4K several times that. Email, chat apps, forms and Discord all have limits, and when an app compresses a video for you, it decides how much quality to throw away.

Doing it yourself first means you choose: smaller resolution but smooth motion, or full resolution and a lower frame rate, or no sound at all for a screen recording. And with this tool, your video (a family clip, a site inspection, a screen recording with client data) stays on your device.

## Step by step: compress to a size limit

1. **Open the tool** at [lab.covatom.com/compress-video/](/compress-video/).
2. **Add the video.** MP4, MOV, WebM and MKV work. The page shows its size, duration, resolution, frame rate, bitrate and audio track.
3. **Under How to compress, choose Target size.**
4. **Pick a limit under At most:** **10 MB**, **16 MB**, **25 MB**, **50 MB** or **100 MB**, or type any number in **Or type it (MB)**.
5. **Optionally adjust Frame rate (fps)** and **Audio** (**Keep** or **Remove sound**). Removing the sound leaves more of the budget for the picture.
6. **Check the plan.** Next to the button you see the output, for example "Output 1920×1080 · 30 fps, at most 16.0 MB". The tool picks the largest resolution that still looks decent at that size.
7. **Press Compress to 16 MB** (the button names your target). A progress card shows the time left; you can cancel.
8. **Download.** You see the size before and after and the percentage saved. **Download video** saves an MP4 with `-compressed` added to the name.

![Compress Video with a 20-second 1080p phone video of 44.1 MB, Target size 16 MB selected, and the result: 14.6 MB, 67% smaller, MP4 1920×1080 at 30 fps.](compress-video-target.jpg)
*A 20-second 1080p test clip: 44.1 MB down to 14.6 MB with "at most 16 MB", at full resolution.*

If the video is already smaller than your limit, the tool says so. If it's so long that even 480p would look like mush at that size, it says "Too long for … MB — trim it or pick a bigger size." The encoder can overshoot slightly now and then; when it does, the tool runs one more pass with a lower bitrate so the result really fits.

## Step by step: compress by quality

When there's no hard limit and you just want a smaller file, choose **Pick quality** instead:

- **Quality:** **Light** (barely visible difference), **Medium** (the balance), **Strong** (smallest; fine on a phone screen).
- **Resolution:** **Original**, or a smaller size such as **1080p**, **720p** or **480p** (only sizes below the original are offered).
- **Frame rate (fps):** **Original**, or **30**, **24** or **15** where that's lower than the source.
- **Audio:** **Keep** or **Remove sound**.

The page shows an estimated output size before you start. Press **Compress**.

## Which size to pick

These limits change over time; check the service if you're close to one.

| Where it's going | Pick |
| --- | --- |
| Discord (free accounts, 20 MB since August 2026) | **16 MB** for a safe margin |
| Gmail and most email (25 MB attachments) | **16 MB** (attachments grow about a third when emailed) |
| Upload forms with "max 10 MB" | **10 MB** |
| Chat apps, sent as a normal video | **25 MB** or **Medium** quality, so the app doesn't compress it again much |
| Keeping a smaller copy for yourself | **Pick quality → Light** |

## Keeping a long video watchable

A size limit is really a bitrate limit: the longer the video, the fewer bits per second it gets. If the result looks blocky:

- **Lower the resolution.** 720p at a decent bitrate looks better than 1080p starved of data. In Pick quality mode, choose 720p yourself.
- **Lower the frame rate.** 24 or 15 fps is fine for talking heads, screen recordings and slides, and frees up a lot of data.
- **Remove the sound** if it isn't needed (screen recordings, B-roll).
- **Trim it.** Cut the parts nobody needs with [Trim Video & Audio](/trim-media/) first, and the rest gets more of the budget.

## How it works

Your browser has a hardware video encoder, the same one your phone or laptop uses to record video. The tool reads the video, scales it if needed, and re-encodes it through that encoder (WebCodecs), usually to H.264 in an MP4, which plays on almost any device. Sound is copied as it is when possible, or re-encoded to AAC when the size requires it. Because the work happens on your device, there's no queue, no upload time, and no file-size cap other than your device's memory.

It needs a browser with WebCodecs: current Chrome, Edge, Safari or Firefox.

## Tips

- **Making a Reel, Short or TikTok?** [Video to 9:16](/video-vertikal/) crops a landscape video to 9:16 first.
- **Sending a GIF instead?** [Compress GIF](/compress-gif/) and [GIF ⇄ MP4](/gif-mp4/) handle that, and an MP4 is usually far smaller than a GIF.
- **Only need the sound?** [Compress Audio](/compress-audio/) turns a video into a small MP3 or M4A.

## Frequently asked questions

**Is it free, without a watermark?**
Yes. No account, no watermark, and no length limit on the website.

**Is my video uploaded?**
No. It's encoded on your own device, in the browser tab.

**Will it work on my phone?**
Yes, in a recent mobile browser. Phones have good hardware encoders, so it's often quite fast. Keep the screen on while it runs.

**Why is the output MP4 even when I put in a MOV or WebM?**
MP4 with H.264 is the format that plays everywhere: phones, Windows, Mac, chat apps and email previews.

{{cta}}
