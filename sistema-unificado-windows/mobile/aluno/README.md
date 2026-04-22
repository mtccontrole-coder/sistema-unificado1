# 📱 App do Aluno / Responsável

Consome a mesma API NestJS, mas com fluxo de autenticação diferenciado: **token de cadastro**, nunca login tradicional — o aluno **NÃO acessa o admin**.

## Endpoint de autenticação

```
POST /api/auth/aluno-token
{ "token": "token-joao-2025" }
```

Retorna JWT com `scope: "ALUNO_APP"` e validade de 30 dias.

## Funcionalidades previstas

- Entrar com token (recebido por e-mail/SMS do polo)
- Acompanhar frequência, notas, avisos
- Receber notificações push
- Baixar materiais didáticos

## Setup

```bash
cd mobile/aluno
npm install
npx expo start
```

## Estrutura sugerida

```
aluno/
├── app/
│   ├── index.tsx            # Tela de token
│   ├── (tabs)/
│   │   ├── inicio.tsx
│   │   ├── frequencia.tsx
│   │   ├── notas.tsx
│   │   └── avisos.tsx
│   └── _layout.tsx
└── services/api.ts
```
