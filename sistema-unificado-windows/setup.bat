@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul 2>&1

echo.
echo ============================================================
echo  Sistema Unificado MTC/ITC - Setup automatico (Windows)
echo ============================================================
echo.

where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERRO] Node.js nao encontrado.
    echo.
    echo Baixe e instale a versao LTS em: https://nodejs.org/
    echo Depois feche e reabra o VS Code e rode setup.bat de novo.
    echo.
    pause
    exit /b 1
)

echo [OK] Node.js detectado:
node --version
echo.

echo ------------------------------------------------------------
echo  [1/4] Instalando dependencias do Backend...
echo ------------------------------------------------------------
cd backend
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERRO] Falha ao instalar dependencias do backend.
    pause
    exit /b 1
)

echo.
echo ------------------------------------------------------------
echo  [2/4] Criando banco SQLite e tabelas...
echo ------------------------------------------------------------
call npx prisma generate
call npx prisma migrate dev --name init
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERRO] Falha ao criar o banco. Verifique o arquivo backend\.env
    pause
    exit /b 1
)

echo.
echo ------------------------------------------------------------
echo  [3/4] Populando banco com dados de teste...
echo ------------------------------------------------------------
call npx prisma db seed
cd ..

echo.
echo ------------------------------------------------------------
echo  [4/4] Instalando dependencias do Frontend...
echo ------------------------------------------------------------
cd frontend
if not exist .env.local (
    copy .env.local.example .env.local >nul
)
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERRO] Falha ao instalar dependencias do frontend.
    pause
    exit /b 1
)
cd ..

echo.
echo ============================================================
echo  SETUP CONCLUIDO!
echo ============================================================
echo.
echo Proximos passos - abra 2 terminais no VS Code (botao + no terminal):
echo.
echo   Terminal 1:  cd backend  ^&^&  npm run start:dev
echo   Terminal 2:  cd frontend ^&^&  npm run dev
echo.
echo Depois acesse: http://localhost:3000
echo.
echo Login inicial:  admin@itc.local  /  admin123
echo.
pause
