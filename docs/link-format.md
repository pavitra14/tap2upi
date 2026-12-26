# Link format

A Tap2Upi link holds every payment detail itself. Nothing is stored on a server, so there's no database, no account and no way for a link to stop working because a record was lost.

## Short links

The UPI ID and amount go in the path. Everything else goes in short query keys.

```
https://tap2upi.pavitra.dev/asha@okaxis
https://tap2upi.pavitra.dev/asha@okaxis/250
https://tap2upi.pavitra.dev/asha@okaxis/250?n=Asha+Rao&t=Chai
https://tap2upi.pavitra.dev/asha@okaxis?n=Asha+Rao&o=50,100,200
```

| Part | Meaning | Rules |
| --- | --- | --- |
| First path part | Payee UPI ID | Required. Shape `name@handle`. |
| Second path part | Amount in rupees | Optional. Digits with up to two decimals. |
| `n` | Payee name | Optional. Up to 60 characters. Without it the page shows the UPI ID and the UPI app shows the bank's record. |
| `t` | Note | Optional. Up to 50 characters. |
| `o` | Suggested amounts | Optional. Up to 4, comma-separated. Only used when there's no amount. |

The server only has to send these paths to `pay/index.html`. The bundled `nginx.conf` does that; see [self-hosting](self-hosting.md) for other hosts.

## Long links

This form needs no rewrite rule, so it works on any static host:

```
https://tap2upi.pavitra.dev/pay?pa=asha@okaxis&pn=Asha%20Rao&am=250&tn=Chai
```

| Parameter | Meaning | Rules |
| --- | --- | --- |
| `pa` | Payee UPI ID (also called VPA) | Required. Shape `name@handle`, for example `asha@okaxis`, `9876543210@ybl`. |
| `pn` | Payee name | Optional. Up to 60 characters. Shown on the page and passed to the UPI app. |
| `am` | Amount in rupees | Optional. Digits with up to two decimals: `250`, `99.50`. Leave out to let the payer type an amount. |
| `tn` | Note | Optional. Up to 50 characters. Many apps show it in both people's history. |
| `ao` | Suggested amounts | Optional. Up to 4, comma-separated. Only used when there's no amount. |

The page also reads the same parameters from the hash (`/pay#pa=…`), so you can keep details out of server logs on hosts you don't control. Links to a bank account always use this form:

```
https://tap2upi.pavitra.dev/pay#pa=123456789012@HDFC0001234.ifsc.npci&am=250
```

The home page reads them too: `/#pa=asha@okaxis&am=250` opens the maker filled in, and then clears them from the address.

## What the page sends to UPI apps

The page turns those parameters into a standard UPI link, following the NPCI linking format:

```
upi://pay?pa=asha@okaxis&pn=Asha%20Rao&am=250&cu=INR&tn=Chai
```

- `pn` is left out when there's no name.
- `cu=INR` is always added. UPI only supports rupees.
- Spaces are encoded as `%20`, not `+`, because some apps show a literal plus sign.
- `@` is left readable. It's valid in a query string and easier to check by eye.

## iOS app links

iOS has no shared handler for `upi://`, so on iPhone the page opens each app with its own scheme and the same query:

| App | Link prefix |
| --- | --- |
| Google Pay | `tez://upi/pay` |
| PhonePe | `phonepe://pay` |
| Paytm | `paytmmp://upi/pay` |
| BHIM | `bhim://upi/pay` |
| CRED | `credpay://upi/pay` |

These prefixes match what payment gateways such as Juspay and Cashfree use for UPI intent on iOS. Google's own iOS docs also mention `gpay://upi/pay`. If an app changes its scheme, edit `UPI_APPS` in `src/lib/upi.js`.

## Preview parameters

| Parameter | Effect |
| --- | --- |
| `platform=ios`, `android` or `desktop` | Show that layout on any device. Used by the live preview on the home page. |
