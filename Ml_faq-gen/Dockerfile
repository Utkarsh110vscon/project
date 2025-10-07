# Stage 1 build the typescript Code
From node:20.18.0-alpine As builder

Workdir /app

Copy package*.json ./
Run npm install

Copy tsconfig.json ./
Copy src ./src

Run npm run build

# Stage 2 Image for production with only the compiled code
FROM node:20.18.0-alpine

Workdir /app

Copy package*.json ./
Run npm install --only=production

Copy --from=builder /app/dist ./dist

Expose 3001

Cmd ["node", "dist/index.js"]
