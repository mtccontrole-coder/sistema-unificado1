# Sistema Unificado MTC/ITC — Versão Windows (SQLite, sem Docker)

Versão ajustada para rodar no **Windows** sem precisar instalar Docker nem Postgres. O banco de dados é um arquivo SQLite local (`backend/prisma/dev.db`) que é criado automaticamente.

## ⚡ Pré-requisitos

Você só precisa de **2 coisas** instaladas no Windows:

1. **Node.js 20 ou superior** — https://nodejs.org/ (baixe a versão LTS)
2. **VS Code** — https://code.visualstudio.com/

Para conferir se o Node está instalado, abra o PowerShell ou CMD e rode:
```
node --version
npm --version
```
Se aparecer uma versão tipo `v20.x.x`, tá tudo certo.

## 🚀 Setup em 1 clique

1. Extraia o ZIP
2. Abra a pasta no VS Code:
   - Clique com o botão direito na pasta extraída → **"Abrir com Code"**
   - Ou abra o VS Code e use **Arquivo → Abrir Pasta**
3. Abra o terminal do VS Code: **Ctrl + `** (crase)
4. Execute o script de setup:
   ```
   .\setup.bat
   ```

O script vai:
- Instalar dependências do backend e frontend
- Criar o banco SQLite
- Popular com dados de teste (usuários, polos, turmas, alunos)

## ▶️ Rodar o sistema

Abra **dois terminais** no VS Code (clique no `+` na barra do terminal):

**Terminal 1 — Backend:**
```
cd backend
npm run start:dev
```
Vai subir em: http://localhost:3333/api
Swagger (docs): http://localhost:3333/docs

**Terminal 2 — Frontend:**
```
cd frontend
npm run dev
```
Vai subir em: http://localhost:3000

## 🔐 Logins de teste

| Email                | Senha     | Perfil       | Ambiente |
|----------------------|-----------|--------------|----------|
| admin@itc.local      | admin123  | Admin Master | ITC      |
| admin@mtc.local      | admin123  | Admin Master | MTC      |
| coord@itc.local      | coord123  | Coordenação  | ITC      |
| prof@itc.local       | prof123   | Professor    | ITC      |

## 🧩 O que está funcionando

- Login com JWT e tema dinâmico (vermelho/preto ITC, azul MTC)
- Dashboard com KPIs, alertas críticos e fila de pendências
- Filtros globais: estado, polo, projeto
- Matrículas: CRUD completo com documentos + geração automática de pendências
- Frequência: chamada com 4 status; 3 faltas consecutivas criam pendência CRÍTICA automaticamente
- Pendências: sistema de cards com atribuir/comentar/resolver + histórico
- Logs: toda mutação é gravada automaticamente
- Permissões por perfil × módulo × ambiente
- Separação total MTC/ITC

## ❓ Problemas comuns no Windows

**"O comando não é reconhecido"**
→ Feche e reabra o VS Code depois de instalar o Node. Se persistir, reinicie o PC.

**Erro "EACCES" ou "permission denied"**
→ Rode o VS Code normalmente, sem "Executar como administrador".

**"Cannot find module bcrypt"** ao iniciar
→ No Windows, bcrypt às vezes precisa recompilar. Rode no terminal:
```
cd backend
npm install --force
```

**Porta 3333 ou 3000 em uso**
→ Feche qualquer outro Node rodando, ou troque a porta no arquivo `backend/.env` (PORT=3334) e `frontend/.env.local` (URL apontando para a nova porta).

**Comando `setup.bat` não roda**
→ No PowerShell use `.\setup.bat`. Ou abra direto o CMD (procure por "cmd" no menu Iniciar).

## 📁 Estrutura

```
sistema-unificado/
├── backend/            → API NestJS + SQLite
│   ├── prisma/
│   │   ├── schema.prisma   → modelo de dados
│   │   ├── seed.ts         → dados iniciais
│   │   └── dev.db          → banco (criado pelo setup)
│   ├── src/
│   └── .env                → config (já pronto)
├── frontend/           → Admin Next.js
│   └── src/app/
│       ├── login/
│       └── (admin)/
│           ├── dashboard/
│           ├── matriculas/
│           └── frequencia/
├── mobile/             → Scaffolds Expo (Professor + Aluno)
└── setup.bat           → Setup automático Windows
```

## 🔄 Resetar o banco

Se quiser zerar tudo e recomeçar:
```
cd backend
del prisma\dev.db
npx prisma migrate dev --name init
npx prisma db seed
```

## 📘 Migrando para Postgres depois

Quando quiser migrar para Postgres (produção):

1. Trocar `provider = "sqlite"` por `provider = "postgresql"` em `backend/prisma/schema.prisma`
2. Atualizar `DATABASE_URL` em `backend/.env` para a URL do Postgres
3. Trocar o campo `detalhes String?` por `detalhes Json?` no model `Log`
4. Rodar `npx prisma migrate dev --name init`
