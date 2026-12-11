---
title: How to Record Your Screen on a PC or Mac Without Installing Anything
description: Record your whole screen, one window or a browser tab with your voice, tab sound and a floating webcam, then save WebM or MP4. Free, no watermark, no upload.
date: 2026-12-11
tool: screen-recorder
image: cover.jpg
---

To record your screen without installing an app, open [toowl's Screen Recorder](/screen-recorder/) in Chrome, Edge, Firefox or Safari on a computer. Choose which sound to include (**Tab / system audio**, **Microphone (your voice)**), press the red **Start screen recording** button, and pick your entire screen, one window or one browser tab. Press the red stop button when you're done. The recording appears under **Recordings**, where you can **Download .webm** or **Convert to MP4**. There's no watermark, no time limit set by the site, and the video never leaves your computer.

Below: a recording from start to finish, what each audio option does, and why the WebM vs MP4 choice matters.

{{cta}}

## What it's good for

- **Tutorials and walkthroughs**: show a colleague how to do something in a web app instead of writing ten screenshots' worth of steps.
- **Bug reports**: record the problem happening, with your voice explaining what you clicked.
- **Recording an online class or meeting** you are allowed to keep, with the tab's sound.
- **Presentations**: record yourself talking over your slides, with your face in a small floating camera window.

## Step by step

![The Screen Recorder before recording: the red start button, the Audio switches, Motion smoothness 30 or 60 fps, the countdown switch and Show floating camera](screen-recorder-start.jpg)

1. **Open the tool** at [lab.covatom.com/screen-recorder/](/screen-recorder/) on a desktop or laptop.
2. **Choose the sound.** Under **Audio**, **Tab / system audio** records what the shared tab or computer is playing; **Microphone (your voice)** records you. Both can be on: they're mixed into one audio track. Turn off what you don't need, for example the microphone for a silent screen capture of a video call you're only listening to.
3. **Choose Motion smoothness.** **30 fps** is right for documents, slides and most software demos. **60 fps** makes scrolling, mouse movement and games look smoother, and records at a higher bitrate, so the file is larger.
4. **Leave the 3-second countdown on** if you need a moment to switch to the window you're recording. It starts after you've picked what to share.
5. **Optional: Show floating camera.** Your webcam appears in a small always-on-top picture-in-picture window. Move it to a corner. It is part of the recording only when you share the **entire screen**, since a single window or tab doesn't include other windows floating above it.
6. **Press Start screen recording.** The browser's own picker opens. Pick **Entire screen**, a **Window**, or a **Tab** (Chrome and Edge). To include the tab's sound, tick **Share audio** in the picker; on Windows, sharing the entire screen can include the whole system's sound.
7. **Record.** The top of the tool shows **REC** and the time. Use the pause button to stop temporarily (paused time isn't counted or recorded), and the same button to resume.
8. **Stop** with the red square button (**Finish & save**) or the browser's own **Stop sharing** bar. The **×** button discards the take without saving it.
9. **Download.** The recording is listed under **Recordings** with its length, size, resolution and format. Click the name to rename it, then press **Download .webm**, or **Convert to MP4** first if you'll send it to someone.

![A finished recording in the Recordings list: name, 0:06 · 471 KB · 1920×1080 · WEBM, Download .webm and Convert to MP4](screen-recorder-saved.jpg)

## WebM or MP4: which to download

Chrome, Edge and Firefox record screen video as **WebM** (VP9 or VP8 video, Opus audio). Safari records **MP4** straight away, so it has no convert button.

**WebM** is the recording exactly as it was made, with no extra processing. It's small and plays in Chrome, Firefox, VLC and YouTube uploads. Its weak point is that many apps don't open it: WhatsApp, iPhone Photos, PowerPoint, and some editing apps and LMS uploads.

Browsers write a recording while it's being made, so their WebM has no total length in it, and some players then show no length or can't seek. **Download .webm** fixes that by rewriting the file's header with its duration, copying the video and sound as they are, with nothing re-encoded. In our test the downloaded 6-second WebM reported 5.95 s in `ffprobe`.

**Convert to MP4** re-encodes the recording to H.264 video and AAC audio (falling back to another codec only if the browser has no H.264 encoder), the format almost every player, phone and app accepts. In our test, a 6-second 1920×1080 recording became a 6.04 s H.264/AAC MP4 of 590 KB, from 471 KB as WebM. Conversion takes a while for long recordings, since every frame is encoded again; there's a percentage on the button and a **Cancel** button.

A simple rule: **share MP4, archive WebM** if you want the untouched original.

## Getting the sound right

- **No tab sound in the recording?** You probably didn't tick **Share audio** in the browser's picker. The tool warns you right after the start: "Tab/system audio wasn't recorded — tick "Share audio" in the picker to include it."
- **Sharing a window instead of a tab** usually can't include its sound in Chrome and Edge. Share the tab itself, or the entire screen on Windows.
- **macOS** doesn't let browsers capture the whole system's sound; only a Chrome tab's sound can be included. Firefox and Safari don't capture tab sound at all.
- **Your voice** is recorded with echo cancellation, noise suppression and automatic gain turned on, so speakers playing while you talk don't produce a loud echo. Headphones still sound better.
- **Microphone blocked?** If the browser has no permission, the recording continues without your voice and the tool says so: "The microphone couldn't be opened, so this recording has no mic audio." Allow the microphone in the address bar's site settings and record again.

## Limits to know

- **Computers only.** Android and iPhone browsers don't let websites record the screen. On a phone, use the system's built-in screen recorder (Control Center on iPhone, the Quick Settings tile on Android).
- **Recordings are stored in this browser only**, so they're still there if you reload the page, but they disappear if you clear the site's data or use a private window. Download anything you want to keep.
- **Long recordings use memory and disk.** The video is kept in the browser until you delete it. The recorder aims at 5 Mbit/s at 30 fps and 8 Mbit/s at 60 fps, so an hour can reach about 2.2 GB or 3.6 GB; a mostly still screen comes out far smaller (our test pattern averaged about 0.6 Mbit/s). For hours-long recordings, record in parts.
- **The resolution follows what you share**, up to 1920×1080 requested. A single window records at the window's size, which can be odd, like 1283×717; MP4 conversion trims a pixel off odd sizes because H.264 needs even dimensions.
- **Protected video** (Netflix and similar streaming) usually records as a black rectangle. That's the browser's copy protection, not a bug.
- **macOS** asks for **Screen Recording** permission for the browser the first time (System Settings → Privacy & Security). After you allow it, the browser has to restart.

## After recording

- **Cut the beginning and end** (the part where you switched windows) with [Trim Video & Audio](/trim-media/). On an MP4, it doesn't re-encode the video.
- **Make it smaller to send** with [Compress Video](/compress-video/), or change format with [Convert Video Format](/convert-video/).
- **Turn a short part into a GIF** for a bug report or a chat with [GIF ⇄ MP4](/gif-mp4/).
- **Get a written transcript** of what you said with [Speech to Text Transcription](/transkrip/).
- **Voice only?** The [Voice Recorder](/audio-recorder/) records just the microphone and saves MP3, M4A or WAV.

## FAQ

**Is there a time limit or watermark?**
No. The site adds no watermark and doesn't stop the recording. The practical limit is your computer's free memory and disk space.

**Is my recording uploaded anywhere?**
No. Recording happens with your browser's built-in screen capture and video encoder, and the file is kept in the browser's own storage on your computer. Nothing is sent to a server.

**Can I record a Zoom or Google Meet call?**
Technically yes: share the meeting tab (Meet) or the entire screen (Zoom app), with tab or system audio and your microphone on. Ask the other participants first; recording people without consent is illegal in many places.

**Why does an old WebM recording have no length in the player?**
Browsers don't write the total duration into a WebM while recording. Download it again with **Download .webm**, which adds the duration, or use **Convert to MP4**.

**Does it work in Safari?**
Yes, Safari on a Mac records to MP4 directly. The floating camera uses picture-in-picture, which Safari supports.

{{cta}}
