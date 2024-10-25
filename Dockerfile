FROM node:18-alpine
# Install dependencies dan Chromium browser
RUN apk add --no-cache \
  chromium \
  nss \
  freetype \
  harfbuzz \
  ca-certificates \
  ttf-freefont \
  && rm -rf /var/cache/*
# Set path untuk Chromium (Puppeteer membutuhkan path ini)
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser
# Create app directory
WORKDIR /usr/src/app
# Install app dependencies
# A wildcard is used to ensure both package.json AND package-lock.json are copied
# where available (npm@5+)
COPY package*.json ./
RUN npm install
# If you are building your code for production
#RUN npm ci --omit=dev
# Bundle app source
COPY . .
EXPOSE 3000
CMD [ "npm", "start" ]
