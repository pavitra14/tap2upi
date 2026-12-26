# Self-hosting

Tap2Upi builds to plain static files. Host them anywhere that can serve `pay/index.html` for the path `/pay`.

## Settings

Set these when you build. Both are optional.

| Setting | What it does |
| --- | --- |
| `SITE_URL` | Your address, such as `https://pay.example.com`. Used in canonical links, preview pictures and the sitemap. |
| `REPORT_EMAIL` | Where people can report a misused pay link. It's shown on the report page. Without it the page gives only the bank and cybercrime steps. |

The privacy and terms pages in `site/pages` describe tap2upi.pavitra.dev and name its owner. Rewrite both for your own copy before you publish it.

After you deploy, point the library at your copy with `shortLink(request, 'https://your.domain')`, or `payPageLink(request, 'https://your.domain/pay')` for long links.

## Docker

```sh
docker build -t tap2upi --build-arg SITE_URL=https://pay.example.com --build-arg REPORT_EMAIL=you@example.com .
docker run -d -p 8080:80 --name tap2upi tap2upi
```

The image runs the tests, builds the site and serves it with nginx. The bundled `nginx.conf`:
- serves `/pay` without a trailing slash, and sends short links like `/asha@okaxis/250` to the pay page,
- sets a strict Content-Security-Policy and `Referrer-Policy: no-referrer`,
- writes the amount and payee into the link preview of each pay link, with `nginx/preview.js`,
- logs the file it served rather than the address, so UPI IDs stay out of the logs,
- answers `/healthz` for health checks.

## Coolify

1. New resource, then Public Repository (or your GitHub App), and paste the repo URL.
2. Build pack: **Dockerfile**. Port: **80**.
3. Add your domain, and the two settings above as build-time environment variables.
4. Deploy.

This is how [tap2upi.pavitra.dev](https://tap2upi.pavitra.dev) runs.

## Netlify, Vercel, Cloudflare Pages, GitHub Pages

- Build command: `npm run build`
- Output directory: `dist`

These hosts serve `pay/index.html` at `/pay/` automatically, and most also at `/pay`. If yours doesn't, add a rewrite from `/pay` to `/pay/index.html`.

For short links like `/asha@okaxis/250`, add a rewrite that sends any path containing `@` to `/pay/index.html`, keeping the query string. Each host has its own rewrite syntax: check its docs, and make sure existing files such as `/og.png` are still served first.

### Link previews on these hosts

| Host | Preview in a chat |
| --- | --- |
| The Docker image, or nginx with the bundled config | "Pay ₹250 to Asha Rao" |
| Any other static host | A fixed "Pay with UPI" and picture |

To use the nginx config without Docker, load `ngx_http_js_module`, and copy `nginx/preview.js` and `nginx/headers.conf` to `/etc/nginx/tap2upi/`.

### Without rewrites

Without a rewrite, use long links (`/pay?pa=…`) and pass your `/pay` URL to `payPageLink`.

Their access logs may include query strings. To keep UPI IDs out of logs there, share links with a hash instead: `/pay#pa=…&pn=…`. The page reads both.
