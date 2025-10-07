@echo off
REM Script de Setup da API de Validação SEPE para Windows
REM Este script automatiza a instalação completa do projeto

echo 🚀 Iniciando setup da API de Validação SEPE v2.0...
echo ==================================================

REM Verificar se Node.js está instalado
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js não encontrado!
    echo Por favor, instale Node.js 14+ em: https://nodejs.org/
    pause
    exit /b 1
)

node --version
echo ✅ Node.js encontrado

REM Verificar se npm está instalado
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ npm não encontrado!
    pause
    exit /b 1
)

npm --version
echo ✅ npm encontrado

REM Instalar dependências
echo.
echo 📦 Instalando dependências do projeto...
call npm install

REM O postinstall já executará automaticamente o playwright install
echo.
echo 🎭 Instalação do Playwright concluída automaticamente!

REM Executar teste de verificação
echo.
echo 🧪 Executando teste de verificação...
call npm test

echo.
echo 🎉 Setup concluído com sucesso!
echo ==================================================
echo 🌐 Para iniciar a API: npm start
echo 🔧 Para desenvolvimento: npm run dev
echo 🧪 Para executar testes: npm test
echo ==================================================
pause