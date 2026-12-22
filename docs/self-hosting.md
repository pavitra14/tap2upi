# Self-hosting

Tap2Upi builds to plain static files. Host them anywhere that can serve `pay/index.html` for the path `/pay`.

After you deploy, point the library at your copy with `payPageLink(request, 'https://your.domain/pay')`.

## Docker

```sh
docker build -t tap2upi .
docker run -d -p 8080:80 --name tap2upi tap2upi
```

The image runs the tests, builds the site and serves it with nginx. The bundled `nginx.conf`:
- serves `/pay` without a trailing slash,
- sets a strict Content-Security-Policy and `Referrer-Policy: no-referrer`,
- logs paths without query strings, so UPI IDs stay out of the logs,
- answers `/healthz` for health checks.

## Coolify

1. New resource, then Public Repository (or your GitHub App), and paste the repo URL.
2. Build pack: **Dockerfile**. Port: **80**.
3. Add your domain and deploy.

This is how [tap2upi.pavitra.dev](https://tap2upi.pavitra.dev) runs.

## Netlify, Vercel, Cloudflare Pages, GitHub Pages

- Build command: `npm run build`
- Output directory: `dist`

These hosts serve `pay/index.html` at `/pay/` automatically, and most also at `/pay`. If yours doesn't, add a rewrite from `/pay` to `/pay/index.html`.

Their access logs may include query strings. To keep UPI IDs out of logs there, share links with a hash instead: `/pay#pa=…&pn=…`. The page reads both.
