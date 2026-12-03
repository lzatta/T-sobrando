-- Sprint 5: cartão de crédito com fatura e forma de pagamento na transação.
-- A fatura não é guardada: é a soma das compras do cartão com o mesmo vencimento.
create table public.cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  nome text not null,
  instituicao text not null check (instituicao in (
    'nubank', 'itau', 'bradesco', 'banco_do_brasil', 'caixa', 'santander',
    'inter', 'c6', 'btg', 'xp', 'picpay', 'mercado_pago', 'neon', 'outro'
  )),
  dia_fechamento smallint not null check (dia_fechamento between 1 and 31),
  dia_vencimento smallint not null check (dia_vencimento between 1 and 31),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.cards enable row level security;

create policy "cards_select_own" on public.cards for select using ((select auth.uid()) = user_id);
create policy "cards_insert_own" on public.cards for insert with check ((select auth.uid()) = user_id);
create policy "cards_update_own" on public.cards for update using ((select auth.uid()) = user_id);
create policy "cards_delete_own" on public.cards for delete using ((select auth.uid()) = user_id);

create trigger set_cards_updated_at
  before update on public.cards
  for each row
  execute function public.handle_updated_at();

create index cards_user_id_idx on public.cards (user_id);

-- forma_pagamento nula = sai do saldo na hora (receitas e transações antigas).
-- vencimento: fatura do cartão ou vencimento do boleto.
-- paga_em: só para crédito, preenchido quando a fatura é paga.
-- compra_id agrupa as parcelas de uma mesma compra.
alter table public.transactions
  add column forma_pagamento text check (forma_pagamento in ('pix', 'debito', 'dinheiro', 'boleto', 'credito')),
  add column card_id uuid references public.cards (id) on delete restrict,
  add column vencimento date,
  add column paga_em date,
  add column compra_id uuid,
  add column parcela smallint,
  add column total_parcelas smallint,
  add constraint transactions_credito_tem_cartao check ((coalesce(forma_pagamento, '') = 'credito') = (card_id is not null)),
  add constraint transactions_parcela_valida check (parcela is null or (parcela >= 1 and parcela <= total_parcelas));

create index transactions_card_id_idx on public.transactions (card_id);
create index transactions_compra_id_idx on public.transactions (compra_id);
