'use strict';
(() => {
  // ---------- utilidades ----------
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const url = (u) => (/^https?:\/\//i.test(String(u || '')) ? esc(u) : '#');
  const LETRAS = 'ABCDE';
  const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
  const app = $('#app');
  const perfil = localStorage.perfil || (localStorage.perfil = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)));
  const sqlAgora = () => new Date().toISOString().slice(0, 19).replace('T', ' ');
  const dataSql = (s) => (s ? new Date(/Z|[+-]\d\d:?\d\d$/.test(s) ? s : s.replace(' ', 'T') + 'Z') : null);
  const fmtData = (s, hora = false) => {
    const d = dataSql(s);
    if (!d || Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('pt-BR', hora ? { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' } : { day: '2-digit', month: '2-digit', year: 'numeric' });
  };
  const fmtDur = (seg) => { seg = Math.max(0, Math.round(seg)); const h = Math.floor(seg / 3600); const m = Math.floor((seg % 3600) / 60); const s = seg % 60; return `${h ? h + ':' : ''}${String(m).padStart(h ? 2 : 1, '0')}:${String(s).padStart(2, '0')}`; };
  const md = (texto) => (window.marked ? window.marked.parse(texto || '') : `<pre>${esc(texto)}</pre>`);

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => t.classList.remove('on'), 3200);
  }

  // No site estático (GitHub Pages) não há servidor: local-api.js responde às mesmas rotas no próprio aparelho.
  const ESTATICO = Boolean(window.APROVA_LOCAL);

  async function api(caminho, { method = 'GET', body } = {}) {
    if (ESTATICO) return window.APROVA_LOCAL.handle(method, caminho, body);
    const headers = { 'X-Perfil': perfil };
    if (sessionStorage.adminToken) headers['X-Admin-Token'] = sessionStorage.adminToken;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const r = await fetch(`/api${caminho}`, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.erro || `Erro ${r.status}`), { status: r.status });
    return j;
  }

  const cache = {};
  const concursos = async () => (cache.concursos ??= await api('/concursos'));
  const materias = async (forcar = false) => (forcar || !cache.materias ? (cache.materias = await api('/materias')) : cache.materias);
  const foco = () => localStorage.foco || 'gm-vr';
  const nomeMateria = (id) => cache.materias?.find((m) => m.id === id)?.nome || id;

  function tagConcurso(id) {
    const c = cache.concursos?.find((x) => x.id === id);
    if (!c) return '<span class="tag">Segurança RJ</span>';
    return `<span class="tag cor" style="--cor:${esc(c.cor)}">${esc(c.sigla)}</span>`;
  }

  function vistoAte() { return localStorage.vistoAte || ''; }
  const ehNovo = (it) => !it.lido && vistoAte() && it.criado_em > vistoAte();

  const NOMES_ASSUNTO = { edital: 'Edital publicado / inscrições', previsao: 'Previsão: vagas, banca, edital a caminho' };

  function itemHtml(it) {
    const data = it.data_pub ? fmtData(it.data_pub) : `encontrado em ${fmtData(it.criado_em)}`;
    const tagAssunto = it.assunto === 'edital' ? '<span class="tag edital">EDITAL</span>' : it.assunto === 'previsao' ? '<span class="tag previsao">Previsão</span>' : '';
    return `<li>
      <div class="tags">${tagConcurso(it.concurso_id)}${tagAssunto}${ehNovo(it) ? '<span class="tag novo">NOVO</span>' : ''}</div>
      <a class="t" href="${url(it.url)}" target="_blank" rel="noopener noreferrer">${esc(it.titulo)}</a>
      ${it.contexto ? `<div class="mini">${esc(it.contexto)}</div>` : ''}
      <div class="mini">${esc(data)}${it.fonte ? ` · ${esc(it.fonte)}` : ''}${it.resumo ? ` · ${esc(it.resumo)}` : ''}</div>
      ${it.edital_id ? `<a class="btn peq" style="margin-top:.4rem" href="#/editais/${it.edital_id}">Ver resumo do edital</a>` : ''}
    </li>`;
  }

  // Botão grande "Buscar novidades agora": roda a varredura em todas as fontes e mostra o resultado.
  const botaoBuscar = () => `<div class="buscar-agora"><button class="btn grande" data-acao="buscarAgora">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 4v5h-5"/></svg>
      <span>Buscar novidades agora</span></button>
      <span class="mini" id="buscar-status">${ESTATICO
        ? 'A busca em todas as fontes (edital publicado, vagas autorizadas, banca definida) roda sozinha a cada 3 horas. O botão traz o resultado mais recente.'
        : 'Procura edital publicado, vagas autorizadas e banca definida em todas as fontes. A busca também roda sozinha a cada 3 horas.'}</span></div>`;

  async function buscarAgora(el, depois) {
    const status = $('#buscar-status');
    el.disabled = true;
    el.classList.add('girando');
    el.querySelector('span').textContent = 'Procurando…';
    if (status) status.textContent = ESTATICO ? 'Baixando o resultado da última busca…' : 'Consultando FEVRE, PCI Concursos, FGV e Google Notícias. Leva de 10 a 60 segundos.';
    try {
      const r = await api('/atualizar', { method: 'POST', body: {} });
      const partes = [];
      if (r.novidades) partes.push(`${r.novidades} novidade(s) nova(s)`);
      if (r.editais_novos) partes.push(`${r.editais_novos} edital(is) novo(s) para resumir`);
      const msg = partes.length ? `Encontrado: ${partes.join(' e ')}.` : 'Nada novo desde a última busca. Tudo em dia.';
      toast(msg);
      await depois?.();
      const st = $('#buscar-status');
      if (st && r.estatico) {
        st.innerHTML = `${esc(msg)} Última busca automática: ${esc(fmtData(r.em, true))}.${r.acao_url ? ` Quer buscar agora mesmo? <a href="${url(r.acao_url)}" target="_blank" rel="noopener noreferrer">Rodar a busca no GitHub</a> (leva uns 3 minutos; depois toque de novo no botão).` : ''}`;
      } else if (st) st.textContent = `${msg}${r.erros ? ` (${r.erros} fonte(s) não responderam agora.)` : ''} Busca feita às ${fmtData(r.em, true).split(' ').pop()}.`;
    } catch (e) {
      toast(`Não deu para buscar agora: ${e.message}`);
    } finally {
      const b = $('[data-acao="buscarAgora"]');
      if (b) { b.disabled = false; b.classList.remove('girando'); b.querySelector('span').textContent = 'Buscar novidades agora'; }
    }
  }

  // ---------- roteamento ----------
  let pagina = { acoes: {}, sair() {} };
  const rotas = {};

  async function navegar() {
    pagina.sair?.();
    pagina = { acoes: {}, sair() {} };
    const partes = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
    const [rota = '', ...params] = partes;
    $$('#menu a').forEach((a) => a.classList.toggle('ativo', a.dataset.rota === rota || (['materia', 'aula'].includes(rota) && a.dataset.rota === 'estudar') ||
      (['treino', 'resultado'].includes(rota) && a.dataset.rota === 'exercicios') || (rota === 'simulado' && a.dataset.rota === 'simulados') ||
      (rota === 'editais' && a.dataset.rota === 'concursos')));
    const fn = rotas[rota] || rotas['404'];
    app.innerHTML = '<p class="carregando">Carregando…</p>';
    try {
      await concursos();
      await fn(...params);
    } catch (e) {
      app.innerHTML = `<div class="erro">${esc(e.message)}</div>`;
    }
    window.scrollTo(0, 0);
  }

  app.addEventListener('click', (e) => {
    const el = e.target.closest('[data-acao]');
    if (!el || !app.contains(el)) return;
    const f = pagina.acoes[el.dataset.acao];
    if (f) { e.preventDefault(); f(el, e); }
  });
  app.addEventListener('change', (e) => {
    const el = e.target.closest('[data-muda]');
    if (el && pagina.acoes[el.dataset.muda]) pagina.acoes[el.dataset.muda](el, e);
  });
  app.addEventListener('submit', (e) => {
    const f = pagina.acoes[e.target.dataset.envio];
    if (f) { e.preventDefault(); f(e.target, e); }
  });

  // ---------- painel ----------
  rotas[''] = async () => {
    const r = await api('/resumo');
    const cs = await concursos();
    const fc = cs.find((c) => c.id === foco()) || cs[0];
    const e = r.estudo;
    app.innerHTML = `
      <h1>Painel</h1>
      <p class="sub">Concursos de polícia e da Guarda Municipal de Volta Redonda: novidades, editais resumidos e estudo em um lugar só.</p>
      <div class="kpis">
        <div class="kpi"><b>${e.questoes_banco}</b><span>questões no banco</span></div>
        <div class="kpi"><b>${e.total.respondidas}</b><span>respostas suas</span></div>
        <div class="kpi"><b>${pct(e.total.acertos, e.total.respondidas)}%</b><span>de acerto</span></div>
        <div class="kpi"><b>${e.secoes_lidas}/${e.secoes_total}</b><span>seções de estudo lidas</span></div>
        <div class="kpi"><b>${r.crawler.ultima ? fmtData(r.crawler.ultima.fim, true).replace(',', '') : '…'}</b><span>última varredura${r.crawler.rodando ? ' (rodando agora)' : ''}</span></div>
      </div>

      <h2>Estudo rápido: ${esc(fc.sigla)}</h2>
      <div class="linha">
        <button class="btn" data-acao="treinoFoco" data-qtd="20">20 questões do meu foco</button>
        <button class="btn sec" data-acao="treinoFoco" data-qtd="20" data-modo="nao-respondidas">20 que eu nunca fiz</button>
        <button class="btn sec" data-acao="treinoFoco" data-qtd="20" data-modo="erradas">Revisar as que errei${e.total.erradas_pendentes ? ` (${e.total.erradas_pendentes})` : ''}</button>
        <a class="btn sec" href="#/simulados">Simulado ${esc(fc.sigla)}</a>
      </div>

      <h2>Concursos acompanhados</h2>
      <div class="grade">${r.concursos.map((c) => `
        <a class="card link faixa" style="--cor:${esc(c.cor)}" href="#/concursos/${esc(c.id)}">
          <div class="entre"><span class="tag cor" style="--cor:${esc(c.cor)}">${esc(c.sigla)}</span><span class="mini">${c.itens.total || 0} publicações</span></div>
          <h3 style="margin:.5rem 0 .3rem">${esc(c.nome)}</h3>
          <p class="mini" style="margin:0">${esc(c.situacao)}</p>
        </a>`).join('')}
      </div>

      <h2>Últimas novidades de vagas e edital</h2>
      ${botaoBuscar()}
      <div class="card">${r.ultimos.length ? `<ul class="itens">${r.ultimos.map(itemHtml).join('')}</ul>` : `<p class="vazio">${r.crawler.estatico ? 'Nenhuma notícia de edital ou de vagas nos últimos 12 meses. A busca roda sozinha' : 'A primeira varredura ainda não terminou. Ela roda sozinha alguns segundos depois que o servidor sobe e depois'} a cada ${esc(r.crawler.intervaloHoras)} horas.</p>`}
        <p><a href="#/novidades">Ver todas as novidades →</a></p></div>`;
    pagina.acoes.buscarAgora = (el) => buscarAgora(el, () => rotas['']());
    pagina.acoes.treinoFoco = async (el) => {
      const ms = (await materias()).filter((m) => m.concursos.includes(foco()) && !m.sem_questoes).map((m) => m.id);
      const s = await api('/treino', { method: 'POST', body: { materias: ms, qtd: Number(el.dataset.qtd), modo: el.dataset.modo || 'aleatorio' } });
      abrirTreino(s);
    };
  };

  // ---------- concursos ----------
  rotas.concursos = async (id) => {
    if (id) return concursoDetalhe(id);
    const cs = await concursos();
    app.innerHTML = `<h1>Concursos</h1><p class="sub">O app vigia estes concursos e avisa quando há vagas autorizadas, banca definida ou edital publicado (e resume o edital).</p>
      <div class="grade duas">${cs.map((c) => `
        <div class="card faixa" style="--cor:${esc(c.cor)}">
          <span class="tag cor" style="--cor:${esc(c.cor)}">${esc(c.sigla)}</span>
          <h3 style="margin:.5rem 0">${esc(c.nome)}</h3>
          <p class="mini">${esc(c.orgao)}</p>
          <p>${esc(c.situacao)}</p>
          <dl class="info"><dt>Último</dt><dd>${esc(c.ultimo_edital.numero)}</dd><dt>Banca</dt><dd>${esc(c.ultimo_edital.banca)}</dd></dl>
          <p class="linha" style="margin-top:1rem"><a class="btn" href="#/concursos/${esc(c.id)}">Detalhes</a><a class="btn sec" href="#/estudar">Estudar</a></p>
        </div>`).join('')}</div>`;
  };

  async function concursoDetalhe(id) {
    const c = await api(`/concursos/${encodeURIComponent(id)}`);
    const u = c.ultimo_edital;
    const lista = (arr) => (arr?.length ? `<ul class="lista">${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="vazio">Não informado</p>');
    const ms = await materias();
    app.innerHTML = `
      <p class="mini"><a href="#/concursos">← Concursos</a></p>
      <span class="tag cor" style="--cor:${esc(c.cor)}">${esc(c.sigla)}</span>
      <h1>${esc(c.nome)}</h1>
      <p class="sub">${esc(c.orgao)}</p>
      <div class="aviso"><strong>Situação:</strong> ${esc(c.situacao)}</div>
      ${c.aviso ? `<p class="mini">${esc(c.aviso)}</p>` : ''}
      <div class="linha"><a class="btn" href="#/simulados">Fazer simulado no formato da prova</a>${c.fonte_oficial ? `<a class="btn sec" href="${url(c.fonte_oficial)}" target="_blank" rel="noopener noreferrer">Fonte oficial</a>` : ''}</div>

      <div class="grade duas" style="margin-top:1.2rem">
        <div class="card"><h3>Último concurso</h3>
          <dl class="info">
            <dt>Edital</dt><dd>${esc(u.numero)}</dd><dt>Banca</dt><dd>${esc(u.banca)}</dd>
            ${u.prova ? `<dt>Prova</dt><dd>${esc(u.prova)}</dd>` : ''}
            <dt>Vagas</dt><dd>${esc(u.vagas)}</dd><dt>Remuneração</dt><dd>${esc(u.remuneracao)}</dd>
            ${u.jornada ? `<dt>Jornada</dt><dd>${esc(u.jornada)}</dd>` : ''}${u.taxa ? `<dt>Taxa</dt><dd>${esc(u.taxa)}</dd>` : ''}
          </dl>
          <h3>Requisitos</h3>${lista(u.requisitos)}
        </div>
        <div class="card"><h3>Etapas</h3>${lista(u.etapas)}<h3>Teste físico (último edital)</h3>${lista(u.taf)}</div>
      </div>

      <h2>Conteúdo cobrado</h2>
      <div class="card">${lista(u.conteudo)}
        <h3>Estude por matéria</h3>
        <div class="chips">${c.materias.map((m) => `<a class="chip" href="#/materia/${esc(m)}">${esc(ms.find((x) => x.id === m)?.nome || m)}</a>`).join('')}</div>
      </div>

      ${u.documentos?.length ? `<h2>Documentos de referência</h2><div class="card"><ul class="lista">${u.documentos.map((d) => `<li><a href="${url(d.url)}" target="_blank" rel="noopener noreferrer">${esc(d.titulo)}</a></li>`).join('')}</ul></div>` : ''}

      <h2>Editais monitorados</h2>
      <div class="card">${c.editais.length ? `<ul class="itens">${c.editais.map((e) => `<li><a class="t" href="#/editais/${e.id}">${esc(e.titulo)}</a>
        <div class="mini">${e.status === 'pronto' ? 'Resumo pronto' : e.status === 'erro' ? 'Não deu para ler o arquivo' : 'Na fila para resumo'}${e.tem_ia ? ' · <span class="tag ia">resumo por IA</span>' : ''} · encontrado em ${esc(fmtData(e.criado_em))}</div></li>`).join('')}</ul>`
        : '<p class="vazio">Nenhum edital encontrado ainda. Quando a busca achar um, ele aparece aqui já resumido.</p>'}</div>

      <h2>Notícias de vagas e edital</h2>
      <div class="card">${c.itens.length ? `<ul class="itens">${c.itens.map(itemHtml).join('')}</ul>` : '<p class="vazio">Nenhuma notícia de edital ou de vagas por enquanto.</p>'}</div>
      ${c.provas?.length ? `<h2>Provas anteriores</h2><div class="card"><ul class="lista">${c.provas.map((p) => `<li><a href="${url(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.titulo)}</a></li>`).join('')}</ul></div>` : ''}`;
  }

  // ---------- editais ----------
  rotas.editais = async (id) => {
    if (!id) {
      const eds = await api('/editais');
      app.innerHTML = `<h1>Editais</h1><div class="card"><ul class="itens">${eds.map((e) => `<li>${tagConcurso(e.concurso_id)} <a class="t" href="#/editais/${e.id}">${esc(e.titulo)}</a></li>`).join('') || '<li class="vazio">Nenhum</li>'}</ul></div>`;
      return;
    }
    const e = await api(`/editais/${encodeURIComponent(id)}`);
    const ia = e.resumo_ia;
    const rg = e.resumo_regras || {};
    const lista = (arr) => (arr?.length ? `<ul class="lista">${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="vazio">Não encontrado</p>');
    const ms = await materias();
    let iaHtml = '';
    if (ia) {
      iaHtml = `<div class="card"><div class="entre"><h3 style="margin:0">Resumo por IA</h3><span class="tag ia">${esc(e.resumo_ia_modelo || '')}</span></div>
        <p>${esc(ia.resumo)}</p>
        <dl class="info"><dt>Órgão</dt><dd>${esc(ia.orgao)}</dd><dt>Banca</dt><dd>${esc(ia.banca)}</dd>
          <dt>Inscrições</dt><dd>${esc(ia.inscricoes?.periodo)} · taxa ${esc(ia.inscricoes?.taxa)} · ${esc(ia.inscricoes?.onde)}</dd>
          <dt>Prova objetiva</dt><dd>${esc(ia.prova_objetiva?.total_questoes)} questões · ${esc(ia.prova_objetiva?.criterio_aprovacao)}</dd></dl>
        ${ia.cargos?.length ? `<h3>Cargos</h3><table class="tabela"><tr><th>Cargo</th><th>Vagas</th><th>Escolaridade</th><th>Remuneração</th></tr>${ia.cargos.map((c) => `<tr><td>${esc(c.cargo)}</td><td>${esc(c.vagas)}</td><td>${esc(c.escolaridade)}</td><td>${esc(c.remuneracao)}</td></tr>`).join('')}</table>` : ''}
        ${ia.prova_objetiva?.distribuicao?.length ? `<h3>Questões por disciplina</h3><table class="tabela">${ia.prova_objetiva.distribuicao.map((d) => `<tr><td>${esc(d.disciplina)}</td><td>${esc(d.questoes)}</td></tr>`).join('')}</table>` : ''}
        ${ia.datas_importantes?.length ? `<h3>Datas</h3><table class="tabela">${ia.datas_importantes.map((d) => `<tr><td>${esc(d.evento)}</td><td>${esc(d.data)}</td></tr>`).join('')}</table>` : ''}
        <h3>Etapas</h3>${lista(ia.etapas)}
        ${ia.taf?.length ? `<h3>Teste físico</h3>${lista(ia.taf)}` : ''}
        <h3>Requisitos</h3>${lista(ia.requisitos)}
        ${ia.pontos_de_atencao?.length ? `<h3>Pontos de atenção</h3>${lista(ia.pontos_de_atencao)}` : ''}
        ${ia.conteudo_programatico?.length ? `<h3>Conteúdo programático</h3>${ia.conteudo_programatico.map((d) => `<details><summary>${esc(d.disciplina)}</summary>${lista(d.topicos)}</details>`).join('')}` : ''}
      </div>`;
    }
    app.innerHTML = `
      <p class="mini"><a href="#/concursos/${esc(e.concurso_id)}">← Voltar ao concurso</a></p>
      ${tagConcurso(e.concurso_id)}
      <h1>${esc(e.titulo)}</h1>
      <p class="linha"><a class="btn sec" href="${url(e.url)}" target="_blank" rel="noopener noreferrer">Abrir o arquivo original</a>
        ${e.paginas ? `<span class="mini">${e.paginas} páginas</span>` : ''}<span class="mini">Encontrado em ${esc(fmtData(e.criado_em, true))}</span></p>
      ${e.status === 'erro' ? `<div class="erro">Não consegui ler este arquivo: ${esc(e.erro)}</div>` : ''}
      ${e.status === 'pendente' ? '<div class="aviso">Este edital está na fila para ser lido e resumido.</div>' : ''}
      ${!ia && e.status === 'pronto' ? '<div class="aviso">Resumo automático por regras abaixo. Ligue uma IA (Admin → IA) para ter também um resumo completo, com o conteúdo programático separado por disciplina.</div>' : ''}
      ${iaHtml}
      ${e.resumo_regras ? `<h2>Resumo automático (regras)</h2>
      <div class="card"><dl class="info">
        <dt>Título</dt><dd>${esc(rg.titulo)}</dd>
        <dt>Banca</dt><dd>${esc((rg.bancas || []).join(', ') || 'não encontrada')}</dd>
        <dt>Inscrições</dt><dd>${rg.inscricoes ? `${esc(rg.inscricoes.inicio)} a ${esc(rg.inscricoes.fim)}` : 'não encontrado'}</dd>
        <dt>Taxa</dt><dd>${esc(rg.taxa || 'não encontrada')}</dd>
        <dt>Prova objetiva</dt><dd>${esc(rg.data_prova || 'não encontrada')}</dd>
        <dt>Escolaridade</dt><dd>${esc((rg.escolaridade || []).join(', ') || '-')}</dd>
        <dt>Idade</dt><dd>${esc(rg.idade || '-')}</dd>
        <dt>Remuneração</dt><dd>${esc((rg.remuneracao || []).join(' | ') || '-')}</dd>
        <dt>Vagas</dt><dd>${esc((rg.vagas || []).join(' | ') || '-')}</dd>
      </dl>
      <h3>Etapas</h3>${lista(rg.etapas)}
      ${rg.materias_app?.length ? `<h3>Estude estas matérias</h3><div class="chips">${rg.materias_app.map((m) => `<a class="chip" href="#/materia/${esc(m)}">${esc(ms.find((x) => x.id === m)?.nome || m)}</a>`).join('')}</div>` : ''}
      ${rg.datas?.length ? `<details style="margin-top:1rem"><summary>Trechos com datas (${rg.datas.length})</summary>${lista(rg.datas)}</details>` : ''}
      ${rg.conteudo_programatico ? `<details style="margin-top:.6rem" open><summary>Conteúdo programático (texto do edital)</summary><pre class="texto">${esc(rg.conteudo_programatico)}</pre></details>` : ''}
      </div>` : ''}`;
  };

  // ---------- novidades ----------
  rotas.novidades = async () => {
    const filtro = { concurso: '', assunto: '', q: '', historico: '', pagina: 1 };
    const anterior = vistoAte();
    async function carregar() {
      const qs = new URLSearchParams(Object.entries(filtro).filter(([, v]) => v)).toString();
      const r = await api(`/novidades?${qs}`);
      $('#editais-resumidos').innerHTML = r.editais.length && filtro.pagina === 1 ? `<h2>Editais com resumo pronto</h2>
        <div class="grade">${r.editais.map((e) => `<a class="card link" href="#/editais/${e.id}">${tagConcurso(e.concurso_id)}
          <h3 style="margin:.4rem 0 .2rem">${esc(e.titulo)}</h3><span class="mini">Ler o resumo: vagas, salário, datas, etapas e conteúdo →</span></a>`).join('')}</div>` : '';
      $('#lista-novidades').innerHTML = r.itens.length ? `<ul class="itens">${r.itens.map(itemHtml).join('')}</ul>
        <div class="entre" style="margin-top:1rem"><span class="mini">${r.total} notícias · página ${r.pagina} de ${r.paginas || 1}</span>
        <span class="linha">${r.pagina > 1 ? '<button class="btn sec peq" data-acao="pag" data-d="-1">← Anterior</button>' : ''}${r.pagina < r.paginas ? '<button class="btn sec peq" data-acao="pag" data-d="1">Próxima →</button>' : ''}</span></div>`
        : `<p class="vazio">Nenhuma notícia de vagas ou edital com esses filtros${filtro.historico ? '' : ' nos últimos 12 meses'}.</p>`;
    }
    const cs = await concursos();
    app.innerHTML = `<h1>Novidades</h1>
      <p class="sub">Só o que importa para quem vai fazer a prova: <b>edital publicado e inscrições abertas</b>, e <b>previsões</b> de concurso novo (vagas autorizadas, banca definida, edital a caminho). Convocações, resultados e listas de nomes de concursos antigos ficam de fora.</p>
      ${botaoBuscar()}
      <div id="editais-resumidos"></div>
      <h2>Notícias</h2>
      <div class="card" style="margin-bottom:1rem"><div class="form">
        <div class="chips" id="chips-concurso"><button class="chip on" data-acao="fc" data-v="">Todos os concursos</button>${cs.map((c) => `<button class="chip" data-acao="fc" data-v="${esc(c.id)}">${esc(c.sigla)}</button>`).join('')}<button class="chip" data-acao="fc" data-v="outros">Outros no RJ</button></div>
        <div class="chips" id="chips-assunto"><button class="chip on" data-acao="fa" data-v="">Tudo</button>${Object.entries(NOMES_ASSUNTO).map(([k, v]) => `<button class="chip" data-acao="fa" data-v="${k}">${esc(v)}</button>`).join('')}</div>
        <form data-envio="busca" class="linha"><input name="q" placeholder="Buscar (ex.: soldado, FGV, inscrições)" style="flex:1;min-width:220px;border:1px solid #cbd5e1;border-radius:8px;padding:.5rem"><button class="btn sec">Filtrar</button></form>
        <label class="mini"><input type="checkbox" data-muda="historico"> Incluir notícias com mais de 1 ano</label>
      </div></div>
      <div class="card" id="lista-novidades"><p class="carregando">Carregando…</p></div>`;
    const marcar = (grupo, el) => { $$(`#${grupo} .chip`).forEach((c) => c.classList.toggle('on', c === el)); };
    pagina.acoes.fc = (el) => { filtro.concurso = el.dataset.v; filtro.pagina = 1; marcar('chips-concurso', el); carregar(); };
    pagina.acoes.fa = (el) => { filtro.assunto = el.dataset.v; filtro.pagina = 1; marcar('chips-assunto', el); carregar(); };
    pagina.acoes.historico = (el) => { filtro.historico = el.checked ? '1' : ''; filtro.pagina = 1; carregar(); };
    pagina.acoes.pag = (el) => { filtro.pagina += Number(el.dataset.d); carregar(); window.scrollTo(0, 0); };
    pagina.acoes.busca = (f) => { filtro.q = f.q.value.trim(); filtro.pagina = 1; carregar(); };
    pagina.acoes.buscarAgora = (el) => buscarAgora(el, async () => { filtro.pagina = 1; await carregar(); localStorage.vistoAte = sqlAgora(); atualizarBadge(); });
    localStorage.vistoAteAnterior = anterior;
    await carregar();
    localStorage.vistoAte = sqlAgora();
    atualizarBadge();
  };

  async function atualizarBadge() {
    try {
      const b = $('#badge-novidades');
      if (!vistoAte()) { localStorage.vistoAte = sqlAgora(); b.hidden = true; return; }
      const r = await api(`/novidades?novos_desde=${encodeURIComponent(vistoAte())}`);
      b.textContent = r.novos > 99 ? '99+' : r.novos;
      b.hidden = !r.novos;
    } catch { /* sem badge */ }
  }

  // ---------- estudar ----------
  rotas.estudar = async () => {
    const ms = await materias(true);
    let soFoco = localStorage.soFoco !== '0';
    const desenhar = () => {
      const lista = ms.filter((m) => !soFoco || m.concursos.includes(foco()));
      const grupos = [...new Set(lista.map((m) => m.grupo))];
      $('#materias').innerHTML = grupos.map((g) => `<h2>${esc(g)}</h2><div class="grade">${lista.filter((m) => m.grupo === g).map((m) => {
        const d = m.desempenho;
        return `<a class="card link" href="#/materia/${esc(m.id)}">
          <div class="entre"><span class="tag">${esc(m.sigla)}</span><span class="mini">${m.secoes.lidas}/${m.secoes.total} seções lidas</span></div>
          <h3 style="margin:.5rem 0 .3rem">${esc(m.nome)}</h3>
          <p class="mini" style="margin:0 0 .5rem">${esc(m.descricao)}</p>
          ${barraProgresso(m.secoes.lidas, m.secoes.total)}
          <div class="mini" style="margin-top:.4rem">${m.secoes.total} seções · ${fmtHoras(m.secoes.minutos)} de leitura · ${m.sem_questoes ? 'matéria discursiva' : `${m.questoes.total} questões`}${d ? ` · ${pct(d.acertos, d.respondidas)}% de acerto` : ''}</div>
        </a>`;
      }).join('')}</div>`).join('') || '<p class="vazio">Nenhuma matéria.</p>';
    };
    const fc = (await concursos()).find((c) => c.id === foco());
    app.innerHTML = `<h1>Estudar</h1><p class="sub">Cada matéria é dividida em seções, organizadas em três níveis: <b>1 Base</b> (o essencial), <b>2 Aprofundamento</b> (o que a banca cobra em detalhe) e <b>3 Avançado</b> (jurisprudência, pegadinhas e revisão). Leia na ordem e marque cada seção como lida.</p>
      <div class="chips"><button class="chip ${soFoco ? 'on' : ''}" data-acao="filtro" data-v="1">Matérias de ${esc(fc?.sigla || '')}</button><button class="chip ${soFoco ? '' : 'on'}" data-acao="filtro" data-v="0">Todas</button></div>
      <div id="materias"></div>`;
    pagina.acoes.filtro = (el) => { soFoco = el.dataset.v === '1'; localStorage.soFoco = el.dataset.v; $$('.chips .chip').forEach((c) => c.classList.toggle('on', c === el)); desenhar(); };
    desenhar();
  };

  const NIVEIS = {
    1: { nome: 'Base', desc: 'O essencial para entender a matéria e acertar as questões diretas.' },
    2: { nome: 'Aprofundamento', desc: 'Os detalhes que a banca cobra: exceções, prazos, listas e comparações.' },
    3: { nome: 'Avançado', desc: 'Jurisprudência, pegadinhas recorrentes, casos práticos e revisão final.' },
  };
  const barraProgresso = (lidas, total) => `<div class="barra verde" title="${lidas} de ${total} seções lidas"><i style="width:${pct(lidas, total)}%"></i></div>`;

  rotas.materia = async (id, abaInicial) => {
    const m = await api(`/materias/${encodeURIComponent(id)}`);
    await materias();
    let aba = abaInicial === 'exercicios' ? 'exercicios' : 'conteudo';
    const lidas = () => m.secoes.filter((s) => s.lida).length;
    function desenhar() {
      let corpo;
      if (aba === 'exercicios') {
        corpo = m.sem_questoes ? '<p class="vazio">Esta matéria é cobrada em prova discursiva. Use os modelos e o checklist das seções de conteúdo.</p>' : `
          <div class="card"><h3>Treinar ${esc(m.nome)}</h3>
          <form class="form" data-envio="treinar">
            <div class="campos">
              <label>Quantidade<select name="qtd">${[10, 20, 30, 50].map((q) => `<option ${q === 20 ? 'selected' : ''}>${q}</option>`).join('')}</select></label>
              <label>Nível<select name="nivel"><option value="0">Todos (${m.questoes.total})</option>${[1, 2, 3].map((nv) => `<option value="${nv}">Nível ${nv} (${m.questoes.niveis?.[nv] || 0})</option>`).join('')}</select></label>
              <label>Modo<select name="modo"><option value="aleatorio">Aleatórias</option><option value="nao-respondidas">Só as que nunca fiz</option><option value="erradas">Só as que errei</option></select></label>
              <label>Tópico<select name="topico"><option value="">Todos</option>${m.topicos.map((t) => `<option value="${esc(t.topico)}">${esc(t.topico)} (${t.n})</option>`).join('')}</select></label>
            </div>
            <div><button class="btn">Começar</button></div>
          </form></div>
          <h3>Tópicos com questões</h3><div class="chips">${m.topicos.map((t) => `<button class="chip" data-acao="topico" data-t="${esc(t.topico)}">${esc(t.topico)} · ${t.n}</button>`).join('')}</div>`;
      } else if (!m.secoes.length) {
        corpo = '<p class="vazio">Conteúdo em preparação.</p>';
      } else {
        const prox = m.secoes.find((s) => !s.lida);
        const minutos = m.secoes.reduce((a, s) => a + s.minutos, 0);
        corpo = `
          <div class="card progresso-materia">
            <div class="entre"><strong>${lidas()} de ${m.secoes.length} seções lidas</strong><span class="mini">cerca de ${fmtHoras(minutos)} de leitura no total</span></div>
            ${barraProgresso(lidas(), m.secoes.length)}
            ${prox ? `<a class="btn" href="#/aula/${esc(m.id)}/${esc(prox.id)}">${lidas() ? 'Continuar' : 'Começar'}: ${esc(prox.titulo)} →</a>` : '<p class="mini">Você leu todas as seções. Hora de treinar na aba Exercícios.</p>'}
          </div>
          ${[1, 2, 3].filter((nv) => m.secoes.some((s) => s.nivel === nv)).map((nv) => `
            <h2 class="nivel-titulo"><span class="nivel n${nv}">Nível ${nv}</span> ${esc(NIVEIS[nv].nome)}</h2>
            <p class="mini">${esc(NIVEIS[nv].desc)}</p>
            <ol class="secoes">${m.secoes.map((s, i) => ({ s, i })).filter(({ s }) => s.nivel === nv).map(({ s, i }) => `
              <li class="${s.lida ? 'lida' : ''}"><a href="#/aula/${esc(m.id)}/${esc(s.id)}">
                <span class="num">${s.lida ? '✓' : i + 1}</span>
                <span class="txt"><b>${esc(s.titulo)}</b>${s.resumo ? `<small>${esc(s.resumo)}</small>` : ''}</span>
                <span class="min">${s.minutos} min</span></a></li>`).join('')}</ol>`).join('')}`;
      }
      app.innerHTML = `
        <p class="mini"><a href="#/estudar">← Matérias</a></p>
        <div class="entre"><div><span class="tag">${esc(m.sigla)}</span> ${m.concursos.map((c) => tagConcurso(c)).join(' ')}</div></div>
        <h1>${esc(m.nome)}</h1><p class="sub">${esc(m.descricao)}</p>
        <div class="abas"><button class="aba ${aba === 'conteudo' ? 'on' : ''}" data-acao="aba" data-v="conteudo">Conteúdo (${m.secoes.length} seções)</button>
          <button class="aba ${aba === 'exercicios' ? 'on' : ''}" data-acao="aba" data-v="exercicios">Exercícios${m.sem_questoes ? '' : ` (${m.questoes.total})`}</button></div>
        ${corpo}`;
    }
    pagina.acoes.aba = (el) => { aba = el.dataset.v; history.replaceState(null, '', `#/materia/${id}${aba === 'exercicios' ? '/exercicios' : ''}`); desenhar(); window.scrollTo(0, 0); };
    pagina.acoes.treinar = async (f) => abrirTreino(await api('/treino', { method: 'POST', body: { materia: id, qtd: Number(f.qtd.value), nivel: Number(f.nivel.value), modo: f.modo.value, topico: f.topico.value || null } }));
    pagina.acoes.topico = async (el) => abrirTreino(await api('/treino', { method: 'POST', body: { materia: id, qtd: 10, topico: el.dataset.t } }));
    desenhar();
  };

  const fmtHoras = (min) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${String(min % 60).padStart(2, '0')} min` : ''}`);
  const slug = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  // Uma seção de conteúdo: sumário, texto, marcar como lida e navegação entre seções.
  rotas.aula = async (mid, sid) => {
    const d = await api(`/materias/${encodeURIComponent(mid)}/secoes/${encodeURIComponent(sid)}`);
    const { materia: m, secao: s } = d;
    app.innerHTML = `
      <p class="mini"><a href="#/estudar">Matérias</a> › <a href="#/materia/${esc(m.id)}">${esc(m.nome)}</a> › seção ${d.posicao} de ${d.total}</p>
      <div class="tags"><span class="tag">${esc(m.sigla)}</span><span class="nivel n${s.nivel}">Nível ${s.nivel} · ${esc(NIVEIS[s.nivel].nome)}</span><span class="mini">${s.minutos} min de leitura</span></div>
      <h1>${esc(s.titulo)}</h1>
      ${s.resumo ? `<p class="sub">${esc(s.resumo)}</p>` : ''}
      <nav class="sumario" id="sumario" hidden></nav>
      <article class="aula" id="aula">${md(s.markdown)}</article>
      <div class="fim-aula">
        <button class="btn ${s.lida ? 'sec' : 'verde'}" data-acao="lida">${s.lida ? 'Lida ✓ (desmarcar)' : d.proxima ? 'Marcar como lida e ir para a próxima' : 'Marcar como lida'}</button>
        ${m.sem_questoes ? '' : `<button class="btn sec" data-acao="praticar">Praticar 10 questões (nível ${s.nivel})</button>`}
      </div>
      <div class="nav-secoes">
        ${d.anterior ? `<a class="card link" href="#/aula/${esc(m.id)}/${esc(d.anterior.id)}"><small>← Anterior</small><b>${esc(d.anterior.titulo)}</b></a>` : '<span></span>'}
        ${d.proxima ? `<a class="card link dir" href="#/aula/${esc(m.id)}/${esc(d.proxima.id)}"><small>Próxima →</small><b>${esc(d.proxima.titulo)}</b></a>` : `<a class="card link dir" href="#/materia/${esc(m.id)}"><small>Fim da matéria</small><b>Voltar ao índice</b></a>`}
      </div>`;
    // Caixas de destaque: a palavra em negrito que abre a citação define a cor.
    const TIPOS = [[/^(exemplo|caso|na pr[aá]tica|aplicando)/i, 'exemplo'], [/^(aten|pegadinha|cuidado|n[aã]o confunda|erro comum)/i, 'atencao'],
      [/^(jurisprud|stf|stj|s[uú]mula|tema)/i, 'juris'], [/^(resumo|revis|em uma frase|memorize|para memorizar)/i, 'resumo']];
    $$('#aula blockquote').forEach((b) => {
      const t = (b.querySelector('strong')?.textContent || '').trim();
      const tipo = TIPOS.find(([re]) => re.test(t));
      if (tipo) b.classList.add(tipo[1]);
    });
    // Sumário com os subtítulos (##) da seção.
    const hs = $$('#aula h2');
    const usados = new Set();
    hs.forEach((h) => { let x = slug(h.textContent) || 'parte'; while (usados.has(x)) x += '-2'; usados.add(x); h.id = x; });
    if (hs.length >= 3) {
      const nav = $('#sumario');
      nav.innerHTML = `<details open><summary>Nesta seção (${hs.length} partes)</summary><ol>${hs.map((h) => `<li><a href="#" data-acao="ir" data-alvo="${esc(h.id)}">${esc(h.textContent)}</a></li>`).join('')}</ol></details>`;
      nav.hidden = false;
    }
    pagina.acoes.ir = (el) => document.getElementById(el.dataset.alvo)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    pagina.acoes.lida = async () => {
      const lida = !s.lida;
      await api(`/materias/${m.id}/secoes/${s.id}/lida`, { method: 'POST', body: { lida } });
      cache.materias = null;
      if (lida && d.proxima) { toast('Seção lida. Próxima!'); location.hash = `#/aula/${m.id}/${d.proxima.id}`; return; }
      if (lida) toast('Você terminou a matéria! Agora, exercícios.');
      s.lida = lida;
      const b = $('[data-acao="lida"]');
      b.className = `btn ${lida ? 'sec' : 'verde'}`;
      b.textContent = lida ? 'Lida ✓ (desmarcar)' : 'Marcar como lida';
    };
    pagina.acoes.praticar = async () => abrirTreino(await api('/treino', { method: 'POST', body: { materia: m.id, qtd: 10, nivel: s.nivel } }));
  };

  // ---------- exercícios ----------
  rotas.exercicios = async () => {
    const ms = (await materias(true)).filter((m) => !m.sem_questoes);
    const fc = (await concursos()).find((c) => c.id === foco());
    app.innerHTML = `<h1>Exercícios</h1><p class="sub">Banco de questões por matéria. Escolha quantas quer (por exemplo, 20) e o app sorteia, corrige na hora e explica cada uma.</p>
      <div class="card"><form class="form" data-envio="montar">
        <label>Matérias</label>
        <div class="chips" id="sel-materias">${ms.map((m) => `<button type="button" class="chip ${m.concursos.includes(foco()) ? 'on' : ''}" data-acao="toggle" data-id="${esc(m.id)}">${esc(m.nome)} · ${m.questoes.total}</button>`).join('')}</div>
        <div class="linha"><button type="button" class="btn sec peq" data-acao="todas">Todas</button><button type="button" class="btn sec peq" data-acao="focoSel">Só ${esc(fc?.sigla || 'meu foco')}</button><button type="button" class="btn sec peq" data-acao="nenhuma">Limpar</button></div>
        <div class="campos">
          <label>Quantidade<input name="qtd" type="number" min="1" max="100" value="20"></label>
          <label>Nível<select name="nivel"><option value="0">Todos</option><option value="1">1 Base</option><option value="2">2 Aprofundamento</option><option value="3">3 Avançado</option></select></label>
          <label>Modo<select name="modo"><option value="aleatorio">Aleatórias</option><option value="nao-respondidas">Só as que nunca fiz</option><option value="erradas">Só as que errei</option></select></label>
        </div>
        <div><button class="btn">Gerar lista de treino</button></div>
      </form></div>
      <h2>Por matéria</h2>
      <div class="card"><table class="tabela"><tr><th>Matéria</th><th>Questões</th><th>Seu acerto</th><th></th></tr>
        ${ms.map((m) => `<tr><td><a href="#/materia/${esc(m.id)}/exercicios">${esc(m.nome)}</a></td><td>${m.questoes.total} <span class="mini">(N1 ${m.questoes.niveis[1] || 0} · N2 ${m.questoes.niveis[2] || 0} · N3 ${m.questoes.niveis[3] || 0})</span></td>
          <td>${m.desempenho ? `${pct(m.desempenho.acertos, m.desempenho.respondidas)}% <span class="mini">(${m.desempenho.respondidas})</span>` : '<span class="mini">-</span>'}</td>
          <td class="linha">${[10, 20].map((q) => `<button class="btn sec peq" data-acao="rapido" data-id="${esc(m.id)}" data-q="${q}">${q}</button>`).join('')}</td></tr>`).join('')}
      </table></div>`;
    pagina.acoes.toggle = (el) => el.classList.toggle('on');
    pagina.acoes.todas = () => $$('#sel-materias .chip').forEach((c) => c.classList.add('on'));
    pagina.acoes.nenhuma = () => $$('#sel-materias .chip').forEach((c) => c.classList.remove('on'));
    pagina.acoes.focoSel = () => $$('#sel-materias .chip').forEach((c) => c.classList.toggle('on', ms.find((m) => m.id === c.dataset.id).concursos.includes(foco())));
    pagina.acoes.montar = async (f) => {
      const sel = $$('#sel-materias .chip.on').map((c) => c.dataset.id);
      if (!sel.length) return toast('Escolha pelo menos uma matéria.');
      abrirTreino(await api('/treino', { method: 'POST', body: { materias: sel, qtd: Number(f.qtd.value), nivel: Number(f.nivel.value), modo: f.modo.value } }));
    };
    pagina.acoes.rapido = async (el) => abrirTreino(await api('/treino', { method: 'POST', body: { materia: el.dataset.id, qtd: Number(el.dataset.q) } }));
  };

  // ---------- treino (corrige a cada questão) ----------
  const sessoes = {};
  function abrirTreino(s) {
    sessoes[s.sessao_id] = s;
    if (s.aviso) toast(s.aviso);
    location.hash = s.tipo === 'simulado' ? `#/simulado/${s.sessao_id}` : `#/treino/${s.sessao_id}`;
  }

  rotas.treino = async (id) => {
    let questoes;
    const resp = {};
    if (sessoes[id]) questoes = sessoes[id].questoes;
    else {
      const d = await api(`/sessoes/${encodeURIComponent(id)}`);
      if (d.finalizado_em) { location.replace(`#/resultado/${id}`); return; }
      questoes = d.questoes;
      for (const q of d.questoes) if (q.escolhida !== null) resp[q.id] = { escolhida: q.escolhida, correta: q.correta, acertou: q.acertou, comentario: q.comentario };
    }
    await materias();
    let i = questoes.findIndex((q) => !resp[q.id]);
    if (i < 0) i = questoes.length - 1;
    const aviso = sessoes[id]?.aviso;
    function desenhar() {
      const q = questoes[i];
      const r = resp[q.id];
      const feitas = Object.keys(resp).length;
      const acertos = Object.values(resp).filter((x) => x.acertou).length;
      app.innerHTML = `
        <div class="fixo"><div class="entre"><strong>Treino · questão ${i + 1} de ${questoes.length}</strong><span class="mini">${acertos} acerto(s) em ${feitas}</span></div>
        <div class="barra" style="margin-top:.4rem"><i style="width:${pct(feitas, questoes.length)}%"></i></div></div>
        ${aviso ? `<div class="aviso">${esc(aviso)}</div>` : ''}
        <div class="questao">
          <div class="tags"><span class="tag">${esc(nomeMateria(q.materia))}</span><span class="tag">Nível ${q.nivel}</span>${q.topico ? `<span class="tag">${esc(q.topico)}</span>` : ''}${q.origem === 'ia' ? '<span class="tag ia">gerada por IA</span>' : ''}${q.origem === 'importada' ? '<span class="tag edital">prova anterior</span>' : ''}</div>
          <div class="enunciado">${esc(q.enunciado)}</div>
          <div class="alts">${q.alternativas.map((a, k) => {
            let cls = '';
            if (r) cls = k === r.correta ? 'certa' : k === r.escolhida ? 'errada' : '';
            return `<button class="alt ${cls}" data-acao="responder" data-k="${k}" ${r ? 'disabled' : ''}><span class="l">${LETRAS[k]}</span><span>${esc(a)}</span></button>`;
          }).join('')}</div>
          ${r ? `<div class="${r.acertou ? 'ok' : 'erro'}"><strong>${r.acertou ? 'Certa!' : `Errou. Gabarito: ${LETRAS[r.correta]}`}</strong></div>${r.comentario ? `<div class="comentario">${esc(r.comentario)}</div>` : ''}` : '<p class="mini">Dica: use as teclas A a E (ou 1 a 5) para responder e Enter para avançar.</p>'}
          ${q.fonte ? `<p class="mini" style="margin-top:.8rem">${esc(q.fonte)}</p>` : ''}
        </div>
        <div class="entre" style="margin-top:1rem">
          <button class="btn sec" data-acao="ant" ${i === 0 ? 'disabled' : ''}>← Anterior</button>
          <span class="linha">${i < questoes.length - 1 ? `<button class="btn" data-acao="prox" ${r ? '' : 'disabled'}>Próxima →</button>` : ''}
          <button class="btn ${i === questoes.length - 1 ? 'verde' : 'sec'}" data-acao="fim">${feitas < questoes.length ? 'Encerrar treino' : 'Ver resultado'}</button></span>
        </div>`;
    }
    pagina.acoes.responder = async (el) => {
      const q = questoes[i];
      if (resp[q.id]) return;
      $$('.alt').forEach((b) => { b.disabled = true; });
      try {
        resp[q.id] = { escolhida: Number(el.dataset.k), ...(await api(`/sessoes/${id}/responder`, { method: 'POST', body: { questao_id: q.id, escolhida: Number(el.dataset.k) } })) };
      } catch (e) { toast(e.message); }
      desenhar();
    };
    pagina.acoes.prox = () => { if (i < questoes.length - 1) { i++; desenhar(); window.scrollTo(0, 0); } };
    pagina.acoes.ant = () => { if (i > 0) { i--; desenhar(); } };
    pagina.acoes.fim = async () => { await api(`/sessoes/${id}/finalizar`, { method: 'POST', body: {} }); location.hash = `#/resultado/${id}`; };
    const teclas = (e) => {
      if (e.target.closest('input, textarea, select')) return;
      const k = e.key.toUpperCase();
      let idx = LETRAS.indexOf(k);
      if (idx < 0 && /^[1-5]$/.test(k)) idx = Number(k) - 1;
      if (idx >= 0 && idx < questoes[i].alternativas.length && !resp[questoes[i].id]) pagina.acoes.responder({ dataset: { k: idx } });
      else if ((e.key === 'Enter' || e.key === 'ArrowRight') && resp[questoes[i].id]) pagina.acoes.prox();
      else if (e.key === 'ArrowLeft') pagina.acoes.ant();
    };
    document.addEventListener('keydown', teclas);
    pagina.sair = () => document.removeEventListener('keydown', teclas);
    desenhar();
  };

  // ---------- simulados ----------
  rotas.simulados = async () => {
    const cs = await concursos();
    await materias();
    app.innerHTML = `<h1>Simulados</h1><p class="sub">Prova no formato do concurso: mesmo número de questões por matéria, tempo correndo e gabarito só no final.</p>
      <div class="grade duas">${cs.map((c) => {
        const tot = c.simulado.composicao.reduce((a, p) => a + p.qtd, 0);
        return `<div class="card faixa" style="--cor:${esc(c.cor)}"><span class="tag cor" style="--cor:${esc(c.cor)}">${esc(c.sigla)}</span>
          <h3 style="margin:.5rem 0">${esc(c.nome)}</h3>
          <p class="mini">${tot} questões · ${fmtDur(c.simulado.duracao_min * 60)} de prova · aprovação com ${Math.round(c.simulado.nota_minima * 100)}%</p>
          <table class="tabela">${c.simulado.composicao.map((p) => `<tr><td>${esc(nomeMateria(p.materia))}</td><td>${p.qtd}</td></tr>`).join('')}</table>
          <p style="margin-top:1rem"><button class="btn" data-acao="iniciar" data-id="${esc(c.id)}">Começar simulado</button></p></div>`;
      }).join('')}</div>`;
    pagina.acoes.iniciar = async (el) => abrirTreino(await api('/simulado', { method: 'POST', body: { concurso: el.dataset.id } }));
  };

  rotas.simulado = async (id) => {
    const chave = `sim:${id}`;
    const salvo = JSON.parse(localStorage[chave] || '{}');
    let s = sessoes[id];
    if (!s) {
      const d = await api(`/sessoes/${encodeURIComponent(id)}`);
      if (d.finalizado_em) { location.replace(`#/resultado/${id}`); return; }
      const c = (await concursos()).find((x) => x.id === d.alvo);
      s = { questoes: d.questoes, duracao_min: c?.simulado.duracao_min || 180, concurso: c };
    }
    await materias();
    const respostas = salvo.respostas || {};
    const inicio = salvo.inicio || Date.now();
    const salvar = () => { localStorage[chave] = JSON.stringify({ respostas, inicio }); };
    salvar();
    const qs = s.questoes;
    let i = 0;
    let confirmando = false;
    const fimEm = inicio + s.duracao_min * 60000;
    function relogio() {
      const el = $('#relogio');
      if (!el) return;
      const resta = (fimEm - Date.now()) / 1000;
      el.textContent = resta > 0 ? fmtDur(resta) : 'Tempo esgotado';
      el.style.color = resta < 600 ? 'var(--vermelho)' : '';
    }
    function desenhar() {
      const q = qs[i];
      const feitas = Object.keys(respostas).length;
      app.innerHTML = `
        <div class="fixo"><div class="entre"><strong>Simulado ${esc(s.concurso?.sigla || '')} · ${i + 1}/${qs.length}</strong>
          <span class="linha"><span class="mini">${feitas} respondida(s)</span><span class="relogio" id="relogio"></span></span></div></div>
        ${s.aviso ? `<div class="aviso">${esc(s.aviso)}</div>` : ''}
        <div class="questao">
          <div class="tags"><span class="tag">${esc(nomeMateria(q.materia))}</span></div>
          <div class="enunciado">${esc(q.enunciado)}</div>
          <div class="alts">${q.alternativas.map((a, k) => `<button class="alt ${respostas[q.id] === k ? 'marcada' : ''}" data-acao="marcar" data-k="${k}"><span class="l">${LETRAS[k]}</span><span>${esc(a)}</span></button>`).join('')}</div>
        </div>
        <div class="entre" style="margin:1rem 0"><button class="btn sec" data-acao="ant" ${i === 0 ? 'disabled' : ''}>← Anterior</button>
          <button class="btn sec" data-acao="prox" ${i === qs.length - 1 ? 'disabled' : ''}>Próxima →</button></div>
        <div class="card"><h3>Cartão-resposta</h3><div class="navq">${qs.map((x, k) => `<button class="${respostas[x.id] !== undefined ? 'resp' : ''} ${k === i ? 'atual' : ''}" data-acao="ir" data-k="${k}">${k + 1}</button>`).join('')}</div>
          <p style="margin-top:1rem" class="linha"><button class="btn verde" data-acao="entregar">${confirmando ? `Confirmar entrega (${qs.length - feitas} em branco)` : 'Entregar prova'}</button>${confirmando ? '<button class="btn sec" data-acao="cancelar">Voltar</button>' : ''}</p></div>`;
      relogio();
    }
    const tick = setInterval(relogio, 1000);
    pagina.sair = () => clearInterval(tick);
    pagina.acoes.marcar = (el) => { const k = Number(el.dataset.k); const q = qs[i]; if (respostas[q.id] === k) delete respostas[q.id]; else respostas[q.id] = k; salvar(); desenhar(); };
    pagina.acoes.prox = () => { if (i < qs.length - 1) { i++; desenhar(); window.scrollTo(0, 0); } };
    pagina.acoes.ant = () => { if (i > 0) { i--; desenhar(); } };
    pagina.acoes.ir = (el) => { i = Number(el.dataset.k); desenhar(); window.scrollTo(0, 0); };
    pagina.acoes.cancelar = () => { confirmando = false; desenhar(); };
    pagina.acoes.entregar = async () => {
      if (!confirmando) { confirmando = true; desenhar(); return; }
      await api(`/sessoes/${id}/finalizar`, { method: 'POST', body: { respostas, duracao_seg: (Date.now() - inicio) / 1000 } });
      localStorage.removeItem(chave);
      location.hash = `#/resultado/${id}`;
    };
    desenhar();
  };

  // ---------- resultado ----------
  rotas.resultado = async (id) => {
    const d = await api(`/sessoes/${encodeURIComponent(id)}`);
    await materias();
    const c = d.tipo === 'simulado' ? (await concursos()).find((x) => x.id === d.alvo) : null;
    const nota = pct(d.acertos, d.total);
    const aprovado = c ? d.acertos / d.total >= c.simulado.nota_minima : null;
    let soErradas = false;
    function desenhar() {
      const lista = d.questoes.filter((q) => !soErradas || !q.acertou);
      app.innerHTML = `
        <h1>Resultado ${c ? `do simulado ${esc(c.sigla)}` : 'do treino'}</h1>
        <div class="kpis">
          <div class="kpi"><b>${d.acertos}/${d.total}</b><span>acertos</span></div>
          <div class="kpi"><b style="color:${nota >= 70 ? 'var(--verde)' : nota >= 50 ? 'var(--ouro)' : 'var(--vermelho)'}">${nota}%</b><span>aproveitamento</span></div>
          <div class="kpi"><b>${d.total - d.respondidas}</b><span>em branco</span></div>
          ${d.duracao_seg ? `<div class="kpi"><b>${fmtDur(d.duracao_seg)}</b><span>tempo</span></div>` : ''}
        </div>
        ${c ? `<div class="${aprovado ? 'ok' : 'erro'}">${aprovado ? 'Você passaria' : 'Você ainda não passaria'} na nota mínima desta prova (${Math.round(c.simulado.nota_minima * 100)}%). Lembre que no concurso real também conta a classificação.</div>` : ''}
        <h2>Por matéria</h2>
        <div class="card"><table class="tabela">${Object.entries(d.por_materia).map(([m, v]) => `<tr><td>${esc(nomeMateria(m))}</td><td style="width:40%"><div class="barra ${pct(v.acertos, v.total) >= 60 ? 'verde' : 'vermelha'}"><i style="width:${pct(v.acertos, v.total)}%"></i></div></td><td>${v.acertos}/${v.total}</td></tr>`).join('')}</table></div>
        <div class="linha" style="margin:1rem 0"><button class="btn" data-acao="refazer">Treinar as que errei</button><a class="btn sec" href="#/exercicios">Novo treino</a><a class="btn sec" href="#/desempenho">Meu desempenho</a></div>
        <div class="entre"><h2>Correção</h2><label class="linha mini"><input type="checkbox" data-muda="filtro" ${soErradas ? 'checked' : ''}> só as erradas e em branco</label></div>
        ${lista.map((q) => {
          const n = d.questoes.indexOf(q) + 1;
          return `<div class="questao" style="margin-bottom:1rem">
            <div class="entre"><div class="tags"><strong>${n}.</strong><span class="tag">${esc(nomeMateria(q.materia))}</span>${q.topico ? `<span class="tag">${esc(q.topico)}</span>` : ''}</div>
            <span class="tag" style="background:${q.acertou ? 'var(--verde-claro)' : 'var(--vermelho-claro)'}">${q.escolhida === null ? 'Em branco' : q.acertou ? 'Certa' : 'Errada'}</span></div>
            <div class="enunciado">${esc(q.enunciado)}</div>
            <div class="alts">${q.alternativas.map((a, k) => `<div class="alt ${k === q.correta ? 'certa' : k === q.escolhida ? 'errada' : ''}"><span class="l">${LETRAS[k]}</span><span>${esc(a)}</span></div>`).join('')}</div>
            ${q.comentario ? `<div class="comentario">${esc(q.comentario)}</div>` : ''}
          </div>`;
        }).join('') || '<p class="vazio">Nenhuma questão errada. Mandou bem!</p>'}`;
    }
    pagina.acoes.filtro = (el) => { soErradas = el.checked; desenhar(); };
    pagina.acoes.refazer = async () => {
      const ms = [...new Set(d.questoes.map((q) => q.materia))];
      abrirTreino(await api('/treino', { method: 'POST', body: { materias: ms, qtd: Math.max(5, d.total - d.acertos), modo: 'erradas' } }));
    };
    desenhar();
  };

  // ---------- desempenho ----------
  rotas.desempenho = async () => {
    const d = await api('/desempenho');
    await materias();
    const t = d.total;
    const maxDia = Math.max(1, ...d.por_dia.map((x) => x.respondidas));
    app.innerHTML = `<h1>Desempenho</h1><p class="sub">Seu progresso fica salvo neste navegador (perfil anônimo).</p>
      <div class="kpis">
        <div class="kpi"><b>${t.respondidas}</b><span>respostas</span></div>
        <div class="kpi"><b>${t.distintas}</b><span>questões diferentes</span></div>
        <div class="kpi"><b>${pct(t.acertos, t.respondidas)}%</b><span>de acerto geral</span></div>
        <div class="kpi"><b>${t.erradas_pendentes}</b><span>erradas para revisar</span></div>
        <div class="kpi"><b>${d.secoes.length}</b><span>seções de estudo lidas</span></div>
      </div>
      ${t.respondidas ? '' : '<div class="aviso">Você ainda não respondeu questões. Comece por <a href="#/exercicios">Exercícios</a>.</div>'}
      <h2>Por matéria</h2>
      <div class="card"><table class="tabela"><tr><th>Matéria</th><th>Acerto</th><th></th><th>Respostas</th></tr>
        ${d.por_materia.sort((a, b) => a.acertos / a.respondidas - b.acertos / b.respondidas).map((m) => `<tr><td><a href="#/materia/${esc(m.materia)}">${esc(nomeMateria(m.materia))}</a></td>
          <td style="width:35%"><div class="barra ${pct(m.acertos, m.respondidas) >= 60 ? 'verde' : 'vermelha'}"><i style="width:${pct(m.acertos, m.respondidas)}%"></i></div></td>
          <td>${pct(m.acertos, m.respondidas)}%</td><td>${m.respondidas}</td></tr>`).join('') || '<tr><td class="vazio" colspan="4">Sem dados</td></tr>'}</table></div>
      <h2>Pontos fracos (tópicos)</h2>
      <div class="card">${d.por_topico.length ? `<table class="tabela">${d.por_topico.map((x) => `<tr><td>${esc(nomeMateria(x.materia))}</td><td>${esc(x.topico)}</td><td>${pct(x.acertos, x.respondidas)}% (${x.acertos}/${x.respondidas})</td>
        <td><button class="btn sec peq" data-acao="treinarTopico" data-m="${esc(x.materia)}" data-t="${esc(x.topico)}">Treinar</button></td></tr>`).join('')}</table>` : '<p class="vazio">Responda pelo menos 2 questões de um tópico para aparecer aqui.</p>'}</div>
      <h2>Últimos 30 dias</h2>
      <div class="card">${d.por_dia.length ? `<div style="display:flex;align-items:flex-end;gap:4px;height:120px">${d.por_dia.map((x) => `<div title="${esc(fmtData(x.dia))}: ${x.acertos}/${x.respondidas}" style="flex:1;max-width:28px;display:flex;flex-direction:column;justify-content:flex-end;height:100%">
          <div style="height:${(100 * (x.respondidas - x.acertos)) / maxDia}%;background:#fca5a5;border-radius:3px 3px 0 0"></div><div style="height:${(100 * x.acertos) / maxDia}%;background:#4ade80"></div></div>`).join('')}</div>
          <p class="mini">Verde = acertos, vermelho = erros, por dia.</p>` : '<p class="vazio">Sem atividade recente.</p>'}</div>
      <h2>Histórico</h2>
      <div class="card"><table class="tabela"><tr><th>Data</th><th>Tipo</th><th>Matérias / concurso</th><th>Resultado</th><th></th></tr>
        ${d.sessoes.map((s) => `<tr><td>${esc(fmtData(s.criado_em, true))}</td><td>${s.tipo === 'simulado' ? 'Simulado' : 'Treino'}</td>
          <td class="mini">${esc(s.tipo === 'simulado' ? s.alvo : s.alvo.split(',').map(nomeMateria).join(', '))}</td>
          <td>${s.finalizado_em ? `${s.acertos}/${s.total}` : 'em andamento'}</td>
          <td><a href="#/${s.finalizado_em ? 'resultado' : s.tipo}/${esc(s.id)}">${s.finalizado_em ? 'ver' : 'continuar'}</a></td></tr>`).join('') || '<tr><td colspan="5" class="vazio">Nada ainda</td></tr>'}</table></div>`;
    pagina.acoes.treinarTopico = async (el) => abrirTreino(await api('/treino', { method: 'POST', body: { materia: el.dataset.m, topico: el.dataset.t, qtd: 10 } }));
  };

  // ---------- administração ----------
  rotas.admin = async () => {
    let est;
    try {
      est = await api('/admin/estado');
    } catch (e) {
      if (e.status !== 401) throw e;
      app.innerHTML = `<h1>Administração</h1><div class="aviso">${esc(e.message)}</div>
        <div class="card"><form class="form" data-envio="token"><label>Token de administração<input name="t" type="password" autocomplete="current-password"></label><div><button class="btn">Entrar</button></div></form></div>`;
      pagina.acoes.token = (f) => { sessionStorage.adminToken = f.t.value; navegar(); };
      return;
    }
    const ms = await materias();
    const cs = await concursos();
    const optMat = ms.filter((m) => !m.sem_questoes).map((m) => `<option value="${esc(m.id)}">${esc(m.nome)}</option>`).join('');
    const llm = est.llm;
    const qtdOrig = (o) => est.questoes.filter((q) => q.origem === o && q.ativo).reduce((a, q) => a + q.n, 0);
    app.innerHTML = `<h1>Administração</h1>
      <p class="sub">Busca automática, editais, IA e banco de questões.</p>
      <div class="kpis">
        <div class="kpi"><b>${qtdOrig('base')}</b><span>questões base</span></div>
        <div class="kpi"><b>${qtdOrig('ia')}</b><span>geradas por IA</span></div>
        <div class="kpi"><b>${qtdOrig('importada')}</b><span>importadas de provas</span></div>
        <div class="kpi"><b>${est.editais.map((e) => `${e.n} ${e.status}`).join(' · ') || '0'}</b><span>editais</span></div>
      </div>

      <h2>Busca automática</h2>
      <div class="card">
        <div class="entre"><div>${est.crawler.rodando ? '<strong>Rodando agora…</strong>' : `Próxima varredura: <strong>${esc(fmtData(est.crawler.proxima, true) || 'desligada')}</strong>`} · a cada ${est.crawler.intervaloHoras} h
          ${est.telegram ? ' · avisos pelo Telegram ligados' : ' · <span class="mini">Telegram desligado (veja o README)</span>'}</div>
          <span class="linha"><button class="btn" data-acao="rodar">Rodar agora</button><button class="btn sec" data-acao="recarregar">Atualizar</button></span></div>
        <table class="tabela" style="margin-top:1rem"><tr><th>Fonte</th><th>Status</th><th>Última</th><th>Itens</th><th>Ativa</th></tr>
          ${est.fontes.map((f) => `<tr><td><a href="${url(f.url)}" target="_blank" rel="noopener noreferrer">${esc(f.nome)}</a><div class="mini">${esc(f.tipo)}</div></td>
            <td>${f.ultimo_status === 'erro' ? `<span style="color:var(--vermelho)">erro</span><div class="mini">${esc(f.ultimo_erro)}</div>` : esc(f.ultimo_status || '-')}</td>
            <td class="mini">${esc(fmtData(f.ultima_execucao, true))}</td><td>${f.itens_ultima ?? '-'}</td>
            <td><input type="checkbox" data-muda="fonte" data-id="${esc(f.id)}" ${f.ativo ? 'checked' : ''}></td></tr>`).join('')}
        </table>
        ${est.execucoes[0] ? `<details style="margin-top:1rem"><summary>Registro da última varredura (${esc(fmtData(est.execucoes[0].inicio, true))}${est.execucoes[0].fim ? '' : ', em andamento'})</summary><pre class="log">${esc(est.execucoes[0].log || '')}</pre></details>` : ''}
      </div>

      <h2>Adicionar edital pelo link</h2>
      <div class="card"><form class="form" data-envio="addEdital"><div class="campos">
        <label>Link do PDF ou da página<input name="url" type="url" required placeholder="https://..."></label>
        <label>Título<input name="titulo" placeholder="Ex.: Edital PMERJ Soldado 2027"></label>
        <label>Concurso<select name="concurso">${cs.map((c) => `<option value="${esc(c.id)}">${esc(c.sigla)}</option>`).join('')}<option value="outros">Outros</option></select></label>
      </div><div><button class="btn">Baixar e resumir</button></div></form><div id="res-edital"></div>
      <p class="mini"><a href="#/editais">Ver todos os editais</a></p></div>

      <h2>Inteligência artificial (opcional)</h2>
      <div class="card">
        <p>Em uso agora: <strong>${llm.ativo === 'none' ? 'nenhuma (só resumos por regras)' : `${esc(llm.ativo)} · ${esc(llm.modelo)}`}</strong></p>
        <p class="mini">Claude: ${llm.anthropic.chave ? 'chave encontrada' : 'sem chave (defina ANTHROPIC_API_KEY no .env)'} · Ollama em ${esc(llm.ollama.url)}: ${llm.ollama.online ? `online (${esc(llm.ollama.modelos.join(', ') || 'sem modelos')})` : 'offline'}</p>
        <form class="form" data-envio="salvarLlm"><div class="campos">
          <label>Provedor<select name="provider">${['auto', 'anthropic', 'ollama', 'none'].map((p) => `<option ${llm.escolhido === p ? 'selected' : ''} value="${p}">${{ auto: 'Automático (Claude se houver chave)', anthropic: 'Claude (API)', ollama: 'Ollama (local)', none: 'Desligada' }[p]}</option>`).join('')}</select></label>
          <label>Modelo Claude<input name="anthropic_model" value="${esc(llm.anthropic.modelo)}"></label>
          <label>Modelo Ollama<input name="ollama_model" value="${esc(llm.ollama.modelo)}"></label>
          <label>URL do Ollama<input name="ollama_url" value="${esc(llm.ollama.url)}"></label>
        </div><div><button class="btn sec">Salvar</button></div></form>
      </div>

      <h2>Gerar questões com IA</h2>
      <div class="card"><form class="form" data-envio="gerar"><div class="campos">
        <label>Matéria<select name="materia">${optMat}</select></label>
        <label>Tópico (opcional)<input name="topico" placeholder="Ex.: crase, art. 5º, flagrante"></label>
        <label>Nível<select name="nivel"><option value="1">1</option><option value="2" selected>2</option><option value="3">3</option></select></label>
        <label>Quantidade<input name="qtd" type="number" min="1" max="10" value="5"></label>
      </div><div><button class="btn" ${llm.ativo === 'none' ? 'disabled title="Configure uma IA primeiro"' : ''}>Gerar</button></div></form>
      <div id="prev-gerar"></div></div>

      <h2>Importar prova anterior</h2>
      <div class="card"><p class="mini">Cole o texto da prova (copiado do PDF) e o gabarito. Questões numeradas (1. / 01) com alternativas (A) a (E). Também aceita o formato do app (### [N1] Tópico…). Ou informe o link do PDF.</p>
        <form class="form" data-envio="importar"><div class="campos">
          <label>Matéria<select name="materia">${optMat}</select></label>
          <label>Fonte<input name="fonte" placeholder="Ex.: FEVRE 2019, Guarda Municipal VR"></label>
          <label>Nível<select name="nivel"><option value="1">1</option><option value="2" selected>2</option><option value="3">3</option></select></label>
          <label>Link do PDF (opcional)<input name="url" type="url" placeholder="https://..."></label>
        </div>
        <label>Texto da prova<textarea name="texto"></textarea></label>
        <label>Gabarito<textarea name="gabarito" style="min-height:70px" placeholder="1-A 2-C 3-B ... ou a tabela do gabarito oficial"></textarea></label>
        <div><button class="btn">Ler questões</button></div></form>
        <div id="prev-importar"></div></div>

      <h2>Questões de IA e importadas</h2>
      <div class="card"><div class="linha"><select id="rev-materia"><option value="">Todas as matérias</option>${optMat}</select>
        <select id="rev-origem"><option value="ia">Geradas por IA</option><option value="importada">Importadas</option></select><button class="btn sec peq" data-acao="revisar">Listar</button>
        <button class="btn sec peq" data-acao="sync">Recarregar conteúdo dos arquivos</button></div><div id="rev-lista"></div></div>`;

    const previa = (alvo, qs, origem, erros = []) => {
      const box = $(alvo);
      box.innerHTML = `${erros.length ? `<div class="aviso">${erros.length} trecho(s) ignorado(s): ${esc(erros.slice(0, 8).map((e) => `${e.indice}: ${e.problema}`).join('; '))}</div>` : ''}
        ${qs.length ? `<p><strong>${qs.length} questão(ões) lidas.</strong> Desmarque as que não quiser e confira o gabarito antes de salvar.</p>
        ${qs.map((q, k) => `<div class="questao" style="margin:.6rem 0"><label class="linha"><input type="checkbox" checked data-k="${k}"> <span class="tag">N${q.nivel}</span> <span class="tag">${esc(q.topico)}</span></label>
          <div class="enunciado">${esc(q.enunciado)}</div><ol type="A">${q.alternativas.map((a, j) => `<li ${j === q.correta ? 'style="font-weight:700;color:var(--verde)"' : ''}>${esc(a)}</li>`).join('')}</ol>
          ${q.comentario ? `<div class="comentario">${esc(q.comentario)}</div>` : ''}</div>`).join('')}
        <button class="btn verde" data-acao="salvarPrevia" data-alvo="${alvo}" data-origem="${origem}">Salvar selecionadas</button>` : '<p class="vazio">Nenhuma questão aproveitável.</p>'}`;
      box._qs = qs;
    };

    pagina.acoes.rodar = async () => { await api('/admin/crawler/executar', { method: 'POST', body: {} }); toast('Varredura iniciada. Leva 1 a 3 minutos.'); setTimeout(navegar, 1500); };
    pagina.acoes.recarregar = () => navegar();
    pagina.acoes.fonte = async (el) => { await api(`/admin/fontes/${el.dataset.id}`, { method: 'PATCH', body: { ativo: el.checked } }); toast('Fonte atualizada'); };
    pagina.acoes.addEdital = async (f) => {
      const box = $('#res-edital');
      box.innerHTML = '<p class="carregando">Baixando e lendo o edital (pode levar alguns minutos com IA)…</p>';
      try {
        const e = await api('/admin/editais', { method: 'POST', body: { url: f.url.value, titulo: f.titulo.value, concurso_id: f.concurso.value } });
        box.innerHTML = e.status === 'erro' ? `<div class="erro">${esc(e.erro)}</div>` : `<div class="ok">Pronto! <a href="#/editais/${e.id}">Ver resumo</a></div>`;
      } catch (err) { box.innerHTML = `<div class="erro">${esc(err.message)}</div>`; }
    };
    pagina.acoes.salvarLlm = async (f) => {
      await api('/admin/llm', { method: 'POST', body: { provider: f.provider.value, anthropic_model: f.anthropic_model.value, ollama_model: f.ollama_model.value, ollama_url: f.ollama_url.value } });
      toast('Configuração da IA salva'); navegar();
    };
    pagina.acoes.gerar = async (f) => {
      const box = $('#prev-gerar');
      box.innerHTML = '<p class="carregando">Gerando questões… (com IA local pode levar alguns minutos)</p>';
      try {
        const r = await api('/admin/questoes/gerar', { method: 'POST', body: { materia: f.materia.value, topico: f.topico.value, nivel: Number(f.nivel.value), qtd: Number(f.qtd.value) } });
        previa('#prev-gerar', r.questoes, 'ia');
      } catch (e) { box.innerHTML = `<div class="erro">${esc(e.message)}</div>`; }
    };
    pagina.acoes.importar = async (f) => {
      const box = $('#prev-importar');
      box.innerHTML = '<p class="carregando">Lendo…</p>';
      try {
        const r = await api('/admin/questoes/importar', { method: 'POST', body: { materia: f.materia.value, fonte: f.fonte.value, nivel: Number(f.nivel.value), url: f.url.value, texto: f.texto.value, gabarito: f.gabarito.value } });
        previa('#prev-importar', r.questoes.map((q) => ({ ...q, fonte: q.fonte || f.fonte.value })), 'importada', r.erros);
      } catch (e) { box.innerHTML = `<div class="erro">${esc(e.message)}</div>`; }
    };
    pagina.acoes.salvarPrevia = async (el) => {
      const box = $(el.dataset.alvo);
      const marcadas = $$('input[type=checkbox][data-k]', box).filter((c) => c.checked).map((c) => box._qs[Number(c.dataset.k)]);
      const r = await api('/admin/questoes/salvar', { method: 'POST', body: { questoes: marcadas, origem: el.dataset.origem } });
      box.innerHTML = `<div class="ok">${r.salvas} questão(ões) salva(s) no banco.</div>`;
      cache.materias = null;
    };
    pagina.acoes.revisar = async () => {
      const qs = await api(`/admin/questoes?origem=${$('#rev-origem').value}${$('#rev-materia').value ? `&materia=${$('#rev-materia').value}` : ''}`);
      $('#rev-lista').innerHTML = qs.length ? `<table class="tabela">${qs.map((q) => `<tr><td class="mini">${esc(nomeMateria(q.materia))}</td><td>${esc(q.enunciado.slice(0, 160))}${q.enunciado.length > 160 ? '…' : ''}<div class="mini">Gabarito ${LETRAS[q.correta]} · ${esc(q.fonte || '')}</div></td>
        <td><label class="mini"><input type="checkbox" data-muda="ativa" data-id="${esc(q.id)}" ${q.ativo ? 'checked' : ''}> ativa</label></td></tr>`).join('')}</table>` : '<p class="vazio">Nenhuma.</p>';
    };
    pagina.acoes.ativa = async (el) => { await api(`/admin/questoes/${encodeURIComponent(el.dataset.id)}`, { method: 'PATCH', body: { ativo: el.checked } }); cache.materias = null; toast(el.checked ? 'Questão ativada' : 'Questão desativada'); };
    pagina.acoes.sync = async () => { const r = await api('/admin/conteudo/recarregar', { method: 'POST' }); cache.materias = null; toast(`Conteúdo recarregado: +${r.inseridas}, ${r.atualizadas} atualizadas, ${r.desativadas} desativadas${r.erros.length ? `, ${r.erros.length} com erro` : ''}`); };
  };

  rotas['404'] = async () => { app.innerHTML = '<h1>Página não encontrada</h1><p><a href="#/">Voltar ao painel</a></p>'; };

  // ---------- início ----------
  async function iniciar() {
    const cs = await concursos().catch(() => []);
    const sel = $('#foco');
    sel.innerHTML = cs.map((c) => `<option value="${esc(c.id)}">${esc(c.sigla)}</option>`).join('');
    sel.value = foco();
    sel.addEventListener('change', () => { localStorage.foco = sel.value; navegar(); });
    window.addEventListener('hashchange', navegar);
    await navegar();
    atualizarBadge();
    setInterval(atualizarBadge, 10 * 60 * 1000);
  }
  iniciar();
})();
