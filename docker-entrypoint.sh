
set -e


echo " Iniciando aplicação API Vendas..."

echo "Iniciando aplicação API Vendas..."

apt-get update && apt-get install -y netcat-openbsd

wait_for_db() {
    echo "⏳ Aguardando banco de dados estar disponível..."
    while ! nc -z vendas-db 5432; do
        sleep 1
    done
    echo " Banco de dados disponível!"
}

wait_for_db


echo "� Gerando Prisma Client..."
npx prisma generate

echo "Populando banco com dados iniciais..."
npm run seed || echo " Seed falhou - pode ser que dados já existam"

echo " Aplicação pronta para iniciar!"

exec node src/index.js