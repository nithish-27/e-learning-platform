FROM node:24-slim AS base
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
COPY apps/web/package.json apps/web/
COPY apps/api/package.json apps/api/
COPY packages/shared/package.json packages/shared/

FROM base AS build
RUN npm ci
COPY packages packages
COPY apps/web apps/web
RUN npm run build

FROM base
ENV NODE_ENV=production
RUN npm ci --omit=dev && npm cache clean --force
COPY packages packages
COPY apps/api/src apps/api/src
COPY --from=build /app/apps/web/dist apps/web/dist
# Mount the persistent volume here and set UPLOAD_DIR to it.
RUN mkdir -p /data/uploads && chown node:node /data/uploads
USER node
EXPOSE 4000
CMD ["node", "apps/api/src/server.js"]
