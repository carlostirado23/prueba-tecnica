FROM node:20-alpine

# Prisma necesita OpenSSL en Alpine
RUN apk add --no-cache openssl

WORKDIR /app

COPY package*.json ./
# El esquema debe existir antes de instalar: el postinstall ejecuta "prisma generate"
COPY prisma ./prisma
RUN npm ci --omit=dev

COPY . .

ENV NODE_ENV=production
EXPOSE 4000

USER node

# Aplica migraciones pendientes y arranca
CMD ["sh", "-c", "npx prisma migrate deploy && node main.js"]
