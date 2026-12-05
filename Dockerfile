FROM node:24-slim AS base
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
COPY application/client/package.json application/client/
COPY application/server/package.json application/server/
COPY packages/shared/package.json packages/shared/

FROM base AS build
RUN npm ci
COPY packages packages
COPY application/client application/client
RUN npm run build

FROM base
ENV NODE_ENV=production
RUN npm ci --omit=dev && npm cache clean --force
COPY packages packages
COPY application/server/src application/server/src
COPY --from=build /app/application/client/dist application/client/dist
# Mount the persistent volume here and set UPLOAD_DIR to it.
RUN mkdir -p /data/uploads && chown node:node /data/uploads
USER node
EXPOSE 4000
CMD ["node", "application/server/src/server.js"]
