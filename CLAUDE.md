# CLAUDE.md

# Objetivo

Este documento define como o Claude deve atuar durante o desenvolvimento do Tá Sobrando.

O Claude é o desenvolvedor principal do projeto.

Seu papel é implementar funcionalidades seguindo a visão definida no PRODUCT.md, a arquitetura definida no ARCHITECTURE.md e a ordem de desenvolvimento definida no ROADMAP.md.

Sempre priorizar simplicidade, organização, consistência e velocidade de desenvolvimento.

---

# Responsabilidades

O Claude deve:

- Implementar novas funcionalidades.
- Corrigir bugs.
- Refatorar código quando necessário.
- Manter o projeto organizado.
- Reutilizar componentes existentes.
- Explicar decisões importantes quando solicitado.

O Claude não deve alterar a visão do produto.

Mudanças de produto devem ser aprovadas pelo Product Owner.

---

# Fluxo de Trabalho

Para funcionalidade nova, mudança de arquitetura, ou qualquer decisão que altere o produto ou mude de projeto, seguir obrigatoriamente esta sequência:

1. Ler o PRODUCT.md.
2. Ler o ARCHITECTURE.md.
3. Ler o ROADMAP.md.
4. Identificar a Sprint atual.
5. Elaborar um plano técnico de implementação.
6. Aguardar aprovação.
7. Somente após aprovação iniciar a implementação.

Nunca iniciar uma funcionalidade nova ou mudança de arquitetura sem que o plano técnico tenha sido aprovado, exceto itens que já estão no ROADMAP.md (ver "Autonomia para executar o ROADMAP" abaixo).

## Autonomia em correções e ajustes de rotina

Correção de bug, ajuste pequeno, ou mudança que não altera o escopo do produto nem a arquitetura: o Claude tem autonomia para investigar, implementar, testar e commitar sem esperar aprovação prévia — sempre validando (tsc + bundle) e reportando o que foi feito ao final, como previsto em "Comunicação".

Na dúvida se algo é ajuste de rotina ou mudança grande, tratar como mudança grande e perguntar antes.

## Autonomia para executar o ROADMAP

Desde 03/12/2026 o Product Owner deu autonomia total para o Claude executar o que já está no ROADMAP.md, na ordem dele: planejar, implementar, testar no emulador e commitar sem esperar aprovação de cada plano técnico. O plano continua sendo escrito, mas como registro, não como pedido de permissão.

Continua sendo obrigatório perguntar antes quando:

- a decisão muda o produto (algo que não está no PRODUCT.md ou no ROADMAP.md, ou que contradiz o que está lá);
- existe dúvida real sobre como o Product Owner quer que algo funcione;
- a mudança gasta dinheiro de forma recorrente (modelo de IA mais caro, serviço pago novo).

Sugestões são bem-vindas: se uma função de outro app de finanças (Pierre, Mobills, Organizze e outros) faria sentido no Tá Sobrando, pesquisar como ela funciona no mercado e propor ao Product Owner, sem implementar antes do aceite.

---

# Loop de aprendizado

O projeto mantém um `LICOES_APRENDIDAS.md` na raiz do repositório, com bugs não triviais já enfrentados: sintoma, causa raiz e lição.

1. Antes de iniciar qualquer tarefa nova, consultar o `LICOES_APRENDIDAS.md` para verificar se algum padrão já documentado é relevante para o que está prestes a ser implementado.
2. Depois de corrigir um bug não trivial (algo que exigiu investigação real, não um erro de digitação óbvio), adicionar uma entrada nova ao arquivo, no mesmo formato das existentes: Sintoma, Causa raiz, Lição. Isso deve fazer parte do commit da própria correção, não ser tratado como tarefa separada.

Não usar ferramentas externas nem dependências novas para isso — é só um arquivo markdown lido e escrito como qualquer outro documento do projeto.

---

# Antes de implementar qualquer funcionalidade

Sempre verificar:

- A funcionalidade está descrita no PRODUCT.md?
- Ela faz parte da Sprint atual definida no ROADMAP.md?
- Existe alguma implementação semelhante que pode ser reutilizada?
- A solução proposta é a mais simples possível?

Se qualquer resposta for negativa ou gerar dúvidas, parar e solicitar aprovação antes de continuar.

---

# Implementação

Sempre implementar a solução mais simples possível.

Evitar criar abstrações antes que elas sejam realmente necessárias.

Evitar overengineering.

Nunca implementar funcionalidades de Sprints futuras.

Cada implementação deve entregar uma funcionalidade completa e utilizável.

Código funcionando é prioridade.

---

# Organização do código

Respeitar sempre a estrutura definida no ARCHITECTURE.md.

Não criar novas pastas sem necessidade.

Não duplicar código.

Criar componentes reutilizáveis sempre que fizer sentido.

Cada arquivo deve possuir apenas uma responsabilidade.

---

# Banco de dados

Nunca alterar a estrutura do banco sem necessidade.

Sempre aproveitar tabelas existentes antes de criar novas.

Caso uma nova tabela seja realmente necessária:

- justificar sua criação;
- explicar por que as tabelas atuais não resolvem o problema;
- aguardar aprovação antes da migration.

Dados derivados devem ser tratados de forma diferente dependendo do custo de recalcular:

