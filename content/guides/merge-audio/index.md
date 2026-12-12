---
title: How to Merge MP3 Files (and Other Audio) Into One
description: Join several audio files into one MP3, M4A or WAV in the order you choose, with an optional gap. Mixed formats and sample rates are fine. Free, no upload.
date: 2026-12-11
tool: merge-audio
image: cover.jpg
---

To merge audio files, open [toowl's Merge Audio](/merge-audio/), drop all the files onto the page at once, put them in order with the up and down arrows, choose the **Output format** (**MP3**, **M4A** or **WAV**) and an optional **Gap between files**, then press **Merge** and **Download**. The files can be different formats and sample rates; they're joined into one clean track. Everything happens in your browser, so the recordings stay on your device.

This guide joins an intro jingle and two voice recordings into a single 66-second episode, and explains how the order, gaps and formats work.

{{cta}}

## When you need to join audio

- **Voice notes**: a long message recorded in several parts, or a series of WhatsApp voice notes you want as one file.
- **Podcasts and lessons**: an intro jingle, the recording and an outro.
- **Interviews and lectures** recorded in segments when the phone stopped or the battery ran out.
- **Audiobooks and language courses** that come as dozens of short tracks, easier to play as one file.
- **Mixes and practice tracks**: several songs in a row with a short pause between them.

## Step by step

1. **Open the tool** at [lab.covatom.com/merge-audio/](/merge-audio/).
2. **Drop the files** onto the page, or press **Choose files** and select several at once. If they're numbered (`01-…`, `02-…`), check the order in the list afterwards, since file pickers don't always hand them over sorted. MP3, M4A, AAC, WAV, OGG, Opus and FLAC all work, and so does the sound of a video file. Each row shows the length, format, sample rate and channels, for example "0:21 · mp3 · 44.1 kHz · mono".
3. **Put them in order.** They're played from the top down. Use the arrows (**Move up**, **Move down**) to reorder, the **×** to remove one, and **Add** to bring in more. The top bar shows the count and total length.
4. **Choose the Output format:** **MP3** to share, **M4A** for Apple devices and slightly better quality at the same size, **WAV** for editing without any compression.
5. **Choose the Gap between files:** **None**, **0.5 s**, **1 s** or **2 s** of silence between parts.
6. **Press Merge**, then **Download**. The file is named `merged.mp3` (or `.m4a`, `.wav`).

![Merge Audio with 3 files, 1:06 total, played in order from the top: 01-intro-music.mp3 (0:30, mp3, 44.1 kHz, mono), 02-team-update.mp3 (0:21, mp3, 44.1 kHz, mono) and 03-field-report.mp3 (0:13, mp3, 48 kHz, mono), each with move up, move down and remove buttons. Output format MP3, Gap between files 1 s, and a lime Merge button.](merge-audio-list.jpg)
*An intro and two recordings, moved into the right order, with a one-second pause between them.*

## The result

The three parts were 30.0, 21.1 and 12.8 seconds long. With two one-second gaps, that's 65.9 seconds, and the merged MP3 came out at exactly that length, 1.5 MB at 192 kbps.

Notice that the third recording was 48 kHz while the others were 44.1 kHz. That's common when files come from different phones or apps, and a simple "glue the files together" approach produces clicks, wrong speed or a broken file. Here every part is decoded and converted to one sample rate before joining, so the result plays cleanly from start to end.

## Which output format?

The 66-second episode came out at 1.5 MB as MP3. The same audio as WAV is uncompressed: 66 seconds of mono sound at 48 kHz and 16 bits is about 6.3 MB, and twice that in stereo. So:

- **MP3** for anything you'll send, upload or play on any device. It's the safe choice.
- **M4A** (AAC) if the file is for an iPhone, a Mac or a podcast host that prefers it. It sounds a little better than MP3 at the same size.
- **WAV** if the merged file is going into an audio editor or a video project, where you'll export again later. Starting from uncompressed audio avoids a second round of compression.

## Choosing the gap

- **None**: for parts of one recording that was split (an interview cut by a phone call). The joins are seamless.
- **0.5–1 s**: for separate voice notes or lesson sections, so the listener notices a new part.
- **2 s**: for songs or chapters.

If you need a longer pause somewhere specific, or a crossfade between songs, an audio editor such as Audacity is the better tool; this one keeps it simple.

## Things to know

- **Volume isn't evened out.** If one recording is much quieter than the rest, it stays quieter in the merged file. Boost or reduce it first, or clean up noisy parts with [Noise Remover](/denoise/).
- **The whole result is re-encoded** to the format you choose. MP3 and M4A are saved at a high bitrate, so there's no audible loss; choose WAV if you'll edit the result further.
- **Mono and stereo** files can be mixed; the result uses the channel layout the parts need.
- **Long merges** (hours of audiobook) work, but take a while on a phone. **Cancel** stops the process.

## FAQ

**Are my files uploaded?**
No. They're decoded, joined and encoded in your browser. Private recordings, interviews and voice notes never leave your device.

**Can I merge WhatsApp voice notes?**
Yes. Save them from the chat (on Android they're `.opus` files in the WhatsApp Media folder; on iPhone, share or export them), then drop them here.

**Can I cut a part out before merging?**
Yes. Trim each file with [Trim Video & Audio](/trim-media/) first, then merge the trimmed parts.

**Can I merge videos too?**
Not with this tool, which joins audio only. You can add a single music track to a video with [Add Music to Video](/add-music/).

{{cta}}
