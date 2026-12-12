---
title: How to Compress an Audio File (WAV, MP3, M4A) Without Losing Quality
description: Shrink a WAV, MP3 or M4A, or pull the sound out of a video, by choosing MP3, AAC or Opus, a bitrate and mono. Free, no upload, see the size before you start.
date: 2026-12-12
tool: compress-audio
image: cover.jpg
---

To compress an audio file, open [toowl's Compress Audio](/compress-audio/), drop in the file, pick a **Format** (MP3 is the safe choice), a **Bitrate** and **Stereo** or **Mono**, then press **Compress** and **Download**. A 3-minute WAV of 30.3 MB became a 1.4 MB MP3 this way. It all happens in your browser, so the recording never leaves your device.

This guide explains which bitrate to choose for speech and for music, when mono makes sense, and how to use the same tool to turn a video into an MP3.

{{cta}}

## Step by step

1. **Open the tool.** Go to [lab.covatom.com/compress-audio/](/compress-audio/) on a computer or phone.
2. **Add your file.** Drop it onto the page or tap to pick it. WAV, MP3, M4A, AAC, FLAC, OGG and other formats your browser can read are fine, and so are video files (MP4, MOV, WebM): only their sound is kept.
3. **Check the file details.** The tool shows the size, length, codec, bitrate, channels and sample rate, so you know what you're starting from.
4. **Pick a format.** **MP3**, **AAC (M4A)** or **Opus (OGG)** (more on this below).
5. **Pick a bitrate.** **64**, **96**, **128** or **192 kbps**. A hint under the options says what each is good for, and the **estimated** size updates as you change it.
6. **Pick Stereo or Mono.**
7. **Press Compress.** A progress bar shows how far along it is; you can cancel.
8. **Listen and download.** You see the size before and after and the percentage saved. Play the result to check it, then press **Download MP3** (or M4A/OGG). The file name gets "-compressed" added.

![Compress Audio with a 30.3 MB, 3-minute WAV loaded: MP3, 64 kbps and Mono selected, an estimate of about 1.4 MB, and the result: 30.3 MB to 1.4 MB, 95% smaller, with a player and a Download MP3 button.](compress-audio-result.jpg)
*A 3-minute stereo WAV turned into a 64 kbps mono MP3: 95% smaller, and fine for speech.*

## Which bitrate should I choose?

The bitrate is how much data is used per second of sound, and it decides both the size and the quality. The size is simple to work out: **bitrate × length**. At 128 kbps, one minute is about 1 MB.

| Bitrate | Good for | 1 hour is about |
|---|---|---|
| 64 kbps | Speech, podcasts, lectures, voice notes (especially in mono) | 29 MB |
| 96 kbps | Music on a phone or earphones | 43 MB |
| 128 kbps | Music in general; hard to tell from the original | 58 MB |
| 192 kbps | High quality music, or a file you'll edit again | 86 MB |

**For speech, 64 kbps mono is plenty.** A voice has a narrow range, and most of a lecture or podcast is speech. **For music, 128 kbps** is the usual sweet spot. Go to 192 kbps only if you can hear a difference on good headphones.

## Stereo or mono?

**Mono** mixes the left and right channels into one. For speech that's an easy win: a voice recording is nearly the same on both sides anyway, and mono at the same bitrate leaves all the data for one channel, so it sounds cleaner. Use it for podcasts, interviews, lectures and audiobooks.

Keep **Stereo** for music, where instruments are placed left and right.

## MP3, AAC or Opus?

- **MP3** plays on everything: phones, cars, PowerPoint, old MP3 players, every editor. Choose it when you don't know where the file will end up.
- **AAC (M4A)** sounds a little better than MP3 at the same bitrate and is the native format of iPhones, Macs and many Android phones.
- **Opus (OGG)** is the most efficient of the three, especially for speech at low bitrates, and is what WhatsApp and many web apps use for voice. Some older players and editors don't open it. It only appears if your browser can encode it (Chrome and Edge can).

## Turn a video into an MP3

Drop a video file instead of an audio file. The tool says **Video file — only its audio is kept**, throws the picture away, and gives you just the sound in the format you chose. It's the quick way to save the audio of a lecture recording, a talk or your own music video. [Video to MP3](/video-to-mp3/) opens the same tool with 128 kbps preselected, and there are shortcuts for [WAV to MP3](/wav-to-mp3/) and [M4A to MP3](/m4a-to-mp3/) too.

## Can I compress "without losing quality"?

Honestly: only partly. MP3, AAC and Opus are lossy formats. They save space by leaving out sound you're unlikely to hear, and some of it is gone for good. What you can do is lose quality you won't notice:

- **From WAV or FLAC**, 128 kbps or more for music, or 64–96 kbps for speech, sounds the same to most people at a fraction of the size.
- **From an MP3 that's already small**, compressing it again only makes it worse. If your 128 kbps MP3 needs to shrink, try mono, or 96 kbps, and listen before you replace the original.
- **Converting up doesn't help.** Turning a 64 kbps MP3 into 192 kbps makes the file bigger without bringing anything back.

## Tips

- **Keep the original** until you've listened to the compressed copy.
- **Trim silence first** with [Silence Remover](/hapus-jeda/) or cut the ends with [Trim Video & Audio](/trim-media/), so you don't compress what you'll delete anyway.
- **Noisy recording?** Clean it with [Remove Background Noise](/denoise/) before compressing; noise eats bitrate.
- **Several clips?** Join them with [Merge Audio](/merge-audio/) first, then compress the result once.

## Honest limits

- **One file at a time.**
- **Lossy only.** There's no FLAC or WAV output here; the tool is for making files smaller.
- **Very long files take a while** on a phone, because the encoding runs on your device.
- **Protected files** (DRM music from streaming apps) can't be read.

## Frequently asked questions

**Is it free and private?**
Yes. No account and no limit, and the file is processed in your browser. Nothing is uploaded.

**How small will my file be?**
Roughly bitrate × length, and the tool shows an estimate before you press Compress. A 60-minute podcast at 64 kbps is about 29 MB.

**Will it work for WhatsApp?**
Yes. MP3 or AAC at 64–96 kbps is small enough to send, and WhatsApp plays both.

**Can I get the audio out of a YouTube video?**
Only from a video file you already have on your device and have the right to use. The tool doesn't download anything from the web.

{{cta}}
