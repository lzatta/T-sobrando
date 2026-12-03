-- Dívidas (tela do Miro): empréstimos e financiamentos fora do cartão e do boleto.
-- Valor total, quanto falta e data de quitação são calculados no app, nunca guardados.
create table public.debts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  nome text not null,
  tipo text not null check (tipo in ('emprestimo', 'financiamento_imovel', 'financiamento_carro', 'outro')),
  instituicao text not null check (instituicao in (
    'nubank', 'itau', 'bradesco', 'banco_do_brasil', 'caixa', 'santander',
    'inter', 'c6', 'btg', 'xp', 'picpay', 'mercado_pago', 'neon', 'outro'
  )),
  valor_parcela numeric(12, 2) not null check (valor_parcela > 0),
  total_parcelas smallint not null check (total_parcelas between 1 and 600),
  parcelas_pagas smallint not null default 0,
  primeira_parcela date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint debts_parcelas_pagas_validas check (parcelas_pagas between 0 and total_parcelas)
);

alter table public.debts enable row level security;

create policy "debts_select_own" on public.debts for select using ((select auth.uid()) = user_id);
create policy "debts_insert_own" on public.debts for insert with check ((select auth.uid()) = user_id);
create policy "debts_update_own" on public.debts for update using ((select auth.uid()) = user_id);
create policy "debts_delete_own" on public.debts for delete using ((select auth.uid()) = user_id);

create trigger set_debts_updated_at
  before update on public.debts
  for each row
  execute function public.handle_updated_at();

create index debts_user_id_idx on public.debts (user_id);

-- "Paguei a parcela": marca a parcela e lança a despesa juntos, para o saldo e a
-- dívida caírem ao mesmo tempo. Roda com as permissões de quem chama (RLS vale).
create or replace function public.pagar_parcela_divida(divida_id uuid)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  divida public.debts;
  categoria_da_divida uuid;
begin
  select * into divida from public.debts where id = divida_id for update;
  if divida.id is null then
    raise exception 'Dívida não encontrada';
  end if;
  if divida.parcelas_pagas >= divida.total_parcelas then
    raise exception 'Essa dívida já está quitada';
  end if;

  select id into categoria_da_divida
  from public.categories
  where user_id = divida.user_id
    and tipo = 'despesa'
    and nome = case divida.tipo
      when 'emprestimo' then 'Empréstimos'
      when 'financiamento_imovel' then 'Financiamento do imóvel'
      when 'financiamento_carro' then 'Financiamento do carro'
      else 'Outros'
    end
  limit 1;

  update public.debts set parcelas_pagas = parcelas_pagas + 1 where id = divida.id;

  insert into public.transactions (user_id, instituicao, category_id, tipo, valor, descricao, data, forma_pagamento)
  values (
    divida.user_id,
    divida.instituicao,
    categoria_da_divida,
    'despesa',
    divida.valor_parcela,
    divida.nome || ' (parcela ' || (divida.parcelas_pagas + 1) || ' de ' || divida.total_parcelas || ')',
    (now() at time zone 'America/Sao_Paulo')::date,
    'debito'
  );
end;
$$;
