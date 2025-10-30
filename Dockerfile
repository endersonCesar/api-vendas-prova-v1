FROM node:20-slim

WORKDIR /opt/oracle/

RUN apt-get update && apt-get install -y libaio1 wget unzip

RUN apt-get update && \
    apt-get install -y chromium fonts-liberation libappindicator3-1 libasound2 libatk-bridge2.0-0 libatk1.0-0 libcups2 libdbus-1-3 \
    libgdk-pixbuf2.0-0 libnspr4 libnss3 libx11-xcb1 libxcomposite1 libxdamage1 libxrandr2 xdg-utils --no-install-recommends && \
    rm -rf /var/lib/apt/lists/*

ENV CHROME_BIN=/usr/bin/chromium

WORKDIR /usr/src/app/

COPY ./package.json ./package-lock.json* ./

RUN apt-get update || : && apt-get install python-is-python3 2to3 -y

RUN rm -rf /node_modules

RUN npm install


RUN npm install -g prisma

COPY . ./

ENV TZ="America/Campo_Grande"

RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone


RUN npx prisma generate


COPY docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 3033

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["npm", "start"]
