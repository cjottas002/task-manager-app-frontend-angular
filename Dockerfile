FROM node:24-alpine@sha256:a0b9bf06e4e6193cf7a0f58816cc935ff8c2a908f81e6f1a95432d679c54fbfd AS build

WORKDIR /workspace

COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

COPY angular.json tsconfig.json tsconfig.app.json ./
COPY public public
COPY src src

RUN npm run build

FROM nginx:1.31.3-alpine@sha256:4a73073bd557c65b759505da037898b61f1be6cbcc3c2c3aeac22d2a470c1752 AS runtime

COPY docker/nginx/nginx.conf /etc/nginx/nginx.conf
COPY --from=build --chown=101:101 /workspace/dist/task-manager-app-angular-frontend/browser /usr/share/nginx/html

USER 101:101
EXPOSE 8080

ENTRYPOINT ["nginx", "-g", "daemon off;"]
