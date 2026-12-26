# How it works

Tap2Upi is a set of static pages. There's no database and nothing is stored. The one thing the server does is write the amount and payee into the [link preview](#link-previews).

1. You make a link on the home page. The link holds your UPI ID, and a name, amount and note if you add them.
2. Someone taps it on Linktree, Instagram or anywhere else. Their browser opens the pay page.
3. The page reads the details from the link, checks them, and shows the right way to pay on that device.
4. Their UPI app opens with your details filled in. They confirm with their UPI PIN. Money moves from their bank to yours through UPI. Tap2Upi never sees it.

## By device

**Android.** The main button is a `upi://pay` link. Android shows a chooser with every installed UPI app, or opens the default one.

**iPhone and iPad.** iOS doesn't let several apps share one link type, and a web page can't see which apps are installed. So the page lists the common UPI apps, each with its own link. Tapping one that isn't installed does nothing. "Other UPI app" uses the plain `upi://` link, which opens whichever app iOS has picked for it.

**Computers.** There's no UPI app on a laptop, so the page opens with a QR code. Any UPI app can scan it.

## When a payment fails

These are the cases we know of. None of them can be fixed from the link.

### "Bank limit exceeded" or "payment failed due to risk policy"

Several UPI apps refuse payments that start from a link to a **personal** UPI ID. That's NPCI's rule: its [UPI Consolidated Circular](https://www.npci.org.in/uploads/UPI_Consolidated_Circular_f9c023a0ef.pdf) of September 18, 2026, clause 7.9, tells payer apps not to allow "intent" payments, the kind a link starts, between people. It also bars them for offline businesses that haven't been verified. The apps word the refusal in their own way, often as a bank limit even when the amount is small, and no money is taken. Not every app enforces it, so the same link can work in one and fail in another.

What we saw on a real Android phone (December 2026), paying a personal UPI ID through a Tap2Upi link:

| App | Result |
| --- | --- |
| Google Pay | Refused: "bank limit reached" |
| Paytm | Refused: "payment failed due to risk policy" |
| CRED | Paid |

The link was identical in all three, so the difference is each app's own policy. Apps change these rules without notice; if you see something different, please [open an issue](https://github.com/pavitra14/tap2upi/issues) with the app, its version and what it said.

What helps:
- Use a **business UPI ID that's registered for online payments**. By NPCI's rules links are allowed for those. We haven't confirmed it in a test yet. See [how to get one](guides/business-upi-id.md).
- The payer can try another UPI app.
- The payer can copy your UPI ID from the page and pay it from inside their app. Typing or pasting a UPI ID inside the app isn't affected by this rule.
- The payer can scan the QR code from another phone.

### Saved QR code images

Scanning a QR code from the phone's gallery is reportedly capped at ₹2,000 for person-to-person payments. Scanning with the camera from another screen isn't affected.

### In-app browsers

Instagram, Facebook and Linktree open links inside their own browser. These usually pass `upi://` links on to the UPI app. If one doesn't, the payer can use the menu to open the page in Chrome or Safari.

### The app opens but the amount is empty

Some apps ignore `am` for personal UPI IDs and ask the payer to type it. That's expected.

### A link without a name

The name is optional. Without one, `pn` is left out of the UPI link and the app shows the bank's record, which NPCI requires it to do anyway. We haven't yet checked on real phones that Google Pay, PhonePe, Paytm, BHIM and CRED all open a link that has no `pn`.

### A bank account as the payee

The maker can build UPI's address for a bank account, `<account>@<IFSC>.ifsc.npci`. NPCI's current documents let people pay an account number and IFSC inside a UPI app, but we found none that covers this address in a link or QR code. Treat it as untested:

| App | Bank account link |
| --- | --- |
| Google Pay | Not tested yet |
| PhonePe | Not tested yet |
| Paytm | Not tested yet |
| BHIM | Not tested yet |

These links keep everything after a `#`, so the account number never reaches the server. Anyone with the link or the QR code can still read it.

## Link previews

Chat apps read a page's preview tags without running its script. So for a pay link, the bundled nginx fills in one tag from the address: "Pay ₹250 to Asha Rao". It uses nginx's own JavaScript module (`nginx/preview.js`), keeps nothing, and escapes the name, which is text a stranger may have typed. Bank account links and hosts without this nginx config show a fixed preview.

## What Tap2Upi can't do

- Confirm that a payment happened. Check your own UPI app or bank.
- Send receipts or keep a history.
- Collect money on someone else's behalf. Use a payment gateway for a real checkout.
