FROM docker.io/oven/bun:slim AS build
WORKDIR /app
COPY package.json ./
COPY bun.lock ./
RUN bun install --frozen-lockfile --production
COPY . ./
RUN bun run build-back --outfile main

# production stage
FROM docker.io/bitnami/minideb:latest-amd64 AS prod

# copy build files from build container
COPY --from=build /app/main /main
COPY --from=build /app/drizzle /drizzle

ENTRYPOINT ["./main"]

EXPOSE 8001
