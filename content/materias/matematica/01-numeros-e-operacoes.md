---
titulo: Números, operações, MMC e MDC
nivel: 1
resumo: Conjuntos numéricos, ordem das operações, regras de sinais, potências e raízes, divisibilidade, números primos, MMC e MDC com problemas resolvidos.
---

## Conjuntos numéricos

| Conjunto | Símbolo | O que contém | Exemplos |
|---|---|---|---|
| **Naturais** | ℕ | 0, 1, 2, 3... | 0, 7, 150 |
| **Inteiros** | ℤ | naturais e seus **negativos** | −5, 0, 12 |
| **Racionais** | ℚ | todo número que pode ser escrito como **fração** a/b (b ≠ 0) | 1/2, −0,75, 3, 0,333... (dízima periódica) |
| **Irracionais** | 𝕀 | **não** podem ser escritos como fração: decimais **infinitos e não periódicos** | √2 = 1,4142..., π = 3,14159... |
| **Reais** | ℝ | racionais **+** irracionais | todos os anteriores |

Relação: **ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ**, e 𝕀 ⊂ ℝ.

> **Atenção:** **dízima periódica** (0,333... ou 2,1515...) é **racional** (0,333... = 1/3). Só é irracional o decimal infinito **sem** período.

## Ordem das operações

Resolva nesta ordem:

1. **parênteses ( )**, depois **colchetes [ ]**, depois **chaves { }**;
2. **potências e raízes**;
3. **multiplicações e divisões**, na ordem em que aparecem (da esquerda para a direita);
4. **adições e subtrações**, na ordem em que aparecem.

> **Exemplo:** 20 − 3 × [8 − (2 + 4)] ÷ 2
> = 20 − 3 × [8 − 6] ÷ 2
> = 20 − 3 × 2 ÷ 2
> = 20 − 6 ÷ 2
> = 20 − 3
> = **17**

> **Atenção:** um erro clássico é somar antes de multiplicar: 2 + 3 × 4 = 2 + 12 = **14** (e não 20).

## Regras de sinais

| Operação | Regra | Exemplos |
|---|---|---|
| **Multiplicação e divisão** | sinais **iguais** → **+**; sinais **diferentes** → **−** | (−3) × (−4) = 12; (−12) ÷ 3 = −4 |
| **Adição e subtração** | sinais iguais: **soma** e conserva o sinal; diferentes: **subtrai** e fica o sinal do maior (em módulo) | −5 − 3 = −8; −5 + 8 = 3; 5 − 8 = −3 |

## Potências e raízes

| Propriedade | Exemplo |
|---|---|
| aᵐ × aⁿ = aᵐ⁺ⁿ | 2³ × 2² = 2⁵ = 32 |
| aᵐ ÷ aⁿ = aᵐ⁻ⁿ | 5⁴ ÷ 5² = 5² = 25 |
| (aᵐ)ⁿ = aᵐˣⁿ | (3²)³ = 3⁶ = 729 |
| a⁰ = 1 (a ≠ 0) | 7⁰ = 1 |
| a⁻ⁿ = 1/aⁿ | 2⁻³ = 1/8 |
| Base negativa com expoente **par** → resultado **positivo**; **ímpar** → **negativo** | (−2)⁴ = 16; (−2)³ = −8 |

> **Atenção:** −2² = −4 (o sinal **não** está elevado), mas (−2)² = +4.

**Raízes**: √a × √b = √(a × b); √(a/b) = √a / √b. Exemplo: √50 = √(25 × 2) = 5√2.

## Divisibilidade

| Divisível por | Regra | Exemplo |
|---|---|---|
| **2** | termina em número **par** | 348 |
| **3** | a **soma dos algarismos** é divisível por 3 | 471 → 4+7+1 = 12 ✓ |
| **4** | os **dois últimos** algarismos formam número divisível por 4 (ou terminam em 00) | 1.316 → 16 ✓ |
| **5** | termina em **0 ou 5** | 2.345 |
| **6** | divisível por **2 e por 3** ao mesmo tempo | 474 |
| **9** | a soma dos algarismos é divisível por 9 | 3.618 → 18 ✓ |
| **10** | termina em **0** | 1.230 |

