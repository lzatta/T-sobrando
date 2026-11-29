-- Liga o habito_ruim (gerado pela IA) a uma categoria real do usuário, pra
-- permitir que o desafio financeiro (resto da Fase 2) calcule impacto em cima
-- de transações de verdade. A IA escolhe o nome entre as categorias reais do
-- usuário (ver calcular-perfil) — o id é resolvido em código, nunca pela IA.
alter table public.habit_pairs
  add column categoria_id uuid references public.categories (id) on delete set null;
