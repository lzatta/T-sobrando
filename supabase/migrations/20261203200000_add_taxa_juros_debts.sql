-- Taxa de juros ao mês do contrato (opcional): usada no simulador de quitação.
-- Guardada em percentual, ex.: 1.99 = 1,99% ao mês.
alter table public.debts
  add column taxa_juros_mensal numeric(6, 3) check (taxa_juros_mensal is null or (taxa_juros_mensal >= 0 and taxa_juros_mensal <= 30));