## Números primos

**Primo** é o número natural **maior que 1** que tem **exatamente dois divisores**: 1 e ele mesmo. Os primeiros: **2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47...**

- **2** é o **único primo par**.
- **1 não é primo** (só tem um divisor).
- Todo número composto pode ser **decomposto** em fatores primos: 360 = 2³ × 3² × 5.

## MMC: mínimo múltiplo comum

É o **menor** número que é **múltiplo** de todos os números dados. Aparece em problemas de **coincidência**: "**quando** os eventos acontecerão **juntos de novo**?".

> **Exemplo resolvido:** três guardas fazem rondas em uma praça. O primeiro passa pelo coreto a cada **12 minutos**, o segundo a cada **18 minutos** e o terceiro a cada **30 minutos**. Se passaram juntos às 8h, quando passarão juntos novamente?
> Decompondo: 12 = 2² × 3; 18 = 2 × 3²; 30 = 2 × 3 × 5.
> MMC = **maiores expoentes** de todos os fatores = 2² × 3² × 5 = 4 × 9 × 5 = **180 minutos** = 3 horas.
> Resposta: às **11h**.

## MDC: máximo divisor comum

É o **maior** número que **divide** todos os números dados. Aparece em problemas de **divisão em partes iguais, do maior tamanho possível**.

> **Exemplo resolvido:** a guarda recebeu 48 coletes, 72 lanternas e 120 apitos e quer montar kits **iguais**, com o **maior número possível de kits**, sem sobrar nada. Quantos kits?
> 48 = 2⁴ × 3; 72 = 2³ × 3²; 120 = 2³ × 3 × 5.
> MDC = **menores expoentes** dos fatores **comuns** = 2³ × 3 = **24 kits**.
> Cada kit terá 48 ÷ 24 = 2 coletes, 72 ÷ 24 = 3 lanternas e 120 ÷ 24 = 5 apitos.

| Pergunta do problema | Use |
|---|---|
| "**Quando** vão coincidir de novo?", "**menor** tempo/quantidade que é múltiplo" | **MMC** |
| "**Maior** tamanho possível", "dividir em partes **iguais**", "**maior** número de grupos iguais" | **MDC** |

> **Dica:** relação útil para **dois** números: **MMC(a, b) × MDC(a, b) = a × b**. Ex.: MMC(12, 18) = 36 e MDC(12, 18) = 6; 36 × 6 = 216 = 12 × 18. ✓

## Operações com números grandes e notação

- **Notação científica**: a × 10ⁿ, com 1 ≤ a < 10. Ex.: 3.500.000 = 3,5 × 10⁶; 0,0042 = 4,2 × 10⁻³.
- **Arredondamento**: se o algarismo seguinte é 5 ou mais, arredonda para cima (2,46 → 2,5; 2,44 → 2,4).

> **Resumo:** ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ; dízima periódica é **racional**; π e √2 são **irracionais**. Ordem: **parênteses → potências → multiplicação/divisão → adição/subtração**. Sinais iguais na multiplicação → **+**. Potência de base negativa: expoente **par** → positivo. **1 não é primo**; **2 é o único primo par**. **MMC** = maiores expoentes (coincidência); **MDC** = menores expoentes dos comuns (dividir em partes iguais máximas).

## Teste rápido

1. Quanto é 18 − 2 × (3 + 4)? **4** (18 − 14).
2. O número 0,777... é racional ou irracional? **Racional** (7/9).
3. Dois ônibus partem juntos às 6h; um volta ao ponto a cada 20 min e outro a cada 30 min. Quando partem juntos de novo? **Às 7h** (MMC = 60 min).
4. Qual o MDC de 36 e 60? **12.**
