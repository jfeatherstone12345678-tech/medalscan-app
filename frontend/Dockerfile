
# Frontend production Dockerfile (build with node, serve with nginx)
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --silent
COPY . .
RUN npm run build

FROM nginx:stable-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
# Optional: customize nginx config if needed
EXPOSE 80
CMD ["/usr/sbin/nginx", "-g", "daemon off;"]
