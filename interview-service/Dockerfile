FROM node:22-alpine

RUN apk add --no-cache openssl

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/
RUN npm install
RUN npx prisma generate

COPY . .

EXPOSE 4001
EXPOSE 50052

CMD ["sh", "-c", "npx prisma db push && npx tsx src/index.ts"]
