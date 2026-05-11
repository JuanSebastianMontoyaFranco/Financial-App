FROM node:22-alpine AS build

WORKDIR /app

COPY package.json yarn.lock .yarnrc.yml ./
RUN corepack enable && yarn install --immutable

COPY . .

ARG VITE_API_BASE_URL=/api/v1
ARG VITE_ASSETS_BASE_URL
ARG VITE_APP_BASE_NAME=/

ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_ASSETS_BASE_URL=$VITE_ASSETS_BASE_URL
ENV VITE_APP_BASE_NAME=$VITE_APP_BASE_NAME

RUN yarn build

FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
