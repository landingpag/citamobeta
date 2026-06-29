#!/bin/zsh
cd "$(dirname "$0")"

echo "🚀 Iniciando Citamo - Versión Grok (para probar Colaboradores)"
echo ""

# Instalar dependencias si no existen
if [ ! -d "node_modules" ]; then
  echo "📦 Instalando dependencias (puede tardar 1-3 minutos la primera vez)..."
  npm install
  echo ""
fi

echo "🌐 Levantando el servidor en http://localhost:3000"
echo "   - Para probar COLABORADORES: http://localhost:3000/colaborador"
echo "   - Admin (dueño): http://localhost:3000/admin"
echo "   - Reservar (público): http://localhost:3000/reservar"
echo ""
echo "⏳ Espera a que aparezca 'Ready' o la URL..."
echo ""

npm run dev -- --hostname 127.0.0.1 --port 3000 &
SERVER_PID=$!

sleep 6
open -a "Google Chrome" "http://127.0.0.1:3000/colaborador" 2>/dev/null || open "http://127.0.0.1:3000/colaborador"

wait $SERVER_PID
