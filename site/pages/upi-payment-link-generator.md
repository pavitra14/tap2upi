---
title: UPI payment link generator, free and without an account
h1: Make a UPI payment link
lede: Type your UPI ID and get a link you can send on WhatsApp or by email, or put in your bio. It opens the payer's UPI app with everything filled in.
description: Free UPI payment link generator. Turn a UPI ID into an https link that works in WhatsApp, email, Instagram and Linktree. No account, nothing stored.
example: {"pa":"studio@okhdfcbank","pn":"Studio Meera","am":"1500","tn":"Invoice 24"}
lead: link
notice: link
---
## Why a plain upi:// link isn't enough

UPI has its own kind of link that starts with `upi://pay`. It works when an app or a web page opens it, but WhatsApp and most mail apps don't make it tappable, and Linktree won't accept it as a button. This tool wraps it in a normal https link. The page behind that link opens the UPI app.

## What the link looks like

You can read it and even write it by hand:

```
{{site}}/studio@okhdfcbank                      any amount
{{site}}/studio@okhdfcbank/1500                 ₹1,500
{{site}}/studio@okhdfcbank/1500?t=Invoice+24    ₹1,500 with a note
```

There's nothing to expire. The link holds every detail itself, so it works for as long as this site does.

## Sending an invoice

1. Put the invoice number in **Note**, so you can match the payment in your bank statement.
2. Set the exact **Amount**.
3. Paste the link into the invoice and add the QR code beside it, for people who read it on a computer.

## Will it work in every app?

Not always for a personal UPI ID. NPCI tells apps not to allow those payments when they start from a link. The pay page also has the QR code and the UPI ID to copy, which aren't covered by that rule. [How to get a business UPI ID](/guides/business-upi-id).
