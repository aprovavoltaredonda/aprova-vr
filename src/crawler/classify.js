'use strict';
// Decide se um título/link interessa e a qual concurso pertence.

const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const RX = {
  volta: /volta redonda|\bfevre\b|\bsgm\b|\bgmvr\b/,
  guarda: /guarda (civil )?municipal|guarda civil|\bgcm\b|\bgmvr\b|secretaria da guarda|\bsgm\b|ordem publica|\bsmop\b/,
  pmerj: /\bpmerj\b|\bpm[- ]?rj\b|policia militar do (estado do )?rio|policia militar (do )?rj|soldado da pm|soldados? (da )?pmerj/,
  pcerj: /\bpcerj\b|\bpc[- ]?rj\b|policia civil do (estado do )?rio|policia civil (do )?rj|delegado da pcerj|oficial de policia civil/,
  outrosSeguranca: /policia penal|\bseap\b|corpo de bombeiros|\bcbmerj\b|guarda (civil )?municipal|policia (militar|civil|federal|rodoviaria)|\bprf\b|\bpf\b|agente de transito|seguranca publica/,
  rj: /\brj\b|rio de janeiro|fluminense|volta redonda|barra mansa|resende|pinheiral|barra do pirai|porto real|itatiaia|vassouras|valenca|pirai/,
  concurso: /concurso|edital|inscric|inscrev|vagas?\b|provas\b|prova (objetiva|discursiva|escrita|pratica|de titulos|de aptidao|do concurso)|fazem (a )?prova|gabarito|resultado|convoca|\btaf\b|aptidao fisica|banca|homolog|nomea|posse|aprovad|classifica|cronograma|retifica|errata|termo aditivo|processo seletivo|curso de formacao|psicolog|investigacao social/,
};

/**
 * @returns {{relevante:boolean, concurso_id:string, relevancia:number}}
 * relevancia: 3 = concurso acompanhado (GM-VR/PMERJ/PCERJ) com termo de concurso; 2 = segurança no RJ; 0 = descartar.
 */
function classificar(texto, { contexto = '', exigirTermoConcurso = true } = {}) {
  const t = norm(texto);
  const c = norm(contexto);
  const tudo = `${t} ${c}`;
  const temConcurso = RX.concurso.test(tudo);
  if (exigirTermoConcurso && !temConcurso) return { relevante: false, concurso_id: 'outros', relevancia: 0 };

  if (RX.guarda.test(tudo) && RX.volta.test(tudo)) return { relevante: true, concurso_id: 'gm-vr', relevancia: 3 };
  if (RX.pmerj.test(tudo)) return { relevante: true, concurso_id: 'pmerj', relevancia: 3 };
  if (RX.pcerj.test(tudo)) return { relevante: true, concurso_id: 'pcerj', relevancia: 3 };
  if (RX.outrosSeguranca.test(tudo) && RX.rj.test(tudo)) return { relevante: true, concurso_id: 'outros', relevancia: 2 };
  return { relevante: false, concurso_id: 'outros', relevancia: 0 };
}

// Documento publicado numa página de concurso: é o edital (para resumir) ou uma publicação comum?
function tipoDocumento(titulo) {
  const t = norm(titulo);
  if (/resposta|resultado|impugna|anexo|formulario|requerimento|recurso|convoca|isencao|confirmacao|gabarito|julgamento/.test(t)) return 'documento';
  if (/^\W*edital\b|edital (de abertura|n[ºo°.]|\d)|termo aditivo|retificacao do edital|errata/.test(t)) return 'edital';
  if (/\bprova\b|caderno de questoes/.test(t)) return 'prova';
  return 'documento';
}

// Assunto de uma notícia ou publicação. O app só guarda o que anuncia concurso:
//   'edital'   = edital publicado, inscrições abertas ou prorrogadas, retificação de edital;
//   'previsao' = vagas autorizadas, banca definida, edital previsto ou iminente;
//   null       = o resto: convocações e resultados de concursos já feitos, posse, recursos, dicas de estudo etc.
const RUIDO = new RegExp([
  'convoca', 'reclassifica', 'resultado', 'gabarito', 'homologa', 'aprovados', 'classificados', 'nomea', 'nomeia', '\\bposse\\b',
  'junta medica', 'exame medico', 'pericia medica', 'recurso', 'julgamento', 'isencao', 'confirmacao de inscri', 'local de prova',
  'psicologic', 'aptidao fisica', '\\btaf\\b', 'investigacao social', 'comunicado', 'requerimento', 'formulario', 'modelo (para|de) ',
  'declaracao', '\\bdicas?\\b', 'o que estudar', 'como estudar', 'como se preparar', 'o que faz', 'quanto ganha', 'como foi a prova',
  'nivel medio ou superior', 'tem vagas de nivel', 'tudo sobre', 'maratona', 'verticalizado', 'validade', 'reaplicad', 'regras de promocao',
  'veteranos', 'curso de formacao', 'decis(ao|oes) judicia', 'medida judicial', 'liminar', 'professor', 'conheca as', 'etapas de prova',
  'requisitos para', 'regulamento', 'como foi a (ultima )?prova', 'inscritos', 'fazem (a )?prova', 'provas? (sera|serao|e|foi|foram) ', 'gabarito', 'simulado',
].join('|'));
const EDITAL_SAIU = new RegExp([
  '\\b(sai|saiu|saem|publica|publicad\\w*|republicad\\w*|divulgad\\w*|lancad\\w*|abre|abrem|aberto|abertas?)\\b.{0,40}\\b(edital|inscricoes|concurso)',
  '\\b(edital|inscricoes)\\b.{0,60}\\b(saiu|sai|publicad\\w*|republicad\\w*|divulgad\\w*|lancad\\w*|abert\\w*|prorrogad\\w*|retificad\\w*)\\b',
  'retificacao do edital', 'termo aditivo', 'errata', '^\\W*edital\\b', 'prorroga\\w* (as )?inscric',
].join('|'));
// "edital já pode ser divulgado", "editais saem em breve": ainda é previsão.
const FUTURO = /pode(m)? (ser|sair)|deve(m)? (ser|sair)|em breve|iminente|previst|sair(a|ao)\b|sera (publicad|divulgad|lancad)|a qualquer momento|autoriza|confirmad/;
const PREVISAO = /edital|editais|inscric|vagas?\b|autoriz|banca|organizador|contrat|previst|iminente|em breve|confirmad|novo concurso|proximo concurso|concurso publico para|selecao|processo seletivo|comissao|termo de referencia|\btr\b|casa civil|pode sair|a qualquer momento|(neste|proximo) ano|(primeiro|segundo) semestre/;

// padrao: assunto de quem não tem palavra-chave, mas também não é ruído (ex.: item de lista de concursos abertos).
function assunto(texto, padrao = null) {
  const t = norm(texto);
  if (RUIDO.test(t)) return null;
  if (EDITAL_SAIU.test(t) && !FUTURO.test(t)) return 'edital';
  if (PREVISAO.test(t)) return 'previsao';
  return padrao;
}

module.exports = { classificar, tipoDocumento, assunto, norm };
