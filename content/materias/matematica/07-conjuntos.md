---
titulo: Teoria dos conjuntos e diagramas de Venn
nivel: 2
resumo: Notação, pertinência e inclusão, união, interseção, diferença e complementar, número de elementos da união e problemas com dois e três conjuntos resolvidos pelo diagrama.
---

## Noções e notação

- **Conjunto**: coleção de objetos (elementos). Ex.: A = {1, 2, 3}.
- **Pertinência** (elemento e conjunto): **∈** (pertence) e **∉** (não pertence). Ex.: 2 ∈ A; 5 ∉ A.
- **Inclusão** (conjunto e conjunto): **⊂** (está contido) e **⊄**. Ex.: {1, 2} ⊂ A.
- **Conjunto vazio**: ∅ ou { }. Está contido em **qualquer** conjunto.
- **Conjunto unitário**: um só elemento.
- **Número de subconjuntos** de um conjunto com n elementos: **2ⁿ**. Ex.: A = {1, 2, 3} tem 2³ = **8** subconjuntos (incluindo ∅ e o próprio A).

> **Atenção:** não confunda: **elemento** com conjunto usa **∈**; **conjunto** com conjunto usa **⊂**. "{1} ∈ A" está errado se A = {1, 2, 3}; o certo é "{1} ⊂ A" ou "1 ∈ A".

## Operações

| Operação | Símbolo | Significado | Exemplo (A = {1, 2, 3, 4}, B = {3, 4, 5}) |
|---|---|---|---|
| **União** | A ∪ B | elementos que estão em A **ou** em B (ou em ambos) | {1, 2, 3, 4, 5} |
| **Interseção** | A ∩ B | elementos que estão em A **e** em B | {3, 4} |
| **Diferença** | A − B | elementos de A que **não** estão em B ("só A") | {1, 2} |
| **Complementar** | Aᶜ (em relação ao universo U) | o que falta em A para completar U | se U = {1, ..., 6}: Aᶜ = {5, 6} |

> **Dica:** **"ou" → união (∪)**; **"e" → interseção (∩)**; **"apenas", "somente", "só" → diferença**.

## Número de elementos da união

Para **dois** conjuntos:

**n(A ∪ B) = n(A) + n(B) − n(A ∩ B)**

Subtrai-se a interseção porque ela foi **contada duas vezes**.

Para **três** conjuntos:

**n(A ∪ B ∪ C) = n(A) + n(B) + n(C) − n(A ∩ B) − n(A ∩ C) − n(B ∩ C) + n(A ∩ B ∩ C)**

## O método do diagrama de Venn (o mais seguro)

**Comece sempre pela interseção mais interna** e vá "descontando" para fora.

> **Exemplo resolvido (dois conjuntos):** numa turma de formação da guarda com 50 alunos, 30 sabem dirigir moto, 25 sabem dirigir carro de categoria D e 8 não sabem nenhum dos dois. Quantos sabem os dois?
> Quem sabe pelo menos um: 50 − 8 = **42**.
> n(M ∪ D) = n(M) + n(D) − n(M ∩ D) → 42 = 30 + 25 − x → **x = 13**.
> Diagrama: só moto = 30 − 13 = 17; só D = 25 − 13 = 12; ambos = 13; nenhum = 8. Total: 17 + 12 + 13 + 8 = 50. ✓

> **Exemplo resolvido (três conjuntos):** numa pesquisa com 100 moradores sobre os serviços que querem mais perto de casa: 50 querem **posto de saúde** (S), 40 querem **escola** (E) e 35 querem **base da guarda** (G). Ainda: 15 querem S e E; 12 querem S e G; 10 querem E e G; 5 querem os três. Quantos não querem nenhum?
>
> Preencha de dentro para fora:
> - os três: **5**;
> - só S e E (sem G): 15 − 5 = **10**; só S e G: 12 − 5 = **7**; só E e G: 10 − 5 = **5**;
> - só S: 50 − (10 + 7 + 5) = **28**; só E: 40 − (10 + 5 + 5) = **20**; só G: 35 − (7 + 5 + 5) = **18**.
>
> Total que quer pelo menos um: 28 + 20 + 18 + 10 + 7 + 5 + 5 = **93**. Nenhum: 100 − 93 = **7**.
> Conferindo pela fórmula: 50 + 40 + 35 − 15 − 12 − 10 + 5 = 93. ✓

> **Atenção:** a pegadinha clássica é usar "15 querem S e E" como se fosse "**só** S e E". O número dado inclui quem quer **os três**: é preciso **descontar** a interseção tripla.

## Problemas com "pelo menos", "no máximo" e "apenas"

| Expressão | Significado no diagrama |
|---|---|
| "**pelo menos um**" | a **união** (todo mundo menos os que estão fora de tudo) |
| "**apenas um**" / "**somente um**" | soma das regiões "só A", "só B", "só C" |
| "**exatamente dois**" | soma das regiões de interseção dupla, **sem** a tripla |
| "**nenhum**" | quem está **fora** de todos os conjuntos |

> **Exemplo:** no problema dos 100 moradores, quantos querem **exatamente dois** serviços? 10 + 7 + 5 = **22**. E **apenas um**? 28 + 20 + 18 = **66**.

## Problemas de máximo e mínimo da interseção

> **Exemplo:** de 60 guardas, 45 fizeram curso de primeiros socorros e 38 fizeram curso de direção defensiva. **No mínimo**, quantos fizeram os dois?
> Se ninguém ficou sem curso, a interseção mínima = 45 + 38 − 60 = **23**. **No máximo**, a interseção é o **menor** dos dois conjuntos: **38**.

> **Resumo:** **∈** (elemento) x **⊂** (conjunto); vazio está contido em todos; subconjuntos = **2ⁿ**. **União** = "ou"; **interseção** = "e"; **diferença** = "só". **n(A ∪ B) = n(A) + n(B) − n(A ∩ B)**. No diagrama, comece **pelo meio** (interseção tripla) e desconte para fora. "Pelo menos um" = união; "exatamente dois" = interseções duplas sem a tripla; "nenhum" = total − união.

## Teste rápido

1. Quantos subconjuntos tem um conjunto de 4 elementos? **16.**
2. Se A = {a, b, c} e B = {b, c, d}, quem é A − B? **{a}.**
3. Em 40 pessoas, 25 leem jornal, 20 assistem TV e 10 fazem as duas coisas. Quantas não fazem nenhuma? **5** (40 − 35).
4. "No mínimo" quantos fazem as duas coisas, se 30 de 50 gostam de A e 35 de 50 gostam de B? **15.**
