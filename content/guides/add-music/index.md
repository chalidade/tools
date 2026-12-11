---
title: How to Add Background Music to a Video (Keeping the Voices)
description: Put a song under a video with its own volume, fade in and out, loop it, and let it dip when someone talks. The picture isn't re-encoded. Free, in your browser.
date: 2026-12-11
tool: add-music
image: cover.jpg
---

To add music to a video, open [toowl's Add Music to Video](/add-music/), drop the video onto the page, then drop the song (MP3, M4A, WAV, OGG or FLAC) into **Drop music here**. Set the **Music volume** and **Original sound volume**, choose where the music starts, keep **Loop**, **Fade** and **Lower the music automatically when there is sound** ticked, and press **Add music**, then **Download**. The video's picture is copied exactly as it was; only the sound is mixed. Nothing is uploaded.

This guide puts a 30-second track under a 20-second phone clip, explains each setting, and covers music rights.

{{cta}}

## Why the default settings sound right

Most videos with music go wrong in the same ways: the music drowns out the person talking, it starts or stops abruptly, or it runs out before the video ends. The defaults handle all three:

- **Music volume 30%**: background level. The original sound stays at **100%**.
- **Loop the music if it is shorter than the video**: a short track repeats until the end.
- **Fade in at the start, fade out at the end**: two-second fades so the music doesn't start or cut off abruptly.
- **Lower the music automatically when there is sound**: when the video's own sound gets loud (someone talking, a laugh, applause), the music dips to a quarter of its level, and comes back up when it's quiet. This is called *ducking*, and it's what makes voices clear over music.

## Step by step

1. **Open the tool** at [lab.covatom.com/add-music/](/add-music/).
2. **Drop the video** (MP4, MOV, WebM or MKV) onto the page. A player shows it.
3. **Drop the music** onto **Drop music here**. A player for the music appears with its length, so you can listen to it.
4. **Set Music volume.** 20–40% for background music under speech; 70–100% for a montage with no talking.
5. **Set Original sound volume.** 100% keeps the video's sound as recorded; 0% replaces it with the music entirely (wind noise or traffic gone).
6. **Set Start the music at** to skip a slow intro: drag the slider to where the part of the song you want begins, for example the chorus.
7. **Tick or untick** looping, fades and automatic lowering.
8. **Press Add music.** The progress bar shows the mixing; **Cancel** stops it.
9. **Watch the result**, then **Download**. It's saved as an MP4.

![Add Music to Video with a 20-second, 44.1 MB phone video on the left and demo-song-96bpm.mp3 (0:30) loaded on the right, with a player for the song. Music volume is 30%, Original sound volume 100%, Start the music at 0:00.00. Loop the music, Fade in and out, and Lower the music automatically when there is sound are all ticked. A note says the picture is copied as is and the output is MP4. A lime Add music button is at the top.](add-music-options.jpg)
*The default mix: music at 30%, the original sound at full volume, with looping, fades and ducking on.*

## The result

The 30-second song was cut to the 20-second length of the video, with a two-second fade-out at the end. The output was a 20-second MP4 with stereo AAC sound.

The video track in the result is **bit-for-bit identical** to the original: we compared checksums of the video stream before and after, and they matched. Only the audio track is new. That's why the tool is fast even with a large 1080p file, and why there's no loss of picture quality.

## Tips for a good mix

- **Talking video?** Keep the music at 20–30% and leave automatic lowering on. Play the result and listen to the quietest speaker; if they're hard to follow, lower the music further.
- **Montage or travel video with no talking?** Set the original sound to 0–20% and the music to 80–100%, and turn automatic lowering off so random noises don't make the music dip.
- **Music ends too early?** With looping on, it restarts; for a cleaner loop, pick a track at least as long as the video.
- **Want the music to start later in the video?** Trim the video into parts with [Trim Video & Audio](/trim-media/), or put silence at the start of the music track.

## Music rights

Adding a song to a video is easy; posting it is another matter. Commercial songs are protected by copyright, and platforms like YouTube, Instagram and TikTok detect them automatically, which can mute the video, block it in some countries, or send ad money to the rights holder. For videos you'll publish, use:

- **Royalty-free or Creative Commons music**, following its licence (often with credit).
- **The platform's own music library** (YouTube Audio Library, Instagram and TikTok sounds), added in the app.
- **Music you made or have permission for.**

For private videos (a family clip, a birthday montage sent to friends), this matters less.

## Things to know

- **The output is always MP4** with AAC audio. The picture is copied in its own codec; only a video MP4 can't hold (rare, such as some WebM files) is re-encoded.
- **Only one music track.** To combine several songs first, join them with [Merge Audio](/merge-audio/), then add the result here.
- **Browser support:** it needs WebCodecs: Chrome, Edge, Safari 16.4+ or Firefox 130+.

## FAQ

**Are my video and music uploaded?**
No. Both are read, mixed and saved in your browser. Nothing goes to a server.

**Can I replace the original sound completely?**
Yes. Set **Original sound volume** to 0%.

**Can I add a voice-over instead of music?**
Yes: record it with [Voice Recorder](/audio-recorder/), drop it in as the "music", set it to 100%, and turn off automatic lowering and looping.

**Why does the music get quieter in places?**
That's automatic lowering reacting to sound in the video. Turn it off if the video has constant background noise that keeps triggering it.

{{cta}}
