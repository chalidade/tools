---
title: How to Make a Free QR Code That Never Expires
description: Make a static QR code for a link, Wi-Fi, WhatsApp, contact, email or phone, with your colours and logo. No sign-up, no tracking, and it keeps scanning forever.
date: 2026-12-11
tool: qr-generator
image: cover.jpg
---

To make a free QR code that never expires, open [toowl's QR Code Generator](/qr-generator/), pick what it's for (**Link**, **Text**, **Wi-Fi**, **WhatsApp**, **Contact**, **Email** or **Phone**), fill in the form, adjust the look if you like, and press **Download PNG** or **Download SVG**. The content is written directly into the code itself, not into a redirect on someone's server, so there's nothing that can expire, be switched off or start showing ads.

This guide explains why many "free" QR codes stop working, then walks through the common uses: a link, guest Wi-Fi, a WhatsApp chat, with a logo, and for print.

{{cta}}

## Why some QR codes stop working

Many QR generators make **dynamic** QR codes by default. The code doesn't contain your link; it contains a short link to *their* server, which then redirects to yours. That lets them count scans and let you change the target, but it also means:

- When the free trial ends, the code is switched off, or redirects to an upgrade page.
- If the company shuts down, every printed menu, flyer and business card with that code is dead.
- Every scan passes through their server, which can log who scanned and when.

A **static** QR code has the content inside it. Scan it, and the phone reads your link or Wi-Fi details straight from the pattern. No server is involved, and it works as long as the content does (for a link: as long as your website exists). Every code this tool makes is static.

## Step by step: a QR code for a link

1. **Open the tool** at [lab.covatom.com/qr-generator/](/qr-generator/).
2. **Keep Link** selected and paste the address under **Link address**, for example `https://example.com/menu`.
3. **The code appears on the right** as you type. Below it, the tool scans its own code and shows **Read correctly by the scanner** when it checks out.
4. **Adjust the look** (optional): **Shape** (**Square**, **Rounded**, **Dots**), **Margin** (**Thin**, **Medium**, **Standard**), **Code color** and **Background**, or **Transparent background**.
5. **Pick the PNG size** (**512 px**, **1024 px** or **2048 px**) and press **Download PNG**, or **Download SVG** for a vector file that stays sharp at any size.

![QR Code Generator with Link selected, https://example.com/menu entered, Rounded shape, and the code shown with "Read correctly by the scanner", PNG size choices and Download PNG / Download SVG buttons.](qr-generator-link.jpg)
*A rounded QR code for a menu link, checked by the built-in scanner before download.*

The **QR code content** box under the download buttons shows exactly what's encoded, with a **Copy** button.

## Guest Wi-Fi without spelling out the password

Choose **Wi-Fi**, then fill in:

- **Network name (SSID)**, exactly as it appears in the Wi-Fi list
- **Security:** **WPA/WPA2/WPA3** (almost every modern router), **WEP** (very old routers), or **No password**
- **Password**
- **Hidden network** if your network doesn't broadcast its name

Guests point their phone camera at the code and the phone offers to join the network, with no typing. iPhones and Android phones both support this from the built-in camera.

![QR Code Generator in Wi-Fi mode for a network called Cafe Guest with WPA security, and the QR code content shown as WIFI:T:WPA;S:Cafe Guest;P:welcome-2026;;](qr-generator-wifi.jpg)
*A guest Wi-Fi code. The content line shows the standard Wi-Fi format phones understand.*

Note: the password is inside the code, readable by anyone who scans it. That's the point for a guest network; don't use it for a network you want to keep private. If you change the Wi-Fi password, make a new code.

## WhatsApp, contact, email and phone

- **WhatsApp:** enter the **WhatsApp number** and an optional **Opening message**. Scanning opens a chat with you, with the message ready to send, without the customer saving your number first. Numbers starting with 0 are treated as Indonesian (+62). For a link instead of a code, use [WhatsApp Link](/link-wa/).
- **Contact:** **Name**, **Phone**, **Email**, **Organization**, **Website**. Scanning offers to save you as a contact, handy on a business card or a stand.
- **Email:** **To**, **Subject** and **Message** are filled in when the scanner opens their mail app.
- **Phone:** scanning offers to call the number.
- **Text:** any plain text, shown on the scanner's screen.

## Adding a logo

Under **Logo in the middle (optional)**, press **Choose logo** and pick a square image. The tool places it in the centre and automatically switches **Error correction** to **H (30%)**: QR codes contain spare data so that up to 30% of the pattern can be covered or damaged and still scan. The built-in check tells you right away if the logo is too big or the colours are too weak to read.

Without a logo, you can choose **L 7%**, **M 15%** (default), **Q 25%** or **H 30%** yourself. Higher correction makes the pattern denser but more robust, useful for codes printed outdoors or on curved surfaces.

## For print

- **Use SVG** for print shops and design software (Illustrator, Inkscape, Canva's uploads, Word): it stays sharp at any size.
- **Keep it big enough:** at least about 2 × 2 cm on a business card, larger on a poster that people scan from further away. A rough rule is the scanning distance divided by 10.
- **Keep contrast high:** a dark code on a light background. Light-on-dark or pastel-on-white codes fail on many phones.
- **Keep the margin:** the quiet zone around the code helps scanners find it. Don't crop it off.
- **Test the printed copy** with a couple of phones before printing a thousand.

## Tips

- **Scanning a QR code from a screenshot or a photo?** [QR & Barcode Reader](/qr-reader/) reads them from an image or the camera.
- **Product codes for a shop?** [Barcode Generator](/barcode/) makes EAN-13, UPC-A, Code 128 and Code 39.
- **Short link or long link?** Long links make denser codes. If a link is very long, shorten it on your own website, not with a service that may disappear.

## Frequently asked questions

**Will this QR code expire?**
No. It's static: the content is inside the image. There's no account, no subscription and no server in between.

**Can I change the link later?**
Not in the same code; that's the trade-off of a static code. If you think you'll need to change it, point the code at a page on your own website that you control, and change that page instead.

**Can I see how many people scanned it?**
No. Static codes can't count scans, which is also why nobody tracks the people who scan yours.

**Is it free for commercial use?**
Yes. Use the codes on menus, packaging, posters and business cards. No watermark, no attribution required.

{{cta}}
