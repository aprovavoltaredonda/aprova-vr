---
titulo: Estatística básica, gráficos e funções
nivel: 2
resumo: Média, mediana e moda, leitura de tabelas e gráficos (barras, linhas, setores), função do 1º grau e do 2º grau com interpretação de gráficos.
---

## Medidas de tendência central

| Medida | O que é | Como calcular |
|---|---|---|
| **Média** aritmética | o "valor equilibrado" | soma dos valores ÷ quantidade |
| **Mediana** | o valor **do meio** da lista **ordenada** | ordene; se a quantidade for **ímpar**, é o termo central; se **par**, é a **média dos dois centrais** |
| **Moda** | o valor que **mais se repete** | conte as repetições (pode haver mais de uma moda ou nenhuma) |

> **Exemplo resolvido:** ocorrências atendidas pela guarda em 7 dias: **12, 8, 15, 8, 10, 20, 11**.
> Média = (12 + 8 + 15 + 8 + 10 + 20 + 11)/7 = 84/7 = **12**.
> Mediana: ordene: 8, 8, 10, **11**, 12, 15, 20 → 7 valores (ímpar), o 4º é **11**.
> Moda: **8** (aparece duas vezes).

> **Exemplo com quantidade par:** notas 5, 7, 8, 10 → mediana = (7 + 8)/2 = **7,5**.

> **Atenção:** a **média** é muito afetada por **valores extremos**; a **mediana**, não. Ex.: salários de 2, 2, 3, 3 e 40 mil: média = 10 mil (não representa ninguém), mediana = 3 mil.

### Média que muda

> **Exemplo:** a média de idade de 5 guardas é 30 anos. Entra um novo guarda e a média passa a 31. Qual a idade dele?
> Soma inicial = 5 × 30 = 150. Soma nova = 6 × 31 = 186. Idade = 186 − 150 = **36 anos**.

## Leitura de tabelas e gráficos

As bancas trazem gráficos de **estatísticas de segurança** e pedem interpretação. Regras de ouro:

1. **Leia o título, as legendas e as unidades** (mil? %? por 100 mil habitantes?).
2. Verifique se o eixo começa em **zero** (gráficos com eixo "cortado" exageram diferenças).
3. **Calcule** antes de concluir: "dobrou", "caiu pela metade", "aumentou 25%".
4. Separe o que o gráfico **mostra** do que ele **não** mostra (correlação não é causa).

| Gráfico | Melhor para |
|---|---|
| **Barras/colunas** | **comparar** quantidades entre categorias (ex.: roubos por bairro) |
| **Linhas** | mostrar a **evolução no tempo** (ex.: homicídios por ano) |
| **Setores** ("pizza") | mostrar **partes de um todo** (percentuais que somam 100%) |
| **Histograma** | distribuição de dados em **faixas** (ex.: idades dos candidatos) |

> **Exemplo de interpretação:** um gráfico de setores mostra que, das 400 ocorrências do mês, 30% foram de perturbação do sossego, 25% de trânsito, 20% de furto e o resto de outros tipos. Quantas foram de "outros"? 100% − 75% = 25% de 400 = **100**. E num setor de 25%, o ângulo central é 25% de 360° = **90°**.

> **Exemplo de taxa:** o bairro A teve 50 roubos e 20 mil habitantes; o bairro B, 80 roubos e 64 mil habitantes. Qual é mais perigoso, proporcionalmente? Taxa A = 50/20.000 = 2,5 por mil; B = 80/64.000 = 1,25 por mil. O bairro **A** tem o **dobro** da taxa, apesar de menos roubos em número absoluto.

## Função do 1º grau (função afim)

Forma: **f(x) = ax + b**.

- **a** é a **taxa de variação** (coeficiente angular): quanto y muda quando x aumenta 1.
- **b** é o **valor inicial** (coeficiente linear): onde a reta corta o eixo y.
- Se **a > 0**, a função é **crescente**; se **a < 0**, **decrescente**.
- O gráfico é uma **reta**.
- **Raiz** (zero da função): onde f(x) = 0 → x = −b/a.

> **Exemplo:** uma empresa de reboque cobra R$ 80 fixos mais R$ 5 por km rodado. Custo: **C(x) = 5x + 80**. Para 30 km: C = 5 × 30 + 80 = **R$ 230**. Com R$ 330, quantos km? 5x + 80 = 330 → x = **50 km**.

> **Exemplo:** se uma reta passa pelos pontos (0, 10) e (4, 30), então b = 10 e a = (30 − 10)/(4 − 0) = 5 → **f(x) = 5x + 10**.

## Função do 2º grau (função quadrática)

Forma: **f(x) = ax² + bx + c** (a ≠ 0). O gráfico é uma **parábola**.

- **a > 0**: concavidade para **cima** (tem ponto de **mínimo**).
- **a < 0**: concavidade para **baixo** (tem ponto de **máximo**).
- As **raízes** são as soluções de ax² + bx + c = 0 (pontos em que a parábola corta o eixo x).
- **Vértice**: **xᵥ = −b/2a** e **yᵥ = −Δ/4a** (valor máximo ou mínimo da função).

> **Exemplo resolvido:** o lucro de um evento é L(x) = −x² + 40x − 300, em que x é o preço do ingresso. Qual preço dá o lucro máximo e quanto é esse lucro?
> a = −1 (parábola para baixo, tem máximo). xᵥ = −40/(2 × −1) = **20**.
> L(20) = −400 + 800 − 300 = **100**. Preço de R$ 20 e lucro máximo de 100.

> **Exemplo:** um objeto lançado para cima tem altura h(t) = −5t² + 20t (em metros, t em segundos). Altura máxima: tᵥ = −20/(−10) = 2 s; h(2) = −20 + 40 = **20 m**. Volta ao chão quando h = 0: −5t² + 20t = 0 → t(−5t + 20) = 0 → t = 0 ou **t = 4 s**.

> **Resumo:** **média** (soma ÷ n), **mediana** (meio da lista **ordenada**; se par, média dos dois centrais), **moda** (mais frequente); média é sensível a extremos. Gráfico de **barras** compara, de **linhas** mostra tempo, de **setores** mostra partes de 100% (1% = 3,6°). Compare **taxas**, não só números absolutos. Função afim **f(x) = ax + b**: reta; **a** = taxa, **b** = valor inicial. Quadrática: parábola; **a > 0** mínimo, **a < 0** máximo; vértice **xᵥ = −b/2a**.

## Teste rápido

1. Qual a mediana de 3, 9, 4, 7, 5, 6? **5,5** (ordenados: 3, 4, 5, 6, 7, 9).
2. A média de 4 números é 15. Somando um quinto número, a média vira 16. Qual é esse número? **20.**
3. Em f(x) = −3x + 12, a função é crescente ou decrescente? **Decrescente.** Qual a raiz? **x = 4.**
4. Em f(x) = x² − 6x + 5, qual o x do vértice? **3** (ponto de mínimo).
