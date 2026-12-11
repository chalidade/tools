---
title: How to Trim a Video or Song Without Losing Quality
description: Cut the part you want out of an MP4, MOV, WebM or MP3 by dragging two markers or typing exact times. Video isn't re-encoded, so quality stays. Free, no upload.
date: 2026-12-11
tool: trim-media
image: cover.jpg
---

To trim a video or song, open [toowl's Trim Video & Audio](/trim-media/), drop the file onto the page, drag the two lime markers on the timeline to the start and end of the part you want (or type exact times in **Start** and **End**), check it with **Play selection**, then press **Trim** and **Download**. The result keeps the original format: an MP4 stays an MP4, an MP3 stays an MP3. Video frames are copied, not re-encoded, so the picture is exactly as sharp as the original. The file never leaves your device.

This guide trims 7.7 seconds out of a 1080p phone video and an 18-second excerpt out of a song, and explains how the cut stays frame-accurate without re-encoding.

{{cta}}

## When you need a quick trim

Most trimming jobs are small: cut the shaky start and end off a phone clip, keep the 30 seconds that matter from a long screen recording, take the chorus of a song for a ringtone or a video, or shorten a voice note before sending it. Opening a video editor for that is overkill, and online trimmers usually upload the whole file first, then re-encode it, which takes time and costs quality.

## Step by step: trim a video

1. **Open the tool** at [lab.covatom.com/trim-media/](/trim-media/).
2. **Drop the video** onto the page, or press **Choose a file**. The top bar shows its length, size and resolution and the format it will be saved in, for example "0:20 · 44.1 MB · 1920×1080 → saved as .mp4".
3. **Find the start.** A filmstrip of the video appears under the player. Drag the left marker to where the clip should begin. For precision, type a time in **Start** (for example `0:05.50`) and press Enter.
4. **Find the end** the same way with the right marker or the **End** field. **Duration** shows the length of the selection.
5. **Or use the player:** play or scrub the video, pause where you want, and press **Set as start** or **Set as end**. The button shows the time it will use.
6. **Check it** with **Play selection**, which plays only the part between the markers.
7. **Press Trim.** A progress bar shows the cut; **Cancel** stops it.
8. **Download.** The result plays above the button, with its length and size. The file is named after the original with `-trimmed`, for example `VID_20261128_170312-trimmed.mp4`.

![Trim Video & Audio with a 20-second 1080p MP4 loaded. The player shows a sunset over mountains and a lake. Below it a filmstrip timeline with the lime selection between 0:05.50 and 0:13.20. The Start and End fields read 0:05.50 and 0:13.20, Duration 0:07.70, with Play selection, Set as start and Set as end buttons. A lime Trim button is at the top right.](trim-media-video.jpg)
*Keeping 7.7 seconds from the middle of a phone clip. Typed times are exact to the hundredth of a second.*

## Step by step: trim a song or voice note

Audio files work the same way, with a waveform instead of a filmstrip. The loud parts (beats, words) show as tall bars, so you can see where a phrase or a beat starts and put the marker just before it.

![Trim Video & Audio with demo-song-96bpm.mp3 loaded: 0:30, 705 KB, saved as .mp3. A waveform with regular tall beats; the lime selection runs from 0:08.00 to 0:26.00, Duration 0:18.00.](trim-media-audio.jpg)
*An 18-second excerpt of a song. The beats in the waveform help to cut on the beat.*

Supported audio includes MP3, M4A, AAC, WAV, FLAC and OGG, plus the audio in any supported video.

## How it stays lossless

Compressed video stores a full picture (a *keyframe*) only every few seconds; the frames in between store only what changed. A trim that doesn't re-encode normally has to start on a keyframe, which is why many "lossless" cutters jump to a point a few seconds away from where you asked.

This tool cuts exactly where you put the marker without re-encoding the video. It keeps the frames from the keyframe before your start point in the file, and marks them so players skip them and begin playback exactly at your start time. In the test, the first frame shown in the trimmed file was identical, pixel for pixel, to the original frame at 0:05.50, and the file was exactly 7.7 seconds long.

Two side effects:

- **The file can be a bit larger than its share of the original.** Those hidden lead-in frames are still in the file. Our 7.7-second clip was 29.7 MB, about what 13 seconds of the original weigh, because the previous keyframe was at 0:00. Phone videos have a keyframe every second or two, so it's usually less. To make the result smaller, run it through [Compress Video](/compress-video/).
- **Audio is re-encoded** at a high bitrate so it can start and stop on the exact sample. You won't hear the difference, but an MP3 excerpt can come out larger per second than the original (ours was saved at 320 kbps from a 192 kbps song).

## Things to know

- **Formats:** MP4, MOV, WebM and MKV video; MP3, M4A, AAC, WAV, FLAC and OGG audio. The result is saved in the same container as the original. Old formats like AVI and WMV aren't supported.
- **One part at a time.** To remove a section from the middle and keep both ends, trim twice. Two audio parts can then be joined with [Merge Audio](/merge-audio/).
- **Browser support:** it uses WebCodecs, available in Chrome, Edge, Safari 16.4+ and Firefox 130+. If the browser can't re-encode the cut points of a particular file, you'll see a message suggesting Chrome or Edge.
- **Long files** are fine: only the selected part is processed, so trimming a minute out of a two-hour recording is quick.

## FAQ

**Is my video uploaded?**
No. The file is read, cut and saved by your browser with Mediabunny. Nothing is sent to a server, so large videos don't have to upload first.

**Can I trim a video for WhatsApp Status?**
Yes, cut it to the length you need. To split a long video into Status-sized parts automatically, use [Split Video for WhatsApp Status](/status-wa/).

**Can I turn the trimmed part into a GIF?**
Yes. Trim first, then convert it with [GIF ⇄ MP4](/gif-mp4/).

**How do I make a ringtone?**
Trim the song to about 30 seconds here. iPhones need the file in M4R format via GarageBand or Finder; Android phones accept the MP3 directly.

{{cta}}
