---
title: How to Add a Watermark to a PDF for Free (Text or Logo)
description: Stamp DRAFT, CONFIDENTIAL or your logo on every page of a PDF, once in the center or tiled, in your browser. No upload, no account, no tool branding.
date: 2026-12-11
tool: watermark-pdf
image: cover.jpg
---

To add a watermark to a PDF for free, open [toowl's Watermark PDF](/watermark-pdf/), drop the file in, type your text (or pick a logo image), choose the color, position, size and opacity, and press **Apply & download**. The watermark goes on every page, and the preview beside the settings shows exactly how it will land. Everything happens in your browser, so the document isn't uploaded, and the result carries no branding from the tool.

This guide covers the two common kinds of watermark (a big "DRAFT" across the page and a tiled "copy for…" line), how to use a logo, and what a watermark can and can't protect.

{{cta}}

## What a watermark is for

A watermark is a faint mark printed over the content. It's useful when you want anyone who sees the page to know something about it:

- **Status:** DRAFT, SAMPLE, VOID, or FOR REVIEW, so an unfinished contract isn't mistaken for the signed version.
- **Confidentiality:** CONFIDENTIAL or INTERNAL on a report that may get forwarded.
- **Purpose of a copy:** "COPY FOR LANDLORD ONLY" or "FOR VISA APPLICATION ONLY" across a scan of an ID card or a payslip. If the copy leaks, it's harder to reuse for something else. Writing the purpose on an ID copy is common advice for exactly this reason.
- **Ownership:** your logo or name on a portfolio, a price list or a lesson plan you share.

Since those documents are often personal, it matters that the tool doesn't send them anywhere. You can check by opening your browser's developer tools on the **Network** tab while you apply the watermark.

## Step by step

1. **Open the tool** at [lab.covatom.com/watermark-pdf/](/watermark-pdf/).
2. **Add your PDF** by dragging it onto the page or pressing **Choose a file**. The first page appears as a preview on the right.
3. **Choose the type:** **Text** or **Image / logo**.
4. **Set the text and look.** Type the watermark text, then pick:
   - **Color:** Gray, Red, Blue or Black.
   - **Position:** **One in the center** or **Tiled** (repeated across the whole page).
   - **Direction:** **Diagonal** (45°) or **Horizontal**.
   - **Size:** Small, Medium or Large.
   - **Opacity:** Faint, Medium or Strong.
5. **Check the preview.** It updates as you change the settings and uses the same layout as the final file, so what you see is what you get.
6. **Press Apply & download.** The new file is saved as the original name plus `-watermark`, for example `rental-agreement-watermark.pdf`.

## Example 1: a DRAFT stamp across the page

For a document that isn't final yet, one large diagonal word in the middle is the classic look. Red makes it unmistakable on a printout; gray is calmer on screen.

![Watermark PDF with a rental agreement loaded. The settings show Text, DRAFT, Red, One in the center, Diagonal, Large and Medium opacity, and the page preview has a large translucent red DRAFT across the middle.](watermark-pdf-draft.jpg)
*DRAFT in red, large, diagonal, at medium opacity. The text underneath stays readable.*

Medium opacity is a good default. **Faint** suits documents that will be read on screen a lot; **Strong** is for prints that might be photocopied, since copiers wash out light marks.

## Example 2: a tiled "copy for…" line

A single stamp in the middle can be cropped out of a photo or a screenshot. A tiled watermark repeats across the whole page, so every part of the document carries it, including the signature area.

![The same rental agreement with COPY FOR LANDLORD ONLY repeated diagonally in small gray text over the whole page.](watermark-pdf-tiled.jpg)
*Tiled, small, gray, diagonal. Any piece of the page still says who the copy was for.*

For tiled text, **Small** keeps the document readable. Keep the line short and specific: say who the copy is for and why, and add a date if it helps, for example "FOR BANK ABC LOAN APPLICATION 12/2026".

## Using a logo instead of text

Choose **Image / logo**, press **Choose image**, and pick a PNG or JPG. Position, direction, size and opacity work the same way as for text.

A **PNG with a transparent background** gives the cleanest result. A JPG always has a rectangular background (usually white) that shows as a pale box over the page. If your logo is only available as a JPG, cut out its background first with [Remove Background](/remove-background/) and save it as PNG.

## Things to know

- **The watermark is on every page.** There's no option to stamp only some pages. If you need that, split the document with [Split PDF](/split-pdf/), watermark the part that needs it, and put the pieces back together with [Merge PDF](/merge-pdf/).
- **Text watermarks use Latin letters, numbers and common punctuation.** Emoji and non-Latin scripts (Arabic, Chinese, Thai and so on) aren't supported in text mode yet; the tool tells you when the text contains such a character. To use them, make an image of the text and choose **Image / logo**.
- **The original content isn't changed.** The watermark is drawn on top. Text under it stays text, so the document is still searchable and copyable.
- **Password-protected PDFs** must be opened with the password first. Use [Unlock PDF](/unlock-pdf/), then add the watermark.

## What a watermark can't do

A watermark is a deterrent and a label, not a lock. Anyone with a PDF editor and some patience can remove a watermark that sits on top of the page, and when someone copies the text, the watermark words come along with it (because they're real text, not a picture).

If you need more than a label:

- **Stop casual editing:** after adding the watermark, use [Protect PDF](/protect-pdf/) to restrict editing and copying. Restrictions are honored by most PDF apps, though not all.
- **Make removal much harder:** turn the watermarked pages into images with [PDF to Images](/pdf-to-image/) and back into a PDF with [Images to PDF](/image-to-pdf/). The watermark is then part of the picture. The trade-off is that the text is no longer selectable or searchable, and the file gets bigger.
- **Hide information for good:** a watermark doesn't hide anything. To black out an ID number or an account number, use [Redact PDF](/redact-pdf/).

## FAQ

**How do I add a watermark to a PDF without Adobe Acrobat?**
Open the PDF in this tool, type the text or choose a logo, set how it looks, and press **Apply & download**. It works in any modern browser, on a computer or a phone.

**Does the free version add its own watermark?**
No. The only mark on the result is the one you chose. There's no account, no trial and no page limit.

**Can I make the watermark lighter or darker?**
Yes. **Opacity** has three levels: Faint, Medium and Strong. The color setting also changes how visible it is: gray is the most subtle.

**Can I remove a watermark with this tool?**
No. It only adds them. Watermarks on documents you didn't make usually belong to their owner, so ask them for a clean copy.

**Will the watermark show when I print the PDF?**
Yes. It's part of the page content, not a screen-only layer, so it prints and shows in every PDF viewer.

{{cta}}
