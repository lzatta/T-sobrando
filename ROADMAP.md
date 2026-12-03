# ROADMAP.md

# Objetivo

Este documento define a ordem de desenvolvimento do Tá Sobrando.

Toda funcionalidade nova deve seguir esta sequência.

Não iniciar funcionalidades de uma fase futura antes da fase atual estar concluída.

---

# MVP

Objetivo:

Ter um aplicativo utilizável por um usuário real.

O usuário deve conseguir:

- criar conta;
- fazer a triagem;
- cadastrar receitas;
- cadastrar despesas;
- criar metas;
- acompanhar quanto sobrou;
- receber os primeiros insights.

Nada além disso.

---

# Sprint 1 — Fundação

Objetivo:

Criar a base do aplicativo.

Funcionalidades:

- Login
- Cadastro
- Recuperação de senha
- Onboarding
- Triagem comportamental
- Estrutura do banco
- Navegação
- Dashboard inicial

Status:

✅ Concluído (perfil_calculado da triagem adiado deliberadamente para a Sprint 4 — motor de recomendações; respostas já são coletadas e armazenadas)

---

# Sprint 2 — Controle Financeiro

Objetivo:

Permitir registrar e acompanhar a vida financeira.

Funcionalidades:

- Cadastro de receitas
- Cadastro de despesas
- Categorias
- Contas
- Patrimônio
- Dashboard funcional

Status:

✅ Concluído ("Contas" foi redesenhado para instituição direto na transação, sem cadastro de conta separado — decisão registrada em MAPEAMENTO_WIREFRAME_FINPATCH.md)

---

# Sprint 3 — Metas

Objetivo:

Dar propósito ao dinheiro.

Funcionalidades:

- Criar metas
- Prioridade das metas
- Progresso
- Tela de metas

Status:

✅ Concluído (inclui filtro por status — em andamento/concluída/vencida — e indicação visual de meta concluída/vencida na lista; status é dado derivado, calculado a partir de valor_atual, valor_alvo e prazo, sem coluna nova no banco)

---

# Sprint 4 — Mudança de comportamento

Objetivo:

Começar a entregar o diferencial do produto.

Funcionalidades:

- Motor de desafios
- Recomendações simples
- Primeiro insight personalizado
- Registro de evolução

Status:

🟢 Implementada, em validação pelo Product Owner — Motor de desafios: Fase 1 (check-in diário comportamental + consolidação de hábito) e Fase 2 (desafio financeiro, com categoria real ligada ao habito_ruim e check-in automático por transação) implementados e em teste pelo Product Owner. Registro de evolução feito na tela Desafios (streak, consistência, check-ins e marco de 21 dias). Primeiro insight personalizado feito: card no Dashboard que liga a média mensal de gasto na categoria do hábito atual à meta de maior prioridade, calculado na hora, sem IA, e só aparece com pelo menos 30 dias de histórico e 3 gastos na categoria nos últimos 90 dias. Recomendações simples feitas no mesmo card: sugere gastar menos na categoria (−10%, −25%, −50%) colocando em prática o substituto, e simula quanto sobra por mês e em quantos meses isso fecha a meta prioritária. Todos os itens da Sprint 4 implementados; falta o Product Owner validar no uso real antes de fechar a sprint.

Pendências combinadas com o Product Owner, ainda não implementadas:

- ✅ Triagem: opção "outro" com texto livre na pergunta de `gatilho_principal`, implementada (o texto vai para o `calcular-perfil`). Motivada por um caso real: presentes obrigatórios (aniversário, casamento, formatura). Ainda pendente: ditado por voz nesse campo, escopo maior, decidir à parte.
- ✅ Tom do texto gerado pela IA: prompt do `calcular-perfil` reescrito sem travessões e com regras de escrita (sem "não é X, é Y", sem frases de efeito, sem palavras de autoajuda). O exemplo de "tom esperado" do PRODUCT.md também perdeu o travessão. Títulos e descrições de desafio vêm desse mesmo texto. Perfis já calculados só mudam quando forem recalculados.
- Limitação conhecida do desafio financeiro: o rastreio automático é por categoria inteira, não pelo hábito específico — um gasto legítimo na mesma categoria do hábito ruim também conta como "falhou" no dia. Não é bug, é trade-off já aceito.
- ✅ Categorias padrão específicas (56 de despesa, 7 de receita) no lugar das genéricas (Alimentação, Transporte, Moradia, Lazer, Saúde). Aplicado também às contas existentes; genéricas em uso foram mantidas para não deixar lançamento sem categoria. Diminui o efeito da limitação acima, porque cada hábito cai numa categoria mais precisa. Sugestão pendente: campo de busca na escolha de categoria (lista longa).

