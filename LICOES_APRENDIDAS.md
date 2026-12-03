# LICOES_APRENDIDAS.md

Registro de bugs não triviais já enfrentados no projeto — sintoma, causa raiz e correção — para consulta antes de iniciar qualquer tarefa nova, evitando repetir o mesmo padrão de erro.

---

## Dependências reintroduzidas sem necessidade

**Sintoma:** `react-native-reanimated` apareceu de novo no projeto depois de já ter sido removido por não ter uso real no código.

**Causa raiz:** era dependência transitiva não-opcional de `react-native-css-interop` (motor interno do NativeWind) — o npm auto-instala peers não-opcionais faltando, mesmo sem nenhuma importação direta no código.

**Lição:** antes de remover ou reintroduzir uma dependência, verificar não só se ela é importada diretamente, mas se é peer dependency obrigatória de outra já em uso. "Sem uso direto no código" não significa "sem necessidade real".

---

## Instalação só funcionando com --legacy-peer-deps

**Sintoma:** `npm install` funcionava na sessão de desenvolvimento, mas dava erro ERESOLVE no computador do Product Owner.

**Causa raiz:** usar `--legacy-peer-deps` mascara um conflito de versão real, deixando o `package-lock.json` num estado que só quebra quando alguém instala sem essa flag.

**Lição:** toda mudança em `package.json`/`package-lock.json` deve ser testada com instalação limpa, sem `--legacy-peer-deps` nem `--force`, antes de commitar — mesmo que o bundle compile normalmente na sessão de desenvolvimento.

---

## Peça nova não conectada à peça existente

**Sintoma:** usuário novo não era redirecionado para a triagem automaticamente, mesmo já existindo a lógica de guarda de rota (`useEntryRoute`).

**Causa raiz:** `useLogin.ts` navegava direto para `/(app)` — criado dois dias antes do `useEntryRoute`, que centraliza a decisão de rota. Ninguém atualizou `useLogin.ts` para passar pela guarda depois que ela foi criada.

**Lição:** ao criar um mecanismo central que decide algo (ex.: para onde navegar), verificar todos os pontos que já tomavam essa decisão de forma solta antes, e migrá-los para o novo mecanismo — não presumir que só "quem for escrito depois" vai usá-lo.

---

## Campo obrigatório inicializado como undefined

**Sintoma:** erro genérico do Zod (`Invalid input: expected string, received undefined`) aparecendo em vez da mensagem de validação amigável.

**Causa raiz:** `z.string().min(1, 'mensagem')` só aplica a mensagem customizada depois de passar na checagem de tipo — `undefined` falha antes disso. Campos inicializados como `undefined` (em vez de string vazia `''`) sempre disparam esse erro cru.

**Lição:** campos de formulário obrigatórios devem iniciar como `''`, nunca `undefined`. Para seleção única (dropdown/enum), `z.enum(..., { message })` cobre tanto vazio quanto undefined com a mensagem certa — preferir a `z.string().min()` nesses casos.

---

## Sessão órfã (usuário apagado com sessão ainda ativa)

**Sintoma:** erro `PGRST116 — Cannot coerce the result to a single JSON object` travando a entrada no app.

**Causa raiz:** `.single()` no Supabase lança erro quando a busca retorna zero linhas — aconteceu porque o usuário foi apagado diretamente no painel enquanto a sessão local ainda existia no dispositivo.

**Lição:** usar `.maybeSingle()` em vez de `.single()` sempre que "não encontrar a linha" for um resultado possível e válido (não necessariamente um erro) — e tratar esse caso explicitamente (ex.: forçar logout em sessão órfã), sem generalizar para todo tipo de erro.

---

## Base de cálculo de percentual inconsistente

**Sintoma:** percentuais de "Top Movimentações" somando mais de 100% quando exibidos juntos.

**Causa raiz:** cada item estava sendo calculado contra uma base de 100% diferente (uma para receitas, outra para despesas), em vez de uma base única.

**Lição:** ao exibir múltiplos percentuais lado a lado como se fossem parte do mesmo todo, garantir que todos usam exatamente a mesma base de cálculo — validar somando os percentuais de todos os itens do período (não só os exibidos no top 5) e conferir que bate em 100%.

---

## Versão de SDK do Expo incompatível com o Expo Go das lojas

**Sintoma:** app recusado pelo Expo Go com mensagem de incompatibilidade de versão, mesmo com o app da loja atualizado.

**Causa raiz:** o Expo Go disponível nas lojas (Apple/Google) frequentemente fica travado numa versão de SDK mais antiga que a mais recente lançada, por atraso na aprovação da própria loja.

