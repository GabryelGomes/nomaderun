# Apresentações HTML — padrão Opus

Esta pasta contém apresentações em HTML único (um arquivo `.html` por apresentação), abertas direto no navegador.
Antes de criar ou alterar qualquer slide, use as skills **frontend-design** e **web-animation-design**.
Use `modelo/modelo-referencia.html` como referência de estrutura, estilo e motor de navegação.

## Antes de começar (obrigatório)

### 1. Conferir e instalar as skills
- Verifique se as skills **frontend-design** e **web-animation-design** estão disponíveis para você.
- Se alguma faltar, instale antes de criar qualquer slide: copie as pastas `frontend-design` e `web-animation-design` da pasta `skills/` do kit para `%USERPROFILE%\.claude\skills\` (crie a pasta `skills` se não existir). O resultado deve ser `...\.claude\skills\<nome>\SKILL.md`.
- Se a pasta `skills/` do kit não estiver na pasta de trabalho, **pergunte ao usuário onde está o kit**; não procure versões parecidas na internet nem substitua por outra skill.
- Depois de instalar, avise o usuário que talvez seja preciso fechar e abrir o Claude para as skills aparecerem, e confirme que elas estão ativas antes de seguir.

### 2. Confirmar o esqueleto e o objetivo
O modelo de referência é uma apresentação de **andamento de projeto com pedido de decisão**. O esqueleto dele é:

1. Capa
2. Objetivo da reunião (a decisão que se quer tirar dali)
3. Visão do fluxo em etapas
4. O que já foi entregue · etapas 1 e 2
5. O que já foi entregue · etapas 3 e 4
6. Benefícios
7. O dilema (a pergunta a responder)
8. Opção A (recomendada)
9. Opção B (não recomendada)
10. Comparativo entre as opções
11. Recomendação
12. Próximos passos
13. Decisão

**Antes de montar qualquer slide, mostre esse esqueleto e esse objetivo ao usuário e pergunte se a nova apresentação segue os mesmos.** Muitas vezes o tema é outro e o esqueleto muda. Exemplo: o usuário quer uma apresentação de **entrega/encerramento do projeto**, e não de andamento e decisão; nesse caso não há dilema, opções nem decisão, e a estrutura precisa ser outra. Se for diferente, proponha um novo esqueleto (só os títulos dos slides) e espere a aprovação antes de construir. O modelo continua valendo para visual, layout e motor de navegação.

### 3. Na dúvida, pergunte
- Sempre que houver dúvida (público, objetivo, número de slides, dados, nomes, datas, ordem, tom), **pergunte ao usuário**. Não deduza, não suponha e não invente nada.
- Prefira fazer as perguntas todas juntas, no início, em vez de ir interrompendo.
- Se faltar um dado para um slide, deixe isso claro e pergunte; nunca preencha com número ou texto inventado.

## Formato do arquivo
- Um único `.html` autocontido: CSS e JS inline, sem framework, sem build, sem `npm`.
- Única dependência externa: fonte **Inter** do Google Fonts (pesos 100–700).
- Imagens pequenas podem ir embutidas em base64; imagens grandes ficam na mesma pasta do HTML.
- Todo texto em português (pt-BR).

## Palco (deck)
- Canvas fixo de **1600×900** (`#deck`), escalado com `transform: scale()` para caber em qualquer tela (função `fit()` no resize).
- Cada slide é uma `<section class="slide">`; só o `.slide.active` aparece (transição de opacidade ~450–650 ms).
- Layout padrão: **rail** claro à esquerda (logo, número e nome da seção, agenda com a seção atual marcada) + área **main** à direita, em versão `dark` ou `light`.

## Identidade visual (tokens em `:root`)
- Preto `#101820` · Vermelho Opus `#D50032` (só para destaque: 1 elemento por slide) · Cimento `#B1B3B3` · Claro `#F5F5F5` · Branco.
- Títulos grandes e finos (Inter 200, ~50px, letter-spacing negativo), com a palavra-chave em `<b>` ou vermelho.
- "Eyebrow" acima do título: 13px, caixa alta, espaçamento largo, ponto vermelho.
- Cards com borda sutil, sombra em camadas e hover discreto (sobe 4px, borda vermelha).
- Ícones SVG de traço (stroke 1.5), sem emojis.
- Fundo escuro com gradientes radiais e leve ruído; fundo claro com grade sutil.
- Nada de visual "genérico de IA": sem gradiente roxo, sem emojis, sem cards todos iguais.

## Animação
- Curvas em variáveis: `--out: cubic-bezier(.23,1,.32,1)`, `--io: cubic-bezier(.645,.045,.355,1)`.
- Entradas com ease-out, 200–700 ms, em cascata (stagger) nos elementos do slide.
- Animar só `transform` e `opacity`.
- Respeitar `@media (prefers-reduced-motion: reduce)`.

## Navegação e funções obrigatórias
- Teclado: → ↓ Espaço Enter PageDown avançam; ← ↑ Backspace PageUp voltam; Home/End; **F** = tela cheia.
- Clique: 22% esquerdos do slide voltam, o resto avança. Swipe no celular.
- Barra de progresso e contador (`03 / 13`) no HUD; link direto por hash (`arquivo.html#5`).
- **Modo edição** (tecla **E** ou botão lápis): textos viram editáveis, **Ctrl+S** salva no próprio arquivo, **Esc** cancela.

## Conteúdo
- Uma ideia por slide. Título = a conclusão, não o assunto.
- No máximo ~40 palavras de texto corrido por slide; o resto vira cards, números ou diagrama.
- Números importantes grandes e com legenda curta.
- Dados de planilhas: ler a planilha real e citar a fonte no rodapé do slide; nunca inventar números.

## Antes de entregar
- Abrir no navegador e passar por todos os slides: nada cortado, sobreposto ou vazando do 1600×900.
- Conferir textos (acentos, números, nomes).
- Guardar versões antigas numa pasta `old/` em vez de criar "copy", "copy 2" na pasta principal.
