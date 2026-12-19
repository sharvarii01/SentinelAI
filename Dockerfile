# ─── Root Dockerfile (placeholder) ─────────────────────────────────────────────
# Each service (client, server, ai-service) has its own Dockerfile.
# This root Dockerfile is a placeholder for potential CI/CD usage.
#
# See:
#   client/Dockerfile
#   server/Dockerfile
#   ai-service/Dockerfile

FROM node:20-alpine AS base
WORKDIR /app
LABEL maintainer="SentinelAI Team"
LABEL description="SentinelAI — AI-powered surveillance platform"
