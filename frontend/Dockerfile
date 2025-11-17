# Stage 1: Dependencies
FROM node:18-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

# Stage 2: Builder
FROM node:18-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Environment variables for build
ARG NEXT_PUBLIC_INFLUX_URL
ARG NEXT_PUBLIC_INFLUX_TOKEN
ARG NEXT_PUBLIC_INFLUX_ORG
ARG NEXT_PUBLIC_INFLUX_BUCKET
ARG NEXT_PUBLIC_API_URL

ENV NEXT_PUBLIC_INFLUX_URL=$NEXT_PUBLIC_INFLUX_URL
ENV NEXT_PUBLIC_INFLUX_TOKEN=$NEXT_PUBLIC_INFLUX_TOKEN
ENV NEXT_PUBLIC_INFLUX_ORG=$NEXT_PUBLIC_INFLUX_ORG
ENV NEXT_PUBLIC_INFLUX_BUCKET=$NEXT_PUBLIC_INFLUX_BUCKET
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

RUN npm run build

# Stage 3: Runner
FROM node:18-alpine AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3001

ENV PORT 3001

CMD ["node", "server.js"]
