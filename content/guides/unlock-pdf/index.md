---
title: How to Remove a Password From a PDF You Can Open
description: Save a copy of your password-protected PDF (bank statement, payslip, e-ticket) without the password, or lift print and copy limits. Free, in your browser.
date: 2026-12-11
tool: unlock-pdf
image: cover.jpg
---

To remove the password from a PDF you're allowed to open, go to [toowl's Unlock PDF](/unlock-pdf/), drop the file in, type the password once, and press **Unlock & download**. You get a copy that opens without a password. If the PDF opens freely but won't let you print, copy or edit, the tool says so and offers **Remove restrictions & download** instead, with no password needed. Everything happens in your browser, so the file and the password never leave your device.

This guide covers both cases, explains why a removed password is sometimes exactly what you need, and is clear about what the tool can't do: it can't recover a password you've forgotten.

{{cta}}

## Two kinds of PDF protection

PDFs can be protected in two different ways, and the tool detects which one your file uses:

1. **A password to open** (the "user password"). Without it, the file can't be read at all; its contents are encrypted. Banks, payroll systems, insurers, telecoms and tax offices often send statements and payslips this way, typically with your date of birth, an ID number or part of your account number as the password.
2. **Restrictions only** (the "owner password"). The file opens without any password, but your PDF reader refuses to print it, copy text from it, fill it in or edit it. Publishers, schools and some government portals produce files like this.

## Why remove the password from your own file?

A password on a bank statement protects it in your email. Once you've downloaded it, the password often gets in the way:

- **Upload portals reject it.** Loan, visa, rental and scholarship portals regularly refuse password-protected PDFs, because their systems can't read them.
- **Other tools can't open it.** Merging statements into one file, compressing them or converting them needs the unprotected version.
- **You have to type it every time.** Annoying for a file you open often, and risky if you end up writing the password next to it.

Since that file contains your financial or personal details, it matters where the unlocking happens. This tool decrypts the PDF in your browser tab, and the password you type isn't stored or sent anywhere. You can verify it by watching your browser's developer tools on the **Network** tab.

## Step by step: a password-protected PDF

1. **Open the tool** at [lab.covatom.com/unlock-pdf/](/unlock-pdf/).
2. **Add the PDF** by dragging it onto the page or pressing **Choose a file**. The top bar says **Locked with a password.**
3. **Type the password** in **PDF password**. The eye icon shows what you typed, which helps with long numbers.
4. **Press Unlock & download** (or Enter). If the password is right, the unprotected copy downloads straight away, with `-unlocked` added to its name.

If it's wrong, you'll see "Wrong password. Try again — mind upper and lower case." and can try again:

![Unlock PDF with estatement-nov-2026.pdf loaded. The top bar says Locked with a password. The password box has a red outline, and a red note below says Wrong password. Try again — mind upper and lower case.](unlock-pdf-wrong.jpg)
*A wrong date of birth. Passwords are checked on your device, so you can try again as often as you need.*

### Can't remember the password?

Before giving up, check the email or letter that came with the file: most senders state the format, for example "your date of birth as DDMMYYYY" or "the last 4 digits of your phone number followed by your birth year". Common slips are the wrong date order (DDMMYYYY vs. YYYYMMDD), leading zeros, and capital letters in a name.

If you really don't know it, this tool can't help: it **doesn't guess or crack passwords**. A properly encrypted PDF can't be opened without its password. Ask the sender for a new copy instead.

## Step by step: a PDF with restrictions only

1. **Add the PDF** the same way. The top bar says **Opens freely, but is restricted (print/copy/edit).**
2. **Press Remove restrictions & download.** No password is needed.

![Unlock PDF with quarterly-report-restricted.pdf loaded. The top bar says Opens freely, but is restricted (print/copy/edit). A note says This PDF doesn't need a password to open, its print, copy and edit restrictions will be removed, above the Remove restrictions & download button.](unlock-pdf-restricted.jpg)
*No password to open, only restrictions. They're removed in one click.*

The new copy opens, prints and copies normally in every reader. The tool removes the restrictions because they aren't real encryption of the content; they're a request that well-behaved PDF readers honor. That's also why you should only do it on files you have the right to use that way: a restriction is often there because the author doesn't want the document reprinted or reused. The tool's own note puts it plainly: "Only use this on your own PDFs or ones you're allowed to open."

## What stays the same

- **The content is unchanged.** Pages, text, images, links, bookmarks and form fields are exactly as they were, only without encryption. Nothing is re-rendered or compressed.
- **The file size is about the same.**
- **The original stays protected.** The tool saves a new copy; your original file isn't touched.

## Things to know

- **Keep the unlocked copy safe.** Without the password, anyone who gets the file can read it. Don't leave it in a shared folder, and delete it when you're done with the upload.
- **Need to protect it again?** Use [Protect PDF](/protect-pdf/) to set your own password (AES-256), for example after merging several statements into one file with [Merge PDF](/merge-pdf/).
- **Signed documents:** removing encryption from a digitally signed PDF changes the file, so the signature may show as invalid afterwards. Keep the original for anything where the signature matters.
- **Large files** are limited only by your device's memory, since the work is done by your browser.

## FAQ

**How do I remove the password from a bank statement PDF?**
Open it in Unlock PDF, type the password the bank told you to use (often your date of birth), and press **Unlock & download**. The downloaded copy opens without a password.

**Can I unlock a PDF without knowing the password?**
Only if it's a restrictions-only PDF, which opens without a password anyway. A PDF that asks for a password to open can't be unlocked without it, by this tool or any honest one.

**Is it legal to remove a PDF password?**
Removing the password from your own documents, or ones you're allowed to open, is normal. Using it to get around restrictions on someone else's copyrighted work may not be. When in doubt, ask the owner.

**Will removing the password change the document?**
No. Only the encryption is removed. Text, layout and quality stay exactly the same.

**Does this work on a phone?**
Yes, in any modern mobile browser. On iPhone the unlocked PDF goes to the Files app or opens in the share sheet.

{{cta}}
