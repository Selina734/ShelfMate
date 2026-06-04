FROM node:20-alpine AS frontend-builder

WORKDIR /app/frontend
COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

#####################################################################
# 运行时镜像：静态文件用 Nginx 端口 80
#####################################################################
FROM nginx:alpine AS frontend-runtime
COPY --from=frontend-builder /app/frontend/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
