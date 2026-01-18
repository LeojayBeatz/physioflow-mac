# 🚀 Setup Completo - PhysioFlow Web Dashboard

Guia passo a passo para configurar e executar o projeto localmente.

## ✅ Pré-requisitos

- **Node.js:** 18+ ([nodejs.org](https://nodejs.org))
- **npm:** 9+ (incluído no Node.js)
- **Git:** Para clonar o repositório
- **Conta Supabase:** Para backend ([supabase.com](https://supabase.com))

### Verificar Instalação

```bash
node --version    # v18.0.0+
npm --version     # 9.0.0+
git --version     # 2.0.0+
```

## 1️⃣ Clonar Repositório

```bash
git clone https://github.com/LeojayBeatz/physioflow-web-dashboard.git
cd physioflow-web-dashboard
```

## 2️⃣ Instalar Dependências

```bash
npm install
```

**Tempo esperado:** 2-5 minutos (depende da conexão)

### Se houver erros:

```bash
# Limpar cache
npm cache clean --force

# Instalar novamente
npm install
```

## 3️⃣ Configurar Supabase

### 3.1 Criar Projeto Supabase

1. Acesse [app.supabase.com](https://app.supabase.com)
2. Clique em "New Project"
3. Preencha:
   - **Project Name:** PhysioFlow
   - **Database Password:** (gere uma senha forte)
   - **Region:** Escolha a mais próxima
4. Clique em "Create new project"
5. Aguarde 2-3 minutos para o projeto ser criado

### 3.2 Obter Credenciais

1. No painel Supabase, clique em "Settings" → "API"
2. Copie:
   - **Project URL** (ex: `https://xxxx.supabase.co`)
   - **`anon` (public) key** (começa com `eyJ...`)

### 3.3 Configurar Schema do Banco

1. No Supabase, vá para **SQL Editor**
2. Clique em "New Query"
3. Cole o conteúdo de `../backend/physioflow_schema.sql`
4. Clique em "Run"
5. Aguarde a execução

### 3.4 Criar Variáveis de Ambiente

```bash
cp .env.example .env.local
```

Edite `.env.local`:

```
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua_chave_anonima
```

## 4️⃣ Executar em Desenvolvimento

```bash
npm run dev
```

**Resultado esperado:**

```
  VITE v7.1.7  ready in 234 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

O navegador abrirá automaticamente em `http://localhost:5173`

## 5️⃣ Testar Autenticação

### Criar Usuário de Teste

1. Na página de login, clique em **"Registrar"**
2. Preencha:
   - **Nome Completo:** Seu Nome
   - **Email:** seu@email.com
   - **Senha:** senha123
3. Clique em **"Criar Conta"**

### Fazer Login

1. Volte para **"Fazer Login"**
2. Use as credenciais criadas
3. Clique em **"Entrar"**

**Sucesso:** Você será redirecionado para o Dashboard! 🎉

## 6️⃣ Estrutura de Pastas

```
physioflow-web-dashboard/
├── src/
│   ├── pages/
│   │   ├── Login.tsx           # Tela de autenticação
│   │   ├── Dashboard.tsx       # Dashboard principal
│   │   ├── Exercises.tsx       # Biblioteca de exercícios
│   │   ├── PatientDetail.tsx   # Detalhes do paciente
│   │   └── NotFound.tsx        # Página 404
│   ├── components/
│   │   ├── ui/                 # shadcn/ui components
│   │   ├── DashboardLayout.tsx # Layout com sidebar
│   │   └── ErrorBoundary.tsx   # Error handling
│   ├── lib/
│   │   └── supabaseClient.ts   # Cliente Supabase
│   ├── contexts/
│   │   └── ThemeContext.tsx    # Tema (dark/light)
│   ├── hooks/
│   │   └── useMobile.tsx       # Hook responsivo
│   ├── App.tsx                 # Componente raiz
│   ├── main.tsx                # Entry point
│   └── index.css               # Estilos globais
├── index.html
├── vite.config.ts
├── tsconfig.json
├── package.json
├── .env.example
├── README.md
└── LICENSE
```

## 7️⃣ Comandos Úteis

### Desenvolvimento

```bash
npm run dev       # Inicia servidor dev com hot reload
npm run preview   # Preview do build de produção
```

### Build

```bash
npm run build     # Build para produção
npm run check     # Type checking
npm run format    # Formata código
npm run lint      # Lint com ESLint
```

### Electron (Desktop)

```bash
npm run electron       # Executa app Electron
npm run electron-dev   # Dev com Electron + Vite
npm run electron-build # Build .exe
```

## 8️⃣ Troubleshooting

### ❌ "Cannot find module '@supabase/supabase-js'"

**Solução:**

```bash
npm install @supabase/supabase-js
npm run dev
```

### ❌ "VITE_SUPABASE_URL is not defined"

**Solução:**

1. Verifique se `.env.local` existe
2. Verifique se as variáveis estão corretas
3. Reinicie o servidor dev

```bash
npm run dev
```

### ❌ "Error: Email not confirmed"

**Solução:** No Supabase:

1. Vá para **Authentication** → **Providers** → **Email**
2. Desabilite **"Confirm email"**
3. Clique em **Save**

### ❌ "Port 5173 already in use"

**Solução:**

```bash
npm run dev -- --port 5174
```

### ❌ Hot reload não funciona

**Solução:**

```bash
# Pare o servidor (Ctrl+C)
npm run dev
```

### ❌ Build falha

**Solução:**

```bash
npm run check   # Verifique erros TypeScript
npm run build   # Tente novamente
```

## 9️⃣ Próximos Passos

### 1. Explorar o Dashboard

- ✅ Criar pacientes
- ✅ Adicionar exercícios
- ✅ Criar rotinas
- ✅ Visualizar logs de dor

### 2. Customizar Design

Edite `src/index.css` para mudar cores:

```css
:root {
  --primary: #0D9488;  /* Teal */
  --bg-dark: #0F172A;  /* Fundo */
  /* ... mais cores */
}
```

### 3. Adicionar Novos Componentes

Use shadcn/ui:

```bash
npx shadcn-ui@latest add button
npx shadcn-ui@latest add card
```

### 4. Deploy

#### Vercel (Recomendado)

```bash
npm install -g vercel
vercel
```

#### Netlify

```bash
npm run build
# Arraste pasta 'dist' para app.netlify.com
```

#### Servidor Próprio

```bash
npm run build
# Copie 'dist' para seu servidor
```

### 5. Criar Desktop App (Electron)

```bash
npm run electron-build
# Instalador .exe em 'release/'
```

## 🔟 Recursos Úteis

- 📚 [React Docs](https://react.dev)
- 🎨 [Tailwind CSS](https://tailwindcss.com)
- 🗄️ [Supabase Docs](https://supabase.com/docs)
- 🧩 [shadcn/ui](https://ui.shadcn.com)
- ⚡ [Vite Docs](https://vitejs.dev)
- 🖥️ [Electron Docs](https://www.electronjs.org/docs)

## ❓ Precisa de Ajuda?

1. Verifique o [README.md](README.md)
2. Procure por issues no GitHub
3. Crie uma nova issue com detalhes do problema
4. Contate o desenvolvedor

---

**Pronto para começar? Execute `npm run dev` e boa sorte! 🚀**
