FROM node:26-alpine@sha256:e88a35be04478413b7c71c455cd9865de9b9360e1f43456be5951032d7ac1a66 AS build

WORKDIR /workspace

COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

COPY angular.json tsconfig.json tsconfig.app.json ./
COPY public public
COPY src src

RUN npm run build

FROM nginx:1.29.8-alpine@sha256:5616878291a2eed594aee8db4dade5878cf7edcb475e59193904b198d9b830de AS runtime

COPY docker/nginx/nginx.conf /etc/nginx/nginx.conf
COPY --from=build --chown=101:101 /workspace/dist/task-manager-app-angular-frontend/browser /usr/share/nginx/html

USER 101:101
EXPOSE 8080

ENTRYPOINT ["nginx", "-g", "daemon off;"]
