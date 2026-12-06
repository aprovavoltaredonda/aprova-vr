---
titulo: Argumentação lógica, problemas de verdade e mentira, associação e sequências
nivel: 3
resumo: Argumentos válidos (modus ponens, modus tollens, silogismo), diagramas para quantificadores, problemas de verdade e mentira, tabelas de associação e sequências numéricas, de letras e figuras, incluindo PA e PG.
---

## Argumento válido

Um **argumento** tem **premissas** e uma **conclusão**. Ele é **válido** quando, **se as premissas forem verdadeiras, a conclusão é necessariamente verdadeira**. A validade depende da **forma**, não de as frases serem verdadeiras no mundo real.

### Formas válidas que caem

| Nome | Forma | Exemplo |
|---|---|---|
| **Modus ponens** (afirmação do antecedente) | Se p, então q. **p**. Logo, **q**. | Se há flagrante, o guarda prende. Há flagrante. Logo, o guarda prende. |
| **Modus tollens** (negação do consequente) | Se p, então q. **Não q**. Logo, **não p**. | Se choveu, a rua está molhada. A rua **não** está molhada. Logo, **não** choveu. |
| **Silogismo hipotético** (encadeamento) | Se p, então q. Se q, então r. Logo, se p, então r. | Se estudo, passo. Se passo, sou nomeado. Logo, se estudo, sou nomeado. |
| **Silogismo disjuntivo** | p ou q. **Não p**. Logo, **q**. | O suspeito fugiu de carro ou de moto. Não fugiu de carro. Logo, fugiu de moto. |

### Falácias (formas inválidas)

| Nome | Forma inválida | Por que falha |
|---|---|---|
| **Afirmação do consequente** | Se p, então q. **q**. Logo, p. | "Se choveu, a rua está molhada. A rua está molhada. Logo, choveu." Pode ter sido um caminhão-pipa. |
| **Negação do antecedente** | Se p, então q. **Não p**. Logo, não q. | "Se choveu, a rua está molhada. Não choveu. Logo, a rua não está molhada." Também falha pelo mesmo motivo. |

> **Dica:** com o "se... então", só tire conclusão em dois casos: **afirmou o primeiro** (conclua o segundo) ou **negou o segundo** (conclua a negação do primeiro).

### Técnica para questões de "qual conclusão é válida?"

1. Procure uma premissa **simples** (sem conectivo), ou a conclusão de um "e" (todas as partes são V).
2. Considere-a **verdadeira** e vá "derrubando" as outras premissas como dominós.
3. Escolha a alternativa que **decorre necessariamente**.

> **Exemplo resolvido:** Premissas: (1) Se Ana é guarda, então Bruno é policial. (2) Se Bruno é policial, então Carla é bombeira. (3) Carla **não** é bombeira.
> De (3), Carla não é bombeira. Por (2) com modus tollens: Bruno **não** é policial. Por (1) com modus tollens: Ana **não** é guarda.
> Conclusão válida: "**Ana não é guarda e Bruno não é policial**".

## Quantificadores e diagramas

| Proposição | Diagrama |
|---|---|
| **Todo A é B** | o círculo A **dentro** do círculo B |
| **Nenhum A é B** | círculos **separados** |
| **Algum A é B** | círculos com **interseção** (pelo menos um elemento em comum) |
| **Algum A não é B** | há uma parte de A **fora** de B |

> **Exemplo resolvido:** "Todo guarda é servidor público. Algum servidor público é professor." Pode-se concluir que algum guarda é professor? **Não necessariamente**: os professores podem estar na parte dos servidores que **não** são guardas. O diagrama permite as duas situações; a conclusão não é **obrigatória**.

> **Exemplo:** "Nenhum aprovado faltou ao TAF. Pedro faltou ao TAF." Conclusão válida: **Pedro não foi aprovado**.

## Problemas de verdade e mentira

Método: **suponha** que uma pessoa diz a verdade e veja se aparece **contradição** com as regras do problema. Se aparecer, a suposição está errada.

> **Exemplo resolvido:** três suspeitos de um furto, sabendo-se que **apenas um** deles é o culpado e que **apenas um** diz a verdade.
> - A: "B é o culpado."
> - B: "Eu não sou o culpado."
> - C: "Eu não sou o culpado."
>
> Observe: as falas de A e B são **contraditórias** entre si ("B é culpado" x "B não é culpado"): exatamente uma delas é verdadeira. Como **só um** diz a verdade, quem diz a verdade é A ou B, e **C mente**. Se C mente, "eu não sou o culpado" é falso: **C é o culpado**.
> Conferindo: C é culpado → A ("B é culpado") mente; B ("eu não sou") diz a verdade; C mente. Só **um** diz a verdade (B). ✓

