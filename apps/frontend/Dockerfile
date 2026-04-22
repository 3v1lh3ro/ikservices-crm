FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY apps/frontend/package.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY apps/frontend/ ./

# Expose port
EXPOSE 5173

# Start in development mode with host binding for Docker
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
