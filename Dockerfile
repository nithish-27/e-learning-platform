FROM node:24-slim AS base
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
COPY client/package.json client/
COPY server/package.json server/
COPY packages/shared/package.json packages/shared/

FROM base AS build
RUN npm ci
COPY packages packages
COPY client client
RUN npm run build

FROM base
ENV NODE_ENV=production
RUN npm ci --omit=dev && npm cache clean --force
COPY packages packages
COPY server/src server/src
COPY --from=build /app/client/dist client/dist
# Mount the persistent volume here and set UPLOAD_DIR to it.
RUN mkdir -p /data/uploads && chown node:node /data/uploads
USER node
EXPOSE 4000
CMD ["node", "server/src/server.js"]
