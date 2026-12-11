FROM node:24-slim

WORKDIR /app

# Install node requirements and clean up unneeded cache data
COPY package*.json ./
RUN npm ci && \
    npm cache clean --force

# Copy all other needed files into the image
#
# NB: Docker copies the contents of directories, not the directories themselves,
# to the specified target. That's why we need to name target directories.
COPY src ./src
COPY config ./config
COPY eslint.config.mjs ./

CMD ["npm", "start"]
