# Use official Node LTS image
FROM node:20-alpine

# Set working directory
WORKDIR /usr/src/app

# Install only production dependencies first (better layer caching)
COPY package*.json ./
RUN npm ci --omit=dev

# Copy application source
COPY . .

# App listens on this port (matches config.PORT / env PORT)
EXPOSE 3000

# Start the server
CMD ["npm", "start"]