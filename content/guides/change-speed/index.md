---
title: How to Speed Up or Slow Down Audio and Video Without Chipmunk Voices
description: Change the speed of a voice note, lecture, song or video from 0.25× to 4× and keep the voice at its natural pitch. Free, in your browser, no upload.
date: 2026-12-11
tool: change-speed
image: cover.jpg
---

To speed up or slow down audio or video, open [toowl's Change Speed](/change-speed/), drop the file onto the page, pick a speed (from **0.25×** to **4×**), leave **Pitch** on **Keep (normal voice)**, and press **Change to 1.5×** (the button names your speed). Then **Download** the result. With the pitch kept, a voice sped up to 1.5× sounds like the same person talking faster, not a cartoon. The file is processed in your browser and never uploaded.

This guide speeds up a 21-second voice update to 1.5×, checks that the voice really kept its pitch, and covers slowing video down.

{{cta}}

## What people use it for

- **Long voice notes** from a friend or a colleague: 1.5× or 2× saves minutes and stays understandable.
- **Lectures and podcasts** downloaded for offline listening, to play them at your own pace in any player.
- **Practising music**: slow a song or a solo to 0.75× or 0.5× to learn it, without the notes going down in pitch.
- **Transcribing** by hand: slow speech to 0.75× so typing keeps up.
- **Video**: a quick time-lapse of a long clip at 2–4×, or a slow-motion moment at 0.5×.

## Step by step

1. **Open the tool** at [lab.covatom.com/change-speed/](/change-speed/).
2. **Drop the file** (MP3, M4A, WAV, OGG, or MP4, MOV, WebM video) onto the page, or press **Choose a file**. The top bar shows the current and new length, for example "0:21 → 0:14".
3. **Choose the Speed** with a preset (**0.25×**, **0.5×**, **0.75×**, **1.25×**, **1.5×**, **2×**, **3×**, **4×**) or the slider, which moves in steps of 0.05.
4. **Listen to the preview.** The player on the left already plays at the chosen speed, so you can judge it before processing.
5. **Choose the Pitch:**
   - **Keep (normal voice)** stretches or squeezes the sound in time without changing its pitch.
   - **Change with speed** speeds up or slows the sound like a tape: faster is higher, slower is deeper.
6. **For video, choose Audio:** **Keep** or **Remove audio**.
7. **For audio, choose the Output format:** **MP3**, **M4A** or **WAV**.
8. **Press Change to …×**, then **Download**. The file name gets the speed added, for example `team-update-1.5x.mp3`.

![Change Speed with team-update.mp3 loaded: 0:21 → 0:14, 165 KB, output .mp3. The preview player says it already plays at 1.5×. Speed presets from 0.25× to 4× with 1.5× selected, a slider, and the note 1.5× sped up (0.25× to 4×). Pitch is Keep (normal voice); Output format MP3. A lime Change to 1.5× button is at the top.](change-speed-options.jpg)
*A 21-second voice update set to 1.5×. It will be 14 seconds long.*

## Did the voice keep its pitch? We measured it

The 21.05-second recording became 14.1 seconds at 1.5×, as expected. To check the pitch, we measured the speaker's average voice pitch (fundamental frequency) in the original and in both versions:

| Version | Length | Voice pitch |
| --- | --- | --- |
| Original | 21.1 s | 101 Hz |
| 1.5×, **Keep (normal voice)** | 14.1 s | 101 Hz |
| 1.5×, **Change with speed** | 14.1 s | 151 Hz |

With **Keep**, the pitch stayed at 101 Hz: same voice, just faster. With **Change with speed** it rose by exactly the speed factor, 1.5 × 101 ≈ 151 Hz, which is the "chipmunk" effect, or a deep, slow voice when slowing down.

The pitch-keeping method is WSOLA (waveform-similarity overlap-add): the sound is cut into short overlapping pieces that are laid down closer together or further apart, each one placed where its waveform lines up best with the previous one. It works best on speech and is good on music; at extreme speeds (0.25× or 4×) you'll hear some fluttering, as with any time-stretch.

## Video: speeding up and slowing down

For video, frames are re-timed and the frame rate stays the same:

- **Speeding up** drops frames (at 2×, every other one), so the result plays smoothly at the original frame rate and the file gets shorter.
- **Slowing down** shows each frame for longer, because no new frames are created. A 30 fps clip at 0.5× plays like 15 fps, so motion looks choppier. Smooth slow motion needs footage filmed at a high frame rate (60, 120 or 240 fps), which phones offer in their slow-mo mode.

The audio of a video is stretched the same way as an audio file, with the pitch kept or shifted as you choose, or removed with **Remove audio**, which is common for time-lapses.

## Things to know

- **The result is re-encoded.** Unlike trimming, changing speed creates new audio and video, so expect a file of a different size. Our 165 KB voice note became 276 KB as an MP3 at 1.5×, because it was saved at a higher bitrate than the original phone recording.
- **Speed range:** 0.25× to 4×. For more, run the result through again.
- **Browser support:** it uses WebCodecs, available in Chrome, Edge, Safari 16.4+ and Firefox 130+.
- **Long files** are processed in chunks, so an hour-long lecture doesn't need to fit in memory at once; it just takes a little while. **Cancel** stops it.

## FAQ

**Is my file uploaded?**
No. The audio and video are decoded, re-timed and encoded in your browser. Nothing goes to a server.

**Can I change the pitch without changing the speed?**
Yes, with [Song Key Changer](/ubah-nada/), which moves a song up or down in semitones and keeps the tempo.

**Why not just use the player's speed setting?**
That only works while you play the file in that player. A changed file plays at the new speed everywhere: on a phone, in the car, in a messaging app.

**Can I speed up only part of a video?**
Not in one go. Cut out the part with [Trim Video & Audio](/trim-media/), change its speed, and keep it as a separate clip.

{{cta}}
