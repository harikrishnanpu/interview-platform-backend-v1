FROM node:22-bookworm-slim

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 4002
EXPOSE 40000-40100/udp

CMD ["npx", "tsx", "src/index.ts"]
