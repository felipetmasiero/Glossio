# Backup e Restore — PostgreSQL (Neon)

O banco de produção roda na Neon, não no Render: o Postgres free do Render expira em 30 dias e já derrubou o cadastro uma vez (ver comentários em `render.yaml`). O plano free da Neon não expira.

## Restauração na própria Neon

A Neon guarda um histórico do banco que permite restaurar para um momento anterior (pelo console, em **Restore**/**Branches**). O tamanho dessa janela depende do plano e pode mudar: confira no console do projeto. Essa janela é curta para servir de backup de longo prazo, então mantenha também o backup manual abaixo.

## Backup manual (`pg_dump`)

Garante uma cópia fora da Neon, que sobrevive a um incidente na própria plataforma.

1. No console da Neon, abra o projeto → **Connect** e copie a connection string **direta** (sem `-pooler` no host).
2. Rode localmente (precisa do `pg_dump` com versão igual ou maior que a do Postgres do projeto na Neon):
   ```bash
   pg_dump "postgresql://usuario:senha@host/banco?sslmode=require" \
     --format=custom \
     --file="glossio-backup-$(date +%Y%m%d-%H%M%S).dump"
   ```
3. Guarde o arquivo `.dump` em um lugar durável (um bucket S3/similar, ou ao menos fora da própria máquina) — o objetivo é sobreviver a um incidente que afete tanto a Neon quanto a sua máquina local.

Um cron/agendador (GitHub Actions com um secret da connection string, por exemplo) pode automatizar esse passo com uma frequência definida.

## Restore

**Restaurar por cima de um banco que já tem dados apaga o que estiver lá primeiro** - confirme que é realmente isso que você quer antes de rodar.

```bash
pg_restore \
  --dbname="postgresql://usuario:senha@host/banco?sslmode=require" \
  --clean --if-exists \
  glossio-backup-20260803-120000.dump
```

- `--clean --if-exists`: dropa as tabelas existentes antes de recriá-las a partir do backup (evita conflitos de "já existe"), sem falhar se algo não existir ainda.
- Depois de restaurar, rode `npx prisma migrate deploy` (dentro de `backend/`) para garantir que o schema do banco restaurado está alinhado com as migrations mais recentes do código em produção — um backup mais antigo pode não ter uma migration que já foi aplicada depois.

## Testando o processo

Um backup nunca testado não é um backup confiável. Periodicamente:

1. Rode um `pg_dump` como acima.
2. Restaure em um banco Postgres **local** (não em produção) - `createdb glossio_restore_test && pg_restore --dbname=glossio_restore_test ...`.
3. Confirme que os dados batem com o esperado (`psql glossio_restore_test -c "SELECT count(*) FROM \"User\";"`, por exemplo).

Isso garante que, no dia que um restore for realmente necessário, o processo documentado aqui de fato funciona.