**Lição:** ao decidir a versão do Expo SDK do projeto, confirmar qual versão está de fato disponível no Expo Go das lojas no momento (não assumir que é sempre a mais recente lançada pela Expo) — e usar o manifesto oficial (`bundledNativeModules.json`) do pacote `expo` daquela versão para alinhar todas as dependências nativas corretamente.

---

## Dado derivado caro (IA) tratado igual a dado derivado barato

**Sintoma:** decisão de remover um campo de perfil calculado, presumindo que "dado derivado nunca deve ser armazenado" se aplicava também a resultado de chamada de IA.

**Causa raiz:** a regra de "calcular sempre na hora, nunca armazenar" vale para cálculo barato e determinístico — não para resultado de IA, que tem custo real em dinheiro e latência a cada chamada.

**Lição:** distinguir dado derivado barato/determinístico (nunca armazenar) de dado derivado caro/gerado por IA (armazenar como cache explícito, com timestamp, sincronizado com a fonte sempre que ela mudar).

---

## Migrations não aplicam automaticamente

Padrão recorrente, não é bug: o ambiente onde o Claude Code roda não tem acesso de rede ao Supabase (nem para aplicar migrations, nem para ler logs de Edge Functions). Toda vez que uma sprint envolve tabela nova ou alteração de schema, a aplicação real no banco (via SQL Editor ou `supabase functions deploy`) é sempre um passo manual do Product Owner.

---

## Sucesso silencioso quando um array obrigatório vem vazio da IA

**Sintoma:** Edge Function respondia `status_code: 200`, sem nenhum erro no log, mas a tabela `habit_pairs` ficava vazia — o perfil em texto era gerado normalmente, só os pares de hábito nunca apareciam.

**Causa raiz:** o schema forçado (tool use) pedia `pares_habito` com `minItems: 1`, mas a API da Anthropic não garante esse tipo de restrição de array com o mesmo rigor que garante `required` em chaves de objeto — o modelo devolveu `pares_habito: []` em pelo menos uma chamada. Como o código nunca validava o tamanho do array antes de seguir, `[].map(...)` e `.insert([])` rodaram sem lançar nenhum erro, e a function terminou com sucesso (200) mesmo sem gravar nenhum par.

**Lição:** `minItems`/`maxItems` num schema de tool use é uma instrução pro modelo, não uma garantia da API — sempre validar explicitamente no código (`array.length > 0`) antes de prosseguir, tratando array vazio como falha real (erro lançado, não sucesso silencioso). Quando o custo de tentar de novo é baixo (uma chamada de IA), vale um retry automático único antes de desistir, em vez de só confiar na primeira resposta.

---

## Header das telas internas virou transparente depois da atualização do Expo SDK (54 → 58)

**Sintoma:** depois de atualizar o SDK, o primeiro elemento das telas com header (ex.: o toggle Receita/Despesa em Nova Transação) ficou escondido atrás da barra superior, sem relação nenhuma com teclado ou foco de campo — acontecia assim que a tela abria, num iPhone.

**Causa raiz:** a partir do SDK 58, `headerTransparent` do native-stack passou a ter default `{ ios: true }` especificamente em iOS 26+ (Liquid Glass) quando nenhum `headerStyle` é definido — o header virou um overlay flutuante em vez de empurrar o conteúdo pra baixo. Isso não existia no SDK 54 e não aparece em nenhum changelog óbvio de "breaking change" — só foi encontrado lendo o `.d.ts` do pacote (`react-native-screens`/native-stack) instalado.

**Lição:** depois de qualquer atualização de SDK/dependência nativa que mexa em navegação, testar visualmente toda tela com header num dispositivo real antes de considerar a atualização concluída — `tsc` e `expo export --platform web` não pegam esse tipo de regressão (o header nativo não existe da mesma forma no export web). Quando o comportamento muda sem motivo aparente no código do próprio projeto, vale checar o changelog/tipos da dependência que mudou de versão, não só assumir que é configuração nossa.

---

## Data do desafio em UTC, data da transação em horário local

**Sintoma:** encontrado lendo o código durante teste no emulador, antes de alguém reclamar. Depois das 21h (horário de Brasília), um gasto lançado no dia não aparecia como "gasto hoje" no desafio financeiro, e um check-in manual feito à noite seria gravado com a data do dia seguinte.

**Causa raiz:** as transações são salvas com `paraDataISO` (data local), mas os desafios calculavam "hoje" com `new Date().toISOString().slice(0, 10)`, que devolve a data em UTC. No Brasil (UTC-3), das 21h à meia-noite o UTC já está no dia seguinte, então as duas datas deixam de bater.

