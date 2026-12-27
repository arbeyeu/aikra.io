FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production AIKRA_DB=/data/aikra/aikra.db
COPY package.json package-lock.json server.js security.js db.js pages.js graphics.js workforce.js assets.js railway-start.js backup.js requests.js provision-admin.js ./
COPY public ./public
COPY licenses ./licenses
CMD ["node", "railway-start.js"]
