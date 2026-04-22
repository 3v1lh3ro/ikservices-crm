FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY apps/backend/package.json ./
COPY packages/shared/package.json ../shared/

# Install dependencies
RUN npm install

# Copy source code
COPY apps/backend/ ./

# Expose port
EXPOSE 3000

# Start in development mode
CMD ["npm", "run", "start:dev"]
