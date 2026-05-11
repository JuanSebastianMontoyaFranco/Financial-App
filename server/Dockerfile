FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

RUN mkdir -p /app/uploads

EXPOSE 4000

CMD ["sh", "-c", "npm run db:migrate && npm run db:seed && node dist/index.js"]
