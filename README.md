# PhysioFlow - Web Dashboard

Dashboard administrativo para fisioterapeutas gerenciarem pacientes, exercícios e rotinas de reabilitação.

## 🎯 Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 7
- **Styling:** Tailwind CSS 4
- **UI Components:** shadcn/ui + Radix UI
- **Backend:** Supabase (PostgreSQL + Auth)
- **Icons:** Lucide React
- **State Management:** React Context + Hooks
- **Routing:** Wouter

## 🚀 Quick Start

### 1. Clonar e Instalar

```bash
git clone https://github.com/seu-usuario/physioflow-web-dashboard.git
cd physioflow-web-dashboard
npm install
```

### 2. Configurar Variáveis de Ambiente

```bash
cp .env.example .env.local
```

Edite `.env.local` com suas credenciais Supabase:

```
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua_chave_anonima
```

### 3. Executar em Desenvolvimento

```bash
npm run dev
```

O app abrirá em `http://localhost:5173`

### 4. Build para Produção

```bash
npm run build
```

Os arquivos compilados estarão em `dist/`

## 📁 Estrutura do Projeto

```
physioflow-web-dashboard/
├── src/
│   ├── pages/              # Páginas (Login, Dashboard, etc)
│   ├── components/         # Componentes reutilizáveis
│   │   └── ui/            # shadcn/ui components
│   ├── lib/               # Utilitários e helpers
│   │   └── supabaseClient.ts
│   ├── contexts/          # React Context
│   ├── hooks/             # Custom hooks
│   ├── App.tsx            # Componente raiz
│   ├── main.tsx           # Entry point
│   └── index.css          # Estilos globais
├── public/                # Assets estáticos
├── index.html             # HTML principal
├── vite.config.ts         # Configuração Vite
├── tsconfig.json          # TypeScript config
├── tailwind.config.js     # Tailwind config
├── package.json
└── README.md
```

## 🔑 Funcionalidades

### Autenticação
- ✅ Login com email/senha
- ✅ Sign up para novos usuários
- ✅ Persistência de sessão
- ✅ Logout

### Dashboard
- ✅ Estatísticas de pacientes
- ✅ Alertas de dor elevada
- ✅ Lista de pacientes vinculados
- ✅ Modal de convite de paciente

### Biblioteca de Exercícios
- ✅ Listagem de exercícios públicos e privados
- ✅ Criar novo exercício
- ✅ Filtrar por categoria
- ✅ Integração com Supabase

### Gerenciamento de Rotinas
- ✅ Visualizar detalhes do paciente
- ✅ Criar rotinas personalizadas
- ✅ Selecionar exercícios
- ✅ Definir séries e repetições
- ✅ Salvar em JSONB no Supabase

## 🔐 Autenticação Supabase

O projeto usa Supabase Auth com Row Level Security (RLS):

- **Fisioterapeutas** podem gerenciar seus pacientes e rotinas
- **Pacientes** só acessam suas próprias rotinas e logs
- Políticas RLS garantem segurança dos dados

### Configurar Supabase

1. Crie um projeto em [supabase.com](https://supabase.com)
2. Execute o script SQL em `../backend/physioflow_schema.sql`
3. Copie as credenciais para `.env.local`

## 🎨 Design System

### Paleta de Cores (Medical Minimalism)

```
Primary: #0D9488 (Teal)
Dark: #0F172A
Card: #1E293B
Border: #334155
Text Light: #E2E8F0
Text Muted: #A1A5B0
Success: #10B981
Warning: #F59E0B
Danger: #EF4444
```

### Tipografia

- **Títulos:** Bold, 24-32px
- **Corpo:** Normal, 14-16px
- **Muted:** Cinza, 12-14px
- **Font:** Inter (Google Fonts)

## 🧪 Desenvolvimento

### Comandos Disponíveis

```bash
# Desenvolvimento
npm run dev          # Inicia servidor dev com hot reload

# Build
npm run build        # Build para produção
npm run preview      # Preview do build

# Qualidade
npm run check        # Type checking com TypeScript
npm run format       # Formata código com Prettier
npm run lint         # Lint com ESLint

# Electron (Desktop)
npm run electron     # Executa app Electron
npm run electron-dev # Dev com Electron + Vite
npm run electron-build # Build .exe
```

### Estrutura de Componentes

Todos os componentes estão em `src/components/`:

- **UI Components:** `src/components/ui/` (shadcn/ui)
- **Layout:** `src/components/DashboardLayout.tsx`
- **Reutilizáveis:** Componentes específicos do domínio

### Adicionando Novos Componentes shadcn/ui

```bash
# Exemplo: adicionar componente Button
npx shadcn-ui@latest add button
```

## 🚀 Deploy

### Vercel (Recomendado)

```bash
npm install -g vercel
vercel
```

### Netlify

```bash
npm run build
# Arraste a pasta 'dist' para app.netlify.com
```

### Servidor Próprio

```bash
npm run build
# Copie a pasta 'dist' para seu servidor
# Configure para servir index.html em todas as rotas (SPA)
```

## 🖥️ Electron (Desktop App)

Para criar um app desktop (.exe):

### 1. Instalar Dependências

```bash
npm install
```

### 2. Desenvolvimento com Electron

```bash
npm run electron-dev
```

### 3. Build .exe

```bash
npm run electron-build
```

O instalador será criado em `release/`

### Configuração Electron

Edite `electron-main.js` para customizar:
- Tamanho da janela
- Menu da aplicação
- Atalhos de teclado
- Comportamento de close

## 🐛 Troubleshooting

### "Cannot find module '@supabase/supabase-js'"

```bash
npm install @supabase/supabase-js
```

### Erro de CORS com Supabase

Verifique se a URL do seu projeto está correta em `.env.local`

### Hot reload não funciona

Reinicie o servidor dev:

```bash
npm run dev
```

### Build falha com erro de TypeScript

```bash
npm run check  # Verifique erros
npm run build  # Tente novamente
```

## 📚 Referências

- [React Docs](https://react.dev)
- [Vite Docs](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Supabase Docs](https://supabase.com/docs)
- [shadcn/ui](https://ui.shadcn.com)
- [Electron Docs](https://www.electronjs.org/docs)

## 📝 Checklist de Desenvolvimento

- [ ] Variáveis de ambiente configuradas
- [ ] Supabase schema criado
- [ ] Autenticação funcionando
- [ ] Dashboard carregando dados
- [ ] Criar rotinas funcionando
- [ ] Testes manuais concluídos
- [ ] Build sem erros
- [ ] Deploy testado

## 🤝 Contribuindo

1. Fork o repositório
2. Crie uma branch (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -m 'Add nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

## 📄 Licença

MIT License - veja LICENSE para detalhes

## 👨‍💻 Autor

Leonardo Medeiros - [@LeojayBeatz](https://github.com/LeojayBeatz)

---

**Desenvolvido com ❤️ para PhysioFlow**
