---
title: How to Remove Vocals From a Song for Free (Without Uploading It)
description: Make a karaoke track or pull out an acapella with a free AI vocal remover that runs in your browser. Your song is never uploaded. Step-by-step guide.
date: 2026-12-04
tool: vocal-remover
image: cover.jpg
---

You can remove the vocals from a song for free, right in your browser, with [toowl's AI Vocal Remover](/vocal-remover/). Open the page, drop in the song, press **Separate**, and download the instrumental as MP3 or WAV. The song never leaves your computer or phone: the AI model runs on your own device.

This guide walks through it step by step, explains how to get the cleanest result, and covers what an AI vocal remover can and can't do.

{{cta}}

## Why "without uploading" matters

Most online vocal removers send your audio to their servers, process it there, and let you download the result. That is fine for a pop hit, but less fine for your band's unreleased demo, a client's recording, or anything you don't have the right to share.

toowl works differently. When you open the vocal remover, your browser downloads the AI model once (about 24 MB, then cached). After that the separation happens on your own processor or graphics card. Nothing is sent anywhere, and you can check: open your browser's developer tools, go to the **Network** tab, and run a separation. You will see the page and the model load, and no upload of your song.

## Step by step: make an instrumental (karaoke) track

1. **Open the tool.** Go to [lab.covatom.com/vocal-remover/](/vocal-remover/) in Chrome, Edge, Safari or Firefox, on a computer or a phone.
2. **Add your song.** Drag the file onto the page or tap to pick it. MP3, M4A, WAV, OGG and FLAC work, and so does an MP4 video, up to 300 MB.
3. **Pick what you want back.**
   - **Vocals + music** gives you two files: the voice alone and the song without the voice.
   - **4 stems** splits the song into vocals, drums, bass and everything else.
4. **Pick the quality.** **Fast** is fine for most songs. **Thorough** takes longer and can be a little cleaner on dense mixes.
5. **Pick a download format.** MP3 for a small file, WAV for the best quality (for example if you'll edit it further).
6. **Press Separate.** The first time, the model downloads. Then a progress bar shows how far along it is.

![The AI Vocal Remover with a song loaded: choose Vocals + music or 4 stems, Fast or Thorough quality, and MP3 or WAV.](vocal-remover-options.jpg)
*Settings on the left, the player on the right. The song's BPM and key appear beside its name as soon as you open it.*

When it's done, one player plays all the parts in step. Each part has its own volume, a **Solo** button, a mute button and a download button. **Download all** puts every part in one ZIP, and **Download this mix** saves exactly what you hear, for example the song with the vocals turned down instead of removed.

![The results: a player for the whole song above a Vocals card and an Instrumental card, each with a waveform, a volume slider, Solo and an MP3 download button.](vocal-remover-result.jpg)
*Listen to each part, then download the one you need.*

## How long does it take?

On a laptop or desktop with a reasonably modern graphics card, separating a song takes about as long as the song itself. Without a usable GPU, the tool falls back to the processor, which can take several times longer.

To keep memory in check, the tool processes one piece of the song at a time: up to 10 minutes in Vocals + music mode on a computer (6 minutes with 4 stems), and up to 2 minutes on a phone (1 minute with 4 stems). For a longer file, choose where the piece **starts**, separate it, then move on to the next part.

## How to get the cleanest result

- **Start from the best file you have.** A WAV or FLAC, or a high-bitrate MP3, separates more cleanly than a low-quality copy from a video site.
- **Try Thorough on busy songs.** If you hear bits of voice left in the instrumental, run it again with Thorough.
- **Expect some limits.** The tool notes it plainly: it works best on studio recordings. Heavy reverb on the voice, choirs, and instruments that sound like a voice (flutes, some synths) may leave a little behind.
- **Need just the beat or the bass line?** Use the [AI Stem Splitter](/stem-splitter/), the same tool starting with 4 stems. Practising musicians often mute their own instrument this way.

## How it works (in short)

Old-style vocal removers used a trick: subtract the right channel from the left. Vocals are usually mixed in the middle, so they cancel out, but so do the bass and the kick drum, and vocals with stereo effects stay behind.

toowl uses an AI model called **SCNet**, trained on the MUSDB18 dataset of songs split into vocals, drums, bass and other instruments. It has learned what each of these sounds like, so it can pull the voice out while keeping the rest of the music whole. The instrumental is the original mix minus the separated vocals.

## What people use it for

- **Karaoke:** an instrumental of any song you own, for singing along at home.
- **Practice:** remove the vocals to rehearse a cover, or remove the drums or bass to play along on your own instrument.
- **Remixes and edits:** an acapella to build a remix around. Check that you have the rights before you publish anything made from someone else's recording.
- **Transcription:** isolate the voice to hear lyrics clearly, then turn them into text with toowl's [speech-to-text tool](/transkrip/).

## Frequently asked questions

**Is it really free?**
Yes, on the website: no account, no daily limit and no watermark. It's open source, too.

**Does it work on a phone?**
Yes, in a modern mobile browser. It is slower than on a computer, and long songs are processed in 2-minute parts.

**Can I use the instrumental on YouTube or Spotify?**
Removing the vocals doesn't change who owns the music. For your own songs, go ahead; for someone else's, you need their permission or a licence.

**Why is the first run slower?**
The AI model downloads the first time (about 24 MB). After that it's cached, so later runs start right away, even offline.

{{cta}}
