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

## Why

Linktree and most link-in-bio tools only accept `https://` links, so you can't paste a `upi://pay` link as a button. Tap2Upi gives you an https link to a tiny pay page. The page hands your payment details to the visitor's UPI app.

- **No account, no server, no fees.** Everything lives in the link. The page reads it in the visitor's browser.
- **Works on every phone.** Android gets the system list of UPI apps. iPhone gets a button for each app, because iOS can't show that list. Computers get a QR code.
- **Honest about limits.** See [what can go wrong](#things-to-know) before you share it.

## Make a pay link in 30 seconds

1. Open **[tap2upi.pavitra.dev](https://tap2upi.pavitra.dev)**.
2. Enter your UPI ID and the name people should see. Add an amount and a note if you like.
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
| `n` | Name shown on the page and in the UPI app. Defaults to the UPI ID | No |
| `t` | Note shown to both people, up to 50 characters | No |
| `o` | Up to 4 suggested amounts people can tap, when no amount is set | No |

The longer `/pay?pa=…&pn=…&am=…&tn=…&ao=…` form works too. Full details: [docs/link-format.md](docs/link-format.md).

## Features

- **Short, readable links** with nothing stored on a server.
- **Tip jars:** leave the amount open and suggest up to four amounts.
- **A button for your website:** copy ready-made HTML from the maker page. No script needed.
- **QR code download** that any UPI app can scan.
- **Light and dark mode**, keyboard and screen reader friendly, and no tracking.

## What the payer sees

| Device | What happens |
| --- | --- |
| Android | One button opens the phone's chooser of UPI apps. |
| iPhone and iPad | A list of Google Pay, PhonePe, Paytm, BHIM and CRED. Each opens that app directly. |
| Computer | A QR code to scan with any UPI app. |

Every version also shows the UPI ID with a copy button, and a QR code.

## Things to know

- **Business UPI IDs work best.** Some UPI apps block payments that start from a link to a *personal* UPI ID, even for small amounts. In our test Google Pay said "bank limit reached", Paytm said "payment failed due to risk policy", and CRED paid. This is a rule inside the payer's app, and no link format gets around it. A merchant or business UPI ID avoids it. The page always offers the UPI ID to copy and a QR code as a fallback. [Details](docs/how-it-works.md#when-a-payment-fails).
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

const { ok, value, errors } = validatePayment({ pa: 'asha@okaxis', pn: 'Asha Rao', am: '₹250' });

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

The site is static. Build it and serve the `dist` folder anywhere, or run the Docker image:

```sh
docker build -t tap2upi .
docker run -p 8080:80 tap2upi
```

Guides for Coolify, Docker, Netlify, Vercel and Cloudflare Pages are in [docs/self-hosting.md](docs/self-hosting.md).

## Develop

```sh
npm install
npm run dev     # http://localhost:5173
npm test        # unit tests for the link builder
npm run build   # static site in dist/
```

Preview another platform's layout from a laptop by adding `&platform=ios` or `&platform=android` to a pay link.

## Privacy

There's no database, no analytics and no cookies. The bundled nginx config leaves query strings out of its access log, so UPI IDs aren't logged either.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## Credits

- Type: [Anek Latin](https://github.com/EkType/Anek) by Ek Type, under the SIL Open Font Licence.
- QR codes: [uqr](https://github.com/unjs/uqr), MIT.

Tap2Upi is not affiliated with NPCI or any UPI app. Google Pay, PhonePe, Paytm, BHIM and CRED are trademarks of their owners.

## Licence

[MIT](LICENSE) © Pavitra Behre
