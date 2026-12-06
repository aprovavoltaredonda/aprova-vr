---
titulo: Planilhas: Excel e LibreOffice Calc
nivel: 2
resumo: Células, referências relativas, absolutas e mistas, operadores, as funções mais cobradas (SOMA, MÉDIA, SE, CONT.SE, PROCV), erros, gráficos, filtros e diferenças entre Excel e Calc.
---

## Estrutura

- **Pasta de trabalho** (o arquivo): Excel **.xlsx**; Calc **.ods**.
- **Planilhas** (abas) dentro da pasta.
- **Colunas** identificadas por **letras** (A, B, C... Z, AA, AB...) e **linhas** por **números** (1, 2, 3...).
- **Célula**: o encontro de uma coluna com uma linha: **B3** (coluna B, linha 3).
- **Intervalo**: conjunto de células: **A1:A10** (de A1 até A10); **A1;A10** (no Excel em português, A1 **e** A10).

> **Atenção:** no Excel em português, o separador de argumentos das funções é o **ponto e vírgula (;)**: =SOMA(A1;A10) soma **só** A1 e A10, enquanto =SOMA(A1:A10) soma **todo o intervalo**. No Calc, o intervalo também é com **dois-pontos (:)**.

## Fórmulas e operadores

Toda fórmula começa com **=** (também aceita **+** ou **−** no início, por compatibilidade).

