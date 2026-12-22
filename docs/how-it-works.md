# How it works

Tap2Upi is a static page. There's no backend and no database.

1. You make a link on the home page. The link holds your UPI ID, name, and optionally an amount and note.
2. Someone taps it on Linktree, Instagram or anywhere else. Their browser opens the pay page.
3. The page reads the details from the link, checks them, and shows the right way to pay on that device.
4. Their UPI app opens with your details filled in. They confirm with their UPI PIN. Money moves from their bank to yours through UPI. Tap2Upi never sees it.

## By device

**Android.** The main button is a `upi://pay` link. Android shows a chooser with every installed UPI app, or opens the default one.

**iPhone and iPad.** iOS doesn't let several apps share one link type, and a web page can't see which apps are installed. So the page lists the common UPI apps, each with its own link. Tapping one that isn't installed does nothing. "Other UPI app" uses the plain `upi://` link, which opens whichever app iOS has picked for it.

**Computers.** There's no UPI app on a laptop, so the page opens with a QR code. Any UPI app can scan it.

## When a payment fails

These are the cases we know of. None of them can be fixed from the link.

### "Bank limit exceeded" or "payment declined for security reasons"

Since 2024, several UPI apps refuse payments that start from a link or intent to a **personal** UPI ID. Developers report this as an NPCI anti-fraud rule. The apps often call it a bank limit even when the amount is small, and no money is taken.

What helps:
- Use a **merchant or business UPI ID**. Many banks and business payment apps offer one.
- The payer can copy your UPI ID from the page and pay it from inside their app.
- The payer can scan the QR code from another phone.

We couldn't confirm the exact rule from an NPCI document, and apps change their behaviour often. If you see something different, please [open an issue](https://github.com/pavitra14/tap2upi/issues).

### Saved QR code images

Scanning a QR code from the phone's gallery is reportedly capped at ₹2,000 for person-to-person payments. Scanning with the camera from another screen isn't affected.

### In-app browsers

Instagram, Facebook and Linktree open links inside their own browser. These usually pass `upi://` links on to the UPI app. If one doesn't, the payer can use the menu to open the page in Chrome or Safari.

### The app opens but the amount is empty

Some apps ignore `am` for personal UPI IDs and ask the payer to type it. That's expected.

## What Tap2Upi can't do

- Confirm that a payment happened. Check your own UPI app or bank.
- Send receipts or keep a history.
- Collect money on someone else's behalf. Use a payment gateway for a real checkout.
