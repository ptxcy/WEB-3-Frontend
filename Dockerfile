FROM node:20-slim

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

ENV PORT=80
CMD ["npm", "start", "--", "--host", "0.0.0.0"]
