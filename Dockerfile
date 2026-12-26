# Build the static site
FROM node:22-alpine AS build
WORKDIR /app
# Optional settings for your own copy. See docs/self-hosting.md.
ARG SITE_URL=""
ARG REPORT_EMAIL=""
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm test && SITE_URL="$SITE_URL" REPORT_EMAIL="$REPORT_EMAIL" npm run build

# Serve it with nginx
FROM nginx:1.27-alpine
RUN sed -i '1i load_module modules/ngx_http_js_module.so;' /etc/nginx/nginx.conf
COPY nginx/preview.js nginx/headers.conf /etc/nginx/tap2upi/
COPY nginx.conf /etc/nginx/conf.d/default.conf
RUN nginx -t
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/healthz || exit 1
