# using a node container because bun is broken (see .gitlab-ci.yml and https://github.com/oven-sh/bun/issues/18661)
FROM docker.io/node:lts-alpine AS build
WORKDIR /app
RUN npm i -g bun
COPY . ./
RUN bun ci
RUN bun run build

# production stage
FROM docker.io/oven/bun:alpine AS prod

# copy build files from build container
COPY --from=build /app/.output /
COPY --from=build /app/drizzle /drizzle
COPY drizzle.config.ts /drizzle.config.ts
RUN bun install

USER bun
EXPOSE 3000

ENTRYPOINT [ "bun", "run", "/server/index.mjs" ]