| Operador | Função | Exemplo |
|---|---|---|
| **+ − * /** | soma, subtração, multiplicação, divisão | =A1*B1 |
| **^** | potência | =2^3 → 8 |
| **%** | porcentagem | =200*10% → 20 |
| **&** | **concatena** (junta textos) | ="Guarda "&"Municipal" → Guarda Municipal |
| **= > < >= <= <>** | comparação (resultado VERDADEIRO ou FALSO) | =A1<>B1 |

Ordem de precedência: **parênteses → porcentagem → potência → multiplicação e divisão → adição e subtração → concatenação → comparação**.

> **Exemplo:** =2+3*4 → **14**; =(2+3)*4 → **20**; =2^2*3 → **12**.

## Referências: relativa, absoluta e mista

Quando se **copia** uma fórmula para outra célula, as referências **mudam** conforme o deslocamento, **a não ser** que estejam travadas com **$**.

| Tipo | Escrita | Ao copiar |
|---|---|---|
| **Relativa** | **A1** | muda coluna e linha |
| **Absoluta** | **$A$1** | **não muda** |
| **Mista** | **$A1** (trava a coluna) ou **A$1** (trava a linha) | muda só a parte sem $ |

> **Exemplo resolvido:** a célula **C2** contém **=A2*$B$1**. Ao copiar C2 para **C3**, a fórmula vira **=A3*$B$1** (A2 andou uma linha; $B$1 ficou fixo).

> **Exemplo resolvido:** a célula **B2** contém **=A1+$A1+A$1**. Copiada para **C3** (uma coluna à direita e uma linha abaixo), fica: **=B2+$A2+B$1**.

> **Dica:** no Excel, a tecla **F4** alterna entre os tipos de referência enquanto se edita a fórmula (A1 → $A$1 → A$1 → $A1). No Calc, o atalho é **Shift + F4**.

- Referência a **outra planilha**: Excel **=Plan2!A1**; Calc **=Planilha2.A1** (ponto em vez de exclamação).

## Funções mais cobradas

| Função | O que faz | Exemplo |
|---|---|---|
| **SOMA** | soma | =SOMA(A1:A10) |
| **MÉDIA** | média aritmética (ignora células vazias e com texto) | =MÉDIA(B2:B8) |
| **MÁXIMO** / **MÍNIMO** | maior / menor valor | =MÁXIMO(C1:C20) |
| **MAIOR**(intervalo; k) / **MENOR**(intervalo; k) | k-ésimo maior / menor | =MAIOR(A1:A10;2) → 2º maior |
| **CONT.NÚM** | conta células com **números** | =CONT.NÚM(A1:A10) |
| **CONT.VALORES** | conta células **não vazias** | =CONT.VALORES(A1:A10) |
| **CONTAR.VAZIO** | conta células **vazias** | |
| **CONT.SE** | conta células que atendem a **um critério** | =CONT.SE(B2:B50;"Aprovado") |
| **SOMASE** | soma os valores que atendem a um critério | =SOMASE(A2:A20;"Furto";B2:B20) |
| **SE** | teste lógico: =SE(teste; valor se verdadeiro; valor se falso) | =SE(C2>=5;"Aprovado";"Reprovado") |
| **E** / **OU** | combinam testes | =SE(E(A2>=5;B2="Apto");"Aprovado";"Eliminado") |
| **PROCV** | procura um valor na **primeira coluna** de uma tabela e retorna o dado de outra coluna **na mesma linha** | =PROCV(E2;A2:C100;3;FALSO) |
| **ARRED**(número; casas) | arredonda | =ARRED(3,456;2) → 3,46 |
| **HOJE()** / **AGORA()** | data atual / data e hora atuais | |
| **CONCATENAR** / **CONCAT** | junta textos | |

> **Exemplo resolvido (SE):** uma planilha de candidatos tem a nota da prova objetiva em C2. Para mostrar "Classificado" se a nota for pelo menos 25 (50% de 50 questões) e "Eliminado" caso contrário: **=SE(C2>=25;"Classificado";"Eliminado")**.

> **Exemplo resolvido (PROCV):** numa tabela com matrícula na coluna A, nome na B e lotação na C, para achar a lotação da matrícula digitada em F1: **=PROCV(F1;A:C;3;FALSO)**. O **FALSO** (ou 0) exige correspondência **exata**.

> **Atenção:** **MÉDIA** ignora células **vazias**, mas considera células com **zero**. Ex.: MÉDIA de 10, vazio, 6 = 8; MÉDIA de 10, 0, 6 = 5,33.

## Erros comuns

| Erro | Significado |
|---|---|
| **#DIV/0!** | divisão por **zero** |
| **#NOME?** | nome de função **escrito errado** ou texto sem aspas |
| **#VALOR!** | tipo de dado errado (ex.: somar texto com número) |
| **#REF!** | referência a célula **inválida** (excluída) |
| **#N/D** | valor **não disponível** (ex.: PROCV não encontrou) |
| **####** | a coluna é **estreita** demais para mostrar o número |

## Recursos úteis

- **Alça de preenchimento** (o quadradinho no canto da célula): arrastando, **copia** fórmulas ou **continua sequências** (1, 2, 3...; jan, fev, mar...; segunda, terça...).
- **Classificar** (ordem crescente ou decrescente) e **Filtro** (mostrar só as linhas que atendem a um critério): Excel, guia **Dados**; Calc, menu **Dados**.
- **Formatação condicional**: muda a cor da célula conforme o valor (ex.: notas abaixo de 5 em vermelho).
- **Mesclar e centralizar**: une células (útil em títulos).
- **Congelar painéis**: mantém o cabeçalho visível ao rolar.
- **Gráficos**: colunas, barras, linhas, pizza (setores), dispersão (guia **Inserir** no Excel).
- **Tabela dinâmica**: resume grandes volumes de dados (ex.: total de ocorrências por bairro e por mês).
- **Validação de dados**: restringe o que pode ser digitado (ex.: só datas, só uma lista de opções).

### Atalhos de planilha

| Atalho | Função |
|---|---|
| **Ctrl + Home** | vai para a célula **A1** |
| **Ctrl + seta** | vai até o fim da região de dados |
| **F2** | **edita** a célula |
| **Ctrl + ;** | insere a **data** atual (Excel) |
| **Alt + =** | **AutoSoma** (Excel) |
| **Enter / Tab** | confirma e vai para baixo / para a direita |

> **Resumo:** célula = **coluna + linha** (B3); **A1:A10** é intervalo, **A1;A10** são duas células. Fórmula começa com **=**. Precedência: **( ) → % → ^ → * / → + − → & → comparação**. Referências: **A1** (relativa), **$A$1** (absoluta), **$A1/A$1** (mista); **F4** alterna (Calc: Shift + F4). Outra planilha: **Plan2!A1** (Excel) x **Planilha2.A1** (Calc). Funções: **SOMA, MÉDIA (ignora vazias), MÁXIMO, MÍNIMO, CONT.NÚM, CONT.VALORES, CONT.SE, SOMASE, SE, PROCV**. Erros: **#DIV/0!, #NOME?, #VALOR!, #REF!, #N/D, ####**.

## Teste rápido

1. Qual o resultado de =2+3^2? **11.**
2. A fórmula =A1*$C$1 em B1 é copiada para B5. Como fica? **=A5*$C$1.**
3. Qual função conta quantas células de B2:B100 têm a palavra "Apto"? **=CONT.SE(B2:B100;"Apto").**
4. O que significa o erro #DIV/0!? **Divisão por zero.**
