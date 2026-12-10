---
title: How to Compress a GIF (Make an Animated GIF Smaller)
description: Shrink an animated GIF by lowering its width, colours or frame count, and keep it moving and transparent. 7.8 MB to 634 KB in the example. Free, no upload.
date: 2026-12-11
tool: compress-gif
image: cover.jpg
---

To compress a GIF, open [toowl's Compress GIF](/compress-gif/), drop the `.gif` onto the page, pick a smaller **Width** (for example **480 px**), fewer **Colours** (for example **64**) and, if needed, **½ frames**, then press **Compress** and **Download GIF**. The animation keeps playing, its timing stays the same, and transparent areas stay transparent. In the example below, a 7.8 MB GIF came down to 634 KB. The GIF is processed in your browser, never uploaded.

This guide shrinks a 4-second animated GIF, measures what each setting saves, and explains when converting to MP4 is the better answer.

{{cta}}

## Why GIFs get so big

GIF is a format from 1987. It stores every frame as a full picture with at most 256 colours, compressed with a method that works well on flat areas and badly on photos and gradients. A few seconds of video turned into a GIF easily weighs 5–20 MB, which is more than an MP4 of the same clip at much better quality.

That's a problem because so many places have limits: chat apps and forums cap uploads, email providers reject large attachments, and websites load slowly. Since the recipient expects a GIF, you need a smaller GIF, not a different format.

## The three things that shrink a GIF

Each setting attacks a different part of the file size:

- **Width:** **Original**, **480 px**, **320 px** or **240 px**. Fewer pixels per frame is the biggest saving. Halving the width cuts the pixels to a quarter.
- **Colours:** **256**, **128**, **64** or **32** per frame. Fewer colours compress better, at the cost of banding in smooth gradients like skies.
- **Frames:** **All**, **½ frames** or **⅓ frames**. Keeping every second or third frame cuts the frame count; each kept frame is shown longer, so the animation lasts as long as before, just a little less smooth.

## Step by step

1. **Open the tool** at [lab.covatom.com/compress-gif/](/compress-gif/).
2. **Drop the GIF** onto the page, or press **Choose a file**. A preview and its size and dimensions appear, for example "7.83 MB · 640×360".
3. **Pick Width, Colours and Frames.** Start with **480 px**, **128** colours and **All** frames; go further only if the result is still too big.
4. **Press Compress.** The result shows Before and After sizes and the percentage saved, plus the new dimensions, frame count and colours.
5. **Check the preview** under the result. It plays the compressed GIF, so you can see whether the colours or motion suffer.
6. **Press Download GIF.** The file is saved as `sunset-loop-compressed.gif`, beside the original name.

If the GIF didn't get smaller, the result says "not smaller yet; try a smaller width or fewer colours". Change a setting and press **Compress** again.

![Compress GIF with sunset-loop.gif, 7.83 MB at 640×360. Width is set to 480 px, Colours to 64 and Frames to ½ frames. The result: Before 7.8 MB, After 634 KB, −92%, 480×270, 30 of 60 frames, 64 colours, with a Download GIF button and a preview of the compressed sunset animation below.](compress-gif-result.jpg)
*A 4-second sunset loop: 480 px wide, 64 colours and half the frames take it from 7.8 MB to 634 KB.*

## How much each setting saved

The same 7.8 MB, 640 × 360, 60-frame GIF with different settings:

| Width | Colours | Frames | Result |
| --- | --- | --- | --- |
| Original | 256 | All | 2.9 MB |
| 480 px | 256 | All | 1.4 MB |
| 480 px | 64 | ½ | 634 KB |
| 320 px | 64 | ½ | 328 KB |
| 240 px | 32 | ⅓ | 100 KB |

Even with every setting on its maximum, simply re-encoding saved almost two-thirds here. The original was made with dithering (a speckle pattern that imitates more colours), which compresses poorly; the re-encoded frames use flat colour instead. Width did most of the rest.

For common limits, as a rule of thumb: chat apps with a 1–2 MB cap usually need **480 px** and **64–128** colours; a forum avatar or emoji at 100–250 KB needs **240–320 px** and **32–64** colours.

## Things to know

- **Transparency is kept.** Pixels that were transparent stay transparent in every frame, so stickers and logos on transparent backgrounds still work.
- **Timing is kept.** Each frame keeps its duration, and dropped frames hand their time to the frame before, so the GIF runs at the same overall length and still loops.
- **Gradients band at low colours.** Skies, shadows and skin tones show steps at 64 or 32 colours. Cartoons, screen recordings and text handle it better than photos.
- **Browser support:** reading GIF frames needs the browser's ImageDecoder, which Chrome, Edge and recent Firefox have. In a browser without it, the page says so and suggests one of those.
- **Very long or large GIFs** are processed frame by frame and can take a while on a phone.

## When a GIF isn't the answer

If the place you're posting accepts video, convert the GIF to MP4 with [GIF ⇄ MP4](/gif-mp4/) instead. An MP4 of the same clip is typically a fraction of the GIF's size, with full colour. Many sites that show "GIFs" (X, Reddit and Giphy among them) actually convert uploads to video behind the scenes for that reason.

For still images, a GIF is rarely the best format. Use [Convert Image Format](/convert-image/) to turn it into PNG or WebP, or [Compress Images](/compress-image/) for photos.

## FAQ

**Is my GIF uploaded?**
No. The frames are decoded, resized and written back to a GIF in your browser, with the gifenc encoder. Nothing is sent to a server.

**Can I compress a GIF to an exact size, like under 1 MB?**
There's no target-size setting, but the result shows the size right away, so you can try a setting, check, and step down. The table above gives a good starting point.

**Why did my GIF get bigger?**
That can happen with a GIF that was already well optimised, or with simple flat graphics at their original size. Lower the width or colours, or keep the original.

**Can I crop or speed up a GIF here?**
No. For speed, convert to MP4, change it with [Change Speed](/change-speed/), and convert back with [GIF ⇄ MP4](/gif-mp4/).

{{cta}}