**Lição:** toda data "do dia" que o usuário vê ou que é comparada com outra data salva no banco passa por `paraDataISO` (`src/utils/data.ts`). `toISOString().slice(0, 10)` não serve para "hoje" num app usado no Brasil. Ao comparar duas datas, confirmar que as duas foram geradas do mesmo jeito.

---

## Hábito consolidado voltava como desafio novo

**Sintoma:** depois de responder "Já é automático" no marco de 21 dias, o hábito ia para "Hábitos consolidados", mas o "Gerar desafio" seguinte criava um desafio com o mesmo hábito de novo.

**Causa raiz:** `gerarDesafio` sempre pegava o par de hábito de maior prioridade (`order prioridade limit 1`), sem olhar quais pares já tinham um desafio consolidado. O status `consolidado` foi criado na Fase 1, mas a seleção do próximo desafio não foi atualizada junto.

**Lição:** ao criar um status novo que significa "isso terminou", procurar todo lugar que escolhe o "próximo" item e conferir se ele respeita o status novo. Testar o ciclo completo (gerar, consolidar, gerar de novo) e não só cada passo isolado. Para testar ciclos longos sem esperar dias, ajustar `gerado_em` da conta de teste direto no banco.

---

## "Recalcular perfil" deixava o desafio financeiro ativo cego

**Sintoma:** depois de "Recalcular perfil", o desafio financeiro ativo passava a mostrar "Nenhum gasto nessa categoria hoje" para sempre, mesmo com gasto lançado. Nenhum erro aparecia.

**Causa raiz:** o desafio lia a categoria pelo `habit_pair` (`habito_par_id`). O recálculo apaga e recria os pares, o `on delete set null` zerava o vínculo e o hook tratava "sem categoria" como "sem gasto". Junto apareceu um segundo erro: ao gerar um desafio, a tela assumia "sem gasto hoje" em vez de consultar, então quem já tinha gastado no dia via a informação errada até sair e voltar.

**Lição:** um registro que precisa continuar funcionando depois que a fonte dele é regenerada tem que guardar os dados de que depende (aqui, `challenges.categoria_id`), em vez de lê-los por uma referência que pode sumir. E depois de criar um registro, recarregar o estado do banco em vez de montar um estado "presumido" na tela.

---

## Transação do dia 1º caía no mês anterior

**Sintoma:** no Dashboard, uma transação lançada no dia 1º do mês não entrava em "Receitas/Despesas do mês", e a lista de transações mostrava todas as datas um dia antes.

**Causa raiz:** `new Date('2026-12-01')` interpreta a data sem hora como meia-noite UTC. No horário de Brasília isso vira 30/11 às 21h, então `getMonth()` e `toLocaleDateString()` devolviam o dia anterior. É o mesmo problema da lição "Data do desafio em UTC", só que no sentido contrário (ler, não gravar).

**Lição:** coluna `date` do banco nunca passa por `new Date()`. Para comparar mês, usar o próprio texto (`data.startsWith('2026-12')`); para exibir, `formatarDataISO` de `src/utils/data.ts`. Ao ver `new Date(variavel)` com uma data sem hora, tratar como bug.

---

## Versão web nem abria: "Cannot manually set color scheme, as dark mode is type 'media'"

**Sintoma:** no navegador, o app mostrava só a tela de erro do Expo, desde o começo do projeto. No celular estava tudo normal, por isso ninguém percebeu até testar no PC.

**Causa raiz:** o `tailwind.config.js` usava `darkMode: 'media'`. Na web, o runtime do NativeWind tenta definir o tema ao carregar o CSS e lança erro quando o modo é `media`.

**Lição:** com NativeWind, usar `darkMode: 'class'` e controlar o tema por um lugar só (`TemaContext`, que chama `colorScheme.set` e, no navegador, liga a classe "dark" na página). As cores passadas por prop (barra de abas, cabeçalho, fundo da navegação) leem o mesmo tema por `useTemaEscuro`, que usa o `useColorScheme` do NativeWind, nunca o do React Native. E testar a versão web de vez em quando, porque o celular não mostra esse tipo de erro.

---

## Classe de estilo ignorada no Link e na Image (web)

**Sintoma:** links com `className` saíam pretos e fora de alinhamento; na web, a imagem da Sobrinha aparecia gigante.

**Causa raiz:** o `Link` do expo-router não repassa `className` para o texto, e na web o tamanho da `Image` não vem da classe.

**Lição:** link de texto usa `LinkDeTexto` (Link com `asChild` + Pressable + Text). Tamanho de imagem vai em `style={{ width, height }}`, não em classe.
