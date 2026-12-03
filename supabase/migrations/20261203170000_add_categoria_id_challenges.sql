-- O desafio financeiro guarda a própria categoria. Antes ele lia a categoria
-- pelo habit_pair, e "Recalcular perfil" apaga e recria os pares: o desafio
-- ativo perdia o vínculo e passava a mostrar "nenhum gasto" para sempre.
alter table public.challenges
  add column categoria_id uuid references public.categories (id) on delete set null;

update public.challenges c
set categoria_id = h.categoria_id
from public.habit_pairs h
where h.id = c.habito_par_id and c.origem = 'financeira';
