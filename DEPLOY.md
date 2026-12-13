# Guia de Deploy — DNA do Amor

Plataforma SaaS completa rodando em **Supabase** (banco + auth) + **Vercel** (hospedagem) + **Groq** (IA gratuita).

Tempo estimado: **20 a 30 minutos**.

---

## Visão geral

```
GitHub ──► Vercel (Next.js)
              │
              ├── Supabase  (PostgreSQL + Auth)
              └── Groq API  (IA gratuita — llama-3.3-70b)
```

---

## Passo 1 — Supabase (banco de dados + autenticação)

### 1.1 Criar o projeto

1. Acesse **[supabase.com](https://supabase.com)** → clique em **Start your project**
2. Faça login com GitHub
3. Clique em **New project**
4. Preencha:
   - **Name:** `dna-do-amor`
   - **Database Password:** crie uma senha forte e **guarde** — você precisará dela depois
   - **Region:** South America (São Paulo) — mais próximo dos usuários brasileiros
5. Clique em **Create new project** e aguarde ~2 minutos

### 1.2 Configurar o banco de dados

1. No painel do Supabase, clique em **SQL Editor** (ícone de banco no menu lateral)
2. Clique em **New query**
3. Abra o arquivo `supabase-schema.sql` na raiz do projeto
4. Copie todo o conteúdo e cole no editor do Supabase
5. Clique em **Run** (ícone ▶ ou Ctrl+Enter)
6. Aguarde a mensagem **"Success. No rows returned"**

> ✅ Isso cria as 8 tabelas, os 4 planos iniciais, as políticas de segurança (RLS) e os triggers automáticos.

### 1.3 Configurar autenticação

1. No menu lateral, vá em **Authentication → Providers**
2. Certifique-se que **Email** está habilitado (já vem por padrão)
3. Em **Authentication → URL Configuration**, configure:
   - **Site URL:** `http://localhost:3000` (mude depois do deploy no Vercel)
   - **Redirect URLs:** adicione `http://localhost:3000/auth/callback`

### 1.4 Copiar as credenciais

1. Vá em **Project Settings → API** (ícone de engrenagem no menu)
2. Copie os três valores:

```
Project URL          → NEXT_PUBLIC_SUPABASE_URL
anon public          → NEXT_PUBLIC_SUPABASE_ANON_KEY
service_role secret  → SUPABASE_SERVICE_ROLE_KEY
```

> ⚠️ A `service_role` key tem acesso total ao banco. Nunca exponha no frontend.

---

## Passo 2 — Groq (IA gratuita)

1. Acesse **[console.groq.com](https://console.groq.com)** → crie conta gratuita
2. Vá em **API Keys → Create API Key**
3. Dê um nome: `dna-do-amor`
4. Copie a chave (formato: `gsk_...`)

> O plano gratuito do Groq inclui **14.400 requisições/dia** com o modelo `llama-3.3-70b-versatile`. Mais do que suficiente para começar.

---

## Passo 3 — Testar localmente

### 3.1 Preencher o .env.local

Abra o arquivo `.env.local` na raiz do projeto e preencha com os valores reais:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

GROQ_API_KEY=gsk_...

ADMIN_EMAIL=seu@email.com
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 3.2 Instalar dependências e rodar

```bash
cd /Users/jefitlopes/Developer/dna-do-amor
npm install
npm run dev
```

Acesse **[http://localhost:3000](http://localhost:3000)**

### 3.3 Criar o primeiro usuário admin

1. Acesse `/auth/registro` e crie sua conta com o email do `ADMIN_EMAIL`
2. Confirme o email (Supabase envia um link)
3. Volte ao **SQL Editor** do Supabase e rode:

```sql
UPDATE profiles
SET role = 'admin'
WHERE email = 'seu@email.com';
```

4. Acesse `/auth/login` → você será redirecionado para `/admin`

### 3.4 Testar o fluxo completo

```
1. /admin               → Painel administrativo ✓
2. /auth/registro       → Criar conta de celebrante de teste ✓
3. /painel              → Painel do celebrante ✓
4. /painel/casais/novo  → Cadastrar casal de teste ✓
5. /jornada/[token]     → Abrir link do casal e responder ✓
6. /painel/casais/[id]/analise → Gerar análise DNA ✓
7. /jornada/[token]/resultado  → Ver slideshow ✓
```

---

## Passo 4 — Deploy na Vercel

### 4.1 Criar conta e importar repositório

1. Acesse **[vercel.com](https://vercel.com)** → **Sign up with GitHub**
2. Clique em **Add New → Project**
3. Encontre o repositório `dna-do-amor` e clique em **Import**
4. Em **Framework Preset**, confirme que está **Next.js**
5. **Não clique em Deploy ainda** — precisa configurar as variáveis antes

### 4.2 Configurar variáveis de ambiente

Na tela de importação, expanda **Environment Variables** e adicione uma a uma:

| Variável | Valor |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do Supabase Project |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave anon public |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave service_role |
| `GROQ_API_KEY` | Chave do Groq (gsk_...) |
| `NEXT_PUBLIC_SITE_URL` | Deixe em branco por enquanto* |
| `ADMIN_EMAIL` | Seu email de admin |

> *Vamos preencher o `NEXT_PUBLIC_SITE_URL` depois do primeiro deploy quando soubermos a URL.

### 4.3 Primeiro deploy

1. Clique em **Deploy**
2. Aguarde ~3 minutos (o Vercel instala dependências e faz o build)
3. Quando aparecer **"Congratulations!"**, copie a URL gerada:
   - Exemplo: `https://dna-do-amor.vercel.app`

### 4.4 Atualizar NEXT_PUBLIC_SITE_URL

1. No painel da Vercel, vá em **Settings → Environment Variables**
2. Encontre `NEXT_PUBLIC_SITE_URL` e edite para a URL real:
   ```
   https://dna-do-amor.vercel.app
   ```
3. Vá em **Deployments** → clique nos 3 pontos do último deploy → **Redeploy**

### 4.5 Atualizar URLs no Supabase

1. Volte ao Supabase → **Authentication → URL Configuration**
2. Atualize:
   - **Site URL:** `https://dna-do-amor.vercel.app`
   - **Redirect URLs:** adicione `https://dna-do-amor.vercel.app/auth/callback`
3. Clique em **Save**

---

## Passo 5 — Configurar admin em produção

1. Acesse `https://dna-do-amor.vercel.app/auth/registro`
2. Crie sua conta com o email do `ADMIN_EMAIL`
3. Confirme o email
4. No Supabase SQL Editor, rode:

```sql
UPDATE profiles
SET role = 'admin'
WHERE email = 'seu@email.com';
```

5. Acesse `/auth/login` → redirecionado para `/admin` ✓

---

## Passo 6 — Domínio personalizado (opcional)

Se tiver um domínio (ex: `plataforma.dnodoamor.com.br`):

1. No Vercel → **Settings → Domains → Add**
2. Digite o domínio
3. Vercel mostra os registros DNS para configurar no seu provedor (ex: Registro.br, GoDaddy)
4. Após propagar (até 24h), atualize também no Supabase e no `NEXT_PUBLIC_SITE_URL`

---

## Checklist final

Antes de liberar para os primeiros celebrantes:

- [ ] Schema SQL rodou sem erros no Supabase
- [ ] `.env.local` preenchido com valores reais
- [ ] `npm run dev` funciona localmente sem erros
- [ ] Usuário admin criado e acessando `/admin`
- [ ] Deploy na Vercel com status ✅
- [ ] `NEXT_PUBLIC_SITE_URL` atualizado para a URL real
- [ ] URLs de redirecionamento atualizadas no Supabase
- [ ] Fluxo completo testado em produção:
  - [ ] Celebrante se cadastra → `/auth/registro`
  - [ ] Admin ativa conta manualmente (SQL ou painel)
  - [ ] Celebrante cadastra casal → `/painel/casais/novo`
  - [ ] Noivos respondem jornada → `/jornada/[token]`
  - [ ] Celebrante gera análise DNA → `/painel/casais/[id]/analise`
  - [ ] Noivos leem o resultado → `/jornada/[token]/resultado`

---

## Solução de problemas

### "Invalid API key" no login
- Verifique se `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` estão corretos no Vercel
- Confirme que não há espaços extras nas variáveis

### Usuário redirecionado para `/painel` em vez de `/admin`
- O perfil ainda está com `role = 'celebrante'`
- Rode o SQL de promoção para admin novamente
- Faça logout e login de novo

### "Groq API error 401"
- A `GROQ_API_KEY` está incorreta ou expirou
- Gere uma nova chave em console.groq.com
- Sem a chave, o sistema usa o template automático (funciona, mas sem IA)

### Email de confirmação não chega
- Verifique a pasta de spam
- No Supabase → Authentication → Users: confirme o email manualmente clicando em **Confirm user**

### Build da Vercel falha com erro de TypeScript
- Rode `npm run build` localmente primeiro para ver o erro
- O erro mais comum é variável de ambiente ausente: adicione no Vercel e faça redeploy

### Formulário da jornada dá erro 404
- O token é inválido ou o casal não existe no banco
- Verifique se o casal foi criado corretamente no painel do celebrante

---

## Atualizar a plataforma no futuro

Para aplicar novas versões em produção:

```bash
# 1. Faça as alterações no código
# 2. Commit e push para o GitHub
git add .
git commit -m "feat: descrição da mudança"
git push origin main

# O Vercel detecta o push e faz o deploy automaticamente em ~2 minutos
```

Para alterações no banco de dados:
1. Escreva o SQL de migração (apenas o que mudou, não o schema inteiro)
2. Rode no SQL Editor do Supabase em produção

---

## Resumo das URLs importantes

| Serviço | URL |
|---|---|
| Supabase | supabase.com/dashboard |
| Groq | console.groq.com |
| Vercel | vercel.com/dashboard |
| Repositório | github.com/jefitlopes/dna-do-amor |
| Plataforma (produção) | https://dna-do-amor.vercel.app |
| Admin | https://dna-do-amor.vercel.app/admin |
| Login | https://dna-do-amor.vercel.app/auth/login |
