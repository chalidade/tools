---
title: How to Convert MOV to MP4 (and WebM, MKV) Without Losing Quality
description: Change a video's format in your browser. MOV and MKV usually become MP4 in seconds with identical quality, no re-encoding. WebM and MKV too. Free, no upload.
date: 2026-12-11
tool: convert-video
image: cover.jpg
---

To convert MOV to MP4, open [toowl's Convert Video Format](/convert-video/), drop the video onto the page, leave **Convert to** on **MP4** and the resolution on **Original**, and press **Convert to MP4**. For iPhone and camera videos the tool usually says "Codecs fit": the video and sound are moved into an MP4 file as they are, without re-encoding. It takes seconds and the quality is exactly the same. The same page converts between MP4, MOV, WebM and MKV in any direction, re-encoding only when it has to. The video never leaves your device.

This guide converts an iPhone-style MOV to MP4, then a screen recording from WebM to MP4, and explains why one takes a second and the other has to re-encode.

{{cta}}

## Format, container and codec, in one minute

A video file is a **container** (MP4, MOV, MKV, WebM) holding a **video stream** compressed with a **codec** (H.264, HEVC/H.265, VP9, AV1) and usually an **audio stream** (AAC, Opus, MP3). The file extension names the container, not the codec.

That's why "converting" can mean two very different jobs:

- **The codecs already suit the new container.** An iPhone MOV holds H.264 or HEVC video with AAC sound, which is exactly what MP4 holds. The streams are just copied into a new container (a *remux*). Nothing is decoded, so it's fast and lossless.
- **They don't.** A WebM screen recording holds VP9 and Opus. MP4 can technically hold those too, but iPhones, WhatsApp and many TVs won't play that combination. So the tool re-encodes to H.264 and AAC, which takes longer and recompresses the picture.

The tool decides this for you and tells you which it will do before you press the button.

## Step by step: MOV to MP4

1. **Open the tool** at [lab.covatom.com/convert-video/](/convert-video/).
2. **Drop the video** onto the page, or press **Choose a file**. The top bar shows its size, length, resolution and codecs, for example "44.1 MB · 0:20 · 1920×1080 · avc + aac" (avc is H.264).
3. **Pick the output** under **Convert to**: **MP4**, **WebM**, **MOV** or **MKV**. A MOV or MKV starts on MP4; an MP4 starts on WebM.
4. **Leave Resolution on Original** to keep the size. Choosing **720p**, **480p** or **360p** shrinks the video and forces a re-encode.
5. **Audio:** **Keep**, or **Remove sound** for a silent clip.
6. **Read the note by the button.** "Codecs fit: the video is copied without re-encoding" means a fast, lossless remux. "Re-encoded at 1920×1080" means a full conversion.
7. **Press Convert to MP4**, then **Download video**. The file keeps its name with the new extension, for example `IMG_4821.mp4`.

![Convert Video Format with IMG_4821.MOV loaded: 44.1 MB, 0:20, 1920×1080, avc + aac. Convert to is set to MP4, Resolution to Original (1080p), Audio to Keep. Next to the Convert to MP4 button, a note reads: Codecs fit: the video is copied without re-encoding, fast and identical quality.](convert-video-options.jpg)
*A 20-second 1080p clip from a phone. H.264 and AAC fit MP4, so no re-encoding is needed.*

![The result: Before 44.1 MB, After 44.1 MB, ±0%, MP4 1920×1080, and a Download video button.](convert-video-result.jpg)
*Same size, same quality: only the container changed. A player for the result appears below it.*

The converted file has the same H.264 video and AAC audio, the same 1920×1080 frames and the same 20-second length as the MOV. The size differs by a few kilobytes of container overhead.

## When it has to re-encode: WebM to MP4

Screen recorders, browsers and some download tools save WebM. Converting one to MP4 for an iPhone or for editing software means re-encoding, and two more controls appear:

![Convert Video Format with screen-recording-demo.webm loaded: 1.4 MB, 0:08, 1920×1080, vp9 + opus. Convert to MP4, Resolution Original, Quality High, Audio Keep. The note by the button reads Re-encoded at 1920×1080.](convert-video-reencode.jpg)
*VP9 and Opus don't suit MP4, so this one is re-encoded. The Quality choice appears.*

- **Quality:** **High**, **Medium** or **Small**. High keeps detail; Small makes the lightest file, good enough for a phone screen.
- **Resolution:** dropping to **720p** speeds up the conversion and cuts the size a lot. Text in screen recordings stays readable at 1080p and 720p.

Re-encoding uses your device's own video encoder (the same hardware that records video on a phone), so it's quick: the 8-second clip took about 4 seconds on a laptop. Longer and higher-resolution videos take proportionally longer, and a phone is slower than a laptop.

The size can go either way. A WebM made at a low bitrate can grow when converted at **High**, because H.264 needs more bits for the same picture than VP9; the sample went from 1.4 MB to 6.3 MB. Pick **Medium** or **Small** if size matters, or use [Compress Video](/compress-video/), which aims for a target size.

## Things to know

- **Supported inputs:** MP4, MOV, WebM and MKV. Older formats such as AVI, WMV, FLV and 3GP aren't supported; the page says so instead of failing silently.
- **Browser support:** it needs WebCodecs, which Chrome and Edge have, as do Safari 16.4+ and Firefox 130+. If a browser can't encode a particular format on your device, you'll be asked to try another format or browser.
- **HEVC (H.265) videos** from recent iPhones are copied into MP4 as HEVC. That plays on Apple devices, recent Android phones and Windows with the HEVC extension. For a file that plays absolutely everywhere, pick a smaller **Resolution** such as **720p**, which re-encodes to H.264 where the browser can.
- **Subtitles and chapters** in MKV files aren't carried over. Extract subtitles with a dedicated tool first if you need them.
- **Long videos** are written to your device's storage as they convert, so a large file needs free disk space roughly the size of the result.
- **Cancel** stops a conversion at any time.

## FAQ

**Is my video uploaded?**
No. The video is read, converted and saved in your browser with Mediabunny and your device's codecs. Nothing is sent to a server, so it's also fast on a slow connection.

**Why is MOV to MP4 so fast here when other converters take minutes?**
Most online converters re-encode everything. When the codecs already fit MP4, copying them is all that's needed, which takes seconds even for a long clip.

**Can I convert MP4 to MOV for Final Cut or iMovie?**
Yes, choose **MOV**. H.264 and AAC fit MOV too, so it's a quick copy.

**Can I trim the video at the same time?**
Not here. Cut it first with [Trim Video & Audio](/trim-media/), which also keeps the original quality, then convert.

{{cta}}
