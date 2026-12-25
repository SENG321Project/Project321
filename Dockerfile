FROM node:22-alpine

WORKDIR /app/backend

COPY openapi.yaml /app/openapi.yaml

COPY backend/package*.json ./
RUN npm ci --omit=dev || npm install --omit=dev

COPY backend/ .

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["npm", "start"]
