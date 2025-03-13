FROM oven/bun:slim AS build
WORKDIR /app
COPY package.json ./
COPY bun.lock ./
RUN bun install --frozen-lockfile --production --omit=optional
COPY . ./
RUN bun run build-back --outfile main

# production stage
FROM debian:stable-slim AS prod

# copy build files from build container
COPY --from=build /app/main /main
COPY --from=build /app/drizzle /drizzle

ENTRYPOINT ["./main"]

EXPOSE 8001
