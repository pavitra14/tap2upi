<div align="center">

<img src="public/favicon.svg" width="72" height="72" alt="">

# Tap2Upi

**A UPI pay button for your Linktree, Instagram bio or website.**<br>
One https link opens Google Pay, PhonePe, Paytm, BHIM or any UPI app with your UPI ID and amount filled in.

[**Make your pay link**](https://tap2upi.pavitra.dev) &nbsp;·&nbsp; [How it works](docs/how-it-works.md) &nbsp;·&nbsp; [Use the library](docs/library.md) &nbsp;·&nbsp; [Self-host](docs/self-hosting.md)

[![CI](https://github.com/pavitra14/tap2upi/actions/workflows/ci.yml/badge.svg)](https://github.com/pavitra14/tap2upi/actions/workflows/ci.yml)
[![MIT licence](https://img.shields.io/badge/licence-MIT-1d5c43)](LICENSE)
![No dependencies in the library](https://img.shields.io/badge/library-0%20dependencies-e9a51c)

<img src="public/og.png" width="720" alt="The Tap2Upi pay page on a phone: Asha Rao, asha@okaxis, ₹250, and a button that says Pay ₹250 with a UPI app.">

</div>

> [!IMPORTANT]
> **Use a business UPI ID if you can.** NPCI, which runs UPI, tells apps not to allow payments that start from a link to a personal UPI ID. In our test Google Pay said "bank limit reached", Paytm said "payment failed due to risk policy", and CRED paid. Payers can still scan the QR code, or copy your UPI ID from the pay page and pay from inside their app. [How to get a business UPI ID](docs/guides/business-upi-id.md) · [Details](docs/how-it-works.md#when-a-payment-fails)

## Why

Linktree and most link-in-bio tools only accept `https://` links, so you can't paste a `upi://pay` link as a button. Tap2Upi gives you an https link to a tiny pay page. The page hands your payment details to the visitor's UPI app.

- **No account, no database, no fees.** Everything lives in the link. The page reads it in the visitor's browser.
- **Works on every phone.** Android gets the system list of UPI apps. iPhone gets a button for each app, because iOS can't show that list. Computers get a QR code.
- **Honest about limits.** See [what can go wrong](#things-to-know) before you share it.

## Make a pay link in 30 seconds

1. Open **[tap2upi.pavitra.dev](https://tap2upi.pavitra.dev)**.
2. Enter your UPI ID. Add a name, an amount and a note if you like.
3. Copy the link and add it to Linktree as a new button.

Your link is short and readable, and holds everything itself. There's no database and no sign-up:

```
https://tap2upi.pavitra.dev/asha@okaxis                        any amount
https://tap2upi.pavitra.dev/asha@okaxis/250?n=Asha+Rao&t=Chai  ₹250, with a name and note
https://tap2upi.pavitra.dev/asha@okaxis?n=Asha&o=50,100,200    tip jar with suggested amounts
```

| Part | Meaning | Required |
| --- | --- | --- |
| First path part | Your UPI ID, like `asha@okaxis` | Yes |
| Second path part | Amount in rupees, up to two decimals. Leave out to let people type it | No |
| `n` | Name shown on the page. Leave it out, or match your bank's record: UPI apps show the bank's name | No |
| `t` | Note shown to both people, up to 50 characters | No |
| `o` | Up to 4 suggested amounts people can tap, when no amount is set | No |

The longer `/pay?pa=…&pn=…&am=…&tn=…&ao=…` form works too. Full details: [docs/link-format.md](docs/link-format.md).

## Features

- **Short, readable links** with nothing stored on a server.
- **Tip jars:** leave the amount open and suggest up to four amounts.
- **A button for your website:** copy ready-made HTML from the maker page. No script needed.
- **QR code as you type**, to scan from the screen, download or share.
- **Link previews** in chats that say "Pay ₹250 to Asha Rao".
- **[QR code reader](https://tap2upi.pavitra.dev/read):** get the UPI ID out of a picture of a code. The picture stays on your device.
- **Steps and a safety check** on the pay page, so people look at the name their own app shows.
- **Direct `upi://` link** for NFC tags and your own QR designs.
- **Bank account and IFSC** when there's no UPI ID. The number stays out of server logs. Some UPI apps may refuse it.
- **Typing help:** `asha@okaxs` gets "Did you mean asha@okaxis?", from a [list of UPI handles](https://tap2upi.pavitra.dev/handles).
- **[Guides](docs/guides/README.md)** on UPI IDs, limits, failed payments, business UPI IDs and scams.
- **Light and dark mode** with a switch, keyboard and screen reader friendly, and no tracking.

## What the payer sees

| Device | What happens |
| --- | --- |
| Android | One button opens the phone's chooser of UPI apps. |
| iPhone and iPad | A list of Google Pay, PhonePe, Paytm, BHIM and CRED. Each opens that app directly. |
| Computer | A QR code to scan with any UPI app. |

Every version also shows the UPI ID with a copy button, and a QR code.

## Things to know

- **A link can't confirm a payment.** Check your own UPI app for the credit.
- **In-app browsers** (Instagram, Linktree's own viewer) usually hand UPI links to the app. If one doesn't, the payer can open the page in their browser.

More in [docs/how-it-works.md](docs/how-it-works.md).

## Use the library

The link builder is one small ES module with no dependencies. It runs in browsers, Node, Deno and Bun.

```sh
npm install github:pavitra14/tap2upi
```

```js
import { upiLink, appLink, shortLink, validatePayment } from 'tap2upi';

const { ok, value, errors } = validatePayment({ pa: 'asha@okaxis', pn: 'Asha Rao', am: '₹250' }); // only pa is required

upiLink(value);              // upi://pay?pa=asha@okaxis&pn=Asha%20Rao&am=250&cu=INR
appLink('phonepe', value);   // phonepe://pay?pa=asha@okaxis&pn=Asha%20Rao&am=250&cu=INR
shortLink(value);            // https://tap2upi.pavitra.dev/asha@okaxis/250?n=Asha+Rao
```

Every function is documented in [docs/library.md](docs/library.md).

### A pay button on your own site

No JavaScript needed:

```html
<a href="https://tap2upi.pavitra.dev/asha@okaxis/250?n=Asha+Rao">Pay ₹250 with UPI</a>
```

The maker page gives you a styled version to copy.

## Self-host

The site is static files. Build it and serve the `dist` folder anywhere, or run the Docker image, which also writes the link previews:

```sh
docker build -t tap2upi .
docker run -p 8080:80 tap2upi
```

Guides for Coolify, Docker, Netlify, Vercel and Cloudflare Pages are in [docs/self-hosting.md](docs/self-hosting.md).

## Develop

```sh
npm install
npm run dev     # http://localhost:5173
npm test        # unit tests
npm run build   # static site in dist/
```

Open `/tests/browser/` on the dev server to run the browser checks: layout from 320px up, contrast in light and dark, the forms and the QR reader.

Preview another platform's layout from a laptop by adding `&platform=ios` or `&platform=android` to a pay link.

## Privacy

No accounts, no database, no analytics, no cookies. The [privacy page](https://tap2upi.pavitra.dev/privacy) says what's in a link and who can see it.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## Credits

- Type: [Anek Latin](https://github.com/EkType/Anek) by Ek Type, under the SIL Open Font Licence.
- QR codes: [uqr](https://github.com/unjs/uqr), MIT. Reading them: [jsQR](https://github.com/cozmo/jsQR), Apache 2.0, loaded only when the browser can't do it.
- Guides are built with [Marked](https://github.com/markedjs/marked), MIT.

Tap2Upi is not affiliated with NPCI or any UPI app. Google Pay, PhonePe, Paytm, BHIM and CRED are trademarks of their owners.

## Licence

[MIT](LICENSE) © Pavitra Behre
