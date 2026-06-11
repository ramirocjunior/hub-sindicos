# Hub Síndicos — Guia de Configuração

## 1. Configurar Supabase

1. Acesse [supabase.com](https://supabase.com) e crie um novo projeto
2. No SQL Editor, execute todo o conteúdo de `supabase-schema.sql`
3. Copie as credenciais em **Project Settings → API**:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public key` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role key` → `SUPABASE_SERVICE_ROLE_KEY`

## 2. Criar conta de moderador

No Supabase Authentication → Users, clique em **Invite user** e crie o email/senha do moderador.

## 3. Configurar variáveis de ambiente

Edite `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
MODERATOR_EMAIL=moderador@clicksindicos.com.br
NEXT_PUBLIC_APP_URL=https://seu-app.vercel.app

# Opcional — para emails reais (Resend.com)
RESEND_API_KEY=re_xxxxxxxxx
```

## 4. Rodar localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`

## 5. Deploy no Vercel

1. Faça push do código para GitHub
2. Acesse [vercel.com](https://vercel.com) → **New Project** → importe o repositório
3. Em **Environment Variables**, adicione todas as variáveis do `.env.local`
4. Clique em **Deploy**

## 6. Configurar emails (opcional)

Para receber emails reais quando uma sala é solicitada:

1. Crie conta em [resend.com](https://resend.com)
2. Gere uma API key
3. Adicione `RESEND_API_KEY` nas variáveis de ambiente
4. Configure um domínio verificado no Resend e atualize o `from` em `/src/app/api/send-email/route.ts`

## Estrutura de rotas

| Rota | Acesso | Descrição |
|------|--------|-----------|
| `/` | Público | Landing page |
| `/agendar` | Público | Wizard de agendamento |
| `/login` | Público | Login do moderador |
| `/dashboard` | Moderador | Visão geral + gráficos |
| `/agendamentos` | Moderador | Gerenciar todos os pedidos |
| `/salas` | Moderador | CRUD de salas |
| `/relatorios` | Moderador | Relatórios e exportação CSV |
