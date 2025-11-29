FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN mkdir -p /app/backups

EXPOSE 3000

CMD ["node", "main.js"]
