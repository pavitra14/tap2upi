---
title: What a valid UPI ID looks like
description: The two halves of a UPI ID, the characters it can have, and the mistakes that send money nowhere.
checked: 2026-12-26
order: 2
---
# What a valid UPI ID looks like

A UPI ID has two halves with an `@` between them, like `asha.rao@okaxis`.

- **Before the @** is a name you or your app picked. It's often a phone number or the start of an email address.
- **After the @** is the handle. It names the bank that runs the ID for your app, which may not be the bank where you keep your money. See the [list of UPI handles](/handles).

## What's allowed

- Letters, digits, dots and hyphens are safe everywhere. Paytm's help page says some providers allow an underscore too.
- No spaces, and exactly one `@`.
- Small letters are the custom. Tap2Upi turns `Asha@OKAXIS` into `asha@okaxis`.

NPCI, which runs UPI, says a UPI ID shouldn't contain a full account number or card number.

## Common mistakes

| What was typed | What's wrong |
| --- | --- |
| `asha@okaxis.com` | That's an email ending. A UPI ID has no `.com`. |
| `asha @okaxis` | There's a space in it. |
| `9876543210` | A phone number alone isn't a UPI ID. Some apps can look one up, but a link can't. |
| `asha@okaxs` | One letter is missing, so it leads nowhere, or to somebody else. |

## How to be sure

The shape can be right and the ID still wrong. Our form checks only the shape. To be certain, open your own link or scan your own QR code with another person's UPI app. Before the PIN screen, the app shows the name on the bank account. If that's you, the ID is right.

## Sources

- [NPCI: UPI Consolidated Circular](https://www.npci.org.in/uploads/UPI_Consolidated_Circular_f9c023a0ef.pdf), September 18, 2026, clauses 2.13, 4.1 and 4.3
- [Paytm: UPI ID format](https://paytm.com/support/upi/upi-id-format-rules-valid-structure), July 10, 2026
