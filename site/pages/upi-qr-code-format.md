---
title: How a UPI QR code works: the NPCI format explained
h1: What's inside a UPI QR code
lede: A UPI QR code is a short line of text in the format NPCI set. Type below and watch it change, then see what each part does.
description: The UPI QR code and upi://pay link format explained: pa, pn, am, cu, tn, mc, tr, mode and sign, with a generator to try it.
example: {"pa":"asha@okaxis","pn":"Asha Rao","am":"250","tn":"Chai"}
lead: qr
checked: 2026-12-26
---
## The line of text

Point a plain QR reader at the code and you get something like this:

```
upi://pay?pa=asha@okaxis&pn=Asha%20Rao&am=250&cu=INR&tn=Chai
```

Every UPI app reads the same format, which is why one code works in all of them. To see yours, open **Direct UPI link** under the QR code above.

## What each part does

| Part | Meaning | Do we add it? |
| --- | --- | --- |
| `pa` | Payee address: the UPI ID | Always |
| `pn` | Payee name. Apps show the bank's name instead | If you type one |
| `am` | Amount in rupees | If you type one |
| `cu` | Currency. Only `INR` works | Always |
| `tn` | Note | If you type one |
| `mc` | Merchant category code | No |
| `tr` | The business's own order number | No |
| `mode` | How the payment started, such as `01` for a QR code and `04` for a link | No |
| `sign` | A signature that lets the app verify who made the code | No |

Spaces turn into `%20`. The text has no secret in it: anyone who can see the code can read it.

## Static and dynamic codes

A **static** code is the same for everyone, like a sticker at a shop. A **dynamic** code is made for one order, with an amount and an order number, usually by a payment gateway that's told when it's paid. Codes from this page are static, even with an amount in them. Nothing tells us, or you, that one was paid. Your UPI app does that.

## Why the name isn't proof

Anyone can write any `pn`. So UPI apps must show the name on the bank account before you pay, and must not show the one from the code. That's the name to check.

## Sources

- [NPCI: UPI Linking Specifications, version 1.6](https://www.labnol.org/files/linking.pdf), November 2017. It's marked as a draft and this copy is on another site. We found no newer public version.
- [NPCI: UPI Consolidated Circular](https://www.npci.org.in/uploads/UPI_Consolidated_Circular_f9c023a0ef.pdf), September 18, 2026, clauses 2.8 and 2.13 to 2.15
