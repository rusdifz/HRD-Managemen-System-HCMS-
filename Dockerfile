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

# Buat direktori aplikasi
WORKDIR /usr/src/app

# Copy dan install dependencies aplikasi
COPY package*.json ./
RUN npm install --omit=dev

# Copy seluruh source code aplikasi
COPY . .

# Expose port aplikasi
EXPOSE 3000

# Jalankan aplikasi
CMD [ "npm", "start" ]
