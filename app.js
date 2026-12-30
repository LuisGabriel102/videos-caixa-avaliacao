/* Vídeos do Caixa: baixar, copiar a legenda, marcar onde postou e aprovar. As marcas ficam no guardador (worker caixa-videos) e aparecem em todos os aparelhos. Sem código e sem nome (26/12/2026). */
(function () {
  'use strict';
  var GUARDA = 'https://caixa-videos.volley-sync.workers.dev', V = '1dc783ec', CH = 'cs_videos_app_v2';
  var $ = function (i) { return document.getElementById(i); };
  var E = { m: {}, fila: [], obs: {} };
  try { var g = JSON.parse(localStorage.getItem(CH)); if (g && typeof g === 'object') for (var k in E) if (g[k]) E[k] = g[k]; } catch (e) {}
  function salva() { try { localStorage.setItem(CH, JSON.stringify(E)); } catch (e) {} }
  if (/[#&]c=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); // link antigo, do tempo do codigo

  var L = [], vez = null, escolhi = false, passou = [], aba = /^#aprovar/.test(location.hash) ? 'aprovar' : /^#pessoas/.test(location.hash) ? 'pessoas' : 'hoje', aberto = null, rede = 'ok', instala = null, REDES = { ig: 'Instagram', tt: 'TikTok' }; var TU = null;
  var IC = {
    gente: 'M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 8M18 15c2.5 .6 4 2.6 4 6', casa: 'M3 11l9-8 9 8v9a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2z', cal: 'M4 5h16v16H4zM4 10h16M8 2v5M16 2v5', voto: 'M20 6L9 17l-5-5', baixa: 'M12 3v12M6 10l6 6 6-6M4 21h16', foto: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6', copia: 'M9 9h12v12H9zM5 15H3V3h12v2', manda: 'M4 12v8h16v-8M12 16V3M7 8l5-5 5 5',
    ig: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17.5 6.5v.01', tt: 'M9 18a3 3 0 1 1-3-3h1M9 18V3h4c0 3 2 5 5 5', x: 'M18 6L6 18M6 6l12 12', seta: 'M9 5l7 7-7 7', lapis: 'M4 20h4L20 8l-4-4L4 16z', alerta: 'M12 3l10 18H2zM12 10v5M12 18v.01'
  };
  function ico(n, t) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); [['viewBox', '0 0 24 24'], ['width', t || 24], ['height', t || 24], ['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', 2.2], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round'], ['aria-hidden', 'true']].forEach(function (a) { s.setAttribute(a[0], a[1]); }); p.setAttribute('d', IC[n]); s.appendChild(p); return s; }
  // h('tag.classe', {atributos, clique}, filhos...) — texto sempre como texto (nada do que a pessoa escreve vira HTML)
  function h(t, a) { var q = t.split('.'), e = document.createElement(q[0]); e.className = q.slice(1).join(' '); a = a || {}; for (var k in a) { if (a[k] == null || a[k] === false) continue; if (k === 'clique') e.addEventListener('click', a[k]); else e.setAttribute(k, a[k] === true ? '' : a[k]); } for (var i = 2; i < arguments.length; i++) { [].concat(arguments[i]).forEach(function (f) { if (f != null && f !== false) e.appendChild(typeof f === 'object' ? f : document.createTextNode(f)); }); } return e; }
  var tt; function avisa(m) { var t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 3200); }

  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function hoje() { return iso(new Date()); }
  function br(d) { return d.slice(8) + '/' + d.slice(5, 7); }
  function quando(em) { var d = new Date(em); return br(iso(d)) + ' às ' + ('0' + d.getHours()).slice(-2) + 'h' + ('0' + d.getMinutes()).slice(-2); }
  function semana(d) { return new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long' }); }

  /* ===== marcas ===== */
  function chave(x) { return x.id + '|' + x.campo; }
  function junta(l) { var mudou = false; l.forEach(function (x) { var k = chave(x), a = E.m[k]; if (!a || x.em > a.em) { E.m[k] = x; mudou = true; } }); return mudou; }
  function marca(id, campo) { var x = E.m[id + '|' + campo]; return x && x.valor ? x : null; }
  function resp(id, campo) { var x = marca(id, campo); return x ? x.valor : ''; }
  function postado(v) { return !!(marca(v.id, 'ig') && marca(v.id, 'tt')); }
  function algum(v) { return !!(marca(v.id, 'ig') || marca(v.id, 'tt')); }
  function aprovar(v) { return !v.pronto || v.ver; } // ver: ja tem voz, mas a familia ainda nao aprovou
  function aprovado(v) { return resp(v.id, 'voto') === 'ok'; }
  function poe(id, campo, valor, depois) {
    var k = chave({ id: id, campo: campo }), a = E.m[k], x = { id: id, campo: campo, valor: valor, em: Math.max(Date.now(), a ? a.em + 1 : 0) };
    junta([x]); E.fila = E.fila.filter(function (q) { return chave(q) !== k; }).concat([x]); salva(); pinta(); manda(); if (depois) depois();
  }
  var indo = false;
  function chama(cam, op) { op = op || {}; if (op.body) op.headers = { 'content-type': 'application/json' }; op.cache = 'no-store'; return fetch(GUARDA + cam, op).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }); }
  function manda() {
    if (indo) return; indo = true; var lote = E.fila.slice(0, 100), antes = rede;
    (lote.length ? chama('/marca', { method: 'POST', body: JSON.stringify({ m: lote }) }) : chama('/estado')).then(function (r) {
      rede = 'ok'; var ids = lote.map(function (x) { return chave(x) + x.em; }); E.fila = E.fila.filter(function (x) { return ids.indexOf(chave(x) + x.em) < 0; });
      var mudou = junta(r.m || []); salva(); indo = false; if (mudou || antes !== 'ok' || lote.length) pinta(); if (E.fila.length) manda();
    }).catch(function () { indo = false; rede = 'fora'; if (antes !== rede) pinta(); });
  }

  /* ===== janelas ===== */
  var F = $('folha'); function abre(tit, corpo, curta) { $('ftit').textContent = tit; $('fcorpo').replaceChildren(corpo); F.className = curta ? 'curta' : ''; if (!F.open) F.showModal(); F.scrollTop = 0; }
  function fecha() { if (F.open) F.close(); }
  F.addEventListener('close', function () { aberto = null; $('fcorpo').replaceChildren(); });
  document.querySelector('[data-fecha]').appendChild(ico('x')); document.querySelector('[data-fecha]').addEventListener('click', fecha);

  /* ===== baixar, copiar, compartilhar ===== */
  function copia(t, ok) {
    function velho() { var a = h('textarea'); a.value = t; (F.open ? F : document.body).appendChild(a); a.select(); var f = false; try { f = document.execCommand('copy'); } catch (e) {} a.remove(); avisa(f ? ok : 'Não deu pra copiar. Segure o dedo no texto e copie.'); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { avisa(ok); }, velho); else velho();
  }
  var prontos = {};
  function podeMandar() { try { return !!(navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.mp4', { type: 'video/mp4' })] })); } catch (e) { return false; } }
  function compartilha(v, b) {
    var rot = b.lastChild;
    function vai() { navigator.share({ files: [prontos[v.id]] }).catch(function (e) { if (e.name !== 'AbortError') avisa('Toque de novo pra compartilhar.'); }); }
    if (prontos[v.id]) return vai();
    b.disabled = true; rot.textContent = 'Preparando…';
    fetch(v.mp4).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (bl) { prontos[v.id] = new File([bl], v.nome + '.mp4', { type: 'video/mp4' }); b.disabled = false; rot.textContent = 'Pronto: toque pra compartilhar'; }).catch(function () { b.disabled = false; rot.textContent = 'Compartilhar'; avisa('A internet falhou. Tente de novo.'); });
  }

  /* ===== telas ===== */
  function selo(v) {
    var t, c = '', i = null;
    if (postado(v)) { t = 'Postado nas duas redes'; c = 'ok'; i = 'voto'; }
    else if (algum(v)) { t = 'Falta o ' + (marca(v.id, 'ig') ? 'TikTok' : 'Instagram'); c = 'am'; }
    else if (!v.pronto) { var aj = resp(v.id, 'voto') === 'aj'; t = aj ? 'Pediram mudança' : aprovado(v) ? 'Aprovado, falta a voz' : 'Esperando aprovação'; c = aprovado(v) ? 'ok' : 'am'; }
    else if (resp(v.id, 'voto') === 'aj') { t = 'Pediram mudança: não poste'; c = 've'; i = 'alerta'; }
    else if (v.soNoDia && v.dia < hoje()) { t = 'O dia passou: não poste'; c = 've'; i = 'alerta'; }
    else if (v.ver && !aprovado(v)) { t = 'Falta aprovar'; c = 'am'; }
    else if (v.dia <= hoje()) t = 'Pronto pra postar'; else t = 'Poste em ' + br(v.dia);
    return h('span.selo' + (c ? '.' + c : ''), {}, i ? ico(i, 16) : null, t);
  }
  // 30/12: video sem voz mora no Google Drive. A capa aparece na hora; no toque entra o player do Drive, dentro da pagina.
  function para() { [].forEach.call(document.querySelectorAll('video'), function (o) { o.pause(); }); [].forEach.call(document.querySelectorAll('.dv'), function (d) { var f = d.querySelector('iframe'); if (f) { f.remove(); d.classList.remove('tocando'); } }); }
  function doDrive() { return !!document.querySelector('.dv iframe'); }
  function cabe() { [].forEach.call(document.querySelectorAll('.dv iframe'), function (f) { f.style.transform = 'scale(' + f.parentNode.clientWidth / 360 + ')'; }); }
  addEventListener('resize', cabe);
  function video(v) {
    if (v.drive) { var d = h('div.play.dv', {}, h('button', { type: 'button', 'aria-label': 'Tocar o vídeo: ' + v.titulo, clique: function () { para(); d.appendChild(h('iframe', { src: 'https://drive.google.com/file/d/' + v.drive + '/preview?autoplay=1', title: 'Vídeo: ' + v.titulo, allow: 'autoplay; fullscreen', allowfullscreen: true })); d.classList.add('tocando'); cabe(); } }, h('img', { src: v.capa, alt: '' }), h('i', { 'aria-hidden': 'true' }))); return d; }
    return h('video.play', { src: v.mp4, poster: v.capa, controls: true, playsinline: true, preload: 'none', 'aria-label': 'Vídeo: ' + v.titulo });
  }
  function cab(v) { return h('div.ccab', {}, h('span.n', { 'aria-hidden': 'true' }, String(v.n)), h('div', {}, h('h2', {}, v.titulo), selo(v))); }
  function botaoRede(v, r) {
    var m = marca(v.id, r);
    return h('button.bt.rede', { type: 'button', 'aria-pressed': m ? 'true' : 'false', clique: function () {
      if (m) { if (confirm('Desmarcar "' + v.titulo + '" no ' + REDES[r] + '?')) poe(v.id, r, ''); return; }
      if (v.soNoDia && v.dia !== hoje() && !confirm('Este vídeo é do dia ' + br(v.dia) + ', e hoje é ' + br(hoje()) + '. Você já postou mesmo assim?')) return;
      poe(v.id, r, 'sim', function () { avisa('Marcado no ' + REDES[r] + '.'); });
    } }, ico(m ? 'voto' : r, 26), h('span', {}, m ? 'Postado no ' + REDES[r] : 'Postei no ' + REDES[r]), m ? h('small', {}, quando(m.em)) : null);
  }
  function legenda(t, rot, i) { return h('div.lgd', {}, h('p.leg', {}, t), h('button.bt', { type: 'button', clique: function () { copia(t, 'Legenda copiada. Agora é só colar no post.'); } }, ico(i), rot)); }
  function blocoVoto(v, r) {
    r = r || { q: 'Este vídeo pode ser postado?', ok: 'Pode postar', aj: 'Quero mudar' };
    var meuV = resp(v.id, 'voto'), ta = h('textarea', { id: 'o-' + v.id, maxlength: 500, placeholder: 'O que mudar?' }); ta.value = E.obs[v.id] != null ? E.obs[v.id] : resp(v.id, 'obs');
    ta.addEventListener('input', function () { E.obs[v.id] = ta.value; salva(); });
    // pausa antes de gravar: com video tocando a tela nao redesenha, e o toque parecia nao ter feito nada
    function voto(x, rot, cl) { return h('button.bt.voto' + cl, { type: 'button', 'aria-pressed': meuV === x ? 'true' : 'false', clique: function () { para(); poe(v.id, 'voto', meuV === x ? '' : x, function () { avisa(meuV === x ? 'Voto retirado.' : 'Anotado. Obrigado!'); }); } }, ico(x === 'ok' ? 'voto' : 'lapis'), rot); }
    return h('section.passo', {}, r.q ? h('h3', {}, r.q) : null, h('div.dois', {}, voto('ok', r.ok, ''), voto('aj', r.aj, '.m')),
        meuV === 'aj' || ta.value ? h('div', {}, h('label', { 'for': 'o-' + v.id }, 'O que mudar?'), ta, h('button.bt', { type: 'button', clique: function () { var t = ta.value.trim(); poe(v.id, 'obs', t, function () { delete E.obs[v.id]; salva(); avisa('Recado enviado.'); }); } }, 'Enviar recado')) : null,
        resp(v.id, 'obs') ? h('ul.quemv', {}, h('li', {}, h('b', {}, 'Recado: '), '“' + resp(v.id, 'obs') + '”')) : null);
  }
  function avalia(v) { return blocoVoto(v, algum(v) ? { q: 'O que você achou deste vídeo?', ok: 'Gostei', aj: 'Quero mudar' } : v.ver || resp(v.id, 'voto') ? null : { q: 'Já foi aprovado antes. Quer avaliar?', ok: 'Pode postar', aj: 'Quero mudar' }); }
  function cartaoPostar(v) {
    var fora = v.soNoDia && v.dia !== hoje() && !postado(v), b = null;
    if (podeMandar()) { b = h('button.bt', { type: 'button', clique: function () { compartilha(v, b); } }, ico('manda'), h('span', {}, prontos[v.id] ? 'Pronto: toque pra compartilhar' : 'Compartilhar')); }
    var baixar = h('section.passo', {}, h('h3', {}, h('b', {}, '1'), 'Baixe o vídeo'), h('a.bt.p', { href: v.mp4, download: v.nome + '.mp4' }, ico('baixa'), 'Baixar vídeo'), h('div.' + (b ? 'dois' : 'um'), {}, h('a.bt', { href: v.capa, download: v.nome + '-capa.jpg' }, ico('foto'), 'Baixar capa'), b)),
      copiar = h('section.passo', {}, h('h3', {}, h('b', {}, '2'), 'Copie a legenda'), v.legt ? [legenda(v.leg, 'Copiar pro Instagram', 'ig'), legenda(v.legt, 'Copiar pro TikTok', 'tt')] : legenda(v.leg, 'Copiar legenda', 'copia')), redes = h('div.dois', {}, botaoRede(v, 'ig'), botaoRede(v, 'tt'));
    // ja postado nas duas: o cartao encolhe
    if (postado(v)) return h('article.cartao', { 'data-id': v.id }, cab(v), avalia(v), redes, h('details.mais', {}, h('summary', {}, 'Ver o vídeo e a legenda de novo'), video(v), baixar, copiar));
    return h('article.cartao', { 'data-id': v.id }, cab(v),
      fora ? h('p.nota' + (v.dia < hoje() ? '.ve' : ''), {}, v.dia < hoje() ? 'Este vídeo diz quantos dias faltam pra 2027, e o dia dele (' + br(v.dia) + ') passou. Não poste: avise o Gabriel.' : 'Este vídeo diz quantos dias faltam pra 2027. Poste só no dia ' + br(v.dia) + '.') : null,
      avalia(v), video(v), baixar, copiar, h('section.passo', {}, h('h3', {}, h('b', {}, '3'), 'Marque onde postou'), redes));
  }
  /* aba Aprovar (29/12): um video por vez, com os dois botoes sempre na tela. Video que ja foi postado nao pede mais resposta. */
  function praVotar() { return L.filter(function (v) { return aprovar(v) && !algum(v); }).sort(function (a, b) { return a.dia < b.dia ? -1 : a.dia > b.dia ? 1 : a.n - b.n; }); }
  function semVoto(v) { return !resp(v.id, 'voto'); }
  function mostraVez(id, volta) { escolhi = !!volta; para(); vez = id; $('tela').dataset.aba = ''; pinta(); scrollTo(0, 0); }
  function proximo(id) { var l = praVotar(), i = l.map(function (v) { return v.id; }).indexOf(id), r = l.slice(i + 1).concat(l.slice(0, i + 1)).filter(function (v) { return v.id !== id && semVoto(v); })[0]; passou.push(id); mostraVez(r ? r.id : null); }
  function aprovaVez(v) { para(); poe(v.id, 'voto', 'ok', function () { avisa('Aprovado!'); proximo(v.id); }); }
  function pedeMudanca(v) {
    para();
    var ta = h('textarea', { id: 'mudar', maxlength: 500, placeholder: 'Escreva aqui o que mudar' }); ta.value = E.obs[v.id] != null ? E.obs[v.id] : resp(v.id, 'obs'); ta.addEventListener('input', function () { E.obs[v.id] = ta.value; salva(); });
    abre('O que mudar?', h('div', {}, h('label', { 'for': 'mudar' }, v.titulo), ta, h('button.bt.p', { type: 'button', clique: function () { var x = ta.value.trim(); delete E.obs[v.id]; fecha(); poe(v.id, 'voto', 'aj'); if (x !== resp(v.id, 'obs')) poe(v.id, 'obs', x); avisa('Pedido enviado.'); proximo(v.id); } }, 'Enviar pedido')), true); ta.focus();
  }
  function vaiPara(a) { document.querySelector('.abas [data-aba=' + a + ']').click(); }
  function botaoTurma() { return TU ? h('button.bt.irvotar', { type: 'button', clique: function () { vaiPara('pessoas'); } }, ico('gente'), 'Ver os personagens e trocar nomes') : null; }
  function telaVez(l) {
    var v = l.filter(function (x) { return x.id === vez; })[0] || l.filter(semVoto)[0]; if (!v) { vez = null; return [h('p.vazio', {}, l.length ? 'Pronto! Todos os vídeos já têm resposta. Pra mudar uma resposta, abra o vídeo em “Todos”.' : 'Nenhum vídeo esperando aprovação.'), botaoTurma()].filter(Boolean); }
    vez = v.id; var r = resp(v.id, 'voto'), obs = resp(v.id, 'obs');
    return [h('article.vez', { 'data-id': v.id }, h('h2', {}, v.titulo), h('p.txt', {}, (r === 'ok' ? 'Você já aprovou. ' : r === 'aj' ? 'Você pediu mudança. ' : '') + 'É do dia ' + br(v.dia) + (v.pronto ? '' : '. Ainda está sem voz') + '.'), video(v), r === 'aj' && obs ? h('p.txt', {}, 'Recado: “' + obs + '”') : null,
      h('div.pula', {}, h('button', { type: 'button', disabled: !passou.length, clique: function () { mostraVez(passou.pop(), true); } }, 'Voltar'), h('button', { type: 'button', clique: function () { proximo(v.id); } }, 'Ver depois'))),
      botaoTurma(), h('div.decide', {}, h('div.larg', {}, h('button.bt.voto.p', { type: 'button', 'aria-pressed': r === 'ok' ? 'true' : 'false', clique: function () { aprovaVez(v); } }, ico('voto', 28), 'Pode postar'), h('button.bt.voto.m', { type: 'button', 'aria-pressed': r === 'aj' ? 'true' : 'false', clique: function () { pedeMudanca(v); } }, ico('lapis', 28), 'Quero mudar')))].filter(Boolean);
  }
  function cartaoVotar(v) {
    return h('article.cartao', { 'data-id': v.id }, cab(v), h('p.txt', {}, (v.pronto ? 'Já está com voz, música e capa. É do dia ' : 'Ainda está sem voz e sem música. É do dia ') + br(v.dia) + '.'), video(v), blocoVoto(v));
  }
  /* a turma: personagens novos, cada um com a sua resposta (id p-nome) */
  // nome novo: marca n-ID, campo obs (o guardador ja aceita). Vazio = volta o nome de antes. So depois disso a voz fala o nome no video.
  function nomeNovo(x) { return resp('n-' + x.id.slice(2), 'obs'); }
  function trocaNome(x, onde) {
    var i = h('input', { id: 'nome-' + x.id, maxlength: 30, value: nomeNovo(x) || x.nome, autocomplete: 'off', autocapitalize: 'words' });
    function grava() { var t = i.value.replace(/\s+/g, ' ').trim(), velho = nomeNovo(x); i.blur(); if (t === x.nome) t = ''; $('tela').dataset.aba = ''; if (t !== velho) poe('n-' + x.id.slice(2), 'obs', t); else pinta(); avisa(t ? 'Nome trocado: ' + t : 'Ficou o nome ' + x.nome + '.'); }
    i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); grava(); } });
    onde.replaceChildren(h('label', { 'for': 'nome-' + x.id }, 'Qual vai ser o nome?'), i, h('div.dois', {}, h('button.bt.p', { type: 'button', clique: grava }, 'Salvar'), h('button.bt', { type: 'button', clique: function () { i.blur(); $('tela').dataset.aba = ''; pinta(); } }, 'Cancelar'))); i.focus(); i.select();
  }
  function cartaoPessoa(x) {
    var n = nomeNovo(x), on = h('div.nomear', {}); on.appendChild(h('button.bt.trocar', { type: 'button', clique: function () { trocaNome(x, on); } }, ico('lapis'), 'Trocar o nome'));
    return h('article.cartao.pessoa', { 'data-id': x.id }, h('div.quem', {}, h('img', { src: x.foto, alt: '', width: 112, height: 112, loading: 'lazy' }), h('div', {}, h('strong', {}, n || x.nome), h('span', {}, x.prof), n ? h('small', {}, 'Antes: ' + x.nome) : x.antes ? h('small', {}, 'Nome trocado. Antes: ' + x.antes) : null)), on, x.antes && resp(x.id, 'obs') === x.nome ? null : blocoVoto(x, { q: '', ok: 'Gostei', aj: 'Quero mudar' }));
  }
  function cartao(v) { return v.pronto ? cartaoPostar(v) : cartaoVotar(v); }
  function linha(v) { return h('button.linha', { type: 'button', clique: function () { aberto = v.id; abre('Dia ' + br(v.dia), cartao(v)); } }, h('img', { src: v.capa, alt: '', width: 58, height: 84, loading: 'lazy' }), h('span', {}, h('strong', {}, v.titulo), selo(v)), ico('seta')); }

  function pinta() {
    if (!L.length) return;
    var H = hoje(), T = $('tela'), doDia = L.filter(function (v) { return v.dia === H; }), votar = praVotar(), falta = votar.filter(semVoto); document.body.classList.toggle('votando', aba === 'aprovar');
    var tocando = [].some.call(document.querySelectorAll('video'), function (x) { return !x.paused && !x.ended; }) || doDrive(), escreve = document.activeElement && /TEXTAREA|INPUT/.test(document.activeElement.tagName);
    var bs = document.querySelectorAll('.abas button'); [['hoje', 'casa', 'Hoje', doDia.filter(function (v) { return v.pronto && !postado(v); }).length], ['todos', 'cal', 'Todos', 0], ['aprovar', 'voto', 'Aprovar', falta.length], ['pessoas', 'gente', 'Pessoas', 0]].forEach(function (a, i) { bs[i].replaceChildren(ico(a[1]), a[2]); if (a[3]) bs[i].appendChild(h('em', { 'aria-label': a[3] + ' faltando' }, String(a[3]))); if (aba === a[0]) bs[i].setAttribute('aria-current', 'page'); else bs[i].removeAttribute('aria-current'); });
    $('eu').hidden = !instala;
    var feitos = doDia.filter(postado).length, tudo = L.filter(postado).length, A = $('avisos'); A.replaceChildren();
    if (E.fila.length && rede === 'fora') A.appendChild(h('div.nota', {}, 'Sem internet agora. Suas marcas estão guardadas neste aparelho e vão sozinhas quando a conexão voltar.'));
    var perd = L.filter(function (v) { return v.soNoDia && v.pronto && v.dia < H && !algum(v); }); if (aba === 'hoje' && perd.length) A.appendChild(h('div.nota.ve', {}, 'Passou do dia sem marcar: ' + perd.map(function (v) { return v.titulo; }).join(', ') + '.'));
    if (aba !== 'aprovar' && aba !== 'pessoas' && falta.length) A.appendChild(h('button.bt.p.irvotar', { type: 'button', clique: function () { document.querySelector('.abas [data-aba=aprovar]').click(); } }, ico('voto'), falta.length === 1 ? 'Falta aprovar 1 vídeo. Toque aqui' : 'Falta aprovar ' + falta.length + ' vídeos. Toque aqui'));
    if (aba === 'hoje' && botaoTurma()) A.appendChild(botaoTurma());
    var barra = $('barra'); barra.hidden = false;
    if (aba === 'hoje') { $('tit').textContent = 'Hoje, ' + br(H); $('sub').textContent = doDia.length ? (feitos === doDia.length ? 'Tudo postado. Parabéns!' : feitos + ' de ' + doDia.length + ' postados nas duas redes') : 'Nenhum vídeo marcado pra hoje'; barra.firstChild.style.width = (doDia.length ? 100 * feitos / doDia.length : 0) + '%'; }
    if (aba === 'pessoas') { $('tit').textContent = 'Personagens'; $('sub').textContent = TU ? 'São ' + TU.p.length + '. Toque em “Trocar o nome” pra mudar.' : ''; barra.hidden = true; }
    if (aba === 'todos') { $('tit').textContent = 'Todos os vídeos'; $('sub').textContent = tudo + ' de ' + L.length + ' postados nas duas redes'; barra.firstChild.style.width = 100 * tudo / L.length + '%'; }
    if (aba === 'aprovar') { $('tit').textContent = falta.length ? 'Este vídeo pode ser postado?' : 'Pra aprovar'; $('sub').textContent = !votar.length ? 'Nada esperando' : falta.length ? (falta.length === 1 ? 'Falta 1 vídeo' : 'Faltam ' + falta.length + ' vídeos') : 'Todos já têm resposta'; barra.firstChild.style.width = (votar.length ? 100 * (votar.length - falta.length) / votar.length : 100) + '%'; }
    // com video tocando ou texto sendo escrito, nao redesenha a lista (cortaria o video ou o texto)
    if (aberto) { if (!tocando && !escreve) { var v0 = L.filter(function (v) { return v.id === aberto; })[0], y = F.scrollTop; $('fcorpo').replaceChildren(cartao(v0)); F.scrollTop = y; } }
    if (!aberto && (tocando || escreve) && T.dataset.aba === aba) { adiado = true; return; }
    // a tela monta antes de as respostas chegarem: se o video da vez ja foi respondido ou postado, passa pro proximo (menos quando a pessoa tocou em Voltar)
    if (aba === 'aprovar' && vez && !escolhi && !falta.some(function (v) { return v.id === vez; })) vez = null;
    // aba Aprovar: se nada mudou neste video, nao redesenha (o video pausado voltaria pro comeco)
    var ch = aba === 'aprovar' ? [vez, resp(vez, 'voto'), resp(vez, 'obs'), falta.length > 0].join('|') : ''; if (!aberto && ch && vez && T.dataset.aba === aba && T.dataset.vez === ch) { adiado = false; return; }
    adiado = false; T.dataset.aba = aba; var nos;
    if (aba === 'hoje') { nos = doDia.map(cartao); if (!nos.length) nos = [h('p.vazio', {}, 'Hoje não tem vídeo marcado. Veja a lista em “Todos”.')]; }
    else if (aba === 'aprovar') nos = telaVez(votar);
    else if (aba === 'pessoas') nos = TU ? TU.p.map(cartaoPessoa) : [h('p.vazio', {}, 'Abrindo os personagens…')];
    else { nos = []; var dias = {}; L.forEach(function (v) { (dias[v.dia] = dias[v.dia] || []).push(v); }); Object.keys(dias).sort().forEach(function (d) { nos.push(h('div.dia', {}, h('h2', {}, (d === H ? 'Hoje, ' : semana(d).replace(/^./, function (c) { return c.toUpperCase(); }) + ', ') + br(d)), h('span', {}, dias[d].filter(postado).length + ' de ' + dias[d].length))); dias[d].forEach(function (v) { nos.push(linha(v)); }); }); }
    T.dataset.vez = aba === 'aprovar' ? [vez, resp(vez, 'voto'), resp(vez, 'obs'), falta.length > 0].join('|') : ''; var y0 = scrollY; T.replaceChildren.apply(T, nos); scrollTo(0, y0);
  }
  var adiado = false; document.addEventListener('pause', function () { setTimeout(function () { if (adiado) pinta(); }, 300); }, true); document.addEventListener('focusout', function () { setTimeout(function () { if (adiado) pinta(); }, 300); });
  document.addEventListener('play', function (e) { if (doDrive()) para(); [].forEach.call(document.querySelectorAll('video'), function (o) { if (o !== e.target) o.pause(); }); }, true);
  document.querySelector('.abas').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; para(); aba = b.dataset.aba; $('tela').dataset.aba = ''; pinta(); scrollTo(0, 0); });
  $('eu').addEventListener('click', function () { if (instala) { instala.prompt(); instala = null; pinta(); } });
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); instala = e; pinta(); });
  function confereVersao() { fetch('./', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { var m = /app\.js\?v=(\w+)/.exec(t), livre = !F.open && !doDrive() && ![].some.call(document.querySelectorAll('video'), function (x) { return x.currentTime > 0; }) && !(document.activeElement && /TEXTAREA|INPUT/.test(document.activeElement.tagName)); if (m && m[1] !== V && livre) location.reload(); }).catch(function () {}); }
  addEventListener('online', manda); document.addEventListener('visibilitychange', function () { if (!document.hidden) { manda(); pinta(); confereVersao(); } }); setInterval(function () { if (!document.hidden) manda(); }, 25000);

  fetch('videos.json?v=' + V, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (l) { L = l; pinta(); manda(); return fetch('turma.json?v=' + V, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (t) { if (t && t.p) { TU = t; $('tela').dataset.aba = ''; pinta(); } }).catch(function () {}); }).catch(function () { $('tela').replaceChildren(h('div.vazio', {}, h('p', {}, 'Não deu pra abrir a lista de vídeos.'), h('button.bt', { type: 'button', clique: function () { location.reload(); } }, 'Tentar de novo'))); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
})();
