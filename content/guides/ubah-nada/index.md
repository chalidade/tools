---
title: How to Change the Key of a Song Without Changing the Tempo
description: Transpose a song up or down by semitones to fit your voice or instrument, with the tempo unchanged and the new key shown. Preview first. Free, no upload.
date: 2026-12-11
tool: ubah-nada
image: cover.jpg
---

To change the key of a song, open [toowl's Song Key Changer](/ubah-nada/), drop the song onto the page, and move it up or down with the semitone slider or the **−5**, **−2**, **−1**, **+1**, **+2** and **+5** buttons. The tool shows the song's original key and the new one (for example **A minor → G minor**). Press **Preview 20 seconds** to hear it, then **Save −2 semitones** and **Download**. The tempo and length stay exactly the same. The song is processed in your browser; nothing is uploaded.

This guide lowers a song by two semitones, checks the result's key and tempo, and explains how many semitones to move for singing and for playing along.

{{cta}}

## Why change a song's key?

- **Singing**: the original is too high or too low for your voice. Lowering by 2–3 semitones often makes a song comfortable for karaoke, choir practice or a performance.
- **Playing along**: your guitar is tuned half a step down, you've learned the song in another key.
- **Practice tracks**: move a backing track to the key your band plays it in.
- **DJ sets and mash-ups**: bring two tracks into compatible keys.

Changing the playback speed would also change the pitch, but it makes the song faster or slower too. This tool changes only the pitch.

## Step by step

1. **Open the tool** at [lab.covatom.com/ubah-nada/](/ubah-nada/).
2. **Drop the song** (MP3, M4A, WAV, FLAC, OGG, or the soundtrack of a video) onto the page. The top bar shows its length, size and output format.
3. **Wait a moment for the key.** The song is analysed and the **Original key** appears, for example **A minor**. It's an estimate from the same analysis as [BPM & Key Finder](/bpm-key/).
4. **Choose the shift** in semitones, from −12 to +12 (a full octave each way). The big number shows the shift and the key line shows the new key as you move.
5. **Preview it.** **Preview 20 seconds** plays the middle of the song at the new pitch. If you change the shift afterwards, make a new preview.
6. **Choose the Output format:** **MP3**, **M4A** or **WAV**.
7. **Press Save … semitones**, then **Download**.

![Song Key Changer with demo-song-96bpm.mp3 (0:30, 705 KB, output .mp3). Shift pitch shows −2 with a slider and buttons −5, −2, −1, +1, +2, +5; the note says tempo and length stay the same, range −12 to +12. The key line reads Original key: A minor → new key: G minor, an estimate from BPM & Key Detection. Output format MP3. A Preview 20 seconds button and a lime Save −2 semitones button.](ubah-nada-options.jpg)
*Lowering a song from A minor to G minor, two semitones down.*

## Did it keep the tempo? We checked

We ran the original and the result through the [BPM & Key Finder](/bpm-key/):

| | Key | Tempo | Length |
| --- | --- | --- | --- |
| Original | A minor | 96 BPM | 0:30 |
| −2 semitones | G minor | 96 BPM | 0:30 |

The key moved exactly two semitones down and the tempo didn't change. That's the whole point: you can sing or play along at the original speed.

How it works: the song is first stretched in time by the pitch ratio with a method that keeps the pitch (WSOLA), then resampled by the same ratio, which moves the pitch and brings the length back to the original. The tool processes the song in chunks, so a long track doesn't need to fit in memory at once.

## How many semitones?

One semitone is one fret on a guitar, or one key on a piano (white or black).

| Goal | Shift |
| --- | --- |
| A bit lower to sing comfortably | −1 to −3 |
| Male voice singing a song by a female singer (or the other way round) | about −5 / +5, or a full octave if that fits better |
| Play along with a guitar tuned half a step down (E♭ tuning) | −1 |
| Move a capo song to open chords | minus the capo fret (capo 2 → −2) |

Moves of up to about four or five semitones sound natural. Bigger shifts work, but voices start to sound noticeably deeper or thinner (the "formants" shift with the pitch), which is normal for any key changer.

## Things to know

- **The key is an estimate.** Songs with key changes, lots of borrowed chords or no clear harmony (drums only, speech) can be read wrong, or not at all. The shift still works; only the key labels would be off.
- **Quality:** every shift recomputes the whole audio, so expect small artefacts on sharp drum hits and a slightly smeared sound at large shifts. Up to ±3 semitones it's hard to tell.
- **Video:** dropping a video uses its soundtrack; the result is an audio file.

## FAQ

**Is my song uploaded?**
No. Key detection, pitch shifting and encoding all run in your browser. The song never leaves your device.

**Can I change the tempo instead?**
Yes, with [Change Speed](/change-speed/), which keeps the pitch while making the song faster or slower.

**Can I remove the vocals as well, for karaoke?**
Yes. Remove them first with [AI Vocal Remover](/vocal-remover/), then change the key of the instrumental here.

**What chords do I play in the new key?**
Open the result in the [BPM & Key Finder](/bpm-key/), which lists the chords that fit the detected key.

{{cta}}
