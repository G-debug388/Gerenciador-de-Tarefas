# Gerenciador de Tarefas (React + Vite)

## Como rodar (Windows, macOS ou Linux)

1. **Instale o Node.js (LTS)**: https://nodejs.org/  
   Depois confira no terminal:
   ```bash
   node -v
   npm -v
   ```

2. **Instale as dependências** (dentro da pasta do projeto):
   ```bash
   npm install
   ```

3. **Inicie o servidor de desenvolvimento**:
   ```bash
   npm run dev
   ```

4. Abra o endereço que aparecer no terminal (geralmente http://localhost:5173).

> Opcional (Yarn):
> ```bash
> corepack enable
> yarn install
> yarn dev
> ```

Arquivos principais:
- `src/App.jsx`: aplicação com Context + useReducer, lista, filtros e checkbox.
- `src/main.jsx`: ponto de entrada do React.
- `index.html`: HTML principal.
- `vite.config.js` e `package.json`: config do Vite e dependências.
