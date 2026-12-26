/* Vídeos do Caixa: baixar, copiar a legenda, marcar onde postou e aprovar. As marcas ficam no guardador (worker caixa-videos) e aparecem pra família toda. */
(function () {
  'use strict';
  var GUARDA = 'https://caixa-videos.volley-sync.workers.dev', V = '8993a1ce', CH = 'cs_videos_app_v1';
  var $ = function (i) { return document.getElementById(i); };
  var E = { quem: '', cod: '', m: {}, fila: [], obs: {} };
  try { var g = JSON.parse(localStorage.getItem(CH)); if (g && typeof g === 'object') for (var k in E) if (g[k]) E[k] = g[k]; } catch (e) {}
  function salva() { try { localStorage.setItem(CH, JSON.stringify(E)); } catch (e) {} }
  var c0 = /(?:^#|&)c=([a-z0-9]{8,40})/.exec(location.hash);
  if (c0) { E.cod = c0[1]; salva(); history.replaceState(null, '', location.pathname + location.search); }

  var L = [], aba = 'hoje', aberto = null, rede = 'ok', instala = null, REDES = { ig: 'Instagram', tt: 'TikTok' };
  var IC = {
    casa: 'M3 11l9-8 9 8v9a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2z', cal: 'M4 5h16v16H4zM4 10h16M8 2v5M16 2v5', voto: 'M20 6L9 17l-5-5', baixa: 'M12 3v12M6 10l6 6 6-6M4 21h16', foto: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6', copia: 'M9 9h12v12H9zM5 15H3V3h12v2', manda: 'M4 12v8h16v-8M12 16V3M7 8l5-5 5 5',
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
  function chave(x) { return x.id + '|' + x.campo + (x.campo === 'voto' || x.campo === 'obs' ? '|' + x.quem.toLowerCase() : ''); }
  function junta(l) { var mudou = false; l.forEach(function (x) { var k = chave(x), a = E.m[k]; if (!a || x.em > a.em) { E.m[k] = x; mudou = true; } }); return mudou; }
  function marca(id, campo) { var x = E.m[id + '|' + campo]; return x && x.valor ? x : null; }
  function deTodos(id, campo) { return Object.keys(E.m).filter(function (k) { return k.indexOf(id + '|' + campo + '|') === 0 && E.m[k].valor; }).map(function (k) { return E.m[k]; }); }
  function meu(id, campo) { var x = E.m[id + '|' + campo + '|' + E.quem.toLowerCase()]; return x ? x.valor : ''; }
  function postado(v) { return !!(marca(v.id, 'ig') && marca(v.id, 'tt')); }
  function algum(v) { return !!(marca(v.id, 'ig') || marca(v.id, 'tt')); }
  function aprovado(v) { var t = deTodos(v.id, 'voto'); return t.length && t.every(function (x) { return x.valor === 'ok'; }); }
  function poe(id, campo, valor, depois) {
    if (!E.cod) { pedeCodigo(); return; }
    if (!E.quem) { pedeNome(function () { poe(id, campo, valor, depois); }); return; }
    var k = chave({ id: id, campo: campo, quem: E.quem }), a = E.m[k], x = { id: id, campo: campo, valor: valor, quem: E.quem, em: Math.max(Date.now(), a ? a.em + 1 : 0) };
    junta([x]); E.fila = E.fila.filter(function (q) { return chave(q) !== k; }).concat([x]); salva(); pinta(); manda(); if (depois) depois();
  }
  var indo = false;
  function chama(cam, op) { op = op || {}; op.headers = { 'x-codigo': E.cod }; if (op.body) op.headers['content-type'] = 'application/json'; op.cache = 'no-store'; return fetch(GUARDA + cam, op).then(function (r) { if (r.status === 401) { rede = 'codigo'; throw new Error('codigo'); } if (!r.ok) throw new Error('http ' + r.status); return r.json(); }); }
  function manda() {
    if (!E.cod || indo) return; indo = true; var lote = E.fila.slice(0, 100), antes = rede;
    (lote.length ? chama('/marca', { method: 'POST', body: JSON.stringify({ m: lote }) }) : chama('/estado')).then(function (r) {
      rede = 'ok'; var ids = lote.map(function (x) { return chave(x) + x.em; }); E.fila = E.fila.filter(function (x) { return ids.indexOf(chave(x) + x.em) < 0; });
      var mudou = junta(r.m || []); salva(); indo = false; if (mudou || antes !== 'ok' || lote.length) pinta(); if (E.fila.length) manda();
    }).catch(function (e) { indo = false; if (rede !== 'codigo') rede = 'fora'; if (e.message === 'codigo') rede = 'codigo'; if (antes !== rede) pinta(); });
  }

  /* ===== janelas ===== */
  var F = $('folha'); function abre(tit, corpo, curta) { $('ftit').textContent = tit; $('fcorpo').replaceChildren(corpo); F.className = curta ? 'curta' : ''; if (!F.open) F.showModal(); F.scrollTop = 0; }
  function fecha() { if (F.open) F.close(); }
  F.addEventListener('close', function () { aberto = null; $('fcorpo').replaceChildren(); });
  document.querySelector('[data-fecha]').appendChild(ico('x')); document.querySelector('[data-fecha]').addEventListener('click', fecha);
  function pedeNome(depois) {
    var i = h('input', { id: 'nome', maxlength: 40, autocomplete: 'given-name', placeholder: 'Seu nome' }); i.value = E.quem;
    var f = h('form', {}, h('p.txt', {}, 'Assim todo mundo sabe quem postou e quem aprovou.'), h('label', { 'for': 'nome' }, 'Qual é o seu nome?'), i, h('button.bt.p', { type: 'submit' }, 'Pronto'));
    f.addEventListener('submit', function (e) { e.preventDefault(); var n = i.value.trim().replace(/\s+/g, ' '); if (!n) { i.focus(); return; } E.quem = n; salva(); fecha(); pinta(); if (depois) depois(); });
    abre('Quem é você?', f, true); i.focus();
  }
  function pedeCodigo() {
    var i = h('input', { id: 'cod', maxlength: 200, autocapitalize: 'none', autocomplete: 'off', placeholder: 'Cole aqui o link ou o código' });
    var f = h('form', {}, h('p.txt', {}, 'Pra marcar o que foi postado, o app precisa do código da família. Ele vem no link que o Gabriel mandou.'), h('label', { 'for': 'cod' }, 'Link ou código'), i, h('button.bt.p', { type: 'submit' }, 'Entrar'));
    f.addEventListener('submit', function (e) { e.preventDefault(); var t = i.value.trim(), m = /c=([a-z0-9]{8,40})/i.exec(t), c = (m ? m[1] : t).toLowerCase(); if (!/^[a-z0-9]{8,40}$/.test(c)) { avisa('Esse código não parece completo.'); return; } E.cod = c; rede = 'ok'; salva(); fecha(); pinta(); manda(); if (!E.quem) pedeNome(); });
    abre('Código da família', f, true); i.focus();
  }
  function conta() {
    var link = location.origin + location.pathname + '#c=' + E.cod;
    abre('Seu acesso', h('div', {}, h('p.txt', {}, 'Você está marcando como ' + (E.quem || 'ninguém ainda') + '.'), h('button.bt', { type: 'button', clique: function () { pedeNome(); } }, ico('lapis'), 'Trocar o nome'), E.cod ? h('button.bt', { type: 'button', clique: function () { copia(link, 'Link copiado. Mande só pra família.'); } }, ico('copia'), 'Copiar o link da família') : h('button.bt', { type: 'button', clique: pedeCodigo }, 'Colocar o código da família'), instala ? h('button.bt.p', { type: 'button', clique: function () { instala.prompt(); instala = null; fecha(); } }, ico('baixa'), 'Instalar no celular') : null), true);
  }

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
    else if (!v.pronto) { var aj = deTodos(v.id, 'voto').some(function (x) { return x.valor === 'aj'; }); t = aj ? 'Pediram mudança' : aprovado(v) ? 'Aprovado, falta a voz' : 'Esperando aprovação'; c = aprovado(v) ? 'ok' : 'am'; }
    else if (v.soNoDia && v.dia < hoje()) { t = 'O dia passou: não poste'; c = 've'; i = 'alerta'; }
    else if (v.dia <= hoje()) t = 'Pronto pra postar'; else t = 'Poste em ' + br(v.dia);
    return h('span.selo' + (c ? '.' + c : ''), {}, i ? ico(i, 16) : null, t);
  }
  function video(v) { return h('video.play', { src: v.mp4, poster: v.capa, controls: true, playsinline: true, preload: 'none', 'aria-label': 'Vídeo: ' + v.titulo }); }
  function cab(v) { return h('div.ccab', {}, h('span.n', { 'aria-hidden': 'true' }, String(v.n)), h('div', {}, h('h2', {}, v.titulo), selo(v))); }
  function botaoRede(v, r) {
    var m = marca(v.id, r);
    return h('button.bt.rede', { type: 'button', 'aria-pressed': m ? 'true' : 'false', clique: function () {
      if (m) { if (confirm('Desmarcar "' + v.titulo + '" no ' + REDES[r] + '?')) poe(v.id, r, ''); return; }
      if (v.soNoDia && v.dia !== hoje() && !confirm('Este vídeo é do dia ' + br(v.dia) + ', e hoje é ' + br(hoje()) + '. Você já postou mesmo assim?')) return;
      poe(v.id, r, 'sim', function () { avisa('Marcado no ' + REDES[r] + '.'); });
    } }, ico(m ? 'voto' : r, 26), h('span', {}, m ? 'Postado no ' + REDES[r] : 'Postei no ' + REDES[r]), m ? h('small', {}, m.quem + ', ' + quando(m.em)) : null);
  }
  function cartaoPostar(v) {
    var fora = v.soNoDia && v.dia !== hoje() && !postado(v), b = null;
    if (podeMandar()) { b = h('button.bt', { type: 'button', clique: function () { compartilha(v, b); } }, ico('manda'), h('span', {}, prontos[v.id] ? 'Pronto: toque pra compartilhar' : 'Compartilhar')); }
    var baixar = h('section.passo', {}, h('h3', {}, h('b', {}, '1'), 'Baixe o vídeo'), h('a.bt.p', { href: v.mp4, download: v.nome + '.mp4' }, ico('baixa'), 'Baixar vídeo'), h('div.' + (b ? 'dois' : 'um'), {}, h('a.bt', { href: v.capa, download: v.nome + '-capa.jpg' }, ico('foto'), 'Baixar capa'), b)),
      copiar = h('section.passo', {}, h('h3', {}, h('b', {}, '2'), 'Copie a legenda'), h('p.leg', {}, v.leg), h('button.bt', { type: 'button', clique: function () { copia(v.leg, 'Legenda copiada. Agora é só colar no post.'); } }, ico('copia'), 'Copiar legenda')), redes = h('div.dois', {}, botaoRede(v, 'ig'), botaoRede(v, 'tt'));
    // ja postado nas duas: o cartao encolhe
    if (postado(v)) return h('article.cartao', { 'data-id': v.id }, cab(v), redes, h('details.mais', {}, h('summary', {}, 'Ver o vídeo e a legenda de novo'), video(v), baixar, copiar));
    return h('article.cartao', { 'data-id': v.id }, cab(v),
      fora ? h('p.nota' + (v.dia < hoje() ? '.ve' : ''), {}, v.dia < hoje() ? 'Este vídeo diz quantos dias faltam pra 2027, e o dia dele (' + br(v.dia) + ') passou. Não poste: avise o Gabriel.' : 'Este vídeo diz quantos dias faltam pra 2027. Poste só no dia ' + br(v.dia) + '.') : null,
      video(v), baixar, copiar, h('section.passo', {}, h('h3', {}, h('b', {}, '3'), 'Marque onde postou'), redes));
  }
  function cartaoVotar(v) {
    var meuV = E.quem ? meu(v.id, 'voto') : '', ta = h('textarea', { id: 'o-' + v.id, maxlength: 500, placeholder: 'O que mudar?' }); ta.value = E.obs[v.id] != null ? E.obs[v.id] : meu(v.id, 'obs');
    ta.addEventListener('input', function () { E.obs[v.id] = ta.value; salva(); });
    function voto(x, rot, cl) { return h('button.bt.voto' + cl, { type: 'button', 'aria-pressed': meuV === x ? 'true' : 'false', clique: function () { poe(v.id, 'voto', meuV === x ? '' : x, function () { avisa(meuV === x ? 'Voto retirado.' : 'Anotado. Obrigado!'); }); } }, ico(x === 'ok' ? 'voto' : 'lapis'), rot); }
    var mostra = {}; deTodos(v.id, 'voto').forEach(function (x) { mostra[x.quem.toLowerCase()] = { q: x.quem, v: x.valor }; }); deTodos(v.id, 'obs').forEach(function (x) { var k = x.quem.toLowerCase(); mostra[k] = mostra[k] || { q: x.quem }; mostra[k].o = x.valor; });
    var gente = Object.keys(mostra).map(function (k) { var x = mostra[k]; return h('li', {}, h('b', {}, x.q + ': '), (x.v === 'ok' ? 'pode postar' : x.v === 'aj' ? 'quer mudar' : 'recado') + (x.o ? '. “' + x.o + '”' : '')); });
    return h('article.cartao', { 'data-id': v.id }, cab(v), h('p.txt', {}, 'Ainda está sem voz e sem música. É do dia ' + br(v.dia) + '.'), video(v),
      h('section.passo', {}, h('h3', {}, 'Este vídeo pode ser postado?'), h('div.dois', {}, voto('ok', 'Pode postar', ''), voto('aj', 'Quero mudar', '.m')),
        meuV === 'aj' || ta.value ? h('div', {}, h('label', { 'for': 'o-' + v.id }, 'O que mudar?'), ta, h('button.bt', { type: 'button', clique: function () { var t = ta.value.trim(); poe(v.id, 'obs', t, function () { delete E.obs[v.id]; salva(); avisa('Recado enviado.'); }); } }, 'Enviar recado')) : null,
        gente.length ? h('ul.quemv', {}, gente) : null));
  }
  function cartao(v) { return v.pronto ? cartaoPostar(v) : cartaoVotar(v); }
  function linha(v) { return h('button.linha', { type: 'button', clique: function () { aberto = v.id; abre('Dia ' + br(v.dia), cartao(v)); } }, h('img', { src: v.capa, alt: '', width: 58, height: 84, loading: 'lazy' }), h('span', {}, h('strong', {}, v.titulo), selo(v)), ico('seta')); }

  function pinta() {
    if (!L.length) return;
    var H = hoje(), T = $('tela'), doDia = L.filter(function (v) { return v.dia === H; }), votar = L.filter(function (v) { return !v.pronto; }), falta = votar.filter(function (v) { return !E.quem || !meu(v.id, 'voto'); });
    var tocando = [].some.call(document.querySelectorAll('video'), function (x) { return !x.paused && !x.ended; }), escreve = document.activeElement && /TEXTAREA|INPUT/.test(document.activeElement.tagName);
    var bs = document.querySelectorAll('.abas button'); [['hoje', 'casa', 'Hoje', doDia.filter(function (v) { return v.pronto && !postado(v); }).length], ['todos', 'cal', 'Todos', 0], ['aprovar', 'voto', 'Aprovar', falta.length]].forEach(function (a, i) { bs[i].replaceChildren(ico(a[1]), a[2]); if (a[3]) bs[i].appendChild(h('em', { 'aria-label': a[3] + ' faltando' }, String(a[3]))); if (aba === a[0]) bs[i].setAttribute('aria-current', 'page'); else bs[i].removeAttribute('aria-current'); });
    $('eu').textContent = E.quem || 'Quem é você?';
    var feitos = doDia.filter(postado).length, tudo = L.filter(postado).length, A = $('avisos'); A.replaceChildren();
    if (!E.cod || rede === 'codigo') A.appendChild(h('div.nota', {}, rede === 'codigo' ? 'O código da família não foi aceito.' : 'Pra marcar o que foi postado, entre com o código da família.', h('button.bt', { type: 'button', clique: pedeCodigo }, 'Colocar o código')));
    else if (E.fila.length && rede === 'fora') A.appendChild(h('div.nota', {}, 'Sem internet agora. Suas marcas estão guardadas neste aparelho e vão sozinhas quando a conexão voltar.'));
    var perd = L.filter(function (v) { return v.soNoDia && v.pronto && v.dia < H && !algum(v); }); if (aba === 'hoje' && perd.length) A.appendChild(h('div.nota.ve', {}, 'Passou do dia sem marcar: ' + perd.map(function (v) { return v.titulo; }).join(', ') + '.'));
    var barra = $('barra'); barra.hidden = false;
    if (aba === 'hoje') { $('tit').textContent = 'Hoje, ' + br(H); $('sub').textContent = doDia.length ? (feitos === doDia.length ? 'Tudo postado. Parabéns!' : feitos + ' de ' + doDia.length + ' postados nas duas redes') : 'Nenhum vídeo marcado pra hoje'; barra.firstChild.style.width = (doDia.length ? 100 * feitos / doDia.length : 0) + '%'; }
    if (aba === 'todos') { $('tit').textContent = 'Todos os vídeos'; $('sub').textContent = tudo + ' de ' + L.length + ' postados nas duas redes'; barra.firstChild.style.width = 100 * tudo / L.length + '%'; }
    if (aba === 'aprovar') { $('tit').textContent = 'Pra aprovar'; $('sub').textContent = !votar.length ? 'Nada esperando' : falta.length ? 'Falta o seu voto em ' + falta.length + ' de ' + votar.length : 'Você já votou em todos'; barra.firstChild.style.width = (votar.length ? 100 * (votar.length - falta.length) / votar.length : 100) + '%'; }
    // com video tocando ou texto sendo escrito, nao redesenha a lista (cortaria o video ou o texto)
    if (aberto) { if (!tocando && !escreve) { var v0 = L.filter(function (v) { return v.id === aberto; })[0], y = F.scrollTop; $('fcorpo').replaceChildren(cartao(v0)); F.scrollTop = y; } }
    if (!aberto && (tocando || escreve) && T.dataset.aba === aba) { adiado = true; return; }
    adiado = false; T.dataset.aba = aba; var nos;
    if (aba === 'hoje') { nos = doDia.map(cartao); if (!nos.length) nos = [h('p.vazio', {}, 'Os vídeos vão de 26 a 31 de dezembro. Veja a lista em “Todos”.')]; }
    else if (aba === 'aprovar') nos = votar.length ? votar.map(cartaoVotar) : [h('p.vazio', {}, 'Nenhum vídeo esperando aprovação.')];
    else { nos = []; var dias = {}; L.forEach(function (v) { (dias[v.dia] = dias[v.dia] || []).push(v); }); Object.keys(dias).sort().forEach(function (d) { nos.push(h('div.dia', {}, h('h2', {}, (d === H ? 'Hoje, ' : semana(d).replace(/^./, function (c) { return c.toUpperCase(); }) + ', ') + br(d)), h('span', {}, dias[d].filter(postado).length + ' de ' + dias[d].length))); dias[d].forEach(function (v) { nos.push(linha(v)); }); }); }
    var y0 = scrollY; T.replaceChildren.apply(T, nos); scrollTo(0, y0);
  }
  var adiado = false; document.addEventListener('pause', function () { setTimeout(function () { if (adiado) pinta(); }, 300); }, true); document.addEventListener('focusout', function () { setTimeout(function () { if (adiado) pinta(); }, 300); });
  document.addEventListener('play', function (e) { [].forEach.call(document.querySelectorAll('video'), function (o) { if (o !== e.target) o.pause(); }); }, true);
  document.querySelector('.abas').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; [].forEach.call(document.querySelectorAll('main video'), function (x) { x.pause(); }); aba = b.dataset.aba; $('tela').dataset.aba = ''; pinta(); scrollTo(0, 0); });
  $('eu').addEventListener('click', function () { E.quem ? conta() : E.cod ? pedeNome() : pedeCodigo(); });
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); instala = e; });
  addEventListener('online', manda); document.addEventListener('visibilitychange', function () { if (!document.hidden) { manda(); pinta(); } }); setInterval(function () { if (!document.hidden) manda(); }, 25000);

  fetch('videos.json?v=' + V, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (l) { L = l; pinta(); manda(); if (E.cod && !E.quem) pedeNome(); }).catch(function () { $('tela').replaceChildren(h('div.vazio', {}, h('p', {}, 'Não deu pra abrir a lista de vídeos.'), h('button.bt', { type: 'button', clique: function () { location.reload(); } }, 'Tentar de novo'))); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
})();
