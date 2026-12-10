# NOMADE RUN · Defesa do PDS

Apresentação de defesa do Projeto de Desenvolvimento de Software, com 20 slides principais e 4 de apêndice.
Segue o roteiro da professora: capa, problema e justificativa, objetivos, trabalhos relacionados, requisitos e escopo,
arquitetura e stack, modelagem, demonstração e resultados, conclusão, referências e agradecimento.

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `NOMADE RUN - Defesa PDS.html` | A apresentação. Abra no Chrome ou no Edge. Só precisa das imagens em `img/` e da fonte Inter, que vem da internet. |
| `NOMADE RUN - Defesa PDS (backup).pdf` | Cópia estática em PDF, um slide por página. É o plano B se o navegador falhar. |
| `video/demonstracao-animada.webm` | Vídeo dos slides 12 a 15 com as telas animadas. É o plano B da demonstração. |
| `img/gif/*.gif` | GIFs das telas animadas (corrida ao vivo, resumo e feed do Clube), para usar fora dos slides. |
| `img/app/` | Capturas reais do app no modo de demonstração. |
| `fontes/` | Artigo (versão de 07/12/2026) usado como fonte dos números. |
| `build/` | Scripts que montam o HTML e geram prévias, PDF, GIFs e vídeo. |

## Como apresentar

- **→ ↓ Espaço Enter PageDown** avançam; **← ↑ Backspace PageUp** voltam; **Home** e **End** vão para o primeiro e o último slide.
- **F** liga e desliga a tela cheia. Um clique nos 22% da esquerda volta; no resto, avança.
- `#n` no fim do endereço abre direto no slide n (ex.: `...Defesa PDS.html#14`).
- **E** (ou o lápis) liga o modo de edição: os textos ficam editáveis, **Ctrl+S** salva no próprio arquivo e **Esc** cancela.

As telas dos slides 13, 14 e 15 são animadas em loop enquanto o slide está aberto: a rota se desenha, o corredor anda,
a zona muda de cor, os pontos sobem e o “Bora!” é dado. Todos os valores dessas telas são de demonstração.

## Roteiro de 20 minutos

| Slide | Tema | Quem fala | Tempo | Acumulado |
|---|---|---|---|---|
| 01 | Capa | Gabryel | 0:30 | 0:30 |
| 02 | Problema | Gabryel | 1:00 | 1:30 |
| 03 | Justificativa | Gabryel | 1:00 | 2:30 |
| 04 | Objetivos | Gabryel | 0:45 | 3:15 |
| 05 | Trabalhos relacionados | Gabryel | 1:00 | 4:15 |
| 06 | Requisitos e escopo | Gabryel | 1:00 | 5:15 |
| 07 | Processo | Gabryel | 1:00 | 6:15 |
| 08 | Arquitetura | Mateus | 1:30 | 7:45 |
| 09 | Stack | Mateus | 0:45 | 8:30 |
| 10 | Modelo de dados (DER) | Mateus | 1:00 | 9:30 |
| 11 | Fluxo da corrida (sequência) | Mateus | 1:30 | 11:00 |
| 12 | Primeiros passos | Gabryel | 0:45 | 11:45 |
| 13 | O jogo no mapa | Gabryel | 1:15 | 13:00 |
| 14 | Corrida ao vivo | Gabryel | 1:30 | 14:30 |
| 15 | Arena e Clube | Gabryel | 1:00 | 15:30 |
| 16 | Testes | Mateus | 1:15 | 16:45 |
| 17 | Requisitos atendidos | Mateus | 1:00 | 17:45 |
| 18 | Conclusão e trabalhos futuros | Mateus | 1:15 | 19:00 |
| 19 | Referências | Mateus | 0:15 | 19:15 |
| 20 | Agradecimento e perguntas | Os dois | 0:45 | 20:00 |

A divisão é uma sugestão: Gabryel conduz o problema, o escopo e a demonstração; Mateus conduz a parte técnica e os resultados.
Os slides 21 a 24 (apêndice) ficam para as perguntas da banca: tabelas por domínio, os 27 RF, segurança e CI/CD.

### Pontos de fala por slide

- **02** Abrir com o 27,5%. A ponte: jogos no mapa real fazem as pessoas andarem, mas o efeito some em seis semanas.
- **03** Os dois desafios de um jogo competitivo: ser justo com o iniciante e resistir a trapaças. Cada um tem uma resposta no projeto.
- **05** Ler a linha do NOMADE RUN: o esforço relativo é o diferencial que nenhum produto da tabela tem.
- **06** 61 requisitos, 25 obrigatórios (P0). Os 2 fora do MVP são teste de carga e medição de bateria.
- **07** Cada fase só fechava com todos os testes passando. F0–F5 formaram o MVP; F6–F8 evoluíram o produto.
- **08** A frase-chave é “o servidor é o juiz”. O módulo de domínio é o mesmo código no app e nas Edge Functions.
- **11** Seguir as setas: o GPS vai para a fila local, sobe em lotes assinados e só vira ponto depois do antifraude. Explicar a fórmula com o exemplo do slide 13.
- **13** O mapa mostra regiões suaves, nunca a grade de hexágonos. O resumo explica o ponto: 201 × 1,12 × 1,15 = 260 RP.
- **14** Deixar a animação rodar uma volta inteira (13 s). Se for fazer a demonstração ao vivo, este é o momento; se falhar, usar o vídeo.
- **16** Destacar 1.706 testes unitários, 979 do banco e 100% de cobertura de linhas no módulo de regras.
- **17** Os 25 P0 estão atendidos (18 completos e 7 parciais). Ser transparente: o SUS ainda não foi aplicado.
- **18** Fechar com a lição do portão de qualidade.

## Fonte dos números

Todos os números vêm do artigo de 07/12/2026 (`fontes/`) e da ERS. A exceção é a contagem de 58 tabelas, que foi feita nas migrações do repositório.
As telas modeladas (mapa, corrida, resumo e Clube) seguem o visual do app e usam o mapa real do entorno do Parque Flamboyant (OpenStreetMap), com o percurso suavizado.
Boas-vindas, times, cerimônia, nova corrida e Arena são capturas reais.

## Como regerar

Rode na pasta `docs/apresentacao/defesa`. O Playwright e o Chromium já vêm instalados no ambiente de nuvem.

```bash
python3 build/mapa_telas.py      # mapa limpo das telas (lê docs/apresentacao/mockup/build/mapa.json)
python3 build/montar.py          # monta o HTML a partir de build/
CHROME=/opt/pw-browsers/chromium NODE_PATH=$(npm root -g) node build/previa.cjs "NOMADE RUN - Defesa PDS.html" previa all 1.5
CHROME=/opt/pw-browsers/chromium NODE_PATH=$(npm root -g) node build/testar.cjs "NOMADE RUN - Defesa PDS.html"
CHROME=/opt/pw-browsers/chromium NODE_PATH=$(npm root -g) node build/gifs.cjs "NOMADE RUN - Defesa PDS.html" /tmp/quadros && python3 build/gif.py /tmp/quadros img/gif
CHROME=/opt/pw-browsers/chromium NODE_PATH=$(npm root -g) node build/video.cjs "NOMADE RUN - Defesa PDS.html" video
```

Depois das prévias, `python3 build/pdf.py` gera o PDF de backup. Se editar textos pelo modo de edição (tecla E),
o HTML salvo passa a ser a fonte: passe as mudanças para `build/slides.html` antes de rodar `montar.py` de novo.
