---
title: How to Convert a PDF to PowerPoint With Editable Text
description: Turn each PDF page into a PowerPoint slide in your browser. Text stays editable over the original design, or keep slides exact as images. Free, no upload.
date: 2026-12-11
tool: pdf-to-ppt
image: cover.jpg
---

To convert a PDF to PowerPoint, open [toowl's PDF to PowerPoint](/pdf-to-ppt/), drop the PDF in, choose **Editable text** or **Exactly like the PDF**, and press **Download PowerPoint**. You get a `.pptx` with one slide per page, the slides the same size as the pages. In editable mode the colors, shapes and photos become the slide background and every piece of text becomes a real text box on top, in its original place, font size and color. Nothing is uploaded; the slides are built in your browser.

This guide converts a four-slide workshop deck, shows what the editable result looks like in a presentation app, and explains which mode to pick.

{{cta}}

## When you need this

The usual story: someone sent you their slides as a PDF, and you need to present them, change a date, translate them, or reuse two slides in your own deck. Or the original PowerPoint file is lost and only the PDF export survives. Other common cases are posters, one-page flyers and handouts you want to adapt.

Since slides often contain unpublished work, internal numbers or client names, it's worth converting them without uploading. You can confirm nothing is sent by watching your browser's developer tools on the **Network** tab.

## Step by step

1. **Open the tool** at [lab.covatom.com/pdf-to-ppt/](/pdf-to-ppt/).
2. **Add your PDF** by dragging it onto the page or pressing **Choose a file**. Every page appears as a slide preview, and the top bar summarizes it, for example "4 pages → 4 slides · 20 text boxes".
3. **Choose the slide content** under **Slide content**:
   - **Editable text**: the slide background holds the shapes, colors and images from the PDF, and all text becomes editable text boxes in its original position.
   - **Exactly like the PDF**: each slide is a picture of the page. It looks identical, but nothing can be edited.
4. **Press Download PowerPoint.** The file is named after the PDF, for example `composting-workshop.pptx`. It opens in PowerPoint, Keynote, Google Slides and LibreOffice Impress.

![PDF to PowerPoint with composting-workshop.pdf loaded. The top bar says 4 pages → 4 slides · 20 text boxes. Slide content is set to Editable text, with a note that the slide background holds the shapes, colors and images from the PDF and all text becomes editable text boxes. Below are previews of four slides: a dark green title slide, a bullet list, a two-column slide and a closing slide.](pdf-to-ppt-options.jpg)
*A four-slide workshop deck exported as PDF. In Editable text mode its 20 lines of text become 20 text boxes.*

## What the editable slides look like

Here's slide 3 of the downloaded file, opened in LibreOffice Impress:

![Slide 3 of the converted presentation: the heading Greens and browns with a green underline, a light green box titled Greens listing vegetable peels, coffee grounds and grass cuttings, a beige box titled Browns listing dry leaves, cardboard and straw, and a note below.](pdf-to-ppt-result.jpg)
*The colored boxes and the underline are the slide background; the heading, both titles, the six items and the note are editable text boxes.*

Click any text and type: the heading, the list items, the note. Change the font, size or color like any text in a presentation. The colored panels behind them are part of the background picture, so you can't resize those, but you can place new shapes on top or replace the background.

The text keeps:

- **its position**, so the layout matches the PDF,
- **its size, color, bold and italic**,
- **its font name**, when that font is installed on your computer. If it isn't, your presentation app substitutes a similar one, so check the text still fits.

## Which mode to choose

| You want to | Choose |
| --- | --- |
| Change words, dates, numbers, or translate | Editable text |
| Reuse a few slides in your own deck and adjust them | Editable text |
| Present the slides as they are, with no surprises | Exactly like the PDF |
| Keep slides with complex effects or unusual fonts pixel-perfect | Exactly like the PDF |

You can download both and keep the one that works better. Switching the mode doesn't require reloading the PDF.

## Limits of editable text

A PDF stores lines of text at positions, not paragraphs, text frames or slide layouts. So the editable slides have a few quirks:

- **Each line is its own text box.** A paragraph that wraps over three lines becomes three boxes. Editing one line won't reflow the others; for longer changes, delete the boxes and type the paragraph in one new box.
- **Shapes, charts and diagrams are part of the background picture.** They look right but can't be edited as shapes. A chart's numbers are only editable where they're printed as text.
- **Bullets** may be part of the text or part of the background, depending on how the PDF was made.
- **Slide layouts, masters, animations, transitions and speaker notes** aren't in a PDF, so they can't come back.
- **Scanned pages** have no text, so in either mode the slide is a picture of the page.

## Other things to know

- **Slides are the size of the pages.** A 16:9 PDF gives 16:9 slides; an A4 document gives A4-sized slides (portrait pages make portrait slides).
- **Password-protected PDFs** must be unlocked first with [Unlock PDF](/unlock-pdf/).
- **File size:** in our test the editable deck was 151 KB and the picture-only version 306 KB.
- **Large decks** take longer and need more memory, since every page is rendered in your browser.

## Related jobs

- **The other way round**, slides to PDF: [PowerPoint to PDF](/ppt-to-pdf/).
- **Edit the text in a document** rather than slides: [PDF to Word](/pdf-to-word/).
- **One slide as an image** for a chat or a post: [PDF to JPG](/pdf-to-jpg/).
- **Print the deck as a handout**, several slides per sheet: [Save Paper: Pages per Sheet](/pdf-n-up/).

## FAQ

**Can I edit the text after converting a PDF to PowerPoint?**
Yes, with **Editable text**. Every line becomes a text box you can retype, restyle or delete.

**Will the converted slides look the same as the PDF?**
With **Exactly like the PDF**, yes, pixel for pixel. With **Editable text**, they look very close; differences come from fonts that aren't installed on your computer.

**Does it work with Google Slides and Keynote?**
Yes. Upload the `.pptx` to Google Drive and open it with Google Slides, or open it directly in Keynote.

**Can I convert only some pages?**
The tool converts every page. Delete the slides you don't need in your presentation app, or take the pages you want out of the PDF first with [Split PDF](/split-pdf/).

**Is my PDF uploaded?**
No. The PDF is read and the PowerPoint file is written in your browser tab.

{{cta}}
