# Library reference

`src/lib/upi.js` is a single ES module with no dependencies. It works in browsers, Node 18+, Deno and Bun.

```sh
npm install github:pavitra14/tap2upi
```

```js
import { upiLink } from 'tap2upi';
```

Or copy `src/lib/upi.js` into your project. It's MIT licensed.

## Types

```ts
type PaymentRequest = {
  pa: string;           // payee UPI ID, required
  pn: string;           // payee name, required
  am?: string | number; // amount in rupees
  tn?: string;          // note, up to 50 characters
  ao?: string[];        // suggested amounts for the pay page, up to 4
  cu?: 'INR';           // always INR
  mc?: string;          // merchant category code (merchant IDs only)
  tr?: string;          // transaction reference (merchant IDs only)
};
```

## Functions

### `validatePayment(input)`

Cleans a request and lists problems in plain words, ready to show next to a form field.

```js
validatePayment({ pa: ' Asha@OKAXIS ', pn: 'Asha Rao', am: '₹1,250' });
// { ok: true, value: { pa: 'asha@okaxis', pn: 'Asha Rao', cu: 'INR', am: '1250' }, errors: {} }

validatePayment({ pa: 'asha', pn: '' });
// { ok: false, errors: { pa: 'A UPI ID looks like name@bank…', pn: 'Enter the name…' }, … }
```

### `upiLink(request)`

The standard `upi://pay?…` link. On Android it opens the chooser of UPI apps.

### `appLink(appId, request)`

A link that opens one app. Needed on iOS. `appId` is one of `gpay`, `phonepe`, `paytm`, `bhim`, `cred`. Throws for any other id.

### `shortLink(request, base?)`

The short, readable https link to share: `https://tap2upi.pavitra.dev/asha@okaxis/250?n=Asha+Rao`. `base` defaults to `https://tap2upi.pavitra.dev`. Needs a host that sends these paths to the pay page.

### `parseShortLink(pathname, search?)`

Reads a short link back into a request, or returns `null` when the path isn't one.

### `normalizeAmountOptions(value)`

Turns `"50, 100, ₹200"` into `["50", "100", "200"]`. Returns `[]` when empty, or `null` for an invalid amount or more than four.

### `payPageLink(request, base?)`

The long https link, which works on any static host. `base` defaults to `https://tap2upi.pavitra.dev/pay`. Pass your own if you self-host.

### `parsePayParams(searchOrHash)`

Reads `pa`, `pn`, `am` and `tn` from `location.search` or `location.hash`.

### `upiQuery(request)`

Just the query string, in NPCI order, with `%20` for spaces.

### `isValidUpiId(value)`, `normalizeAmount(value)`, `formatAmount(amount)`

Small helpers. `normalizeAmount` accepts `"₹ 1,250.5"` and returns `"1250.50"`, `""` for empty input, or `null` when invalid. `formatAmount` uses Indian digit grouping: `125000` becomes `1,25,000`.

### `detectPlatform(userAgent, maxTouchPoints?)`

Returns `'ios'`, `'android'` or `'desktop'`. Pass `navigator.maxTouchPoints` to spot iPads that report as a Mac.

### `UPI_APPS`

The list of apps with their iOS link prefixes. See [link-format.md](link-format.md#ios-app-links).
