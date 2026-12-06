# Aprova VR: Polícia e Guarda Municipal de Volta Redonda

App para quem vai prestar concurso da **Guarda Municipal de Volta Redonda (GMVR)**, da **PMERJ (Soldado)** e da **PCERJ**:

1. **Vigia as fontes sozinho** (a cada 3 horas) e avisa de qualquer novidade: edital, retificação, convocação, resultado, notícia.
2. **Lê e resume os editais** assim que aparecem: resumo automático por regras (sempre) e, se você ligar uma IA, um resumo completo com cargos, datas, etapas, TAF e conteúdo programático por disciplina.
3. **Plataforma de estudo**: 14 matérias com texto próprio em 3 níveis (Base, Aprofundamento, Avançado), banco de 335 questões comentadas, treino com quantas questões você quiser, simulado no formato real de cada prova e painel de desempenho.

## Como rodar

Precisa do Node 22.13 ou mais novo.

```bash
npm install
npm start
```

Abra http://localhost:3030. A primeira varredura começa 15 segundos depois de subir e leva de 1 a 3 minutos.

Para rodar uma varredura sem subir o site: `npm run crawl` (ou `npm run crawl -- fevre-vr` para uma fonte só).

Testes: `npm test`.

### Docker

```bash
docker build -t aprova-vr .
docker run -d -p 3030:3030 -v aprova-dados:/app/data --env-file .env aprova-vr
```

## Configuração (.env)

Copie `.env.example` para `.env`. Tudo é opcional.

| Variável | Para quê |
|---|---|
| `PORT` | porta do site (padrão 3030) |
| `ADMIN_TOKEN` | senha da página Admin. **Obrigatório se o site ficar na internet.** Sem ela, o Admin só abre no próprio computador |
| `CRAWL_INTERVAL_HOURS` | intervalo entre varreduras (padrão 3) |
| `ANTHROPIC_API_KEY` | liga o resumo de editais e a geração de questões com Claude (modelo padrão `claude-opus-5-5`, com fallback automático do servidor em caso de recusa) |
| `LLM_PROVIDER` | `auto` (Claude se houver chave), `anthropic`, `ollama` ou `none` |
| `OLLAMA_URL`, `OLLAMA_MODEL` | IA local pelo Ollama (padrão `gemma3:4b`). Só é usada se escolhida no Admin ou em `LLM_PROVIDER=ollama` |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | manda cada novidade relevante para um chat do Telegram |

## Fontes vigiadas

| Fonte | O que pega |
|---|---|
| Portal de concursos da Prefeitura (FEVRE) | todo concurso novo de VR ligado à guarda ou à segurança; entra na página de cada um e registra **cada documento** publicado (edital, termo aditivo, errata, convocação, resultado). Acompanha sempre o concurso da Guarda de 2018 (Edital 003/2018), que ainda publica convocações |
| PCI Concursos (Sudeste, filtro RJ) | concursos de polícia e guarda no RJ; abre a notícia e procura o PDF do edital |
| PCI Concursos: provas | provas anteriores de Volta Redonda e de guardas do RJ |
| FGV Conhecimento | concursos abertos da FGV (banca da PCERJ e do último concurso da PMERJ) |
| Google Notícias (4 buscas) | notícias sobre GMVR, concursos em VR, PMERJ e PCERJ |

As fontes podem ser ligadas e desligadas no Admin. Para adicionar outra, inclua em `src/crawler/sources.js` (tipos `rss`, `pagina`, `pci`, `fevre`).

## Conteúdo de estudo

- `content/concursos.json`: dados dos concursos (último edital, etapas, TAF, formato do simulado).
- `content/materias.json` e `content/materias/<id>.md`: texto das matérias, separado em `# Nível 1`, `# Nível 2`, `# Nível 3`.
- `content/questoes/<id>.md`: banco de questões, no formato:

```markdown
### [N2] Tópico
Enunciado da questão.
A) alternativa
B) alternativa
C) alternativa
D) alternativa
E) alternativa
Gabarito: C
Comentário: por que a C está certa.
```

Ao editar os arquivos, use **Admin → Recarregar conteúdo dos arquivos** (ou reinicie). As questões são identificadas pelo texto: alterar o enunciado cria uma questão nova.

Depois de escrever muitas questões, rode `npm run rebalancear-gabaritos` para ver se as letras corretas estão bem distribuídas (`-- --aplicar` para reordenar as alternativas).

### De onde vêm as questões

As 335 questões base são **inéditas**, escritas no estilo das bancas (FEVRE, FGV, Cesgranrio) a partir do conteúdo programático real do edital da GMVR de 2018 e do último concurso da PMERJ. Questões de provas anteriores entram de duas formas:

- **Admin → Importar prova anterior**: cole o texto da prova (ou o link do PDF) e o gabarito oficial (aceita a tabela da FEVRE). O app separa as questões, mostra uma prévia e você escolhe quais salvar.
- **Admin → Gerar questões com IA**: gera questões novas de uma matéria/tópico/nível a partir do texto de estudo. Ficam marcadas como "gerada por IA" para revisão.

As provas anteriores encontradas pela varredura aparecem em Novidades → "Prova anterior". A PCI exige login para baixar.

## Avisos sobre os dados

- O concurso da GMVR usa o **Edital 003/2018** (lido direto do PDF oficial). A lei de abuso de autoridade citada nele (Lei 4.898/65) foi revogada; o app ensina a lei nova (13.869/2019).
- O **Regulamento da GMVR (Decreto 1.721)** só existe como PDF digitalizado (imagem). O app explica o que estudar e linka o arquivo, mas não reproduz o texto.
- O **Estatuto dos Funcionários de VR (Lei 1.931/84)** foi lido do texto consolidado da Câmara (SAPL). Onde ele conflita com a Constituição (estabilidade em 3 anos, prisão administrativa), o app aponta.
- Os dados da PMERJ e da PCERJ vêm de portais especializados, que às vezes divergem entre si. Use sempre o edital oficial como palavra final.

## Versão para celular (site grátis no GitHub Pages)

`npm run site` gera a pasta `site/`: o app inteiro em páginas estáticas, sem servidor. As matérias, as questões, o treino,
o simulado e o desempenho funcionam no próprio aparelho, e o progresso fica salvo nele (sem internet também, depois da
primeira visita). No celular, use "Adicionar à tela inicial" para abrir como aplicativo.

A busca de novidades roda no GitHub Actions (`.github/workflows/site.yml`) a cada 3 horas, publica o site de novo e guarda
o banco entre as rodadas no cache do Actions. Para buscar na hora: aba **Actions** → *Buscar novidades e publicar o site*
→ **Run workflow**. O botão "Buscar novidades agora" do site baixa o resultado mais recente.

Configuração única do repositório: Settings → Pages → Source: **GitHub Actions**. Opcional: em Settings → Secrets → Actions,
`ANTHROPIC_API_KEY` (resumo de editais por IA) e `TELEGRAM_BOT_TOKEN`/`TELEGRAM_CHAT_ID` (avisos).

A página Admin (IA, importar questões, fontes) só existe na versão que roda no computador (`npm start`).
