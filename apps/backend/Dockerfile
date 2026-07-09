FROM node:20-alpine AS base
WORKDIR /app
COPY package*.json ./
COPY apps/backend/package*.json apps/backend/
COPY apps/frontend/package*.json apps/frontend/
COPY packages/shared/package*.json packages/shared/
RUN npm install
COPY . .
WORKDIR /app/apps/backend
RUN npm run build

FROM node:20-alpine AS runtime
WORKDIR /app/apps/backend
ENV NODE_ENV=production
COPY --from=base /app /app
EXPOSE 4000
CMD ["npm", "run", "start"]
