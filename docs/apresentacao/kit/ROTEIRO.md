# Roteiro: apresentações em HTML de alto nível com o Claude

Este kit traz tudo o que você precisa para criar apresentações no mesmo padrão das apresentações *Modelo de Gestão* e *Método Evoluir*. Não é preciso saber programar: você descreve o que quer e o Claude monta o HTML.

---

## 1. O que vem no kit

| Arquivo / pasta | Para que serve |
|---|---|
| `ROTEIRO.md` | Este passo a passo. |
| `CLAUDE.md` | As regras do padrão visual (cores, fonte, layout, navegação, boas práticas). O Claude lê esse arquivo sozinho sempre que você trabalha na pasta. **É o arquivo mais importante.** |
| `skills/frontend-design/` | Skill de design: faz o Claude criar interfaces caprichadas, fugindo do visual "genérico de IA". |
| `skills/web-animation-design/` | Skill de animação: curvas, tempos e transições suaves e profissionais. |
| `modelo/modelo-referencia.html` | Um modelo genérico com 13 tipos de slide (capa, objetivo, fluxo em etapas, entregas, benefícios, dilema, opções, comparativo, recomendação, próximos passos e decisão), com textos de exemplo e o "motor" já pronto (navegação, tela cheia, modo edição). Abra no navegador para ver como fica. |

---

## 2. Instalação (uma vez só, ~15 minutos)

### 2.1 Instalar o Claude
1. Baixe o **Claude Desktop** em https://claude.ai/download e faça login com sua conta.
2. No app, abra a aba **Code** (é onde o Claude trabalha com arquivos do seu computador).

### 2.2 Instalar as skills
Skills são "manuais de especialista" que o Claude consulta. Instale as duas assim:

1. Abra o Explorador de Arquivos e cole na barra de endereço: `%USERPROFILE%\.claude`
2. Se não existir, crie dentro dela a pasta `skills`.
3. Copie as pastas `frontend-design` e `web-animation-design` (de `skills/` deste kit) para dentro de `%USERPROFILE%\.claude\skills\`.

O resultado deve ser:
```
C:\Users\<seu usuário>\.claude\skills\frontend-design\SKILL.md
C:\Users\<seu usuário>\.claude\skills\web-animation-design\SKILL.md
C:\Users\<seu usuário>\.claude\skills\web-animation-design\PRACTICAL-TIPS.md
```
4. Feche e abra o Claude de novo. Para confirmar, digite `/` no chat: as duas skills devem aparecer na lista.

> Alternativa para quem tem Node.js instalado: `npx skills add <repositório>` instala skills direto do GitHub. A cópia manual acima é mais simples e garante a mesma versão que usamos.

### 2.3 Preparar a pasta de trabalho
1. Crie uma pasta para suas apresentações (ex.: `Documentos\Apresentações\<Tema>`).
2. Copie para ela o `CLAUDE.md` e a pasta `modelo/` deste kit (copie também a pasta `skills/` se você pulou o passo 2.2; assim o Claude consegue instalar as skills sozinho).
3. Coloque na pasta os insumos da apresentação: planilhas (.xlsx), PDFs, imagens, textos de apoio.
4. No Claude (aba Code), escolha essa pasta como pasta de trabalho.

---

## 3. Criando a apresentação

### 3.0 O que o Claude vai fazer antes de começar
O `CLAUDE.md` manda o Claude seguir três regras antes de montar qualquer slide:
1. **Conferir as skills.** Se `frontend-design` ou `web-animation-design` não estiverem instaladas, ele mesmo instala a partir da pasta `skills/` do kit. Se não achar o kit, ele pergunta onde está.
2. **Confirmar o esqueleto e o objetivo.** O modelo é uma apresentação de **andamento de projeto com pedido de decisão** (capa, objetivo, fluxo, entregas, benefícios, dilema, opções, comparativo, recomendação, próximos passos e decisão). O Claude mostra esse esqueleto e pergunta se a sua apresentação segue o mesmo. Se o tema for outro (ex.: **entrega/encerramento do projeto**), ele propõe um esqueleto novo e espera você aprovar.
3. **Perguntar na dúvida.** Ele não deduz nem inventa: se faltar informação (público, dados, nomes, datas), ele pergunta.

Por isso, é normal o Claude responder primeiro com perguntas. Responda e ele segue.

### 3.1 Primeiro pedido (copie e adapte)
```
Crie uma apresentação em HTML seguindo o CLAUDE.md desta pasta e usando
modelo/modelo-referencia.html como referência de estrutura e motor de navegação.
Use as skills frontend-design e web-animation-design.

