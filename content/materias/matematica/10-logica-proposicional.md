---
titulo: Lógica proposicional: proposições, conectivos, tabelas-verdade e equivalências
nivel: 3
resumo: O que é proposição, os conectivos (não, e, ou, ou exclusivo, se...então, se e somente se), tabelas-verdade, tautologia e contradição, negações (incluindo De Morgan) e equivalências da condicional.
---

## Proposição

**Proposição** é uma frase **declarativa** que pode ser classificada como **verdadeira (V)** ou **falsa (F)**, nunca as duas ao mesmo tempo.

| É proposição | **Não** é proposição |
|---|---|
| "Volta Redonda fica no Rio de Janeiro." (V) | perguntas: "Que horas são?" |
| "2 + 2 = 5." (F) | ordens: "Feche a porta." |
| "O guarda está de folga." | exclamações: "Que dia lindo!" |
| | frases com variável indeterminada: "x + 3 = 7" (sentença aberta) |
| | paradoxos: "Esta frase é falsa." |

## Os conectivos

| Conectivo | Símbolo | Nome | Quando é **verdadeiro** |
|---|---|---|---|
| **não p** | ¬p ou ~p | negação | quando p é **falso** |
| **p e q** | p ∧ q | conjunção | **só** quando **as duas** são verdadeiras |
| **p ou q** | p ∨ q | disjunção (inclusiva) | quando **pelo menos uma** é verdadeira |
| **ou p ou q** | p ⊻ q | disjunção **exclusiva** | quando **exatamente uma** é verdadeira (valores **diferentes**) |
| **se p, então q** | p → q | condicional | **sempre**, **exceto** quando p é **V** e q é **F** ("**Vera Fischer** é falsa": **V → F = F**) |
| **p se e somente se q** | p ↔ q | bicondicional | quando p e q têm o **mesmo** valor |

### Tabela-verdade completa

| p | q | p ∧ q | p ∨ q | p ⊻ q | p → q | p ↔ q |
|---|---|---|---|---|---|---|
| V | V | **V** | V | F | V | **V** |
| V | F | F | V | **V** | **F** | F |
| F | V | F | V | **V** | V | F |
| F | F | F | **F** | F | V | **V** |

Macetes:

- **E**: só é V se **todas** forem V (um F derruba tudo).
- **OU**: só é F se **todas** forem F.
- **SE... ENTÃO**: só é F na combinação **V → F** ("Vera Fischer").
- **SE E SOMENTE SE**: V quando os valores são **iguais**.
- **OU EXCLUSIVO**: V quando os valores são **diferentes**.

> **Exemplo:** "Se chover, então o TAF será adiado." Essa promessa só é **quebrada** (falsa) se **choveu** (V) e o TAF **não** foi adiado (F). Se não choveu, a frase é verdadeira, tenha o TAF sido adiado ou não.

### Número de linhas da tabela-verdade

Com **n** proposições simples, a tabela tem **2ⁿ** linhas. Com 3 proposições: 2³ = **8** linhas.

## Tautologia, contradição e contingência

| Tipo | Resultado da tabela | Exemplo |
|---|---|---|
| **Tautologia** | **sempre V** | p ∨ ¬p ("Ou chove ou não chove") |
| **Contradição** | **sempre F** | p ∧ ¬p ("Chove e não chove") |
| **Contingência** | às vezes V, às vezes F | p → q |

## Negações (o assunto que mais cai)

| Proposição | Negação |
|---|---|
| p | **não p** |
| **p e q** | **não p ou não q** (De Morgan: troca "e" por "ou" e nega as duas) |
| **p ou q** | **não p e não q** (De Morgan) |
| **se p, então q** | **p e não q** (mantém a primeira, **e**, nega a segunda) |
| **p se e somente se q** | **ou p ou q** (exclusivo), ou ainda "p se e somente se não q" |

> **Exemplo:** negação de "O guarda está armado **e** de colete": "O guarda **não** está armado **ou não** está de colete".
> **Exemplo:** negação de "Se o candidato faltar, então será eliminado": "O candidato **faltou e não** foi eliminado".

> **Atenção:** a negação da condicional **não** é outra condicional. A resposta "Se o candidato não faltar, então não será eliminado" está **errada** (essa é a **inversa**, que não é equivalente nem negação).

### Negação de quantificadores

| Proposição | Negação |
|---|---|
| **Todo** A é B | **Algum** A **não** é B (existe pelo menos um A que não é B) |
| **Algum** A é B | **Nenhum** A é B |
| **Nenhum** A é B | **Algum** A é B |

> **Exemplo:** negação de "**Todos** os guardas fizeram o curso": "**Algum** guarda **não** fez o curso" (e **não** "nenhum guarda fez o curso").

## Equivalências da condicional

"**Se p, então q**" é **equivalente** a:

1. **Se não q, então não p** (**contrapositiva**): inverte a ordem e nega as duas;
2. **Não p ou q**: nega a primeira, troca o "se...então" por "ou" e mantém a segunda.

> **Exemplo:** "Se estudo, então passo" equivale a:
> - "Se **não** passo, então **não** estudo" (contrapositiva);
> - "**Não** estudo **ou** passo".

| Forma | Equivalente a "se p, então q"? |
|---|---|
| se não q, então não p (**contrapositiva**) | **sim** |
| não p ou q | **sim** |
| se q, então p (**recíproca**) | **não** |
| se não p, então não q (**inversa**) | **não** |

> **Dica de prova:** no "se... então", **"inverte e nega" (contrapositiva) é equivalente**; **"só inverte" ou "só nega" não é**.

### Outras equivalências úteis

- **p ↔ q** equivale a **(p → q) ∧ (q → p)**.
- **Dupla negação**: ¬(¬p) equivale a p. "Não é verdade que o guarda não está armado" = "O guarda está armado".

## Condição suficiente e necessária

Em **p → q**:

- **p é condição suficiente para q** (basta p acontecer para q acontecer);
- **q é condição necessária para p** (sem q, não há p).

> **Exemplo:** "Se é guarda municipal de VR, então é servidor público". Ser guarda de VR é **suficiente** para ser servidor; ser servidor é **necessário** para ser guarda de VR (mas não suficiente).

> **Resumo:** proposição = frase declarativa **V ou F** (perguntas, ordens e sentenças abertas não são). **E**: V só se todas V; **OU**: F só se todas F; **SE...ENTÃO**: F só em **V → F**; **SSE**: V se iguais; **OU EXCLUSIVO**: V se diferentes. Linhas: **2ⁿ**. Negações: **e ↔ ou** (De Morgan); **¬(p → q) = p ∧ ¬q**; **todo → algum não**; **algum → nenhum**. Equivalentes da condicional: **contrapositiva** (¬q → ¬p) e **¬p ∨ q**. Em p → q: p **suficiente**, q **necessária**.

## Teste rápido

1. "Se 2 + 2 = 5, então Volta Redonda fica em SP." É V ou F? **Verdadeira** (antecedente falso).
2. Negue: "Pedro é guarda ou policial." **Pedro não é guarda e não é policial.**
3. Equivalente a "Se o carro é novo, então tem air bag": **Se o carro não tem air bag, então não é novo.**
4. Negue: "Todos os aprovados fizeram o TAF." **Algum aprovado não fez o TAF.**
