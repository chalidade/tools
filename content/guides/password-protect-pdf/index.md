---
title: How to Password-Protect a PDF for Free
description: Lock a PDF with a password using AES-256 encryption, and choose whether readers can print, copy text or edit it. Free, in your browser, and nothing is uploaded.
date: 2026-12-11
tool: protect-pdf
image: cover.jpg
---

To password-protect a PDF for free, open [toowl's Protect PDF](/protect-pdf/), drop in the PDF, type a password twice, choose what the reader may do once it's open (print, copy text, edit), and press **Protect & download**. The file is encrypted with AES-256, the strongest encryption the PDF format has, and saved with `-protected` added to its name. It's encrypted inside your browser, so neither the document nor the password is ever sent anywhere.

This guide covers choosing a password, what the permission boxes really do, sending the file and the password safely, and how to remove the protection later.

{{cta}}

## When to protect a PDF

A password makes sense whenever a PDF could end up in the wrong inbox or folder:

- Payslips, tax forms and bank statements sent by email
- Medical results, insurance claims and ID scans
- Contracts and quotes for a client
- Exam papers and answer keys before the exam
- Anything stored on a shared drive or a USB stick

Uploading a confidential file to a website to protect it rather defeats the point. Here, the encryption is done by qpdf, a long-standing open-source PDF tool, compiled to run inside the page. The password is only held in memory for that one run and never stored.

## Step by step

1. **Open the tool** at [lab.covatom.com/protect-pdf/](/protect-pdf/).
2. **Add the PDF.** The tool checks it first; if it's already protected, it tells you (see below).
3. **Type a Password** (at least 4 characters, though you should use far more) and **Repeat password**. The eye icon shows what you typed.
4. **Choose what the reader may do once it's open**, under **Once opened, the reader…**:
   - **Can print** (on by default)
   - **Can copy text** (on by default)
   - **Can edit** (off by default)
5. **Press Protect & download.** The protected PDF downloads straight away, named like `report-protected.pdf`.
6. **Test it.** Open the new file. Your PDF viewer should ask for the password.

![Protect PDF with a report loaded: a password typed twice, Can print ticked, Can copy text and Can edit unticked, and a Protect & download button with the note "AES-256 encryption. Keep the password safe".](protect-pdf-settings.jpg)
*A report locked with a password; readers may print it but not copy its text or edit it.*

## Choosing a good password

The encryption is only as strong as the password. AES-256 can't be broken directly, but a short or common password can simply be guessed by software that tries millions of options.

- **Use a long passphrase**: four or five unrelated words, like `kettle-orbit-salad-ninety`, are both strong and easy to type.
- **Don't reuse** your email or banking password.
- **Avoid** names, birthdays, `123456`, or the company name followed by the year.
- Need one quickly? [Password Generator](/password-generator/) makes a strong one on your device.

**There is no "forgot password".** Without the password, the PDF's contents can't be recovered, by you or anyone else. Keep a copy of the unprotected original, or store the password in a password manager.

## What the permission boxes really do

The password you type is the **open password**: nobody can read the file without it. The three boxes are **permissions** for people who *can* open it:

- **Can print:** untick it so the PDF can be read on screen but not printed.
- **Can copy text:** untick it to stop selecting and copying text.
- **Can edit:** tick it to allow changing the document; leave it off to keep it as is.

Behind the scenes, the tool locks these permissions with a second, random "owner" password that nobody knows, so someone who has the open password can't just switch the restrictions off in their PDF app.

Be realistic about permissions, though. Adobe Reader, web browsers and most PDF apps respect them, but they're instructions to the reading app, not encryption of the content. Some programs ignore them, and anyone who can read the page can take a screenshot. The open password is the real protection; the permissions are a polite barrier.

## Sending a protected PDF

Never send the password in the same email as the file. If that email is forwarded or the account is broken into, both arrive together. Instead:

- Send the file by email and the password by chat or SMS, or the other way round.
- Or agree on the password in person or by phone, once, for all future files.

## Already protected? Or want to remove it?

If the PDF is already protected, the tool says so and won't add a second layer. Remove the current protection first with [Unlock PDF](/unlock-pdf/) (you need its password), then protect it again here with the new one. The same tool removes your own password later, for example when a document is no longer confidential.

## Tips

- **Protect last.** Do the merging, signing, compressing and editing first. [Merge PDF](/merge-pdf/), [Sign PDF](/sign-pdf/) and [Compress PDF](/compress-pdf/) can't work on a password-protected file until it's unlocked.
- **Other files, not just PDFs?** [Encrypt & Decrypt File](/encrypt-file/) locks any file (a spreadsheet, a ZIP, a photo) with a password.
- **Hide only part of a document?** [Redact PDF](/redact-pdf/) blacks out names or numbers for good, which a password can't do once the file is opened.

## Frequently asked questions

**Is AES-256 secure?**
Yes. It's the strongest encryption in the PDF standard (PDF 2.0). The weak point is a guessable password, not the encryption.

**Will the protected PDF open on phones and in browsers?**
Yes. Current PDF apps, browsers and phones all open AES-256 PDFs and ask for the password. Very old PDF readers may not support it.

**Is my password sent or saved anywhere?**
No. It's used once, in your browser, to encrypt the file, and then discarded.

**Is it free?**
Yes. No account, no watermark, no limit.

{{cta}}