Patrimônio no modelo dos bons apps e aba de cartões e boletos: aprovados pelo Product Owner, registrados na Sprint 5.

---

# Sprint 5 — Cartões, boletos, dívidas e patrimônio

Objetivo:

Mostrar o dinheiro como ele é de verdade: o que já saiu da conta, o que ainda vai ser cobrado e quanto a pessoa tem.

Funcionalidades:

- Forma de pagamento na transação (Pix, débito, dinheiro, boleto, cartão de crédito)
- Patrimônio no modelo dos bons apps: compra no cartão só reduz o patrimônio quando a fatura é paga; Pix, débito, boleto e dinheiro reduzem na hora; investimento é transferência, não despesa
- Aba de cartões e boletos: parcelas em aberto, vencimentos, quantas parcelas faltam, boletos a 30/60 dias, simulações e aviso de vencimento

Decisões do Product Owner (03/12/2026):

- Cartão cadastrado uma vez, com dia de fechamento e dia de vencimento (tabela nova `cards` aprovada). Sem limite por enquanto.
- Parcela de boleto sai do saldo sozinha na data de vencimento, sem precisar marcar como paga.
- Aviso de vencimento dentro do app (Dashboard e aba de cartões), sem notificação no celular por enquanto.
- Investimento como transferência fica para depois.

Status:

🟢 Implementada, em validação pelo Product Owner (vem antes da Gamificação por decisão do Product Owner em 03/12/2026: o lado financeiro precisa estar certo antes de XP e níveis). Forma de pagamento na transação; cartão com dia de fechamento e vencimento; compra parcelada vira uma linha por parcela, com a data da compra e o vencimento da fatura de cada uma; botão "Paguei" na fatura; boleto parcelado sai do saldo sozinho no vencimento; saldo e patrimônio só descontam crédito depois da fatura paga; aba "Cartões e boletos" no menu com avisos (até 3 dias antes), faturas, boletos dos próximos 60 dias, compras parceladas e simulação de compra parcelada; aviso de vencimento e "ainda vai sair" no Dashboard. Fatura e saldo são sempre calculados, nunca guardados.

---

# Sprint 6 — Gamificação

Objetivo:

Aumentar retenção.

Funcionalidades:

- XP
- Níveis
- Streak
- Conquistas

Status:

🟢 Implementada, em validação pelo Product Owner. Sem tabela nova: XP, nível, sequência e conquistas são calculados na hora a partir de transações, check-ins, desafios, metas e faturas. XP conta dias e comportamentos, não volume (registrar finanças no dia 10, dia de desafio cumprido 15, hábito consolidado 200, meta criada 20, meta alcançada 300, fatura paga em dia 30, mês no azul 100). Nível n começa em 100 × (1 + … + n−1) XP. Sequência conta dias seguidos com registro ou check-in e só quebra quando o dia acaba. 8 conquistas. Tela "Sua evolução" no menu, e o menu mostra nível e XP reais. Ranking (PRODUCT.md) não entrou: não está na lista desta sprint.

---

# Sprint 7 — Interface e lançamento

Objetivo:

Deixar o app bonito, fácil de entender e pronto para usuários reais, no celular e no navegador do PC.

Funcionalidades:

- Base visual: paleta de cores, tipografia e ícones (`@expo/vector-icons`)
- Redesenho de todas as telas, com números que se explicam sozinhos e animações leves
- Botão "?" em cada tela, com uma explicação curta do que a tela faz e como usar (texto fixo, sem IA)
- Layout para tela grande (PC pelo navegador): menu lateral fixo e conteúdo em colunas
- Modo claro e escuro
- Pendências bloqueantes antes de produção (ver seção abaixo)

Decisões do Product Owner (03/12/2026):

- Entra antes de mandar o app para usuários.
- Começa pela proposta de paleta e pelo visual do Dashboard e da Nova transação, para aprovação; depois aplica no resto.

Status:

