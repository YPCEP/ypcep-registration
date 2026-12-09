FROM mcr.microsoft.com/playwright:v1.65.2-noble
LABEL authors="YPCEP"

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY ./ .

CMD ["npx", "playwright", "test"]
