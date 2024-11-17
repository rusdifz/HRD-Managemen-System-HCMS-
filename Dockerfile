FROM node:18-alpine
# Create app directory
WORKDIR /usr/src/app
# Copy dan install dependencies aplikasi
COPY package*.json ./
RUN npm install 

# Copy seluruh source code aplikasi
COPY . .

# Expose port aplikasi
EXPOSE 3000

# Jalankan aplikasi
CMD [ "npm", "start" ]
