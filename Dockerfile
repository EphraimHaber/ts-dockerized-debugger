FROM node:22-bookworm-slim

WORKDIR /app

RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY tsconfig.json ./
COPY src ./src

RUN pnpm build

ENV NODE_OPTIONS=--enable-source-maps
ENV PORT=3000
ENV USER_DATA=/app/src/data/users.json

EXPOSE 3000 9229

CMD ["node", "--inspect=0.0.0.0:9229", "dist/index.js"]
