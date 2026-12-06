---
titulo: Análise combinatória e probabilidade
nivel: 2
resumo: Princípio fundamental da contagem, fatorial, permutação (com e sem repetição), arranjo, combinação, quando usar cada um e probabilidade simples, complementar, da união e de eventos independentes.
---

## Princípio fundamental da contagem (PFC)

Se uma decisão tem **m** maneiras e outra, **independente**, tem **n** maneiras, as duas juntas têm **m × n** maneiras.

> **Exemplo:** um guarda tem 3 calças, 4 camisas e 2 pares de botas no uniforme (todas compatíveis). Quantos uniformes diferentes pode montar? 3 × 4 × 2 = **24**.

> **Exemplo:** quantas placas no padrão antigo (3 letras e 4 algarismos) podiam existir? 26 × 26 × 26 × 10 × 10 × 10 × 10 = 26³ × 10⁴ = **175.760.000**.

> **Exemplo (sem repetição):** quantas senhas de 4 algarismos **distintos** existem? 10 × 9 × 8 × 7 = **5.040**.

## Fatorial

**n! = n × (n − 1) × (n − 2) × ... × 1**. Por definição, **0! = 1**.

| n | n! |
|---|---|
| 3 | 6 |
| 4 | 24 |
| 5 | 120 |
| 6 | 720 |
| 7 | 5.040 |

> **Dica:** simplifique antes de calcular: 8!/6! = 8 × 7 × 6!/6! = **56**.

## Permutação: arrumar todos os elementos

**Permutação simples**: maneiras de **ordenar n elementos distintos**: **Pₙ = n!**

> **Exemplo:** de quantas maneiras 5 guardas podem formar uma fila? 5! = **120**.

**Anagramas**: permutações das letras de uma palavra.
- "AMOR" (letras distintas): 4! = **24** anagramas.
- **Com repetição**: divide-se pelo fatorial das repetições. "ARARA" (5 letras: A aparece 3 vezes, R 2 vezes): 5!/(3! × 2!) = 120/12 = **10**.

**Permutação circular** (pessoas em volta de uma mesa redonda): **(n − 1)!** Ex.: 6 pessoas numa mesa redonda: 5! = **120**.

## Arranjo e combinação: escolher alguns

| | **Arranjo** | **Combinação** |
|---|---|---|
| A **ordem** importa? | **sim** | **não** |
| Fórmula | **A(n, p) = n! / (n − p)!** | **C(n, p) = n! / [p! (n − p)!]** |
| Exemplos | escolher **presidente, vice e secretário**; **pódio** (1º, 2º, 3º); senhas | escolher uma **comissão**, uma **equipe**, um **grupo** sem cargos; apertos de mão; jogos da loteria |

> **Teste prático:** troque a ordem dos escolhidos. Se a situação **muda** (João presidente e Maria vice ≠ Maria presidente e João vice), é **arranjo**. Se **não muda** (equipe com João e Maria = equipe com Maria e João), é **combinação**.

> **Exemplo (arranjo):** de 8 candidatos, quantas formas de escolher o 1º, o 2º e o 3º colocados? A(8, 3) = 8 × 7 × 6 = **336**.

> **Exemplo (combinação):** de 8 guardas, quantas equipes de 3 podem ser formadas para uma ronda? C(8, 3) = (8 × 7 × 6)/(3 × 2 × 1) = 336/6 = **56**.

> **Exemplo (combinação com condição):** uma comissão de 4 pessoas será escolhida entre 6 homens e 5 mulheres, com **exatamente 2 mulheres**. C(5, 2) × C(6, 2) = 10 × 15 = **150**.

> **Exemplo (apertos de mão):** 10 pessoas numa reunião se cumprimentam uma única vez cada par. C(10, 2) = (10 × 9)/2 = **45** apertos.

## Probabilidade

**P(evento) = casos favoráveis / casos possíveis** (com casos **igualmente prováveis**). O resultado fica entre **0** (impossível) e **1** (certo), ou 0% e 100%.

> **Exemplo:** num dado comum, a probabilidade de sair número par: casos favoráveis {2, 4, 6} = 3; possíveis = 6 → P = 3/6 = **1/2 = 50%**.

> **Exemplo:** numa urna com 5 bolas azuis e 3 vermelhas, a probabilidade de tirar vermelha: **3/8 = 37,5%**.

### Evento complementar

**P(não A) = 1 − P(A)**. Útil para "**pelo menos um**".

> **Exemplo:** lançando uma moeda 3 vezes, qual a probabilidade de sair **pelo menos uma cara**? P(nenhuma cara) = P(três coroas) = (1/2)³ = 1/8. P(pelo menos uma cara) = 1 − 1/8 = **7/8**.

### União de eventos

**P(A ou B) = P(A) + P(B) − P(A e B)**. Se os eventos forem **mutuamente exclusivos** (não acontecem juntos), P(A e B) = 0.

> **Exemplo:** num baralho de 52 cartas, a probabilidade de tirar um **rei** ou uma carta de **copas**: P(rei) = 4/52; P(copas) = 13/52; P(rei de copas) = 1/52. P = (4 + 13 − 1)/52 = 16/52 = **4/13**.

### Eventos independentes (um "e" outro, em sequência)

**P(A e B) = P(A) × P(B)**, quando um não interfere no outro.

> **Exemplo:** a probabilidade de um radar estar funcionando é 0,9, e a de um segundo radar, independente, é 0,8. Probabilidade de **os dois** funcionarem: 0,9 × 0,8 = **0,72 = 72%**. De **nenhum** funcionar: 0,1 × 0,2 = **0,02 = 2%**.

### Sem reposição

> **Exemplo:** numa caixa há 4 coletes P e 6 coletes M. Retiram-se 2 coletes, **sem reposição**. Probabilidade de os dois serem P: (4/10) × (3/9) = 12/90 = **2/15**.

> **Atenção:** "**e**" em sequência → **multiplica**; "**ou**" → **soma** (descontando a interseção). "**Pelo menos um**" → use o **complementar**.

> **Resumo:** **PFC**: multiplique as possibilidades de cada etapa. **n!** (0! = 1). **Permutação** (todos, ordenar): n!; com repetição, divide pelos fatoriais das repetições; circular (n − 1)!. **Arranjo** (escolher, ordem importa): n!/(n − p)!. **Combinação** (escolher, ordem não importa): n!/[p!(n − p)!]. Probabilidade = **favoráveis/possíveis**; complementar **1 − P**; "ou" soma; "e" (independentes) multiplica.

## Teste rápido

1. Quantos anagramas tem a palavra "GUARDA"? **360** (6!/2!, porque o A se repete).
2. De 10 candidatos, quantas duplas podem ser formadas? **45.**
3. Quantas formas de escolher presidente e vice entre 10 pessoas? **90.**
4. Lançando dois dados, qual a probabilidade de a soma ser 7? **1/6** (6 casos em 36).
