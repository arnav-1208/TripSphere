FROM node:22-alpine
WORKDIR /app
COPY backend/package.json ./backend/package.json
COPY backend/server.js ./backend/server.js
COPY frontend/public ./frontend/public
ENV NODE_ENV=production PORT=5000
EXPOSE 5000
CMD ["node", "backend/server.js"]
