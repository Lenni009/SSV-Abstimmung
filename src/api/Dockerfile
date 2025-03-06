FROM oven/bun:debian AS build
WORKDIR /app
COPY package.json ./
COPY bun.lock ./
RUN apt-get update
RUN apt-get install python3 g++ make -y
RUN bun install --frozen-lockfile
COPY . ./
RUN bun run build-back --outfile main

# production stage
FROM debian:stable-slim AS prod

# copy build files from build container
COPY --from=build /app/main /main
COPY --from=build /app/drizzle /drizzle

# RUN chmod +x main
ENTRYPOINT ["./main"]

EXPOSE 8001
