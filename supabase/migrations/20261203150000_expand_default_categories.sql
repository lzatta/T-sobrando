-- Categorias padrão específicas no lugar das genéricas (Alimentação,
-- Transporte, Moradia, Lazer, Saúde). Categoria genérica deixava a IA e o
-- desafio financeiro sem saber qual gasto era de fato (ex.: "Transporte"
-- misturava combustível, mecânica e Uber).

create or replace function public.categorias_padrao()
returns table (nome text, tipo text)
language sql
immutable
set search_path = public
as $$
  values
    ('Salário', 'receita'), ('Freelance', 'receita'), ('13º e férias', 'receita'),
    ('Rendimentos', 'receita'), ('Vendas', 'receita'), ('Reembolso', 'receita'),
    ('Outras receitas', 'receita'),

    ('Aluguel', 'despesa'), ('Condomínio', 'despesa'), ('Financiamento do imóvel', 'despesa'),
    ('IPTU', 'despesa'), ('Energia', 'despesa'), ('Água', 'despesa'), ('Gás', 'despesa'),
    ('Internet', 'despesa'), ('Reparos na casa', 'despesa'), ('Móveis e decoração', 'despesa'),
    ('Diarista', 'despesa'),

    ('Plano de celular', 'despesa'), ('Streaming e assinaturas', 'despesa'),

    ('Mercado', 'despesa'), ('Restaurante', 'despesa'), ('Delivery (iFood e outros)', 'despesa'),
    ('Lanches e padaria', 'despesa'),

    ('Combustível', 'despesa'), ('Mecânica e reparos', 'despesa'), ('Revisão do carro', 'despesa'),
    ('Pneus', 'despesa'), ('Seguro do carro', 'despesa'), ('IPVA e licenciamento', 'despesa'),
    ('Financiamento do carro', 'despesa'), ('Estacionamento', 'despesa'), ('Pedágio', 'despesa'),
    ('Lavagem do carro', 'despesa'),
    ('Transporte por app (Uber, 99)', 'despesa'), ('Transporte público', 'despesa'),

    ('Farmácia', 'despesa'), ('Plano de saúde', 'despesa'), ('Consultas', 'despesa'),
    ('Exames', 'despesa'), ('Dentista', 'despesa'), ('Academia', 'despesa'),

    ('Bares e baladas', 'despesa'), ('Festas e eventos', 'despesa'), ('Cinema e teatro', 'despesa'),
    ('Shows', 'despesa'), ('Viagens', 'despesa'), ('Jogos', 'despesa'),

    ('Roupas e calçados', 'despesa'), ('Salão e barbearia', 'despesa'), ('Cosméticos', 'despesa'),
    ('Presentes', 'despesa'), ('Pet shop e veterinário', 'despesa'), ('Eletrônicos', 'despesa'),

    ('Escola e faculdade', 'despesa'), ('Cursos', 'despesa'), ('Livros', 'despesa'),

    ('Empréstimos', 'despesa'), ('Juros e multas', 'despesa'), ('Tarifas bancárias', 'despesa'),
    ('Impostos', 'despesa'), ('Doações', 'despesa'),

    ('Outros', 'despesa')
$$;

revoke execute on function public.categorias_padrao() from public, anon, authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id)
  values (new.id);

  insert into public.categories (user_id, nome, tipo)
  select new.id, padrao.nome, padrao.tipo from public.categorias_padrao() as padrao;

  return new;
end;
$$;

-- contas que já existem ganham as categorias novas que ainda não têm
insert into public.categories (user_id, nome, tipo)
select usuarios.user_id, padrao.nome, padrao.tipo
from (select id as user_id from public.profiles) as usuarios
cross join public.categorias_padrao() as padrao
where not exists (
  select 1 from public.categories existente
  where existente.user_id = usuarios.user_id and existente.nome = padrao.nome and existente.tipo = padrao.tipo
);

-- genéricas saem só onde não estão em uso: apagar uma em uso deixaria os
-- lançamentos sem categoria e o hábito ligado a ela viraria comportamental
delete from public.categories c
where c.nome in ('Alimentação', 'Transporte', 'Moradia', 'Lazer', 'Saúde')
  and not exists (select 1 from public.transactions t where t.category_id = c.id)
  and not exists (select 1 from public.habit_pairs h where h.categoria_id = c.id);
