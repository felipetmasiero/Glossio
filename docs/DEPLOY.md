# Deploy — Glossio em produção

Guia passo a passo para colocar o Glossio no ar: frontend na Vercel, backend no Render e Postgres na Neon.

Como Vercel e Render não sabem a URL um do outro antes de existirem, o deploy acontece em **duas passadas**: primeiro o backend (para ter uma URL), depois o frontend apontando para ela, e por fim uma volta ao backend para liberar o CORS para a URL real do frontend.

## Pré-requisitos

- Repositório no GitHub com este código já enviado (`git push`).
- Conta na [Vercel](https://vercel.com) (login com GitHub é o mais simples).
- Conta no [Render](https://render.com) (login com GitHub também).
- Conta na [Neon](https://neon.tech) (plano free).

## Passo 0 — Postgres na Neon

O banco não fica no Render: o Postgres free de lá expira em 30 dias e, quando expirou, derrubou o cadastro sem que o serviço parecesse fora do ar (os comentários em [`render.yaml`](../render.yaml) contam o caso). O free da Neon não expira.

1. No console da Neon, crie um projeto numa região **US West**, perto do serviço do Render em Oregon.
2. Copie a connection string **direta**, sem pooling (o host não pode conter `-pooler`): o backend é um único processo Node de vida longa e o `prisma migrate deploy` do start não roda migrations pelo pooler.
3. Guarde essa string para o Passo 1. Ela é uma credencial: não a coloque em arquivo versionado.

## Passo 1 — Backend no Render

O arquivo [`render.yaml`](../render.yaml) na raiz do repositório descreve o web service. Usar o Blueprint é o caminho mais rápido:

1. No dashboard do Render, **New > Blueprint**.
2. Conecte o repositório GitHub do Glossio.
3. Render lê `render.yaml` e propõe criar `glossio-backend` — Web Service Node, com `rootDir: backend`. Nenhum banco é criado no Render.
4. Antes de confirmar, Render vai pedir os valores marcados como `sync: false` no blueprint:
   - `DATABASE_URL`: a connection string direta da Neon do Passo 0.
   - `CORS_ORIGIN`: deixe `http://localhost:5173` por enquanto — **você volta aqui no Passo 3** para trocar pela URL real da Vercel.
5. Confirme. Render vai:
   - Rodar `npm install && npx prisma generate` (build).
   - Rodar `npx prisma migrate deploy && npm start` (start) — isso aplica todas as migrations existentes no banco da Neon. Se o banco estiver inacessível, o deploy falha e o Render continua servindo o processo antigo; confira o log do deploy.
6. Quando o serviço subir, copie a URL pública (algo como `https://glossio-backend.onrender.com`).
7. Valide que subiu corretamente:
   ```bash
   curl https://glossio-backend.onrender.com/health
   curl https://glossio-backend.onrender.com/ready
   ```
   Ambos devem responder `200` com um JSON de status.

> **Nota sobre o plano free do Render**: web services free "dormem" após 15 minutos sem tráfego e levam ~30-50s para acordar na primeira requisição depois disso. Isso é esperado e não é um bug. O frontend já lida com isso: login e cadastro esperam até 60 s e mostram "Acordando o servidor…" (ver `docs/ARCHITECTURE.md`). Considere um plano pago se a latência de "acordar" for um problema.

## Passo 2 — Frontend na Vercel

1. No dashboard da Vercel, **Add New > Project**.
2. Conecte o mesmo repositório GitHub.
3. Vercel detecta Vite automaticamente; o [`vercel.json`](../vercel.json) na raiz já define `buildCommand`/`outputDirectory`/rewrites/headers explicitamente, então não precisa mexer nos campos de build na UI.
4. Em **Environment Variables**, adicione:
   | Nome | Valor |
   |---|---|
   | `VITE_API_URL` | `https://glossio-backend.onrender.com/api` (a URL do Passo 1, **com** `/api` no final) |
5. Deploy. Quando terminar, Vercel te dá uma URL (`https://glossio-<algo>.vercel.app` ou o nome do projeto).

## Passo 3 — Fechar o CORS (volta ao Render)

Agora que a URL da Vercel existe:

1. No Render, abra o serviço `glossio-backend` → **Environment**.
2. Edite `CORS_ORIGIN` para a URL real da Vercel, por exemplo:
   ```
   CORS_ORIGIN=https://glossio-abc123.vercel.app
   ```
   (Se depois adicionar um domínio próprio, é só colocar os dois separados por vírgula: `CORS_ORIGIN=https://glossio-abc123.vercel.app,https://glossio.com` — o código já suporta lista.)
3. Salvar reinicia o serviço automaticamente.

## Passo 4 — Conferir a CSP do frontend

O `vercel.json` já vem com a Content-Security-Policy completa, e o `connect-src` já libera o backend em produção (`https://glossio-backend.onrender.com`). Só é preciso mexer se o backend tiver outra URL (outro nome de serviço no Render ou um domínio próprio):

1. Abra `vercel.json` neste repositório.
2. No `connect-src`, troque `https://glossio-backend.onrender.com` pela URL do Passo 1.
3. Commit + push — a Vercel re-deploya automaticamente a cada push no branch conectado.

Sem isso, o navegador bloqueia toda chamada `fetch` para a API.

## Passo 5 — Validar tudo

Siga o [`docs/PRODUCTION_CHECKLIST.md`](./PRODUCTION_CHECKLIST.md) na íntegra. Resumo rápido:

```bash
# Lighthouse contra a URL real da Vercel
npx lighthouse https://glossio-abc123.vercel.app --preset=desktop --only-categories=performance,accessibility,best-practices

# Playwright contra a URL real (cria contas de teste reais - ver aviso no arquivo)
PLAYWRIGHT_BASE_URL=https://glossio-abc123.vercel.app npx playwright test
```

## HTTPS

Automático nos dois lados — Vercel e Render emitem/renovam certificados TLS (Let's Encrypt) para seus domínios `*.vercel.app`/`*.onrender.com` sem nenhuma configuração. Se um domínio próprio for adicionado depois, ambas as plataformas emitem o certificado automaticamente assim que o DNS aponta corretamente (nenhum passo manual de certificado é necessário).

## Domínio próprio (quando decidir usar um)

Esta sprint ficou com subdomínios de plataforma (`*.vercel.app` / `*.onrender.com`) por decisão explícita. Quando houver um domínio:

1. **Frontend**: Vercel → projeto → **Settings > Domains** → adicionar o domínio. Vercel mostra os registros DNS exatos (normalmente um `CNAME` para `cname.vercel-dns.com` ou registros `A`/`AAAA` se for o domínio raiz).
2. **Backend** (se quiser um subdomínio tipo `api.seudominio.com`): Render → serviço → **Settings > Custom Domains**, mesmo princípio (`CNAME` apontando para o hostname que o Render fornece).
3. Depois de propagado, repita o Passo 3 (CORS) e o Passo 4 (CSP) trocando as URLs de plataforma pelas do domínio novo.

## Monitoramento (UptimeRobot)

1. Crie uma conta gratuita em [uptimerobot.com](https://uptimerobot.com).
2. **Add New Monitor** → HTTP(s) → URL: `https://glossio-backend.onrender.com/health`, intervalo de 5 minutos.
3. Repita para o frontend: URL da Vercel, path `/`.
4. Configure um contato de alerta (e-mail é suficiente para começar).

> No plano free do Render, um ping a cada 5 minutos no `/health` também mantém o serviço "acordado" e evita o cold start de 30-50s mencionado no Passo 1. **Esse monitor não está ativo hoje:** em 10/12/2026, uma requisição a `/health` em produção levou 46 s para responder, o tempo de um serviço acordando. Até ele ser criado, o cold start acontece e o frontend lida com ele (espera de até 60 s e aviso "Acordando o servidor…", ver `docs/ARCHITECTURE.md`).

## Sentry

O frontend já tem integração opcional com Sentry, sem dependência npm: em produção, se `VITE_SENTRY_DSN` estiver definida na Vercel, `src/utils/errorTracking/sentryClient.js` carrega o SDK do CDN e os erros passam a ser enviados (ver `docs/OBSERVABILITY.md`). Sem a variável, nada é carregado. O backend não tem Sentry.
