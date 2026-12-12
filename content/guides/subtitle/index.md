---
title: How to Fix Out-of-Sync Subtitles and Convert SRT to VTT
description: Shift subtitles that appear too early or late, fix frame-rate drift, merge two SRT files and convert SRT to VTT, with a preview over your video. No upload.
date: 2026-12-11
tool: subtitle
image: cover.jpg
---

To fix subtitles that are out of sync, open [toowl's Subtitle SRT ⇄ VTT](/subtitle/), drop the `.srt` or `.vtt` file onto the page, and type how many seconds to move it in **Shift time** (a positive number makes them appear later, a negative one earlier). Drop your video under **Preview over your video** to check the timing against the picture, choose **SRT** or **VTT** under **Save as**, and press **Download**. If the subtitles start in sync and drift further apart over the film, tick **Stretch for a different frame rate** instead. Both the subtitles and the video stay on your device.

This guide shifts a set of subtitles by 1.2 seconds, checks them over the video, saves them as WebVTT, and explains the frame-rate fix and merging two files.

{{cta}}

## Two kinds of out-of-sync

Before changing anything, watch a few lines at the start of the video and a few near the end:

- **Same delay everywhere** (every line is, say, two seconds late): the subtitles were made for a version with a different intro or an ad at the start. A single **Shift** fixes it.
- **In sync at the start, increasingly off later** (fine at minute 1, three seconds late by minute 60): the subtitles were timed for a different frame rate, usually 25 fps (European TV and many downloads) versus 23.976 fps (film and streaming releases). That needs a **Stretch**.
- **Both** happen together sometimes. Stretch first, then shift.

## Step by step: shift subtitles

1. **Open the tool** at [lab.covatom.com/subtitle/](/subtitle/).
2. **Drop the subtitle file** (`.srt` or `.vtt`) onto the page. The top bar shows its name and how many lines (cues) it has, for example "sunset-timelapse.en.srt · 5 cues".
3. **Type the shift** in seconds under **Shift time**, for example `1.2` or `-2.5`. You can also type minutes, like `0:01:30`. The **-1**, **-0.5**, **+0.5** and **+1** buttons nudge it in steps.
4. **Check it against the video:** drop the video file onto **Drop a video to preview (optional)**. The subtitles play over it as you edit, so you can scrub to a line and see whether it appears when the person starts speaking.
5. **Choose the format** under **Save as**: **SRT** or **VTT**. The list at the bottom shows every line with its new start time.
6. **Press Download.** The file keeps its name with the extension you chose, for example `sunset-timelapse.en.vtt`.

![Subtitle SRT ⇄ VTT with sunset-timelapse.en.srt loaded (5 cues). Shift time is 1.2 seconds, with -1, -0.5, +0.5 and +1 buttons and the hint Positive = later, negative = earlier. Below: an unticked Stretch for a different frame rate option, a Merge with another file drop area, a video preview showing a sunset with the subtitle Set the camera on a tripod and leave it alone, Save as set to VTT, a list of cues starting at 00:00:01.700, 00:00:04.800, 00:00:08.600 and 00:00:12.600, and a Download .vtt button.](subtitle-shift.jpg)
*Subtitles moved 1.2 seconds later and checked over the video they belong to. Every cue moved by the same amount.*

In the downloaded file, the first line moved from `00:00:00,500` to `00:00:01.700` and every other line by the same 1.2 seconds. The line breaks inside each subtitle were kept.

## Fixing drift: Stretch for a different frame rate

Tick **Stretch for a different frame rate** and two choices appear: **Subtitle made for** (**From frame rate**) and the video's rate (**To frame rate**), each from 23.976, 24, 25, 29.97 and 30 fps.

The usual case is subtitles made for a 25 fps release played over a 23.976 fps video. Set **from 25 fps to 23.976 fps**, and every time is multiplied by 25 ÷ 23.976, about 4.3% later. Over a two-hour film that's roughly five minutes, which is why the drift grows so large. If the drift gets worse instead of better, swap the two values.

To find the video's frame rate, look at the file's properties (Windows: right-click → Properties → Details; Mac: QuickInfo or VLC's Media Information).

## Merging two subtitle files

Films are sometimes split into two parts (CD1 and CD2), each with its own subtitle file. To make one file for the joined film:

1. Load the first part's subtitles as usual.
2. Under **Merge with another file**, add the second `.srt` or `.vtt`.
3. Type in **Second file start (seconds)** where part two begins in the joined video, for example `3542.5` or `0:59:02.5`.

The second file's lines are shifted by that amount and added after the first's, in time order.

## SRT or VTT?

- **SRT** (SubRip) is what VLC, media players, TVs and most video editors and subtitle sites use. When in doubt, choose SRT.
- **VTT** (WebVTT) is the format web browsers read for `<track>` subtitles in HTML5 video, and the one YouTube, Vimeo and many course platforms accept alongside SRT.

The two differ only in small details (VTT starts with `WEBVTT`, uses a dot before the milliseconds, and doesn't need numbered cues), so converting between them loses nothing.

## Things to know

- **Lines that would start before 0:00** after a negative shift are clipped to start at 0:00; lines that would end before 0:00 are dropped.
- **Text formatting** such as `<i>italics</i>` is kept as written.
- **Positioning and styling** from VTT files (cue settings such as `line:` or `align:`) and ASS/SSA styles aren't carried over. ASS and SSA files aren't read at all; convert them to SRT in a subtitle editor first.
- **Character encoding:** files are read as UTF-8. Old subtitles saved in Windows-1252 or another legacy encoding may show garbled accents; open and re-save them as UTF-8 in a text editor first.
- **Need subtitles from scratch?** [Speech to Text Transcription](/transkrip/) creates timed SRT and VTT subtitles from the speech in a video.

## FAQ

**Is my video uploaded for the preview?**
No. The video plays directly from your device in the browser's own player. Neither the video nor the subtitles go anywhere.

**How do I work out how much to shift?**
Find a line, note when it appears and when the person actually says it. If the subtitle comes 2 seconds after the speech, shift by `-2`. Check another line near the end to make sure no stretch is needed.

**Can I edit the text of a subtitle?**
Not here; this tool changes timing and format. Edit the text in any text editor: SRT and VTT are plain text.

**Will VLC load the fixed file automatically?**
Yes, if it has the same name as the video (for example `movie.mp4` and `movie.srt`) and sits in the same folder.

{{cta}}
