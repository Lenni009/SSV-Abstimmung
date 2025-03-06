FROM oven/bun:debian AS build
WORKDIR /app
COPY package.json ./
COPY bun.lock ./
RUN apt-get update
RUN apt-get install python3 g++ make -y
RUN bun install
COPY . ./
ENV NODE_ENV=production
RUN bun run build-front

# production stage
# https://hub.docker.com/r/bitnami/nginx -> always run as non-root user
FROM bitnami/nginx:1.25 AS prod

# copy build files from build container
COPY --from=build /app/dist /app
COPY ./nginx.conf /opt/bitnami/nginx/conf/nginx.conf

EXPOSE 8000
