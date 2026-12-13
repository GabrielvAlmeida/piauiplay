/* ============================================================
   PIAUÍ PLAY — aplicação
   Você normalmente NÃO precisa mexer neste arquivo.
   Catálogo: js/catalogo.js · Configuração: js/config.js
   ============================================================ */
(function () {
  "use strict";

  const CFG = window.PIAUIPLAY_CONFIG || {};
  const CATALOGO = window.CATALOGO || [];
  const MODO_DEMO = !(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase);

  /* ---------------- utilidades ---------------- */
  const $ = (sel, el = document) => el.querySelector(sel);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const hash = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
  const porSlug = (slug) => CATALOGO.find((t) => t.slug === slug);
  const tipoNome = (t) => (t.tipo === "doc" ? "Doc" : "Filme");
  const semAcento = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const iniciais = (nome) => String(nome || "?").trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
  const dataBR = (d) => new Date(d).toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" });

  const ICONES = {
    play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z"/></svg>',
    coracao: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9.2-8.6C1.3 8.4 3 5 6.4 5c2 0 3.2 1.1 3.9 2.2.3.5.9.8 1.7.8s1.4-.3 1.7-.8C14.4 6.1 15.6 5 17.6 5 21 5 22.7 8.4 21.2 11.4 19 15.6 12 20 12 20z"/></svg>',
    estrela: '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>',
    olho: '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    voltar: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
    entrar: '<svg viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></svg>',
    grade: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 15h18M8 4v16M16 4v16"/></svg>',
    livro: '<svg viewBox="0 0 24 24"><path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/></svg>'
  };

  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("mostrar");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("mostrar"), 2800);
  }

  /* Imagem do título: tenta a capa, depois a miniatura do YouTube, depois um degradê */
  function urlsImagem(t, larga) {
    const lista = [];
    if (larga && t.fundo) lista.push(t.fundo);
    if (t.capa) lista.push(t.capa);
    if (t.youtube) lista.push(`https://i.ytimg.com/vi/${encodeURIComponent(t.youtube)}/${larga ? "maxresdefault" : "hqdefault"}.jpg`);
    return lista;
  }
  function gradiente(t) {
    const h = hash(t.slug);
    const base = t.tipo === "doc" ? 195 + (h % 35) : 2 + (h % 28);
    return `background: radial-gradient(circle at ${20 + (h % 60)}% ${15 + (h % 30)}%, hsl(${base} 55% 38%), transparent 60%), linear-gradient(160deg, hsl(${base + 12} 40% 20%), hsl(${base - 6} 45% 9%));`;
  }
  function imagemHTML(t, { larga = false, classe = "" } = {}) {
    const urls = urlsImagem(t, larga);
    const img = urls.length
      ? `<img class="${classe}" src="${esc(urls[0])}" data-alt="${esc(urls.slice(1).join("|"))}" alt="" loading="lazy" onerror="PiauiPlayImgErro(this)" onload="this.parentNode.classList.add('com-img')">`
      : "";
    return `<div class="fundo-gradiente" style="${gradiente(t)}"></div>${img}`;
  }
  window.PiauiPlayImgErro = function (img) {
    const resto = (img.dataset.alt || "").split("|").filter(Boolean);
    if (resto.length) { img.dataset.alt = resto.slice(1).join("|"); img.src = resto[0]; }
    else img.remove();
  };

  function estrelasHTML(media) {
    const n = Math.round(media || 0);
    let s = '<span class="estrelas" aria-label="' + (media ? media.toFixed(1) : "0") + ' de 5 estrelas">';
    for (let i = 1; i <= 5; i++) s += ICONES.estrela.replace("<svg ", `<svg class="${i <= n ? "cheia" : "vazia"}" `);
    return s + "</span>";
  }

  /* ============================================================
     CAMADA DE DADOS
     Mesmo formato nos dois modos: Supabase (no ar) e demonstração
     ============================================================ */
  const dados = MODO_DEMO ? criarDemo() : criarSupabase();

  function criarSupabase() {
    const sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
    const paraUsuario = (u) => u && { id: u.id, email: u.email, nome: (u.user_metadata && u.user_metadata.nome) || u.email.split("@")[0] };
    const traduzir = (e) => {
      const m = (e && e.message) || "";
      if (/invalid login/i.test(m)) return "E-mail ou senha incorretos.";
      if (/already registered|already exists/i.test(m)) return "Este e-mail já tem uma conta. Tente entrar.";
      if (/password.*(6|characters)/i.test(m)) return "A senha precisa ter pelo menos 6 caracteres.";
      if (/not confirmed/i.test(m)) return "Confirme seu e-mail antes de entrar (veja sua caixa de entrada).";
      if (/rate limit/i.test(m)) return "Muitas tentativas. Aguarde um pouco e tente de novo.";
      if (/invalid.*email/i.test(m)) return "Digite um e-mail válido.";
      return m || "Algo deu errado. Tente novamente.";
    };
    const ok = ({ data, error }) => { if (error) throw new Error(traduzir(error)); return data; };

    return {
      async usuarioAtual() { const { data } = await sb.auth.getSession(); return paraUsuario(data.session && data.session.user); },
      aoMudarLogin(cb) { sb.auth.onAuthStateChange((_e, sessao) => cb(paraUsuario(sessao && sessao.user))); },
      async cadastrar(nome, email, senha) {
        const data = ok(await sb.auth.signUp({ email, password: senha, options: { data: { nome }, emailRedirectTo: location.origin + location.pathname } }));
        return { precisaConfirmar: !data.session, usuario: paraUsuario(data.user) };
      },
      async entrar(email, senha) { return paraUsuario(ok(await sb.auth.signInWithPassword({ email, password: senha })).user); },
      async sair() { await sb.auth.signOut(); },

      async resumoAvaliacoes() { return ok(await sb.from("avaliacoes").select("slug, nota")); },
      async avaliacoesDe(slug) { return ok(await sb.from("avaliacoes").select("*").eq("slug", slug).order("created_at", { ascending: false })); },
      async salvarAvaliacao(usuario, slug, nota, comentario) {
        ok(await sb.from("avaliacoes").upsert(
          { user_id: usuario.id, slug, nota, comentario, autor_nome: usuario.nome, created_at: new Date().toISOString() },
          { onConflict: "user_id,slug" }
        ));
      },
      async minhasCurtidas(usuario) { return ok(await sb.from("curtidas").select("slug").eq("user_id", usuario.id)).map((r) => r.slug); },
      async curtir(usuario, slug, ligar) {
        if (ligar) ok(await sb.from("curtidas").upsert({ user_id: usuario.id, slug }, { onConflict: "user_id,slug", ignoreDuplicates: true }));
        else ok(await sb.from("curtidas").delete().eq("user_id", usuario.id).eq("slug", slug));
      },
      async visualizacoes(slug) { const r = ok(await sb.from("visualizacoes").select("total").eq("slug", slug).maybeSingle()); return r ? r.total : 0; },
      async registrarVisualizacao(slug) { await sb.rpc("incrementar_visualizacao", { p_slug: slug }); }
    };
  }

  function criarDemo() {
    const ler = (k, padrao) => { try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch { return padrao; } };
    const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem armazenamento */ } };
    let ouvinte = () => {};
    const atual = () => { const id = ler("pp_sessao", null); const u = ler("pp_usuarios", []).find((x) => x.id === id); return u ? { id: u.id, nome: u.nome, email: u.email } : null; };
    return {
      async usuarioAtual() { return atual(); },
      aoMudarLogin(cb) { ouvinte = cb; },
      async cadastrar(nome, email, senha) {
        const us = ler("pp_usuarios", []);
        if (us.some((u) => u.email === email)) throw new Error("Este e-mail já tem uma conta. Tente entrar.");
        const u = { id: "u" + Date.now(), nome, email, senha };
        us.push(u); gravar("pp_usuarios", us); gravar("pp_sessao", u.id);
        ouvinte(atual());
        return { precisaConfirmar: false, usuario: atual() };
      },
      async entrar(email, senha) {
        const u = ler("pp_usuarios", []).find((x) => x.email === email && x.senha === senha);
        if (!u) throw new Error("E-mail ou senha incorretos.");
        gravar("pp_sessao", u.id); ouvinte(atual()); return atual();
      },
      async sair() { gravar("pp_sessao", null); ouvinte(null); },
      async resumoAvaliacoes() { return ler("pp_avaliacoes", []).map(({ slug, nota }) => ({ slug, nota })); },
      async avaliacoesDe(slug) { return ler("pp_avaliacoes", []).filter((a) => a.slug === slug).sort((a, b) => (a.created_at < b.created_at ? 1 : -1)); },
      async salvarAvaliacao(usuario, slug, nota, comentario) {
        const lista = ler("pp_avaliacoes", []).filter((a) => !(a.user_id === usuario.id && a.slug === slug));
        lista.push({ user_id: usuario.id, slug, nota, comentario, autor_nome: usuario.nome, created_at: new Date().toISOString() });
        gravar("pp_avaliacoes", lista);
      },
      async minhasCurtidas(usuario) { return (ler("pp_curtidas", {})[usuario.id]) || []; },
      async curtir(usuario, slug, ligar) {
        const c = ler("pp_curtidas", {}); const s = new Set(c[usuario.id] || []);
        ligar ? s.add(slug) : s.delete(slug); c[usuario.id] = [...s]; gravar("pp_curtidas", c);
      },
      async visualizacoes(slug) { return ler("pp_views", {})[slug] || 0; },
      async registrarVisualizacao(slug) { const v = ler("pp_views", {}); v[slug] = (v[slug] || 0) + 1; gravar("pp_views", v); }
    };
  }

  /* ============================================================
     ESTADO
     ============================================================ */
  const estado = {
    usuario: null,
    curtidas: new Set(),
    resumo: {},        // slug -> { soma, n }
    filtro: "todos",
    busca: ""
  };

  async function carregarResumo() {
    try {
      const linhas = await dados.resumoAvaliacoes();
      const r = {};
      for (const { slug, nota } of linhas) { (r[slug] ||= { soma: 0, n: 0 }); r[slug].soma += nota; r[slug].n++; }
      estado.resumo = r;
    } catch (e) { console.warn("Não foi possível carregar avaliações:", e.message); }
  }
  async function carregarCurtidas() {
    estado.curtidas = new Set();
    if (!estado.usuario) return;
    try { estado.curtidas = new Set(await dados.minhasCurtidas(estado.usuario)); }
    catch (e) { console.warn("Não foi possível carregar curtidas:", e.message); }
  }
  const media = (slug) => { const r = estado.resumo[slug]; return r ? { media: r.soma / r.n, n: r.n } : { media: 0, n: 0 }; };

  /* ============================================================
     CABEÇALHO
     ============================================================ */
  function desenharUsuario() {
    const area = $("#area-usuario");
    const u = estado.usuario;
    if (!u) {
      area.innerHTML = `<button class="btn btn-amarelo btn-pequeno btn-entrar" data-acao="entrar">${ICONES.entrar}Entrar</button>`;
    } else {
      area.innerHTML = `<div class="usuario">
        <span class="avatar" style="background:hsl(${hash(u.id) % 360} 45% 35%)">${esc(iniciais(u.nome))}</span>
        <span class="usuario-nome">${esc(u.nome.split(" ")[0])}</span>
        <button class="link-sair" data-acao="sair">Sair</button>
      </div>`;
    }
  }

  /* ============================================================
     PÁGINA INICIAL
     ============================================================ */
  function cardHTML(t) {
    const curtido = estado.curtidas.has(t.slug);
    return `<article class="card" tabindex="0" data-ir="${esc(t.slug)}" aria-label="${esc(t.titulo)}">
      <div class="card-capa">
        ${imagemHTML(t)}
        <span class="card-titulo-falso">${esc(t.titulo)}</span>
        <span class="selo selo-${t.tipo === "doc" ? "doc" : "filme"}">${tipoNome(t)}</span>
        <button class="btn-coracao ${curtido ? "ativo" : ""}" data-curtir="${esc(t.slug)}" aria-label="${curtido ? "Descurtir" : "Curtir"} ${esc(t.titulo)}" aria-pressed="${curtido}">${ICONES.coracao}</button>
      </div>
      <h3 title="${esc(t.titulo)}">${esc(t.titulo)}</h3>
      <div class="meta">${esc(t.ano)} · ${esc(t.duracao)}</div>
    </article>`;
  }

  function titulosFiltrados() {
    const q = semAcento(estado.busca.trim());
    return CATALOGO
      .filter((t) => estado.filtro === "todos" || t.tipo === estado.filtro)
      .filter((t) => !q || semAcento([t.titulo, t.descricao, t.direcao, ...(t.tags || [])].join(" ")).includes(q))
      .sort((a, b) => (a.tipo === b.tipo ? 0 : a.tipo === "filme" ? -1 : 1));
  }

  function desenharGrade() {
    const lista = titulosFiltrados();
    const grade = $("#grade");
    if (!grade) return;
    grade.innerHTML = lista.length ? lista.map(cardHTML).join("") : "";
    $("#vazio").hidden = lista.length > 0;
    $("#contagem").textContent = `${lista.length} ${lista.length === 1 ? "título" : "títulos"}`;
    document.querySelectorAll(".filtro").forEach((b) => {
      const ativo = b.dataset.filtro === estado.filtro;
      b.classList.toggle("ativo", ativo);
      b.setAttribute("aria-pressed", ativo);
    });
  }

  function paginaInicial() {
    const d = CATALOGO.find((t) => t.destaque) || CATALOGO[0];
    const m = d ? media(d.slug) : { n: 0 };
    const curtido = d && estado.curtidas.has(d.slug);
    $("#app").innerHTML = `
      ${d ? `<section class="hero">
        ${imagemHTML(d, { larga: true, classe: "hero-img" })}
        <div class="hero-conteudo"><div class="hero-texto">
          <div class="meta-linha"><span class="selo selo-${d.tipo === "doc" ? "doc" : "filme"}">${tipoNome(d)} · Destaque</span><span class="meta">${esc(d.ano)} · ${esc(d.duracao)}</span></div>
          <h1>${esc(d.titulo)}</h1>
          <div class="nota-linha">${estrelasHTML(m.media)}<span class="meta">${m.n} ${m.n === 1 ? "avaliação" : "avaliações"}</span></div>
          <p class="desc">${esc(d.descricao)}</p>
          <div class="hero-botoes">
            <a class="btn btn-amarelo" href="#/t/${esc(d.slug)}?play=1">${ICONES.play}Assistir agora</a>
            <button class="btn btn-contorno ${curtido ? "ativo" : ""}" data-curtir="${esc(d.slug)}" aria-pressed="${curtido}">${ICONES.coracao}${curtido ? "Curtido" : "Curtir"}</button>
          </div>
        </div></div>
      </section>` : ""}
      <section class="secao catalogo" id="catalogo">
        <div class="filtros-linha">
          <div class="filtros" role="group" aria-label="Filtrar por tipo">
            <button class="filtro" data-filtro="todos">Todos</button>
            <button class="filtro" data-filtro="filme">${ICONES.grade}Filme</button>
            <button class="filtro" data-filtro="doc">${ICONES.livro}Documentário</button>
          </div>
          <span class="contagem" id="contagem"></span>
        </div>
        <div class="grade" id="grade"></div>
        <p class="vazio" id="vazio" hidden>Nenhum título encontrado. Tente outra busca.</p>
      </section>
      <section class="missao">
        <div class="sobretitulo">Nossa missão</div>
        <h2>O Piauí merece ser visto pelo mundo.</h2>
        <p>O Piauí Play é uma plataforma gratuita dedicada ao cinema e documentário produzido no e sobre o Piauí. Preservamos, distribuímos e celebramos a cultura piauiense — da Serra da Capivara ao Delta do Parnaíba, de Teresina ao sertão mais profundo.</p>
      </section>`;
    desenharGrade();
    document.title = "Piauí Play — Filmes e documentários do Piauí";
  }

  /* ============================================================
     PÁGINA DO TÍTULO
     ============================================================ */
  function paginaTitulo(slug, tocarAgora) {
    const t = porSlug(slug);
    if (!t) {
      $("#app").innerHTML = `<div class="detalhe"><h1>Título não encontrado</h1><p class="desc">Esse filme ou documentário não existe ou foi removido.</p><a class="btn btn-amarelo" href="#/">Voltar ao início</a></div>`;
      return;
    }
    document.title = `${t.titulo} — Piauí Play`;
    const curtido = estado.curtidas.has(t.slug);
    const m = media(t.slug);
    $("#app").innerHTML = `
      <section class="player" id="player">
        ${imagemHTML(t, { larga: true })}
        <div class="player-voltar"><a class="btn-voltar" href="#/">${ICONES.voltar}Voltar</a></div>
        <button class="btn-play" id="btn-play"><span class="circulo">${ICONES.play}</span>Reproduzir</button>
      </section>
      <section class="detalhe">
        <div class="detalhe-topo">
          <div>
            <div class="meta-linha"><span class="selo selo-${t.tipo === "doc" ? "doc" : "filme"}">${tipoNome(t)}</span><span class="meta">${esc(t.ano)} · ${esc(t.duracao)}</span></div>
            <h1>${esc(t.titulo)}</h1>
            ${t.direcao ? `<p class="direcao">Direção: ${esc(t.direcao)}</p>` : ""}
            <div class="nota-linha" id="nota-linha">${estrelasHTML(m.media)}<span class="meta">${m.media.toFixed(1)} · ${m.n} ${m.n === 1 ? "avaliação" : "avaliações"}</span></div>
          </div>
          <div class="detalhe-lado">
            <button class="btn btn-contorno btn-pequeno ${curtido ? "ativo" : ""}" data-curtir="${esc(t.slug)}" aria-pressed="${curtido}">${ICONES.coracao}${curtido ? "Curtido" : "Curtir"}</button>
            <span class="views">${ICONES.olho}<span id="views">…</span></span>
          </div>
        </div>
        <p class="desc">${esc(t.descricao)}</p>
        <div class="tags">${(t.tags || []).map((g) => `<span class="tag">${esc(g)}</span>`).join("")}</div>
        <hr class="divisor" />
        <h2>Deixe sua avaliação</h2>
        <div id="area-avaliar"></div>
        <hr class="divisor" />
        <h2 id="titulo-comentarios">Comentários</h2>
        <ul class="comentarios" id="comentarios"><li class="meta">Carregando…</li></ul>
      </section>`;

    $("#btn-play").addEventListener("click", () => tocar(t));
    if (tocarAgora) tocar(t);
    desenharFormAvaliacao(t, null);
    carregarDetalhe(t);
    window.scrollTo(0, 0);
  }

  function tocar(t) {
    const player = $("#player");
    let src = "";
    if (t.youtube) src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(t.youtube)}?autoplay=1&rel=0&modestbranding=1`;
    else if (t.vimeo) src = `https://player.vimeo.com/video/${encodeURIComponent(t.vimeo)}?autoplay=1`;
    if (!src) {
      $("#btn-play")?.remove();
      if (!$(".player-aviso", player)) player.insertAdjacentHTML("beforeend", `<div class="player-aviso">Este título chega em breve ao Piauí Play.</div>`);
      return;
    }
    player.innerHTML = `<iframe src="${src}" title="${esc(t.titulo)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    dados.registrarVisualizacao(t.slug).then(() => atualizarViews(t)).catch(() => {});
  }

  async function atualizarViews(t) {
    try {
      const n = await dados.visualizacoes(t.slug);
      const el = $("#views");
      if (el) el.textContent = `${n.toLocaleString("pt-BR")} ${n === 1 ? "visualização" : "visualizações"}`;
    } catch { const el = $("#views"); if (el) el.textContent = "—"; }
  }

  async function carregarDetalhe(t) {
    atualizarViews(t);
    let lista = [];
    try { lista = await dados.avaliacoesDe(t.slug); }
    catch (e) { $("#comentarios").innerHTML = `<li class="meta">Não foi possível carregar os comentários.</li>`; return; }
    if (location.hash.indexOf(t.slug) === -1) return; // usuário já saiu da página

    const minha = estado.usuario && lista.find((a) => a.user_id === estado.usuario.id);
    desenharFormAvaliacao(t, minha);

    const n = lista.length;
    const med = n ? lista.reduce((s, a) => s + a.nota, 0) / n : 0;
    $("#nota-linha").innerHTML = `${estrelasHTML(med)}<span class="meta">${med.toFixed(1)} · ${n} ${n === 1 ? "avaliação" : "avaliações"}</span>`;

    const comComentario = lista.filter((a) => (a.comentario || "").trim());
    $("#titulo-comentarios").textContent = `${comComentario.length} ${comComentario.length === 1 ? "comentário" : "comentários"}`;
    $("#comentarios").innerHTML = comComentario.length
      ? comComentario.map((a) => `<li class="comentario">
          <span class="avatar" style="background:hsl(${hash(a.user_id) % 360} 45% 35%)">${esc(iniciais(a.autor_nome))}</span>
          <div>
            <div class="comentario-topo"><div><strong>${esc(a.autor_nome)}</strong>${estrelasHTML(a.nota)}</div><span class="meta">${esc(dataBR(a.created_at))}</span></div>
            <p>${esc(a.comentario)}</p>
          </div>
        </li>`).join("")
      : `<li class="meta">Ninguém comentou ainda. Seja o primeiro!</li>`;
  }

  function desenharFormAvaliacao(t, minha) {
    const area = $("#area-avaliar");
    if (!area) return;
    if (!estado.usuario) {
      area.innerHTML = `<div class="caixa caixa-login"><p>Faça login para comentar e avaliar este conteúdo.</p><button class="btn btn-amarelo btn-pequeno" data-acao="cadastrar">Entrar / Cadastrar</button></div>`;
      return;
    }
    let nota = minha ? minha.nota : 0;
    area.innerHTML = `<form class="caixa" id="form-avaliar">
      <div class="seletor-estrelas" role="radiogroup" aria-label="Sua nota">
        ${[1, 2, 3, 4, 5].map((i) => `<button type="button" role="radio" data-nota="${i}" aria-label="${i} ${i === 1 ? "estrela" : "estrelas"}">${ICONES.estrela}</button>`).join("")}
      </div>
      <textarea id="txt-comentario" maxlength="1000" placeholder="O que você achou? (opcional)">${esc(minha ? minha.comentario : "")}</textarea>
      <button class="btn btn-amarelo btn-pequeno" type="submit">${minha ? "Atualizar avaliação" : "Publicar avaliação"}</button>
    </form>`;
    const pintar = (v) => area.querySelectorAll("[data-nota]").forEach((b) => {
      const on = +b.dataset.nota <= v;
      b.classList.toggle("on", on);
      b.setAttribute("aria-checked", +b.dataset.nota === nota);
    });
    pintar(nota);
    area.querySelectorAll("[data-nota]").forEach((b) => {
      b.addEventListener("click", () => { nota = +b.dataset.nota; pintar(nota); });
      b.addEventListener("mouseenter", () => pintar(+b.dataset.nota));
      b.addEventListener("mouseleave", () => pintar(nota));
    });
    $("#form-avaliar").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!nota) { toast("Escolha de 1 a 5 estrelas."); return; }
      const botao = e.target.querySelector("[type=submit]");
      botao.disabled = true;
      try {
        await dados.salvarAvaliacao(estado.usuario, t.slug, nota, $("#txt-comentario").value.trim());
        toast("Avaliação publicada. Obrigado!");
        await carregarResumo();
        carregarDetalhe(t);
      } catch (err) { toast(err.message); botao.disabled = false; }
    });
  }

  /* ============================================================
     CURTIR
     ============================================================ */
  async function alternarCurtida(slug) {
    if (!estado.usuario) { abrirModal("cadastro", "Crie sua conta para curtir"); return; }
    const ligar = !estado.curtidas.has(slug);
    ligar ? estado.curtidas.add(slug) : estado.curtidas.delete(slug);
    atualizarBotoesCurtir(slug);
    try { await dados.curtir(estado.usuario, slug, ligar); if (ligar) toast("Adicionado às suas curtidas"); }
    catch (e) { ligar ? estado.curtidas.delete(slug) : estado.curtidas.add(slug); atualizarBotoesCurtir(slug); toast(e.message); }
  }
  function atualizarBotoesCurtir(slug) {
    const on = estado.curtidas.has(slug);
    document.querySelectorAll(`[data-curtir="${CSS.escape(slug)}"]`).forEach((b) => {
      b.classList.toggle("ativo", on);
      b.setAttribute("aria-pressed", on);
      if (b.classList.contains("btn")) b.innerHTML = ICONES.coracao + (on ? "Curtido" : "Curtir");
    });
  }

  /* ============================================================
     LOGIN / CADASTRO
     ============================================================ */
  let modoModal = "cadastro";
  function abrirModal(modo, subtitulo) {
    modoModal = modo;
    const cad = modo === "cadastro";
    $("#modal-sub").textContent = subtitulo || (cad ? "Crie sua conta gratuita" : "Entre na sua conta");
    $("#campo-nome").hidden = !cad;
    $("#btn-auth").textContent = cad ? "Criar conta" : "Entrar";
    $("#troca-texto").textContent = cad ? "Já tem conta?" : "Ainda não tem conta?";
    $("#troca-modo").textContent = cad ? "Entrar" : "Cadastre-se";
    $("#f-senha").setAttribute("autocomplete", cad ? "new-password" : "current-password");
    $("#form-erro").textContent = "";
    $("#modal").hidden = false;
    document.body.style.overflow = "hidden";
    setTimeout(() => (cad ? $("#f-nome") : $("#f-email")).focus(), 50);
  }
  function fecharModal() {
    $("#modal").hidden = true;
    document.body.style.overflow = "";
    $("#form-auth").reset();
  }

  async function enviarAuth(e) {
    e.preventDefault();
    const nome = $("#f-nome").value.trim();
    const email = $("#f-email").value.trim().toLowerCase();
    const senha = $("#f-senha").value;
    const erro = $("#form-erro");
    erro.textContent = "";
    if (modoModal === "cadastro" && nome.length < 2) return (erro.textContent = "Digite seu nome.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return (erro.textContent = "Digite um e-mail válido.");
    if (senha.length < 6) return (erro.textContent = "A senha precisa ter pelo menos 6 caracteres.");
    const botao = $("#btn-auth");
    const textoOriginal = botao.textContent;
    botao.disabled = true; botao.textContent = "Aguarde…";
    try {
      if (modoModal === "cadastro") {
        const r = await dados.cadastrar(nome, email, senha);
        fecharModal();
        if (r.precisaConfirmar) toast("Conta criada! Confirme pelo link que enviamos ao seu e-mail.");
        else toast(`Bem-vindo(a), ${nome.split(" ")[0]}!`);
      } else {
        const u = await dados.entrar(email, senha);
        fecharModal();
        toast(`Olá de novo, ${u.nome.split(" ")[0]}!`);
      }
    } catch (err) {
      erro.textContent = err.message;
    } finally {
      botao.disabled = false; botao.textContent = textoOriginal;
    }
  }

  /* ============================================================
     ROTAS E EVENTOS
     ============================================================ */
  function rotear() {
    const h = location.hash.replace(/^#/, "") || "/";
    const [caminho, query] = h.split("?");
    const m = caminho.match(/^\/t\/([^/]+)/);
    if (m) paginaTitulo(decodeURIComponent(m[1]), /(^|&)play=1/.test(query || ""));
    else paginaInicial();
    $("#app").focus({ preventScroll: true });
  }

  document.addEventListener("click", (e) => {
    const curtir = e.target.closest("[data-curtir]");
    if (curtir) { e.preventDefault(); e.stopPropagation(); alternarCurtida(curtir.dataset.curtir); return; }
    const filtro = e.target.closest("[data-filtro]");
    if (filtro) { estado.filtro = filtro.dataset.filtro; desenharGrade(); return; }
    const acao = e.target.closest("[data-acao]");
    if (acao) {
      const a = acao.dataset.acao;
      if (a === "entrar") abrirModal("login");
      if (a === "cadastrar") abrirModal("cadastro");
      if (a === "sair") dados.sair().then(() => toast("Você saiu da sua conta."));
      return;
    }
    if (e.target.closest("[data-fechar]")) { fecharModal(); return; }
    const card = e.target.closest("[data-ir]");
    if (card) location.hash = "#/t/" + card.dataset.ir;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("#modal").hidden) fecharModal();
    if (e.key === "Enter" && e.target.matches && e.target.matches("[data-ir]")) location.hash = "#/t/" + e.target.dataset.ir;
  });
  $("#troca-modo").addEventListener("click", () => abrirModal(modoModal === "cadastro" ? "login" : "cadastro"));
  $("#form-auth").addEventListener("submit", enviarAuth);
  $("#busca").addEventListener("input", (e) => {
    estado.busca = e.target.value;
    if (!$("#grade")) { location.hash = "#/"; return; }
    desenharGrade();
  });
  $("#busca").addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); $("#catalogo")?.scrollIntoView({ behavior: "smooth" }); }
  });
  window.addEventListener("hashchange", rotear);

  /* ---------------- início ---------------- */
  async function iniciar() {
    $("#ano").textContent = new Date().getFullYear();
    estado.usuario = await dados.usuarioAtual();
    desenharUsuario();
    await Promise.all([carregarResumo(), carregarCurtidas()]);
    rotear();
    dados.aoMudarLogin(async (u) => {
      const mudou = (u && u.id) !== (estado.usuario && estado.usuario.id);
      estado.usuario = u;
      desenharUsuario();
      if (mudou) { await carregarCurtidas(); rotear(); }
    });
  }
  iniciar();
})();
