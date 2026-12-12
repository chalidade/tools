---
title: How to Record Your Voice Online and Save It as MP3
description: Record from your microphone in the browser, pause and resume, play it back, then download MP3, M4A or WAV. Free, no account, the audio stays on your device.
date: 2026-12-12
tool: audio-recorder
image: cover.jpg
---

To record your voice online and save it as an MP3, open [toowl's Voice Recorder](/audio-recorder/), press the red microphone button, allow microphone access, and press the square button when you're done. The recording appears in the list below, where you can play it back and press **MP3** to download it. Nothing is uploaded: the sound goes from your microphone into your browser and stays there.

This guide walks through a recording from start to finish, explains the two modes, and covers where your recordings are kept.

{{cta}}

## Step by step

1. **Open the tool.** Go to [lab.covatom.com/audio-recorder/](/audio-recorder/) on a computer or phone. It works in current Chrome, Edge, Firefox and Safari.
2. **Pick a microphone (optional).** Under **Microphone**, leave **System default** or choose a USB mic or headset from the list. The names appear once you've allowed microphone access once.
3. **Pick a mode.** **Speech** is right for voice notes, meetings and lectures. **Raw / music** is for instruments and ambient sound (more on this below).
4. **Press the red microphone button.** The first time, the browser asks for permission; allow it. The status changes to **Recording**, the timer runs, and a waveform scrolls across so you can see that sound is coming in.
5. **Pause when you need to.** The button on the right pauses; press it again to resume. The paused time is left out of the file, so you get one continuous recording without the gap.
6. **Finish.** Press the square button in the middle to stop and keep the recording. The **×** on the left throws the take away instead.

![Voice Recorder while recording: the Recording status, a 0:04 timer, the scrolling waveform, the discard, stop and pause buttons, and the Microphone and Mode settings below.](voice-recorder-recording.jpg)
*While recording: discard on the left, stop in the middle, pause on the right.*

## Play it back and download it

Each finished take appears under **Recordings** with its length, size and format, a player, and the download buttons.

- **Download** saves the file exactly as the browser recorded it. In Chrome, Edge and Firefox that's a `.webm` file (Opus audio); Safari may give `.m4a` instead.
- **Convert to: MP3, M4A or WAV** re-encodes it first, then downloads. MP3 and M4A are encoded at 160 kbps; WAV is uncompressed 16-bit audio. Use MP3 if you're not sure: it plays everywhere, including WhatsApp, PowerPoint and car stereos.

Click the name to rename a recording ("Interview with Sam" is easier to find than a timestamp). The file you download takes that name. The bin icon deletes a recording after you confirm.

![A saved recording in the list: name, 0:04 length, 48 KB WEBM, a player, Download .webm, and Convert to MP3, M4A and WAV buttons.](voice-recorder-saved.jpg)
*A 4-second test take. The MP3 button turns it into a 160 kbps MP3 and downloads it.*

## Speech or Raw / music?

The two modes ask the browser for different things from the microphone:

- **Speech** turns on the browser's noise suppression, echo cancellation and automatic gain control, and records in mono. Background hum and fan noise are reduced, and quiet and loud speakers end up closer in volume. That's what you want for a voice memo, a lecture or a call you're allowed to record.
- **Raw / music** turns all of that processing off and records in stereo when the microphone supports it, at a higher bitrate. Use it for a guitar, a piano, a choir or a field recording, where noise suppression would chop off quiet notes and the automatic gain would flatten the dynamics.

## Where are my recordings kept?

In your browser, on your device. Finished recordings are saved in the browser's own storage for this site, so they're still there if you close the tab and come back later, on the same device and in the same browser. The page says **Saved in this browser only** to remind you.

That also means:

- They don't sync to your phone or another browser.
- Clearing your browsing data, or using a private window, removes them.
- If the browser's storage is full or blocked, the tool tells you and asks you to download the take right away so it isn't lost.

So treat the list as a handy inbox, and download anything you want to keep.

## Tips for a better recording

- **Get close to the mic.** A phone or headset mic 10–20 cm from your mouth beats a laptop mic across the desk.
- **Watch the waveform.** If it barely moves, you're too far away or the wrong mic is selected. If it hits the top constantly, move back a little.
- **Record a 5-second test first** and play it back before a long session.
- **Keep the tab open while recording.** If you try to close it mid-take, the browser warns you first.
- **Need it cleaner afterwards?** Run the file through [Remove Background Noise](/denoise/), or cut the start and end with [Trim Video & Audio](/trim-media/).
- **Need the words, not the sound?** [Transcribe](/transkrip/) turns a recording into text, also on your device.

## Honest limits

- **It records the microphone only**, not the sound playing on your computer. To capture a video call or system audio, use [Screen Recorder](/screen-recorder/), which can include tab or system sound.
- **Converting takes a moment** for long recordings, because the re-encoding happens on your device. A progress percentage shows on the button, and you can cancel.
- **Some in-app browsers block the microphone** (for example, links opened inside some social media apps). Open the page in your normal browser instead.
- **A very long recording uses memory.** The tool stores it in one-second pieces as it goes, but hours of audio on an older phone can still run out of space.

## Frequently asked questions

**Is it free?**
Yes. No account, no time limit set by the tool and no watermark. It's open source.

**Is my recording uploaded anywhere?**
No. The audio is recorded and stored by your browser on your device. The site never receives it.

**Why does the download say .webm?**
That's the format Chrome, Edge and Firefox record in. Press **MP3** (or M4A/WAV) instead of Download if you need a more common format.

**Can I record on my iPhone?**
Yes, in Safari. If Safari saves it as a format your app doesn't take, press **MP3** or **M4A** to convert it.

**Why can't I see my microphone's name?**
Browsers only show device names after you've allowed microphone access. Record once, and the list fills in.

{{cta}}
