---
title: Privacy
h1: Privacy
description: What Tap2Upi sees, what it keeps, and what the companies in front of it can see.
changed: 2026-12-26
---
Tap2Upi has no accounts, no database, no analytics and no cookies of its own. Your payment details live in the link you make. This page covers the copy at tap2upi.pavitra.dev. If you're on another address, somebody else runs that copy, so ask them.

## What's in a pay link

A pay link holds the UPI ID, and the name, amount, note and suggested amounts if you added them. Anyone who has the link can read all of it, so don't put anything in a note that you wouldn't say out loud.

A link to a bank account holds the full account number. It sits after a `#` in the address, a part that browsers don't send to any server.

## What our server sees

- **While you type:** nothing. The form, the QR code and the preview are made in your browser.
- **When someone opens a pay link:** the address of the page, which includes the UPI ID and anything else in the link, apart from bank account links. The server uses it to fill in the preview that chat apps show. It isn't saved.
- **In our log:** the time, which page file was sent, whether it worked and its size. The UPI ID, name, amount and note are left out. The log shows the address of the proxy in front of our server, not yours.

## Who else can see it

- **Cloudflare** carries the traffic between you and our server. It sees your IP address and the full address of the page you open, pay links included, and handles them under [its own privacy policy](https://www.cloudflare.com/privacypolicy/). Your browser may also tell it when a page fails to load. Cloudflare can add its own visitor counter to pages it carries, and ours tell your browser not to load it.
- **The app where you share a link**, such as WhatsApp or Linktree, sees the link. It may open it to make a preview.
- **Your UPI app and the banks** get the payment details when you tap Pay. We don't hear whether you paid.

## What stays on your device

- If you pick light or dark mode, your browser remembers that choice for this site. Switching back to your device's own setting removes it.
- A picture you open in the [QR code reader](/read) is read in your browser. It's never uploaded.

## Reports

If you email us about a misused link, we get your email address and whatever you write. We use it only to look into the report.

## Changes and questions

The code is [open]({{repo}}), so you can check all of this. When something here changes, the date at the top changes with it. Questions can go to [GitHub]({{repo}}/issues), where anyone can read them, so leave out your UPI ID.
