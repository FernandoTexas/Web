# Etapa 1: Build Angular com SSR
FROM node:18 AS build
WORKDIR /app

# Instala dependências
COPY package*.json ./
RUN npm install

# Copia o restante do projeto
COPY . .

# Compila o projeto com SSR
RUN npm run build:ssr

# Etapa 2: Servidor SSR direto
FROM node:18 AS runtime
WORKDIR /app

# Instala apenas dependências de produção
COPY package*.json ./
RUN npm install --omit=dev

# Copia os artefatos do build
COPY --from=build /app/dist/web /app/dist/web
COPY --from=build /app/dist/web-server /app/dist/web-server

# Expõe a porta do servidor SSR
EXPOSE 4000

# Inicia o servidor SSR
CMD ["node", "dist/web-server/main.js"]
