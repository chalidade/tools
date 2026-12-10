---
title: How to Find the BPM and Key of a Song (Free, From the File)
description: Drop in an MP3 or any audio file and get its tempo in BPM, its musical key with the Camelot code, and the chords that fit. Free, in your browser, no upload.
date: 2026-12-11
tool: bpm-key
image: cover.jpg
---

To find the BPM and key of a song, open [toowl's BPM & Key Finder](/bpm-key/) and drop in the audio file. A few seconds later you see the tempo (for example **96 BPM**), the key (**A minor**), its Camelot code for DJ mixing (**8A**), the relative key, and the seven chords that belong to that key. The song is analysed in your browser, so it isn't uploaded, and it works on any file you have, including your own unreleased demos.

Below: how to read each result, what to do when the BPM looks doubled or halved, and why the key sometimes has a close second.

{{cta}}

## Who this is for

- **DJs** preparing a set: tempo and Camelot code for harmonic mixing.
- **Musicians** learning a song by ear: knowing the key narrows the chords down to seven.
- **Singers** checking whether a song sits in their range before transposing it.
- **Producers and video editors** matching a track's tempo, or cutting video to the beat.
- **Anyone with their own recordings**, which no online database knows about.

Lookup sites only list songs that someone has already analysed. Analysing the file itself works for anything: a rehearsal recording, a remix, a song from a small local band.

## Step by step

1. **Open the tool** at [lab.covatom.com/bpm-key/](/bpm-key/).
2. **Drop in the song.** MP3, M4A, WAV, OGG, OPUS and FLAC all work, as do MP4 and WebM videos (only the sound is used). Files up to 200 MB; at least about 8 seconds of audio.
3. **Wait a moment.** "Reading the audio…" then "Analysing beat and pitch…". The analysis runs in the background so the page stays responsive.
4. **Read the results:**
   - **Tempo** in BPM, with a note on how sure it is ("A clear, steady beat." or a warning).
   - **Key**, for example "A minor", with its **Camelot** code and the **relative** major or minor key.
   - **Could also be:** the next most likely keys, when they're close.
   - **Chords that fit this key:** the seven chords built on its scale.
5. **Use it.** **Open in Metronome** starts the [Metronome](/metronome/) at that tempo, so you can play along or check the count.

The player at the top lets you listen while you look at the numbers.

![BPM & Key Finder after analysing a 30-second song: Tempo 96 BPM with "A clear, steady beat.", half/double choices 48, 96 and 192, Key A minor, Camelot 8A, relative C major, could also be C or G, and the chords Am, Bdim, C, Dm, Em, F, G.](bpm-key-result.jpg)
*A 30-second test track we made at 96 BPM over Am–F–C–G: both values come out right.*

## Reading the tempo

The tool listens for where the sound gets suddenly louder in each frequency band (drum hits, strummed chords, note starts) and looks for the strongest repeating gap between them, anywhere between 50 and 220 BPM. It reads two minutes from the middle of the song, where the groove is usually settled, rather than a quiet intro.

**Doubled or halved?** Every beat detector has to guess whether a song is "96" or "192", since both fit the same pulse. The tool leans towards the common middle range, but if the number feels wrong when you tap along, use the **Feels slower/faster?** buttons: **½×**, **1×** or **2×**. A slow ballad with busy hi-hats is often detected double; a fast punk song is sometimes detected half.

**Not steady?** Songs played without a click track, with rubato, or with long free sections get a lower confidence and a warning instead of "A clear, steady beat." The number is then an average; trust your ears.

## Reading the key

The tool adds up how much of each of the 12 notes sounds over the whole song (a "chromagram"), then compares that with the typical note profile of every major and minor key (the Krumhansl–Kessler profiles, a standard in music research). The best match is the key.

**Why is there a "Could also be"?** Neighbouring keys share most of their notes. A minor and C major use exactly the same seven notes (they're relative keys), and C and G share six of seven. A song that leans on its major chords can look major; one that leans on its minor chords can look minor. If the result says A minor and could also be C, play the song's chords: if it feels "at home" on Am, it's A minor; on C, it's C major.

**Songs that change key** (a lift for the last chorus is common in pop) show the key that dominates overall.

## For DJs: the Camelot code

The Camelot wheel numbers keys 1 to 12, with **A** for minor and **B** for major, arranged so that neighbours mix smoothly. From **8A** (A minor) you can go to **7A**, **9A**, or **8B** (C major, the relative key) without a clash. The tool shows the code next to the key so you can sort your crate without a lookup chart.

## For players: the chords that fit

The seven chords listed are the ones built on the key's scale. In A minor: **Am, Bdim, C, Dm, Em, F, G**. Most songs use three to five of them. Knowing them turns "working out a song by ear" into choosing from a short list. From there:

- [Chord Finder & Transpose](/chords/) shows how to play them on guitar, ukulele or piano, and moves a whole chord sheet to another key.
- [Chord Progression Builder](/chord-progression/) lets you try common progressions in the same key.
- [Song Key Changer](/ubah-nada/) shifts the recording itself up or down to suit your voice.

## Frequently asked questions

**Is it free and private?**
Yes. There's no account and no limit, and the file is analysed in your browser without being uploaded.

**How accurate is it?**
On songs with a steady beat and clear harmony it's usually right. Expect more doubt on very sparse, very distorted, or free-tempo music, and treat the half/double tempo as your call.

**Can I find the BPM of a YouTube or Spotify song?**
Only from a file on your device. The tool doesn't fetch music from streaming services.

**Does it work on a phone?**
Yes. Pick a song from your files; the analysis runs on the phone.

{{cta}}