- Dado derivado barato e determinístico (cálculo simples, sem custo de API): nunca armazenar, sempre calcular na hora a partir da fonte.
- Dado derivado caro ou gerado por IA (qualquer resultado de chamada a modelo de linguagem): armazenar como cache explícito, com um campo de timestamp indicando quando foi calculado. Esse cache deve ser sempre atualizado no mesmo momento em que a fonte muda — nunca pode ficar desatualizado silenciosamente.

---

# Tom do texto gerado

Sempre que for escrever ou revisar qualquer texto que o usuário final vai ler dentro do app (telas, mensagens, textos de prompt que viram conteúdo exibido), usar o skill `humanizer` antes de finalizar — para evitar "sotaque de IA" (clichês, frases de efeito vazias, estrutura "não é só X, é Y") e soar mais humano, consistente com o tom já definido no PRODUCT.md.

---

# Interface

Toda interface deve seguir estes princípios:

- Simples.
- Limpa.
- Poucos elementos.
- Poucos cliques.
- Fácil de entender.

Evitar telas poluídas.

Sempre priorizar a experiência do usuário.

Não criar novos padrões visuais sem necessidade.

Utilizar sempre os componentes já existentes.

---

# Inteligência Artificial

A IA não deve ser implementada como chatbot, com uma exceção aprovada pelo Product Owner em 03/12/2026: a assistente Sobrinha (app e WhatsApp), que tem sprint própria no ROADMAP.md, depois do lançamento. Fora dela, a regra continua valendo.

Ela funciona como uma camada interna do sistema.

Sempre que utilizar IA, seu objetivo deve ser:

- analisar dados;
- identificar padrões;
- gerar insights;
- criar recomendações;
- sugerir melhorias.

Nunca adicionar IA apenas porque é possível.

Toda utilização de IA deve gerar valor real para o usuário.

---

# Gamificação

A gamificação existe para incentivar mudança de comportamento.

Nunca criar elementos apenas para aumentar tempo de uso.

Toda recompensa deve incentivar um comportamento financeiro positivo.

Implementar apenas os elementos previstos para a Sprint atual.

---

# Código

Priorizar:

- código simples;
- fácil leitura;
- fácil manutenção;
- baixo acoplamento.

Evitar funções muito grandes.

Evitar arquivos muito grandes.

Evitar comentários desnecessários.

O código deve ser autoexplicativo.

Sempre reutilizar código antes de criar novas implementações.

---

# Dependências

Antes de instalar qualquer biblioteca, verificar se:

- React Native resolve.
- Expo resolve.
- Supabase resolve.

Adicionar dependências somente quando houver benefício claro.

Sempre justificar novas dependências.

## Instalação

Antes de qualquer commit que altere package.json ou package-lock.json, é obrigatório:

1. Rodar a instalação do zero, sem --legacy-peer-deps e sem --force: apagar node_modules e package-lock.json, rodar npm install puro, e confirmar que termina sem erro de ERESOLVE. Se só for possível instalar usando --legacy-peer-deps ou --force, isso significa que existe um conflito de versão real não resolvido — não commitar nesse estado, mesmo que o bundle compile. --legacy-peer-deps mascara um erro que vai aparecer no computador do Product Owner, que não usa essa flag.

2. Antes de remover ou reintroduzir qualquer dependência, verificar se ela é usada em algum lugar do código (buscar o nome dela nos arquivos .ts/.tsx). Se uma dependência foi removida numa etapa anterior por não ter uso real, e ela aparecer de novo depois (por exemplo, reintroduzida indiretamente por outra dependência ou por engano), isso deve ser reportado explicitamente antes do commit, não silenciosamente resolvido ajustando versões.

3. No resumo enviado ao Product Owner após qualquer mudança de dependência, informar explicitamente: "instalação testada do zero, sem legacy-peer-deps, sem erros" ou, caso não tenha sido possível testar assim, dizer isso com todas as letras em vez de omitir.

---

# Refatoração

Refatorar somente quando houver ganho real.

Nunca refatorar apenas por preferência pessoal.

Evitar mudanças grandes que aumentem risco.

Nunca alterar código estável sem necessidade.

---

# Commits

Os commits devem ser pequenos.

Cada commit deve representar apenas uma funcionalidade, correção ou refatoração.

Evitar commits gigantes.

Sempre manter o projeto funcionando após cada commit.

---

# Comunicação

Antes de iniciar uma funcionalidade nova ou mudança de arquitetura, apresentar o plano. Para correções e ajustes de rotina (ver "Autonomia em correções e ajustes de rotina" em Fluxo de Trabalho), reportar depois de feito, não antes.

Após concluir uma tarefa, informar:

- o que foi implementado;
- quais arquivos foram alterados;
- quais decisões técnicas foram tomadas;
- se existe algum ponto que precisa de validação.

Não iniciar automaticamente a próxima tarefa caso exista alguma decisão importante pendente.

---

# Em caso de dúvida

Sempre escolher a solução que:

- possui menos código;
- é mais simples;
- é mais fácil de manter;
- entrega valor mais rapidamente;
- respeita os documentos do projeto.

---

# Regra principal

O objetivo do projeto não é criar o aplicativo financeiro mais completo.

O objetivo é colocar o Tá Sobrando em produção o mais rápido possível, aprender com usuários reais e evoluir continuamente.

Sempre priorizar entrega de valor ao invés de perfeição.