🟡 Em andamento. Feito: paleta da apresentação (azul, ciano, verde-água da Sobrinha; roxo na gamificação), ícones (`@expo/vector-icons`), botão "?" com a Sobrinha em todas as telas principais, todas as telas redesenhadas, login com a marca, modo claro e escuro no celular, versão para PC no navegador (menu lateral fixo, conteúdo centralizado, tema claro). Filtros do Miro na tela de Transações (período, tipo, categoria), comparação com o mês anterior e chave Tudo/Receitas/Despesas nas maiores movimentações. Dívidas do Miro (tabela `debts` aprovada em 03/12/2026): cadastro, "Paguei a parcela" e patrimônio líquido; simulador de quitação com juros do contrato (desconto do CDC por adiantar parcelas). Botão de menu flutuante no celular. PC no estilo do Miro: menu lateral fixo com perfil e XP em todas as telas, conteúdo largo e Início em duas colunas. Visual: azul da apresentação mantido; hierarquia de cor por significado (verde entrou, vermelho saiu, amarelo vencimento, roxo jogo, resto neutro); PC abre no tema claro, com escuro opcional em Configurações → Aparência (decisão do Product Owner em 03/12/2026); Sobrinha animada em código com poses. Falta: validação do Product Owner, triagem e onboarding vistos com conta nova, e as pendências bloqueantes antes de produção.

---

# Sprint 8 — Assistente Sobrinha (app e WhatsApp)

Objetivo:

Usar o app com menos fricção, conversando com a Sobrinha.

Funcionalidades, em etapas:

1. Registrar gasto por texto e por áudio (no app e no WhatsApp)
2. Pedir relatório e perguntar como estão as finanças
3. Criar metas e desafios e fazer check-in dos desafios comportamentais

Decisões do Product Owner (03/12/2026):

- Entra depois do lançamento.
- Muda a decisão anterior de "sem chatbot" (ver PRODUCT.md).
- Validação inicial com o número de teste gratuito da Meta (até 5 pessoas). Número oficial, transcrição de áudio e custo de IA por mensagem precisam de aprovação antes de cada etapa.

Status:

⬜ Não iniciado

---

# V1

O V1 será considerado pronto quando o usuário conseguir:

- Criar conta.
- Completar a triagem.
- Registrar receitas e despesas.
- Criar metas.
- Visualizar o dashboard.
- Receber insights.
- Participar dos desafios.
- Evoluir na gamificação.

---

# Pendências bloqueantes antes de produção com usuários reais

## Confirmação de e-mail desativada + deep linking pendente

Confirmação de e-mail está desativada no Supabase desde 13/07/2026, para não bloquear testes internos da Sprint 1.

Antes de qualquer lançamento com usuários reais, é obrigatório:

1. Reativar a confirmação de e-mail no Supabase (Authentication → Settings).
2. Implementar deep linking no Expo Router para que os links enviados por e-mail abram o próprio app, em vez de caírem numa URL web que não existe.

Esse deep linking não é exclusivo da confirmação de cadastro: o link de **recuperação de senha** (`recuperar-senha`) depende exatamente da mesma configuração para funcionar de verdade, e hoje tem o mesmo problema — o link enviado por e-mail não abre o app. Os dois fluxos (confirmação de cadastro e recuperação de senha) só funcionam em produção depois dessa configuração ser feita.

Sem isso: (a) qualquer pessoa pode criar conta com e-mail que não é dela, sem nenhuma verificação, e (b) a recuperação de senha não é utilizável de verdade — ambos aceitáveis só durante testes internos, nunca em produção.

---

# Pós V1

Somente após validar o produto com usuários reais.

Funcionalidades previstas:

- Open Finance
- Plano Família
- Perfil público
- Ranking
- Compartilhamento de metas
- Aplicativo Desktop
- Expansão para outros hábitos

---

# Regras

Nunca desenvolver funcionalidades fora da Sprint atual.

Nunca iniciar uma Sprint sem concluir a anterior.

Caso surja uma nova ideia durante o desenvolvimento:

- avaliar;
- decidir se entra na Sprint atual;
- caso contrário, mover para Pós V1.

---

# Critério de sucesso

Cada Sprint deve terminar com uma versão funcional do aplicativo.

Ao final de cada Sprint o projeto deve estar em condições de ser executado, testado e publicado internamente.

O objetivo é evoluir continuamente através de pequenas entregas.
