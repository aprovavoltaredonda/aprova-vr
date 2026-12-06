'use strict';
// Fontes padrão. Ficam na tabela "fontes" e podem ser ligadas/desligadas pelo painel de administração.

const gnews = (q) =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=pt-BR&gl=BR&ceid=BR:pt-419`;

module.exports = [
  {
    id: 'fevre-vr',
    nome: 'Concursos da Prefeitura de Volta Redonda (FEVRE)',
    tipo: 'fevre',
    url: 'https://www.fevre.com.br/concursopublico/',
    // Páginas de concurso acompanhadas sempre, mesmo que saiam da capa (id=146 é o concurso da Guarda de 2018).
    opcoes: { acompanhar: [{ id: '146', concurso_id: 'gm-vr', titulo: 'Concurso da Guarda Municipal: Edital 003/2018 (SGM)' }] },
  },
  {
    id: 'pci-sudeste',
    nome: 'PCI Concursos: Sudeste (filtra RJ)',
    tipo: 'pci',
    url: 'https://www.pciconcursos.com.br/concursos/sudeste/',
    opcoes: { uf: ['RJ'] },
  },
  {
    id: 'pci-provas-vr',
    nome: 'PCI Concursos: provas anteriores de Volta Redonda',
    tipo: 'pagina',
    url: 'https://www.pciconcursos.com.br/provas/pref-volta-redonda-rj',
    opcoes: { linkInclui: '/provas/download/', tipoItem: 'prova', exigirTermoConcurso: false, contexto: 'Prova anterior Volta Redonda' },
  },
  {
    id: 'pci-provas-gm',
    nome: 'PCI Concursos: provas de Guarda Municipal (similares)',
    tipo: 'pagina',
    url: 'https://www.pciconcursos.com.br/provas/guarda-municipal-abrangente',
    opcoes: { linkInclui: '/provas/download/', tipoItem: 'prova', exigirTermoConcurso: false, filtroTexto: 'rj|volta redonda|barra mansa|resende|niteroi|rio de janeiro|macae|petropolis', concursoFixo: 'outros' },
  },
  {
    id: 'fgv-concursos',
    nome: 'FGV Conhecimento: concursos abertos (banca da PMERJ/PCERJ)',
    tipo: 'pagina',
    url: 'https://conhecimento.fgv.br/concursos',
    opcoes: { linkInclui: '/concursos/', assuntoFixo: 'edital' }, // a página lista concursos com inscrições abertas
  },
  { id: 'gn-gm-vr', nome: 'Google Notícias: Guarda Municipal de Volta Redonda', tipo: 'rss', url: gnews('concurso "guarda municipal" "Volta Redonda"') },
  { id: 'gn-vr', nome: 'Google Notícias: concursos em Volta Redonda', tipo: 'rss', url: gnews('concurso "Volta Redonda" edital') },
  { id: 'gn-pmerj', nome: 'Google Notícias: concurso PMERJ', tipo: 'rss', url: gnews('concurso PMERJ soldado edital') },
  { id: 'gn-pcerj', nome: 'Google Notícias: concurso PCERJ', tipo: 'rss', url: gnews('concurso "Polícia Civil" RJ PCERJ edital') },
];
