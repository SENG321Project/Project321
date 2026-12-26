FROM node:22-alpine

WORKDIR /app/backend

COPY --chown=node:node openapi.yaml /app/openapi.yaml
COPY --chown=node:node backend/package*.json ./

RUN chown node:node /app/backend

USER node

RUN npm ci --omit=dev --ignore-scripts

COPY --chown=node:node backend/ .

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["npm", "start"]
