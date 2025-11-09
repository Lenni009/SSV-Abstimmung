FROM docker.io/oven/bun:alpine AS build
WORKDIR /app
COPY package.json ./
COPY bun.lock ./
RUN bun install --frozen-lockfile --production
COPY . ./
RUN bun run build

# production stage
FROM docker.io/bitnami/node-min:latest AS build

# copy build files from build container
COPY --from=build /app/.output /
COPY --from=build /app/drizzle /drizzle

RUN node /server/index.mjs

EXPOSE 8080
