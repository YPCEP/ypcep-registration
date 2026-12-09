FROM node:26-alpine
LABEL authors="YPCEP"

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY ./ .

ARG NEXT_PUBLIC_POSTHOG_KEY
ARG NEXT_PUBLIC_POSTHOG_HOST

RUN npm run build

CMD ["npm", "run", "start"]
