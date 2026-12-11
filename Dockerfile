FROM oven/bun:1.4.3 AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

FROM oven/bun:1.4.3-slim
WORKDIR /app
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000
ENV DATA_DIR=/app/data

COPY --from=build /app/.output ./.output
RUN mkdir -p /app/data

EXPOSE 3000
VOLUME ["/app/data"]
CMD ["bun", ".output/server/index.mjs"]
