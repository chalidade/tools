---
title: How to Transcribe Audio to Text for Free in Your Browser
description: Turn a recording, voice note or video into editable text with Whisper AI running on your own device. Free, no minute limits, and you can save TXT, SRT or VTT.
date: 2026-12-11
tool: transkrip
image: cover.jpg
---

To transcribe audio to text for free, open [toowl's Speech to Text Transcription](/transkrip/), drop in the recording, pick the **Spoken language** and press **Transcribe**. The Whisper speech model runs on your own device, so the recording is never uploaded, there's no account and no monthly minute allowance. When it's done, fix any wrong words right in the text and copy it or save it as TXT, SRT or VTT.

This guide covers which files work, how to get the most accurate result, how to turn a transcript into subtitles, and what to expect from a free on-device model.

{{cta}}

## Why transcribe on your own device?

Most transcription sites upload your audio to their servers, and the free plans usually stop after 30 to 60 minutes a month. That's a problem twice over: interviews, doctor's appointments, client calls and internal meetings are exactly the recordings you shouldn't hand to a stranger, and they are rarely short.

This tool downloads the speech model into your browser once (about 75 MB, from this site), then does everything locally. Since your own computer does the work, there's no per-minute cost to pass on, so there's no limit either. Long files just take longer.

## Step by step

1. **Open the tool** at [lab.covatom.com/transkrip/](/transkrip/).
2. **Add your recording.** Drop it on the page or pick it. Audio files (MP3, M4A, WAV, FLAC, OGG, OPUS, AMR) and videos (MP4, MOV, MKV, WebM) all work, up to 2 GB. For a video, only the sound is read.
3. **Choose the Spoken language:** **Indonesia**, **English**, or **Detect**. Choosing the right one is the single biggest thing you can do for accuracy (more on this below).
4. **Press Transcribe.** The first time, you'll see the model download. Then "Listening and writing…" with progress, and the text appears as it goes, so you can start reading before it's finished.
5. **Check and edit.** Each sentence has a timestamp; click it to play that part of the recording. The text is editable right there: fix names, numbers and jargon before you use it.
6. **Take the text with you.** **Copy text** puts it on the clipboard. **TXT** saves a text file (tick **Timestamps in TXT** to keep the times). **SRT** and **VTT** save subtitle files.

![Speech to Text Transcription with a 21-second English voice note transcribed: six lines with timestamps from 0:00 to 0:20, and Copy text, TXT, SRT, VTT and Adjust in Subtitle tool buttons above them.](transcribe-result.jpg)
*A 21-second test voice note. Note the first line: "High team" should be "Hi team". Always give the text a quick read.*

## Getting an accurate transcript

The model is Whisper base, a compact version of OpenAI's open speech model, small enough to run in a browser. It does well on clear speech and makes the same kinds of mistakes any transcriber does, more of them in bad audio. What helps:

- **Set the language instead of using Detect** when you know it. Detect only listens to the first 30 seconds; a recording that opens with music or small talk in another language can be misjudged.
- **One clear speaker is ideal.** Meetings, lectures, interviews, voice notes and narrated videos work well. Loud background music and people talking over each other make it guess.
- **Clean up noisy recordings first.** Run a recording from a café or a car through [Noise Remover](/denoise/), then transcribe the cleaned version.
- **Names and jargon** are the usual errors, because the model has never heard your colleague's name. Edit them in the text box; a find-and-replace in your text editor afterwards is quicker for a name that comes up 40 times.

Detect recognises Indonesian, English, Malay, Javanese and Sundanese by name, and will still transcribe other languages it hears (it then shows "Detected language: other").

## How long it takes

It depends on your device. As a rough guide, one minute of audio takes from about 30 seconds on a recent laptop to a few minutes on an older one or a phone. The tool works through the audio in 30-second windows and skips silence, so a recording with long pauses goes faster.

For an hour-long recording, use a laptop, plug it in, and keep the tab open. If you get "Not enough memory", close other tabs or cut the recording into parts with [Trim Video & Audio](/trim-media/).

## Making subtitles from a transcript

Every line already carries a start and end time, so subtitles are one click away:

- **SRT** works in YouTube, Facebook, Premiere, DaVinci Resolve, CapCut and most video players.
- **VTT** is the web format, for an HTML `<video>` player.
- **Adjust in Subtitle tool** opens the transcript in the [Subtitle SRT ⇄ VTT](/subtitle/) editor, where you can shift timings or split long lines.

To burn the subtitles into the picture itself (for Instagram Reels or TikTok), use [Auto Captions for Video](/caption-video/).

## Transcribing a WhatsApp voice note

WhatsApp voice notes are `.opus` files. On a phone, open the chat, long-press the voice note, choose **Share**, and save it to Files. On WhatsApp Web or Desktop, use the message menu's **Download**. Then open the file here and press **Transcribe**. If a browser can't read the audio, the tool says so and suggests converting it to MP3 or M4A first with [Compress Audio](/compress-audio/).

## Frequently asked questions

**Is it really free with no limit?**
Yes. There's no account and no minute limit. Your device does the work, so a longer recording only costs you time.

**Is my audio uploaded anywhere?**
No. The model is downloaded once; after that, the recording is processed in the browser tab on your own device.

**Does it tell who is speaking?**
No. The transcript is one stream of text with timestamps; it doesn't label speakers. Add names while you edit.

**Can I use it offline?**
After the model has been downloaded once, the browser keeps it, so a transcription doesn't need the network.

**How accurate is it compared with paid services?**
Paid services usually run larger models on servers and handle noisy audio and accents better. For clear speech this model is close; plan a quick proofread either way.

{{cta}}
