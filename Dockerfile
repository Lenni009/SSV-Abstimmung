# using a node container because bun is broken (see .gitlab-ci.yml and https://github.com/oven-sh/bun/issues/18661)
FROM docker.io/node:lts-alpine AS build
WORKDIR /app

# Accept build argument for db admin panel url and set it
ARG PROJECT_DRIZZLE_URL_PROD
ENV PROJECT_DRIZZLE_URL_PROD=${PROJECT_DRIZZLE_URL_PROD}

RUN npm i -g bun
COPY . ./
RUN bun ci
RUN bun run build
RUN cd ./.output/server && bun install

# production stage
FROM docker.io/node:lts-alpine AS prod

# copy build files from build container
COPY --from=build /app/.output /
COPY --from=build /app/drizzle /drizzle

USER node
EXPOSE 3000

ENTRYPOINT [ "node", "/server/index.mjs" ]
