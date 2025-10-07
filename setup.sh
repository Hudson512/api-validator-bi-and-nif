#!/bin/bash

# Script de Setup da API de Validação SEPE
# Este script automatiza a instalação completa do projeto

echo "🚀 Iniciando setup da API de Validação SEPE v2.0..."
echo "=================================================="

# Verificar se Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado!"
    echo "Por favor, instale Node.js 14+ em: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js encontrado: $(node --version)"

# Verificar se npm está instalado
if ! command -v npm &> /dev/null; then
    echo "❌ npm não encontrado!"
    exit 1
fi

echo "✅ npm encontrado: $(npm --version)"

# Instalar dependências
echo ""
echo "📦 Instalando dependências do projeto..."
npm install

# O postinstall já executará automaticamente o playwright install
echo ""
echo "🎭 Instalação do Playwright concluída automaticamente!"

# Executar teste de verificação
echo ""
echo "🧪 Executando teste de verificação..."
npm test

echo ""
echo "🎉 Setup concluído com sucesso!"
echo "=================================================="
echo "🌐 Para iniciar a API: npm start"
echo "🔧 Para desenvolvimento: npm run dev"
echo "🧪 Para executar testes: npm test"
echo "=================================================="