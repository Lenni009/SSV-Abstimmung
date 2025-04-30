FROM docker.io/oven/bun:slim AS build
WORKDIR /app
COPY package.json ./
COPY bun.lock ./
RUN bun install --frozen-lockfile --production
COPY . ./
RUN bun run build-back --outfile main

# production stage
FROM docker.io/bitnami/minideb:latest-amd64 AS prod

ARG USER=bun
RUN useradd -m -s /bin/sh "$USER"

# copy build files from build container
COPY --from=build --chown=$USER:$USER --chmod=500 /app/main ./
COPY --from=build --chown=$USER:$USER /app/drizzle ./drizzle

USER $USER

ENTRYPOINT ["./main"]

EXPOSE 8001
