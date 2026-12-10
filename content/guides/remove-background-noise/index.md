---
title: How to Remove Background Noise From Audio or Video for Free
description: Clean hiss, hum, fans, AC and street noise out of a voice recording or video with AI that runs in your browser. Free, no account, never uploaded.
date: 2026-12-11
tool: denoise
image: cover.jpg
---

To remove background noise from a recording for free, open [toowl's Noise Remover](/denoise/), drop in the audio or video file, keep the **Clear (DeepFilterNet)** engine at **Full** strength, and press **Clean audio**. Listen to **Before** and **After**, then press **Download**. The noise suppression runs on your own device, so the recording is never uploaded, and a video keeps its picture untouched while only the sound is cleaned.

This guide covers which noise it removes well, the two engines and the strength setting, cleaning the sound of a video, and the cases where noise removal makes things worse.

{{cta}}

## What it's good at

The Noise Remover is built for **speech**: someone talking in a room that isn't quiet. It suppresses steady and semi-steady sounds that aren't a voice:

- **Hiss** from a cheap microphone, a phone, or a camera's built-in mic turned up high
- **Hum** from electrical gear (the low buzz of 50 or 60 Hz)
- **Fans, air conditioning, computer noise**
- **Traffic and street noise**, rain on a window, a busy café in the background

That makes it the right tool for voice notes, interviews, online lessons, podcasts recorded at home, vlogs, and phone videos where the voice is buried in room noise.

## Step by step

1. **Open the tool** at [lab.covatom.com/denoise/](/denoise/).
2. **Add a file.** Audio (MP3, M4A, WAV, OGG, FLAC) or video (MP4, MOV, WebM, MKV). The top bar shows its length, size and the format you'll get back.
3. **Pick the Engine** (see below). **Clear (DeepFilterNet)** is the default.
4. **Pick the Strength:** **Light**, **Medium** or **Full** (default).
5. **For audio, pick the Output format:** **MP3**, **M4A** or **WAV**. A video always comes back as MP4.
6. **Press Clean audio.** The first time with DeepFilterNet, the tool prepares the model ("Preparing the DeepFilterNet model (±13 MB, once)…"); after that it goes straight to "Cleaning audio…" with progress. You can cancel at any time.
7. **Compare and download.** Play **Before** and **After** to hear the difference, then press **Download**.

![Noise Remover with a noisy 12-second voice memo: Engine Clear (DeepFilterNet), Strength Full, Output format MP3, and the After player with a Download .mp3 button.](denoise-result.jpg)
*A test voice memo recorded over pink noise and a 50 Hz hum, cleaned with DeepFilterNet at full strength.*

## The two engines

**Clear (DeepFilterNet)** is a modern speech-enhancement model. Voices come out clear and natural, not muffled. It is the heavier of the two: a one-time download of about 13 MB (the browser keeps it afterwards), slower processing, and it can be hard work for an older phone. Use it whenever you can.

**Fast (RNNoise)** is tiny (110 KB) and quick. It removes noise well, but it is older and can make voices sound slightly dull, because it softens the high frequencies along with the hiss. The tool restores part of that band, but DeepFilterNet still sounds better. Use RNNoise on a slow device or for a very long file where speed matters more.

Both engines keep the audio in sync: each model has a small built-in delay, and the tool removes it so that lips still match words in a video.

## Choosing the strength

- **Full** removes as much noise as possible. Right for most voice recordings.
- **Medium** leaves a little of the room in. Use it if Full makes the voice sound too "dry" or slightly processed.
- **Light** takes the edge off the noise only. Use it on recordings that also contain sounds you want to keep.

## Cleaning the sound of a video

Drop in the video itself, no need to extract the audio first. The tool processes only the sound track; the picture is copied as it is, so there's no loss of image quality and it's much faster than re-encoding a whole video. The result is an MP4 with the cleaned sound.

If you also want to cut the video or add music afterwards, do the noise removal first, then [Trim Video & Audio](/trim-media/) or [Add Music to Video](/add-music/).

## When it won't help, or will make it worse

- **Music.** The models treat anything that isn't speech as noise, so a song gets damaged. For music, use Light or don't use it. To separate a voice from a song, use [AI Vocal Remover](/vocal-remover/) instead.
- **Other people talking.** Background chatter *is* speech, so it isn't removed as reliably as a fan.
- **Echo (reverb)** in a big, empty room is part of the voice signal; noise removal reduces it only a little.
- **Distortion and clipping** (a voice recorded too loud) can't be repaired by noise removal.
- **Very loud noise** that drowns out the voice can't be removed without hurting the voice too.

## Tips

- **Record better first, clean second.** Getting the microphone closer to the mouth does more than any software.
- **Transcribing a noisy recording?** Clean it here first, then run it through [Speech to Text Transcription](/transkrip/). Cleaner audio gives fewer wrong words.
- **Volume too low afterwards?** Noise removal doesn't change loudness. Many editors can normalise it, or record a little louder next time.

## Frequently asked questions

**Is it free?**
Yes, with no account, no watermark and no limit on length.

**Is my recording uploaded?**
No. The models are downloaded from this site and run in your browser. The audio or video stays on your device.

**Does it work on a phone?**
Yes, in a recent mobile browser. On older phones, use **Fast (RNNoise)** for longer files.

**Which browsers are supported?**
Any browser with WebCodecs: Chrome, Edge, Safari 16.4 or newer, or Firefox 130 or newer. The tool tells you if yours doesn't.

{{cta}}
