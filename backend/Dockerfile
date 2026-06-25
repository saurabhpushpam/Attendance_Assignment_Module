FROM node:18-alpine

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 5000

# We use wait-for-it or simple sleep in compose, but starting with npm start
CMD ["npm", "start"]
