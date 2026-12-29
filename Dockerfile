# ==========================================
# Stage 1: Build React Application
# ==========================================

FROM node:24-alpine AS build

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy project files
COPY . .

# Pass API URL during build
ARG VITE_API_URL

# Make API URL available to Vite
ENV VITE_API_URL=$VITE_API_URL

# Build React application
RUN npm run build


# ==========================================
# Stage 2: Production Nginx Server
# ==========================================

FROM nginx:alpine

# Remove default Nginx files
RUN rm -rf /usr/share/nginx/html/*

# Copy React production files
COPY --from=build /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]