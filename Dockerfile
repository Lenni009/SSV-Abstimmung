FROM docker.io/denoland/deno:alpine AS build
WORKDIR /app
COPY package.json ./
COPY deno.lock ./
RUN deno install --frozen
COPY . ./
RUN deno run build

# production stage
FROM docker.io/bitnami/denoland/deno:alpine AS build

# copy build files from build container
COPY --from=build /app/.output /
COPY --from=build /app/drizzle /drizzle

RUN deno run -A /server/index.mjs

EXPOSE 8000
