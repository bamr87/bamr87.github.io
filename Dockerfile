# A local preview without Node installed: builds the site and serves dist/ on
# port 4002, the port the fleet registry names for this site.
#
#   docker build -t bamr87.github.io .
#   docker run --rm -p 4002:4002 bamr87.github.io      # http://127.0.0.1:4002
#
# The build reads only files in the repository (no network beyond npm).
FROM node:22-slim AS build
WORKDIR /app
# Always-latest, no lockfile (fleet dependency policy, .npmrc).
COPY package.json .npmrc ./
RUN npm install
COPY . .
RUN npm run build

FROM node:22-slim
WORKDIR /app
COPY --from=build /app/package.json /app/.npmrc /app/vite.config.ts ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/scripts/site ./scripts/site
COPY --from=build /app/dist ./dist
EXPOSE 4002
CMD ["npx", "vite", "preview", "--host", "0.0.0.0", "--port", "4002", "--strictPort"]
