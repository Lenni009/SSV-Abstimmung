FROM docker.io/oven/bun:alpine AS build
WORKDIR /app
COPY package.json ./
COPY bun.lock ./
RUN bun install --frozen-lockfile --production
COPY . ./
RUN bun run build

# production stage
FROM docker.io/oven/bun:alpine AS prod

# copy build files from build container
COPY --from=build /app/.output /
COPY --from=build /app/drizzle /drizzle

RUN bun run /server/index.mjs

EXPOSE 3000
