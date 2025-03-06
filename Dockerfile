FROM oven/bun:debian AS base
WORKDIR /usr/src/app

FROM base AS install
RUN apt-get update
RUN apt-get install python3 g++ make -y

RUN mkdir -p /temp/prod
COPY package.json bun.lock /temp/prod/
RUN cd /temp/prod && bun install --frozen-lockfile

FROM base AS prerelease
COPY --from=install /temp/prod/node_modules node_modules
COPY . .

ENV NODE_ENV=production
# RUN bun test
RUN bun run build


FROM base AS release
COPY --from=install /temp/prod/node_modules node_modules
COPY --from=prerelease /usr/src/app/index.ts .
COPY --from=prerelease /usr/src/app/package.json .


# production stage
# https://hub.docker.com/r/bitnami/nginx -> always run as non-root user
FROM bitnami/nginx:1.25 AS prod

# copy build files from build container
COPY --from=prerelease /usr/src/app/dist /app
COPY ./nginx.conf /opt/bitnami/nginx/conf/nginx.conf

EXPOSE 8000