Tema: <ex.: Resultado do fluxo de caixa de outubro>
Público: <ex.: diretoria>
Objetivo: <ex.: aprovar a nova régua de despesas>
Duração: <ex.: 15 minutos, ~10 slides>
Insumos: <ex.: use os dados de "Fluxo de Caixa.xlsx", aba Resumo>

Roteiro sugerido:
1. Capa
2. Contexto / problema
3. ...
Último slide: próximos passos e decisões necessárias.
```

### 3.2 Ajustes (um pedido por vez funciona melhor)
- "No slide 4, troque a tabela por 3 cards com os números grandes."
- "O slide 6 está com texto demais; transforme em um diagrama de fluxo."
- "Deixe o slide 2 com fundo claro."
- "Confira se nenhum texto está cortando em nenhum slide."
- "Os números do slide 5 batem com a planilha? Confira."

### 3.3 Revisar
- Abra o `.html` no navegador (Chrome ou Edge).
- Navegue com as setas; **F** liga tela cheia.
- Para corrigir um texto rápido sem o Claude: tecla **E** (modo edição), clique no texto, edite e **Ctrl+S** para salvar no arquivo.

---

## 4. Boas práticas (o que faz a diferença)

**Conteúdo**
1. **Uma ideia por slide.** Se precisa de dois títulos, são dois slides.
2. **Título com a conclusão**, não com o assunto: "Despesas caíram 12% no trimestre" em vez de "Despesas".
3. **Pouco texto.** Até ~40 palavras de texto corrido; o resto vira número grande, card ou diagrama.
4. **Dê o contexto ao Claude**: público, objetivo e a decisão que você quer tirar da reunião. Quanto melhor o briefing, melhor o resultado.
5. **Dados reais.** Passe a planilha e peça para citar a fonte. Sempre confira os números antes de apresentar.

**Visual**
6. **Mantenha o `CLAUDE.md`** na pasta: é ele que garante que todas as apresentações saiam com a mesma identidade (Inter, preto/vermelho Opus, rail lateral, 1600×900).
7. **Vermelho só para destaque**, uma vez por slide.
8. **Peça referências concretas** ("igual ao slide 3 do modelo") em vez de adjetivos ("deixe mais bonito").
9. **Animação discreta**: entradas suaves em cascata; nada piscando ou girando no meio da fala.

**Processo**
10. **Construa em etapas**: primeiro a estrutura (títulos de todos os slides), depois o conteúdo, por último o acabamento visual.
11. **Peça para o Claude abrir e conferir** a apresentação no navegador antes de você revisar.
12. **Versões antigas** vão para uma pasta `old/`, para não acumular "copy", "copy 2" na pasta principal.
13. **Se gostou de um ajuste, registre**: peça "adicione essa regra ao CLAUDE.md". Assim o padrão melhora a cada apresentação.

---

## 5. Apresentando
- Abra o arquivo no Chrome/Edge e aperte **F** para tela cheia.
- Avançar: → / Espaço / clique · Voltar: ← / clique na borda esquerda.
- Ir direto a um slide: `arquivo.html#5` no endereço.
- Funciona sem internet (só a fonte Inter pode cair para a fonte padrão se estiver offline).
- Para enviar a alguém: mande o próprio `.html` (e as imagens da pasta, se houver).

---

## 6. Problemas comuns

| Sintoma | Solução |
|---|---|
| As skills não aparecem no `/` | Confira o caminho `%USERPROFILE%\.claude\skills\<nome>\SKILL.md` e reinicie o Claude. |
| Visual saiu genérico / diferente do padrão | Confira se o `CLAUDE.md` está na pasta de trabalho e peça: "siga o CLAUDE.md e o modelo de referência". |
| Texto cortado ou sobreposto | "Revise todos os slides no navegador e corrija o que estiver vazando do 1600×900." |
| Ctrl+S do modo edição baixou um arquivo em vez de salvar | Use Chrome ou Edge; em outros navegadores o arquivo editado é baixado e precisa substituir o original. |