> **Dica:** procure primeiro **duas afirmações contraditórias**: uma delas, necessariamente, é verdadeira e a outra, falsa. Isso costuma resolver o problema rapidamente.

## Problemas de associação (tabela lógica)

Monte uma **tabela** com as categorias e vá marcando **X** (não) e **✓** (sim) a partir das pistas. Cada linha e cada coluna tem **um único** ✓.

> **Exemplo resolvido:** três guardas (Lia, Rui e Téo) trabalham em três bairros (Aterrado, Retiro e Vila) em turnos diferentes. Pistas: (1) Lia não trabalha no Retiro; (2) Rui trabalha na Vila; (3) quem trabalha no Aterrado não é Téo.
>
> | | Aterrado | Retiro | Vila |
> |---|---|---|---|
> | Lia | ✓ | X | X |
> | Rui | X | X | ✓ |
> | Téo | X | ✓ | X |
>
> Rui = Vila (2). Sobram Aterrado e Retiro para Lia e Téo. Téo não está no Aterrado (3), então Téo = Retiro e **Lia = Aterrado** (compatível com 1).

## Sequências

### Numéricas: identifique a regra

| Sequência | Regra | Próximo |
|---|---|---|
| 3, 7, 11, 15, ... | soma 4 | 19 |
| 2, 6, 18, 54, ... | multiplica por 3 | 162 |
| 1, 4, 9, 16, 25, ... | quadrados perfeitos | 36 |
| 1, 1, 2, 3, 5, 8, ... | cada termo é a **soma dos dois anteriores** (Fibonacci) | 13 |
| 2, 3, 5, 8, 12, ... | soma 1, 2, 3, 4... | 17 |
| 10, 8, 11, 9, 12, 10, ... | alterna −2 e +3 | 13 |

### Progressão aritmética (PA)

Cada termo é o anterior **mais uma razão r**.

- **Termo geral**: **aₙ = a₁ + (n − 1) × r**
- **Soma dos n primeiros**: **Sₙ = (a₁ + aₙ) × n / 2**

> **Exemplo:** a guarda tinha 50 agentes em 2020 e contrata 6 por ano. Quantos terá em 2030 (11º termo)? a₁₁ = 50 + 10 × 6 = **110**.
> **Exemplo:** soma de 1 a 100: S = (1 + 100) × 100 / 2 = **5.050**.

### Progressão geométrica (PG)

Cada termo é o anterior **multiplicado por uma razão q**.

- **Termo geral**: **aₙ = a₁ × qⁿ⁻¹**

> **Exemplo:** um boato é contado a 3 pessoas no 1º dia, e cada pessoa conta a 3 novas no dia seguinte (3, 9, 27...). No 5º dia, quantas pessoas novas ouvem? a₅ = 3 × 3⁴ = **243**.

### Sequências de letras e figuras

- Converta letras em **números** (posição no alfabeto: A = 1, B = 2...): A, C, F, J, ... → 1, 3, 6, 10 (soma 2, 3, 4) → próximo: 15 = **O**.
- Em figuras, observe **rotação**, **quantidade** de elementos, **cor** e **posição**, separadamente.
- **Ciclos** (padrões que se repetem): use o **resto da divisão**. Ex.: o padrão "verde, amarelo, vermelho" se repete; qual a cor da 100ª posição? 100 ÷ 3 = 33, resto **1** → 1ª cor do ciclo: **verde**.

> **Exemplo (calendário):** se 1º de março de um ano caiu numa segunda-feira, em que dia da semana cai 1º de abril? Março tem 31 dias: 31 ÷ 7 = 4 semanas e resto **3** → segunda + 3 = **quinta-feira**.

> **Resumo:** válidos: **modus ponens** (afirma o 1º → conclui o 2º), **modus tollens** (nega o 2º → nega o 1º), **silogismo hipotético** e **disjuntivo**; falácias: afirmar o consequente e negar o antecedente. Quantificadores: **todo** (dentro), **nenhum** (separado), **algum** (interseção). Verdade/mentira: procure **afirmações contraditórias**. Associação: **tabela** com X e ✓. **PA**: aₙ = a₁ + (n − 1)r; Sₙ = (a₁ + aₙ)n/2. **PG**: aₙ = a₁·qⁿ⁻¹. Ciclos: **resto da divisão**.

## Teste rápido

1. "Se o alarme tocou, houve invasão. Não houve invasão." Conclusão? **O alarme não tocou.**
2. Próximo termo de 5, 10, 20, 40, ...? **80.**
3. Qual o 20º termo da PA 7, 10, 13, ...? **64** (7 + 19 × 3).
4. Se hoje é sábado, que dia da semana será daqui a 100 dias? **Segunda-feira** (100 ÷ 7 deixa resto 2).
