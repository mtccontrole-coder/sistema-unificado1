# 📱 App do Professor (MTC / ITC)

Scaffold Expo/React Native que consome a mesma API NestJS em `http://localhost:3333/api`.

## Funcionalidades previstas

- Login (mesma rota `/auth/login`)
- Chamada offline-first
- Pré-matrícula via leitor de QR Code
- Agenda do dia
- Materiais didáticos
- Tarefas e avisos

## Setup

```bash
cd mobile/professor
npm install
npx expo start
```

> Este scaffold ainda é um placeholder. Use como ponto de partida para iniciar o app Expo real.

## Estrutura sugerida

```
professor/
├── app/
│   ├── (auth)/login.tsx
│   ├── (tabs)/
│   │   ├── index.tsx          # Agenda
│   │   ├── chamada.tsx
│   │   ├── materiais.tsx
│   │   └── perfil.tsx
│   └── _layout.tsx
├── services/
│   ├── api.ts
│   └── offline-queue.ts
└── package.json
```

## Package.json inicial

```json
{
  "name": "app-professor",
  "version": "0.1.0",
  "main": "expo-router/entry",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios"
  },
  "dependencies": {
    "expo": "~50.0.0",
    "expo-router": "~3.4.0",
    "axios": "^1.6.5",
    "@react-native-async-storage/async-storage": "1.21.0",
    "react": "18.2.0",
    "react-native": "0.73.4"
  }
}
```
