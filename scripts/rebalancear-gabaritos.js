'use strict';
// Reordena as alternativas das questões base para que o gabarito fique distribuído entre A e E.
// Uso: node scripts/rebalancear-gabaritos.js [--aplicar]
// Sem --aplicar, só mostra a distribuição antes/depois. Não mexe em questões cujo comentário
// cita letras de alternativas, nem nas que têm alternativas numéricas (que ficam em ordem crescente).
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const dir = path.join(__dirname, '..', 'content', 'questoes');
const aplicar = process.argv.includes('--aplicar');
const CITA_LETRA = /(?:^|[\s(;,])[A-E](?:\)|,|;|:|\s+(?:e|é|ou|contradiz|seria|tem|inverte|são|está|teria)\b)|\b(?:Em|em|alternativa|letra|Gabarito)\s+[A-E]\b/;
const NUMERICA = /^(?:R\$\s*)?[\d.,]+(?:\s|$)|^\d/;
const ALT = /^([A-E])\)\s+(.*)$/;

const contagem = [0, 0, 0, 0, 0];
const antes = [0, 0, 0, 0, 0];
const arquivos = fs.readdirSync(dir).filter((f) => f.endsWith('.md'));
const planos = [];

for (const f of arquivos) {
  const texto = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n');
  const partes = texto.split(/^(?=### )/m);
  const blocos = partes.map((b) => {
    if (!b.startsWith('### ')) return { b, fixo: true };
    const linhas = b.split('\n');
    const idxAlts = [];
    linhas.forEach((l, i) => { const m = l.match(ALT); if (m && m[1].charCodeAt(0) - 65 === idxAlts.length) idxAlts.push(i); });
    const ig = linhas.findIndex((l) => /^Gabarito:\s*[A-E]/.test(l));
    const ic = linhas.findIndex((l) => /^Coment[aá]rio:/.test(l));
    if (ig < 0 || idxAlts.length < 2) return { b, fixo: true };
    const correta = linhas[ig].match(/^Gabarito:\s*([A-E])/)[1].charCodeAt(0) - 65;
    const alts = idxAlts.map((i) => linhas[i].match(ALT)[2]);
    const comentario = ic >= 0 ? linhas.slice(ic).join(' ') : '';
    antes[correta]++;
    const fixo = CITA_LETRA.test(comentario) || alts.every((a) => NUMERICA.test(a.trim())) || alts.some((a) => /anteriores/i.test(a));
    return { b, linhas, idxAlts, ig, correta, alts, fixo, hash: crypto.createHash('md5').update(linhas[0]).digest()[0] };
  });
  for (const bl of blocos) if (bl.linhas && bl.fixo) contagem[bl.correta]++;
  planos.push({ f, blocos });
}

// Distribui as questões livres pela letra menos usada (desempate pelo hash, para ficar estável).
for (const { blocos } of planos) {
  for (const bl of blocos) {
    if (!bl.linhas || bl.fixo) continue;
    const n = bl.alts.length;
    const candidatos = [...Array(n).keys()].sort((a, b) => contagem[a] - contagem[b] || ((a + bl.hash) % n) - ((b + bl.hash) % n));
    const alvo = candidatos[0];
    contagem[alvo]++;
    const outras = bl.alts.filter((_, i) => i !== bl.correta);
    const nova = [];
    for (let i = 0, k = 0; i < n; i++) nova.push(i === alvo ? bl.alts[bl.correta] : outras[k++]);
    bl.idxAlts.forEach((li, i) => { bl.linhas[li] = `${String.fromCharCode(65 + i)}) ${nova[i]}`; });
    bl.linhas[bl.ig] = bl.linhas[bl.ig].replace(/^Gabarito:\s*[A-E]/, `Gabarito: ${String.fromCharCode(65 + alvo)}`);
    bl.b = bl.linhas.join('\n');
  }
}

console.log('Antes :', antes.map((n, i) => `${'ABCDE'[i]}=${n}`).join(' '));
console.log('Depois:', contagem.map((n, i) => `${'ABCDE'[i]}=${n}`).join(' '));
if (aplicar) {
  for (const { f, blocos } of planos) fs.writeFileSync(path.join(dir, f), blocos.map((x) => x.b).join(''));
  console.log('Arquivos atualizados.');
} else {
  console.log('Simulação. Rode com --aplicar para gravar.');
}
