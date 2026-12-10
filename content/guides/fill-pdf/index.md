---
title: How to Fill In a PDF Form Without Adobe Acrobat
description: Fill a PDF form's text boxes, checkboxes, dropdowns and options in your browser, then save it or lock the answers. Free, no upload, no account.
date: 2026-12-11
tool: fill-pdf
image: cover.jpg
---

To fill in a PDF form without Adobe Acrobat, open [toowl's Fill PDF Form](/fill-pdf/) and drop the form in. Every fillable field in the file (text boxes, checkboxes, dropdowns, radio buttons and lists) appears as a list on the left, with the page shown on the right. Type and tick your answers, optionally tick **Flatten (lock the answers)**, and press **Save PDF**. The form and your answers stay on your device.

This guide fills in a real form, explains what flattening does and when to use it, and covers the forms this tool can't fill: scanned paper forms and Adobe's XFA forms.

{{cta}}

## Does your PDF have fillable fields?

There are two kinds of "PDF form", and they need different tools:

- **Fillable forms** (also called AcroForms) have real fields built in. In a PDF viewer you can click a box and type. Tax forms, HR forms, visa and permit applications from larger organizations are usually like this. Use **Fill PDF Form**.
- **Flat forms** are just a printed page: lines, boxes and labels, but nothing to click. Scanned forms are always like this. For those, type on the page with [Edit PDF](/edit-pdf/), which places text and ticks anywhere.

You don't have to guess. Open the file in Fill PDF Form: if it has fields, you get the list; if it has none, the tool says "This PDF has no fillable fields" and offers a button to open Edit PDF.

## Step by step

1. **Open the tool** at [lab.covatom.com/fill-pdf/](/fill-pdf/).
2. **Add your PDF form** by dragging it onto the page or pressing **Choose a file**. The top bar shows how many fields were found, for example "15 fields, 0 changed".
3. **Fill in the fields** in the list on the left:
   - **Text** fields are typed in. Fields meant for longer answers get a larger box.
   - **Checkbox** fields are ticked or unticked.
   - **Dropdown** and **List** fields show their options in a menu.
   - **Radio** fields show their choices side by side; pick one.

   Each field shows its name as written in the file and the page it's on (**PG 1**, **PG 2** and so on). Clicking into a field switches the preview to that page, which helps when names are cryptic.
4. **Decide whether to flatten** (see below). Leave **Flatten (lock the answers)** unticked if anyone, including you, may need to change an answer later.
5. **Press Save PDF.** The file is saved with `-filled` added to its name. Open it in any PDF viewer to check.

## Example: a library volunteer form

Here is a one-page volunteer registration with 15 fields: four text boxes, six day checkboxes, a dropdown for hours, a radio group for the role, a notes box, an agreement checkbox and a date.

![Fill PDF Form with library-volunteer-form.pdf loaded. On the left, fields full_name, date_of_birth, email and phone are filled, day_tue and day_sat are ticked, hours_per_week is set to 3-5 hours, role is set to Reading club, notes has a sentence, agree is ticked and date_signed is filled. On the right, the page preview. The top bar says 15 fields, 11 changed.](fill-pdf-fields.jpg)
*Eleven of fifteen fields filled. The preview on the right shows the original form, so you can see what each field is for.*

The preview shows the page **as it was**, without your answers ("original, without your answers yet"). Your answers appear in the saved file:

![The saved, flattened PDF: Alex Morgan, 14/03/1994, alex@example.com and +00 000 0000 in the boxes, Tue and Sat ticked, 3-5 hours, Reading club selected, the notes sentence, the agreement ticked and the date 11/12/2026.](fill-pdf-result.jpg)
*The saved PDF, flattened. Every answer is in its box, in the form's own font size.*

## Flatten or not?

**Flatten (lock the answers)** turns the answers into part of the page. The fields disappear: what's left looks exactly the same, but nothing can be clicked or changed any more.

Flatten when:

- you're **submitting** the form and don't want it altered after you send it,
- the recipient's system **shows empty fields** in your filled form (some upload portals, older viewers and phone previews don't display field contents, but they always show flattened text),
- you're about to **merge** the form with other PDFs. Fields can stop working after a merge, while flattened answers are safe. Then use [Merge PDF](/merge-pdf/).

Don't flatten when the form will be completed by someone else (a manager's section, an office-use box), or when you may want to fix a typo. Keep an unflattened copy either way: saving twice is quick, and each save starts from the original file you opened.

## Forms this tool can't fill

- **Flat or scanned forms** have no fields. Use [Edit PDF](/edit-pdf/) to type on them.
- **XFA forms** (made with Adobe LiveCycle Designer) are a different, Adobe-only format. If a form is pure XFA, the tool tells you it "only Adobe Acrobat can fill" it. Some forms are hybrid (XFA plus normal fields); those are filled through their normal fields, and the XFA part is dropped on save so your answers are what shows.
- **Characters the form's font can't draw.** Answers are drawn in the standard Helvetica font, which covers Latin letters, numbers and common punctuation. If an answer uses other characters (for example Chinese or Arabic), the tool lists the fields it couldn't fill instead of saving broken text.
- **Password-protected forms** need to be opened with their password first. Use [Unlock PDF](/unlock-pdf/), then fill the unlocked copy. Forms that only restrict editing usually open fine.
- **Read-only fields** stay as they are; they're greyed out in the list.

Calculations and scripts some forms contain (totals that add themselves up, dates that fill in automatically) don't run here. Fill those fields in yourself.

## Signing the form

A signature box in a form is often an ordinary text field, or a special signature field that needs a certificate. The simple way to sign is: fill and flatten here, then open the result in [Sign PDF](/sign-pdf/) and place your drawn or uploaded signature on the line.

## FAQ

**How do I fill in a PDF form for free?**
Open it in Fill PDF Form, type and tick your answers in the list, and press **Save PDF**. There's no account, no trial and no watermark.

**Why do my answers disappear when I open the form on my phone?**
Some phone previews and upload portals don't display form field contents. Save again with **Flatten (lock the answers)** ticked: the answers become part of the page and show everywhere.

**Can I edit the form again after saving?**
Yes, if you didn't flatten it. Open the saved file again and change the fields. A flattened form can't be changed with this tool; keep an unflattened copy if you might need to.

**Is my information uploaded?**
No. The form is read and filled in your browser tab. You can check it by opening your browser's developer tools on the **Network** tab while you save.

**The field names are codes like "Text12". How do I know which is which?**
Click into the field: the preview jumps to that field's page. With several fields on a page, fill them in order and check the saved file, or ask the sender for a version with named fields.

{{cta}}
