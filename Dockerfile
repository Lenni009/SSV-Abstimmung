FROM docker.io/node:lts-alpine AS build
WORKDIR /app

# Accept build argument for db admin panel url and set it
ARG PROJECT_DRIZZLE_URL_PROD
ENV PROJECT_DRIZZLE_URL_PROD=${PROJECT_DRIZZLE_URL_PROD}

COPY . ./
RUN npm ci
RUN npm run build

WORKDIR /app/.output/server
RUN npm install

# production stage
FROM docker.io/bitnami/node-min:latest AS prod

# copy build files from build container
COPY --from=build /app/.output /
COPY --from=build /app/drizzle /drizzle

EXPOSE 3000

ENTRYPOINT [ "node", "/server/index.mjs" ]
