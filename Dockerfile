FROM node:22-bookworm

RUN apt-get update && apt-get install -y --no-install-recommends \
  libreoffice \
  fonts-liberation \
  fonts-dejavu-core \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN corepack enable || true
RUN corepack pnpm install --frozen-lockfile

COPY . .
RUN corepack pnpm prisma generate

CMD ["corepack", "pnpm", "test"]
