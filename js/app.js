(() => {
  "use strict";

  const S = window.SITE;
  const LS_KEY = "flm_agenda_local_v1";
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- utilidades ---------------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const wa = msg => `https://wa.me/${S.contacto.whatsapp}?text=${encodeURIComponent(msg)}`;
  const pad = n => String(n).padStart(2, "0");
  const cursoHref = slug => `curso-${slug}.html`;

  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const MES_C = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const DOW = ["L", "M", "M", "J", "V", "S", "D"];

  const parseD = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const isoD = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; };
  const joinY = arr => arr.length === 1 ? String(arr[0]) : arr.slice(0, -1).join(", ") + " y " + arr[arr.length - 1];

  function fmtFechas(fechas) {
    if (!fechas || !fechas.length) return "Fechas a confirmar";
    const ds = fechas.map(parseD).sort((a, b) => a - b);
    const groups = [];
    ds.forEach(d => {
      const k = d.getFullYear() * 12 + d.getMonth();
      let g = groups.find(g => g.k === k);
      if (!g) { g = { k, y: d.getFullYear(), m: d.getMonth(), days: [] }; groups.push(g); }
      g.days.push(d.getDate());
    });
    const sameYear = groups.every(g => g.y === groups[0].y);
    const parts = groups.map(g => `${joinY(g.days)} de ${MESES[g.m]}${sameYear ? "" : " " + g.y}`);
    return joinY(parts) + (sameYear ? ` · ${groups[0].y}` : "");
  }

  const I = {
    arrow: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12 12 4M6 4h6v6"/></svg>',
    left: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg>',
    right: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>',
    close: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13"/></svg>',
    plus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" aria-hidden="true"><path d="M8 3v10M3 8h10"/></svg>',
    minus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" aria-hidden="true"><path d="M3 8h10"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 16.5h6"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="1"/><circle cx="9" cy="10" r="1.8"/><path d="m4 18 5-5 4 4 3-3 4 4"/></svg>'
  };

  /* Círculo incompleto (ley de cierre): el ojo completa la forma.
     rot orienta el hueco; se dibuja al aparecer. */
  const ring = (rot = -60, cls = "") =>
    `<svg class="closure-ring ${cls}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49.5" pathLength="100" transform="rotate(${rot} 50 50)"/></svg>`;

  /* ---------------- ilustraciones lineales ---------------- */
  const MOLAR = "M52 46C50 24 66 14 80 22c8 5 14 5 20 0 8-7 22-7 28 2 8-8 24-2 22 22-1 26-6 46-12 60-4 22-6 54-12 88-2 12-12 12-14 0l-8-60c-2-10-10-10-12 0l-8 62c-2 12-12 12-14 0-6-34-8-66-12-90-6-14-10-34-6-60Z";
  const ILL = {
    molar: () => `<svg class="ill" viewBox="0 0 200 240" aria-hidden="true">
      <path class="draw fillsoft" d="${MOLAR}"/>
      <path class="soft draw" d="M60 72c20 8 60 8 80 0"/>
      <path class="dash" d="M54 104h92"/>
      <path class="soft draw" d="M74 40c4 10 10 14 14 14M126 40c-4 10-10 14-14 14"/></svg>`,
    incisivo: () => `<svg class="ill" viewBox="0 0 200 240" aria-hidden="true">
      <path class="draw fillsoft" d="M76 30c0-14 48-14 48 0l4 66c1 16-6 28-15 32l-7 84c-2 12-10 12-12 0l-7-84c-9-4-16-16-15-32Z"/>
      <path class="soft draw" d="M80 42c12 4 28 4 40 0"/>
      <path class="dash" d="M78 96h44"/>
      <path class="soft" d="M90 50v40M100 50v42M110 50v40"/></svg>`,
    escaneo: () => `<svg class="ill" viewBox="0 0 200 240" aria-hidden="true">
      <path d="M30 40V22h18M152 22h18v18M170 200v18h-18M48 218H30v-18" />
      <g transform="translate(26 22) scale(.74)"><path class="draw fillsoft" d="${MOLAR}"/></g>
      <path class="draw" d="M24 120h152"/>
      <path class="dash" d="M24 96h152M24 144h152"/></svg>`,
    implante: () => `<svg class="ill" viewBox="0 0 200 240" aria-hidden="true">
      <path class="draw fillsoft" d="M64 46c0-22 72-22 72 0 0 24-10 40-20 46H84c-10-6-20-22-20-46Z"/>
      <path class="soft" d="M70 58c18 6 42 6 60 0"/>
      <path d="M90 92h20v16H90z"/>
      <path class="draw" d="M84 112h32l-6 108H90Z"/>
      <path class="soft" d="${Array.from({ length: 9 }, (_, i) => { const y = 122 + i * 11; const w = 16 - i * 0.7; return `M${100 - w - 3} ${y}l${2 * w + 6} 6`; }).join("")}"/></svg>`,
    aislamiento: () => `<svg class="ill" viewBox="0 0 200 240" aria-hidden="true">
      <path class="draw fillsoft" d="M30 60l140-14 6 150-142 14Z"/>
      <circle class="draw" cx="102" cy="128" r="22"/>
      <path class="soft" d="M86 120c0-12 32-12 32 0"/>
      <path class="draw" d="M68 128c0-30 68-30 68 0M60 132h-12M144 124h12"/></svg>`
  };
  const ill = key => (ILL[key] || ILL.molar)();

  /* ---------------- datos ---------------- */
  const cursoBy = slug => S.cursos.find(c => c.slug === slug);
  const getLocal = () => { try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; } catch { return []; } };
  const setLocal = arr => localStorage.setItem(LS_KEY, JSON.stringify(arr));
  const allEditions = () => [...S.agenda, ...getLocal().map(e => ({ ...e, local: true }))]
    .map(e => ({ ...e, fechas: (e.fechas || []).filter(Boolean).sort() }));
  const upcoming = (list = allEditions()) => {
    const t = today();
    return list.filter(e => !e.fechas.length || parseD(e.fechas[e.fechas.length - 1]) >= t)
      .sort((a, b) => (a.fechas[0] || "9999").localeCompare(b.fechas[0] || "9999"));
  };
  const fmtTag = f => { const x = S.formatos[f] || S.formatos.presencial; return `<span class="tag tag--${esc(f || "presencial")}">${esc(x.corto)}</span>`; };

  /* ---------------- piezas comunes ---------------- */
  const waLink = (msg, label = "Consultar por WhatsApp", cls = "btn") =>
    `<a class="${cls}" href="${wa(msg)}" target="_blank" rel="noopener">${esc(label)} ${I.arrow}</a>`;

  function flyerHTML(e) {
    if (e.flyer) return `<img src="${esc(e.flyer)}" alt="Flyer: ${esc(e.titulo)}" loading="lazy">`;
    const c = cursoBy(e.curso);
    return `<div class="flyer-auto f-${esc(e.formato || "presencial")}" role="img" aria-label="Flyer: ${esc(e.titulo)}">
      <div class="flyer-auto__ill">${ill(c ? c.ilustracion : "molar")}</div>
      <div class="flyer-auto__top"><span>FLM</span><span>${esc((S.formatos[e.formato] || {}).corto || "")}</span></div>
      <div>
        <div class="flyer-auto__cat">${c ? "Curso" : "Evento"}</div>
        <div class="flyer-auto__title">${esc(c ? c.categoria : e.titulo)}</div>
        <div class="flyer-auto__date">${esc(fmtFechas(e.fechas))}<br>${esc(e.sede || "")}</div>
      </div>
    </div>`;
  }

  function edRow(e) {
    const d = e.fechas[0] ? parseD(e.fechas[0]) : null;
    return `<button class="ed" type="button" data-ed="${esc(e.id)}" aria-label="Ver detalle: ${esc(e.titulo)}">
      <span class="ed__date">${d ? `<b>${pad(d.getDate())}</b><span class="label">${MES_C[d.getMonth()]} ${d.getFullYear()}</span>` : `<b>—</b><span class="label">A confirmar</span>`}</span>
      <span class="ed__flyer">${flyerHTML(e)}</span>
      <span>
        <span class="ed__title" style="display:block">${esc(e.titulo)}</span>
        <span class="ed__meta">${fmtTag(e.formato)}<span>${esc(fmtFechas(e.fechas))}</span>${e.sede ? `<span>${esc(e.sede)}</span>` : ""}${e.ejemplo ? '<span class="tag tag--ejemplo">Ejemplo</span>' : ""}</span>
      </span>
      <span class="arr">${I.arrow}</span>
    </button>`;
  }

  /* Pieza de la colección: el objeto descansa dentro de una cavidad */
  function piece(c, i) {
    const soon = c.estado === "proximamente";
    return `<a class="piece ${soon ? "piece--soon" : ""}" href="${cursoHref(c.slug)}" data-reveal data-draw>
      <span class="well">${ill(c.ilustracion)}</span>
      <span class="piece__n num">N.º ${pad(i + 1)}</span>
      <span class="piece__cat label">${esc(c.categoria)}</span>
      <span class="piece__title">${esc(soon ? "Próximamente · On demand" : c.titulo)}</span>
      <span class="piece__more link">Descubrir ${I.arrow}</span>
    </a>`;
  }

  function modesHTML() {
    const dots = (n, on, few) => `<span class="dots ${few ? "dots--few" : ""}" aria-hidden="true">${Array.from({ length: n }, (_, k) => `<i class="${k < on ? "on" : ""}"></i>`).join("")}</span>`;
    return `<div class="modes">
      ${S.modalidades.map((m, i) => `<article class="mode" data-reveal>
        ${i === 0 ? dots(8, 8) : dots(4, 4, true)}
        <span class="label label--gold">${esc(m.detalle)}</span>
        <h3 class="h2">${esc(m.titulo)}</h3>
        <p>${esc(m.texto)}</p>
        ${i === 0 ? `<a class="link" href="agenda.html">Ver agenda ${I.arrow}</a>` : waLink("Hola Francisco, me interesa un curso en formato personalizado.", "Consultar", "link")}
      </article>`).join("")}
    </div>
    <div class="formats" data-reveal>${Object.keys(S.formatos).map(fmtTag).join("")}</div>`;
  }

  function ringCta() {
    return `<section class="section">
      <div class="ring-cta" data-reveal>
        ${ring(-58)}
        <div class="ring-cta__inner">
          <span class="label label--gold">Para instituciones</span>
          <p class="h2">¿Querés organizar un curso en tu ciudad o institución?</p>
          ${waLink("Hola Francisco, quería consultarte por organizar un curso en nuestra institución.", "Escribime", "link")}
        </div>
      </div>
    </section>`;
  }

  function cavitySVG() {
    /* corte de una superficie con una cavidad: el texto vive en el hueco */
    const d = "M0 60H70C78 200 98 318 170 372Q280 430 390 372C462 318 482 200 490 60H560";
    return `<svg viewBox="0 0 560 460" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs><radialGradient id="hollow" cx="50%" cy="20%" r="80%"><stop offset="0" stop-color="#000" stop-opacity=".85"/><stop offset=".7" stop-color="#000" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
      <path class="hollow" d="M70 60C78 200 98 318 170 372Q280 430 390 372C462 318 482 200 490 60Z"/>
      <path class="wall draw" pathLength="100" d="${d}" style="stroke-dasharray:44 3 53 0"/>
      <path class="wall wall--gold" pathLength="100" d="M170 372Q280 430 390 372" style="stroke-dasharray:100"/>
    </svg>`;
  }

  function orbit(inner) {
    return `<div class="orbit" data-reveal>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="49.5" pathLength="100" style="--dash:70 30" transform="rotate(-30 50 50)"/>
        <circle cx="50" cy="50" r="38" pathLength="100" style="--dash:55 45" transform="rotate(150 50 50)" class="gold"/>
        <circle cx="50" cy="50" r="26" pathLength="100" style="--dash:80 20" transform="rotate(60 50 50)"/>
      </svg>
      <div>${inner}</div>
    </div>`;
  }

  /* ---------------- páginas ---------------- */
  function pageHome() {
    const p = S.persona;
    const next = upcoming().slice(0, 3);
    return `
    <section class="hero" aria-label="Presentación">
      <div class="hero__media">
        <img src="img/francisco-escenario.webp" alt="Francisco López de Murillas dictando una conferencia frente a una guía de color dental" fetchpriority="high">
        <svg class="hero__marks" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <circle class="closure" cx="957" cy="236" r="62" pathLength="100" transform="rotate(36 957 236)"/>
          <circle class="closure closure--2" cx="957" cy="236" r="104" pathLength="100" transform="rotate(48 957 236)"/>
        </svg>
      </div>
      <div class="wrap hero__content">
        <span class="label label--gold" data-seq="1">Odontología restauradora · Flujo digital</span>
        <h1 class="display" data-seq="2">Francisco<br>López de Murillas</h1>
        <span class="hero__rule" data-seq="3"></span>
        <p class="hero__text" data-seq="4">${esc(p.titulo)}. Hace más de diez años forma profesionales con protocolos simples y predecibles.</p>
        <div class="hero__ctas" data-seq="5">
          <a class="btn" href="cursos.html">Ver cursos ${I.arrow}</a>
          <a class="link" href="agenda.html">Próximas fechas ${I.arrow}</a>
        </div>
      </div>
      <div class="hero__scroll" data-seq="6" aria-hidden="true"><span></span></div>
    </section>

    <section class="section manifesto spot" aria-label="Filosofía">
      <div class="cavity" data-reveal data-draw>
        ${cavitySVG()}
        <div class="cavity__text">
          <span class="label">Filosofía</span>
          <p class="manifesto__text">Ciencia, tecnología<br>y criterio clínico,<br><em>en equilibrio.</em></p>
        </div>
      </div>
    </section>

    <section class="section" id="sobre-mi" style="padding-top:0">
      <div class="wrap about">
        <figure class="portrait-soft" data-reveal>
          <img src="${esc(p.foto)}" alt="Retrato de ${esc(p.nombre)}" loading="lazy">
        </figure>
        <div class="about__body">
          <span class="label" data-reveal>Sobre mí</span>
          <h2 class="h2" data-reveal>Formar profesionales con protocolos que se puedan aplicar el lunes.</h2>
          <p class="lead" data-reveal>Soy odontólogo egresado de la UNLP y especialista en Prótesis Dentobucomaxilar por la UBA. ${esc(p.bio)}</p>
          <p class="muted small" data-reveal>Atiendo pacientes en Cenit Odontología, Neuquén.</p>
          <div class="facts-grid" data-reveal>
            ${p.formacion.map((f, i) => `<div class="fact-g"><span class="num">${pad(i + 1)}</span><b>${esc(f.titulo)}</b><span>${esc(f.lugar)}</span></div>`).join("")}
          </div>
        </div>
      </div>
    </section>

    <section class="section spot" id="cursos" style="padding-top:0">
      <div class="wrap">
        <div class="head center" data-reveal>
          <span class="label">La colección</span>
          <h2 class="h2">Cinco cursos. Un mismo criterio.</h2>
        </div>
        <div class="collection">${S.cursos.map(piece).join("")}</div>
      </div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="wrap">
        <div class="head" data-reveal>
          <span class="label">Modalidades</span>
          <h2 class="h2">Cada curso, en dos formatos.</h2>
        </div>
        ${modesHTML()}
      </div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="wrap">
        <div class="head" data-reveal style="grid-template-columns:1fr auto;align-items:end;width:100%">
          <div style="display:grid;gap:18px"><span class="label">Agenda</span><h2 class="h2">Próximas ediciones</h2></div>
          <a class="link" href="agenda.html">Agenda completa ${I.arrow}</a>
        </div>
        ${next.length ? `<div class="ed-list" data-reveal>${next.map(edRow).join("")}</div>` : emptyAgenda()}
      </div>
    </section>

    ${ringCta()}

    <section class="section" style="padding-top:0">
      <div class="wrap cenit">
        <div style="display:grid;gap:24px;justify-items:start">
          <span class="label" data-reveal>Pacientes</span>
          <h2 class="h2" data-reveal>Atiendo en Cenit Odontología, Neuquén.</h2>
          <p class="lead" data-reveal>${esc(S.cenit.direccion)} · ${esc(S.cenit.ciudad)}<br>Turnos al ${esc(S.cenit.telefono)}</p>
          <a class="link" href="cenit.html" data-reveal>Conocé la clínica ${I.arrow}</a>
        </div>
        ${orbit(`<span class="label">Clínica</span><b style="margin-top:14px">Cenit<br>Odontología</b>`)}
      </div>
    </section>`;
  }

  function emptyAgenda() {
    return `<div class="empty" data-reveal>
      <span class="label">Agenda</span>
      <p class="h2">Próximas ediciones: consultar.</p>
      <p class="muted" style="margin:0">Todavía no hay fechas confirmadas. Escribime y te aviso cuando abra la próxima edición.</p>
      ${waLink("Hola Francisco, quería consultar por las próximas ediciones de los cursos.")}
    </div>`;
  }

  function pageHead(crumbs, label, title, lead) {
    return `<section class="page-head spot">
      <div class="wrap">
        <nav class="crumbs" aria-label="Ruta"><a href="index.html">Inicio</a>${crumbs.map(c => `<span aria-hidden="true">/</span>${c.href ? `<a href="${c.href}">${esc(c.t)}</a>` : `<span>${esc(c.t)}</span>`}`).join("")}</nav>
        <span class="label label--gold" style="display:block;margin-top:56px" data-reveal>${esc(label)}</span>
        <h1 class="h1" data-reveal>${title}</h1>
        ${lead ? `<p class="lead" data-reveal>${lead}</p>` : ""}
      </div>
    </section>`;
  }

  function pageCursos() {
    return `
    ${pageHead([{ t: "Cursos" }], "Oferta académica", "Cinco cursos.<br>Un mismo criterio.", "Protocolos simples y predecibles. Cada curso se toma en formato grupal o personalizado, en el consultorio, de 1 a 4 profesionales.")}
    <section class="section--tight" style="padding-top:0">
      <div class="wrap">
        <div class="course-list">
          ${S.cursos.map((c, i) => `<a class="course-row" href="${cursoHref(c.slug)}" data-reveal>
            <span class="well">${ill(c.ilustracion)}</span>
            <span class="num">N.º ${pad(i + 1)}</span>
            <span class="course-row__t"><span class="label">${esc(c.categoria)}</span><span class="h3">${esc(c.estado === "proximamente" ? "Próximamente · On demand" : c.titulo)}</span></span>
            <p class="course-row__d">${esc(c.resumen)}</p>
            <span class="arr">${I.arrow}</span>
          </a>`).join("")}
        </div>
      </div>
    </section>
    <section class="section">
      <div class="wrap">
        <div class="head" data-reveal><span class="label">Modalidades</span><h2 class="h2">Grupal o personalizado.</h2></div>
        ${modesHTML()}
      </div>
    </section>
    ${ringCta()}`;
  }

  function pageCurso(slug) {
    const c = cursoBy(slug);
    if (!c) return page404();
    const i = S.cursos.indexOf(c);
    const prev = S.cursos[(i - 1 + S.cursos.length) % S.cursos.length];
    const next = S.cursos[(i + 1) % S.cursos.length];
    const eds = upcoming().filter(e => e.curso === c.slug);
    const soon = c.estado === "proximamente";
    const msg = `Hola Francisco, quería consultar por el curso de ${c.categoria}.`;
    return `
    <section class="page-head spot">
      <div class="wrap course-hero">
        <div>
          <nav class="crumbs" aria-label="Ruta"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><a href="cursos.html">Cursos</a><span aria-hidden="true">/</span><span>${esc(c.categoria)}</span></nav>
          <span class="label label--gold" style="display:block;margin-top:56px" data-reveal>N.º ${pad(i + 1)} · ${esc(c.categoria)}</span>
          <h1 class="h1" data-reveal>${esc(soon ? "Aislamiento absoluto" : c.titulo)}</h1>
          <p class="lead" data-reveal style="margin-top:28px">${esc(c.resumen)}</p>
          <div class="hero__ctas" data-reveal>${waLink(msg, soon ? "Avisame cuando esté" : "Consultar")}${soon ? "" : `<a class="link" href="#fechas" data-scroll="fechas">Ver fechas ${I.arrow}</a>`}</div>
        </div>
        <div data-reveal data-draw>
          <div class="course-hero__obj"><span class="well">${ill(c.ilustracion)}</span>${ring(-35)}</div>
          <div class="course-hero__meta"><span class="label">${soon ? "Próximamente" : esc(c.formato.join(" · "))}</span><span class="num">${pad(i + 1)} / ${pad(S.cursos.length)}</span></div>
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:clamp(40px,6vw,80px)">
      <div class="wrap course-body">
        <div class="course-body__main">
          ${c.destacado ? `<blockquote class="pull" data-reveal>${esc(c.destacado)}</blockquote>` : ""}
          ${c.temas.length ? `<div data-reveal><span class="label block-label">Temas clave</span><ol class="topics">${c.temas.map(t => `<li>${esc(t)}</li>`).join("")}</ol></div>` : ""}
          <div data-reveal>
            <span class="label block-label">Ficha</span>
            <dl class="facts">
              <div class="fact"><dt>Formato</dt><dd>${esc(c.formato.join(" · "))}</dd></div>
              <div class="fact"><dt>Modalidad</dt><dd>Grupal o personalizado (1 a 4)</dd></div>
              ${c.para ? `<div class="fact"><dt>Para quién</dt><dd>${esc(c.para)}</dd></div>` : ""}
              ${c.incluye ? `<div class="fact"><dt>Incluye</dt><dd>${esc(c.incluye)}</dd></div>` : ""}
              ${c.docentes ? `<div class="fact"><dt>Docentes</dt><dd>${esc(c.docentes)}</dd></div>` : ""}
              <div class="fact"><dt>Inscripción</dt><dd>Por WhatsApp</dd></div>
            </dl>
          </div>
          <div id="fechas" data-reveal>
            <span class="label block-label">Próximas ediciones</span>
            ${eds.length ? `<div class="ed-list">${eds.map(edRow).join("")}</div>` : `<div class="empty"><p class="h2">Próximas ediciones: consultar.</p><p class="muted" style="margin:0">También podés tomarlo en formato personalizado, en el consultorio.</p>${waLink(msg)}</div>`}
          </div>
        </div>
        <aside class="aside-card" aria-label="Consultas" data-reveal>
          <span class="label label--gold">${esc(c.categoria)}</span>
          <p class="h2" style="font-size:1.3rem;color:var(--pearl)">${soon ? "En preparación" : "¿Te interesa este curso?"}</p>
          <p>Consultas e inscripciones por WhatsApp. Te respondo con fechas, sede y disponibilidad.</p>
          ${waLink(msg, "Escribime", "btn btn--solid")}
          <div class="row"><span>Grupal</span><span>${eds.length ? `${eds.length} ${eds.length === 1 ? "edición" : "ediciones"}` : "A consultar"}</span></div>
          <div class="row"><span>Personalizado</span><span>1 a 4 profesionales</span></div>
          <div class="pdf">${I.doc}<div>Temario completo (PDF)<small>Disponible próximamente</small></div></div>
        </aside>
      </div>
    </section>

    <section class="section--tight" style="padding-top:0">
      <div class="wrap pager">
        <a href="${cursoHref(prev.slug)}"><span class="label">Anterior</span><span class="h2">${esc(prev.categoria)}</span></a>
        <a href="${cursoHref(next.slug)}"><span class="label">Siguiente</span><span class="h2">${esc(next.categoria)}</span></a>
      </div>
    </section>`;
  }

  /* ---------- agenda ---------- */
  const agendaState = { filtro: "todas", mes: null };

  function pageAgenda() {
    return `
    ${pageHead([{ t: "Agenda" }], "Agenda", "Próximas ediciones.", "Fechas y sedes confirmadas. Tocá una edición para ver el flyer y consultar.")}
    <section class="section--tight" style="padding-top:0">
      <div class="wrap agenda">
        <div data-reveal>
          <div class="filters" role="group" aria-label="Filtrar por formato" id="filters"></div>
          <div id="ed-out"></div>
        </div>
        <aside class="agenda__aside" data-reveal>
          <div class="cal" id="cal"></div>
          <div class="aside-note">
            <span class="label label--gold">Formato personalizado</span>
            <p>¿No te sirven estas fechas? Cualquier curso se puede tomar en el consultorio, de 1 a 4 profesionales.</p>
            ${waLink("Hola Francisco, me interesa un curso en formato personalizado.", "Consultar", "link")}
          </div>
        </aside>
      </div>
    </section>
    ${ringCta()}`;
  }

  function initAgenda() {
    const eds = upcoming();
    if (!agendaState.mes) {
      const first = eds.find(e => e.fechas.length);
      const base = first ? parseD(first.fechas[0]) : today();
      agendaState.mes = new Date(base.getFullYear(), base.getMonth(), 1);
    }
    const counts = { todas: eds.length };
    Object.keys(S.formatos).forEach(k => counts[k] = eds.filter(e => (e.formato || "presencial") === k).length);

    const drawFilters = () => {
      $("#filters").innerHTML = [["todas", "Todas"], ...Object.entries(S.formatos).map(([k, v]) => [k, v.corto])]
        .map(([k, l]) => `<button class="chip" type="button" data-f="${k}" aria-pressed="${agendaState.filtro === k}">${esc(l)}<span class="count">${counts[k]}</span></button>`).join("");
    };
    const drawList = () => {
      const list = eds.filter(e => agendaState.filtro === "todas" || (e.formato || "presencial") === agendaState.filtro);
      if (!list.length) {
        $("#ed-out").innerHTML = eds.length
          ? `<div class="empty"><p class="h2">No hay ediciones en este formato por ahora.</p>${waLink("Hola Francisco, quería consultar por las próximas ediciones.")}</div>`
          : emptyAgenda().replace(" data-reveal", "");
        return;
      }
      const groups = [];
      list.forEach(e => {
        const k = e.fechas[0] ? e.fechas[0].slice(0, 7) : "zz";
        let g = groups.find(g => g.k === k);
        if (!g) { g = { k, items: [] }; groups.push(g); }
        g.items.push(e);
      });
      $("#ed-out").innerHTML = groups.map(g => {
        const label = g.k === "zz" ? "A confirmar" : `${MESES[+g.k.slice(5) - 1]} ${g.k.slice(0, 4)}`;
        return `<div class="month"><h2 class="label">${esc(label)}</h2><div class="ed-list">${g.items.map(edRow).join("")}</div></div>`;
      }).join("");
    };
    const drawCal = () => {
      const m = agendaState.mes;
      const y = m.getFullYear(), mo = m.getMonth();
      const startDow = (new Date(y, mo, 1).getDay() + 6) % 7;
      const days = new Date(y, mo + 1, 0).getDate();
      const byDay = {};
      allEditions().forEach(e => e.fechas.forEach(f => { (byDay[f] = byDay[f] || []).push(e); }));
      const t = today();
      let cells = "";
      for (let i = 0; i < startDow; i++) cells += `<span class="cal__day is-out"></span>`;
      for (let d = 1; d <= days; d++) {
        const date = new Date(y, mo, d), key = isoD(date), list = byDay[key];
        const cls = ["cal__day", date < t ? "is-past" : "", +date === +t ? "is-today" : "", list ? `has-ed f-${list[0].formato || "presencial"}` : ""].join(" ");
        cells += list
          ? `<button type="button" class="${cls}" data-ed="${esc(list[0].id)}" aria-label="${d} de ${MESES[mo]}: ${esc(list.map(e => e.titulo).join(", "))}">${d}</button>`
          : `<span class="${cls}">${d}</span>`;
      }
      $("#cal").innerHTML = `
        <div class="cal__head"><span class="cal__title" aria-live="polite">${MESES[mo]} ${y}</span>
          <div class="cal__nav"><button type="button" data-m="-1" aria-label="Mes anterior">${I.left}</button><button type="button" data-m="1" aria-label="Mes siguiente">${I.right}</button></div></div>
        <div class="cal__grid">${DOW.map(d => `<span class="cal__dow">${d}</span>`).join("")}${cells}</div>
        <div class="cal__legend">${Object.keys(S.formatos).map(fmtTag).join("")}</div>`;
    };
    drawFilters(); drawList(); drawCal();

    $("#filters").addEventListener("click", ev => {
      const b = ev.target.closest("[data-f]"); if (!b) return;
      agendaState.filtro = b.dataset.f; drawFilters(); drawList();
    });
    $("#cal").addEventListener("click", ev => {
      const b = ev.target.closest("[data-m]"); if (!b) return;
      agendaState.mes = new Date(agendaState.mes.getFullYear(), agendaState.mes.getMonth() + Number(b.dataset.m), 1);
      drawCal();
    });
  }

  /* ---------- Cenit ---------- */
  function pageCenit() {
    const C = S.cenit;
    const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(C.mapsQuery)}&z=16&output=embed`;
    const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(C.mapsQuery)}`;
    const services = [["molar", "Restauraciones posteriores", "Directas, con fibras e indirectas."], ["incisivo", "Estética anterior", "Resina, carillas y coronas cerámicas."], ["implante", "Implantes", "Planificación y cirugía guiada."], ["escaneo", "Flujo digital", "Escaneo intraoral e impresión 3D."]];
    return `
    <section class="page-head spot">
      <div class="wrap cenit">
        <div>
          <nav class="crumbs" aria-label="Ruta"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><span>Clínica Cenit</span></nav>
          <span class="label label--gold" style="display:block;margin-top:56px" data-reveal>Atención a pacientes</span>
          <h1 class="h1" data-reveal>Cenit Odontología.</h1>
          <p class="lead" data-reveal style="margin-top:28px">Francisco atiende pacientes en Cenit Odontología, en Neuquén Capital. Para turnos y consultas clínicas, comunicate directamente con la clínica.</p>
          <div class="hero__ctas" data-reveal>
            <a class="btn" href="tel:${esc(C.telefonoLink)}">Llamar a la clínica ${I.arrow}</a>
            <a class="link" href="${mapLink}" target="_blank" rel="noopener">Cómo llegar ${I.arrow}</a>
          </div>
        </div>
        ${orbit(`<span class="label">Piso 12 · Neuquén</span><b style="margin-top:14px">Av. Argentina<br>480</b>`)}
      </div>
    </section>

    <section class="section--tight" style="padding-top:0">
      <div class="wrap">
        <dl class="cenit-info" data-reveal>
          <div><dt>Dirección</dt><dd>${esc(C.direccion)}<br>${esc(C.ciudad)}</dd></div>
          <div><dt>Teléfono</dt><dd><a href="tel:${esc(C.telefonoLink)}">${esc(C.telefono)}</a></dd></div>
          <div><dt>Profesional</dt><dd>Od. ${esc(S.persona.nombre)}</dd></div>
        </dl>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="head center" data-reveal><span class="label">Áreas de atención</span><h2 class="h2">Odontología restauradora con flujo digital.</h2></div>
        <div class="services">
          ${services.map(([k, t, d]) => `<div class="piece" data-reveal data-draw><span class="well">${ill(k)}</span><span class="piece__cat label" style="margin-top:30px">${t}</span><span class="piece__title">${d}</span></div>`).join("")}
        </div>
      </div>
    </section>

    <section class="section--tight" style="padding-top:0">
      <div class="map" data-reveal>
        <iframe title="Mapa: ${esc(C.nombre)}, ${esc(C.direccion)}" src="${mapSrc}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
      </div>
    </section>

    <section class="section">
      <div class="wrap split-note">
        <div class="note" data-reveal>
          <span class="label label--gold">Si sos paciente</span>
          <p class="h2">Turnos y consultas clínicas.</p>
          <p>Llamá a Cenit Odontología al ${esc(C.telefono)}.</p>
          <a class="link" href="tel:${esc(C.telefonoLink)}">Llamar ${I.arrow}</a>
        </div>
        <div class="note" data-reveal>
          <span class="label label--gold">Si sos profesional</span>
          <p class="h2">Cursos y mentorías.</p>
          <p>Consultas por WhatsApp al ${esc(S.contacto.whatsappLabel)}.</p>
          <a class="link" href="cursos.html">Ver cursos ${I.arrow}</a>
        </div>
      </div>
    </section>`;
  }

  /* ---------- admin (cargar ediciones en este navegador) ---------- */
  function pageAdmin() {
    return `
    ${pageHead([{ t: "Agenda", href: "agenda.html" }, { t: "Cargar edición" }], "Administración", "Cargar edición.", "Título, flyer y fechas. Se guarda en este navegador y aparece al instante en la agenda. Para publicarla para todos, exportá y pegá el contenido en <code>js/data.js</code>.")}
    <section class="section--tight" style="padding-top:0">
      <div class="wrap admin">
        <form class="form" id="ed-form" novalidate>
          <div class="field"><label for="f-curso">Curso</label>
            <select class="select" id="f-curso"><option value="">Otro evento</option>${S.cursos.map(c => `<option value="${c.slug}">${esc(c.categoria)}</option>`).join("")}</select></div>
          <div class="field"><label for="f-titulo">Título</label><input class="input" id="f-titulo" required placeholder="Ej. Workflow digital · Edición Neuquén"></div>
          <div class="row2">
            <div class="field"><label for="f-formato">Formato</label><select class="select" id="f-formato">${Object.entries(S.formatos).map(([k, v]) => `<option value="${k}">${esc(v.label)}</option>`).join("")}</select></div>
            <div class="field"><label for="f-estado">Estado</label><select class="select" id="f-estado"><option>Inscripción abierta</option><option>Últimos lugares</option><option>Completo</option><option>Consultar</option></select></div>
          </div>
          <div class="field"><label for="f-sede">Sede</label><input class="input" id="f-sede" placeholder="Ej. Neuquén · Cenit Odontología"></div>
          <div class="field"><span class="label-f">Fechas</span><div class="dates" id="f-fechas"></div>
            <button type="button" class="link" id="add-date" style="justify-self:start;background:none;border:0;cursor:pointer;color:var(--pearl)">Agregar fecha ${I.plus}</button></div>
          <div class="field"><label for="f-cierre">Nota (opcional)</label><input class="input" id="f-cierre" placeholder="Ej. Cierre de inscripción: 1 de marzo"></div>
          <div class="field"><span class="label-f">Flyer</span>
            <label class="drop" id="drop"><span class="drop__preview" id="drop-prev">${I.image}</span><span>Subir imagen<br><small>JPG o PNG, vertical 4:5 ideal. Si no subís nada, se genera un flyer automático.</small></span>
            <input type="file" id="f-flyer" accept="image/*" hidden></label></div>
          <div class="hero__ctas" style="margin-top:12px"><button class="btn btn--solid" type="submit">Guardar edición ${I.arrow}</button></div>
        </form>
        <div class="preview-stage">
          <span class="label">Vista previa</span>
          <div class="preview-stage__flyer" id="prev"></div>
          <div id="local-wrap"></div>
        </div>
      </div>
    </section>`;
  }

  function initAdmin() {
    const form = $("#ed-form");
    let flyer = "";
    const addDate = (v = "") => {
      const row = document.createElement("div");
      row.className = "date-row";
      row.innerHTML = `<input class="input" type="date" value="${esc(v)}" aria-label="Fecha"><button type="button" class="icon-btn" aria-label="Quitar fecha">${I.minus}</button>`;
      $("#f-fechas").append(row);
    };
    addDate();
    const read = () => ({
      id: "loc-" + Date.now().toString(36),
      curso: $("#f-curso").value,
      titulo: $("#f-titulo").value.trim(),
      formato: $("#f-formato").value,
      estado: $("#f-estado").value,
      sede: $("#f-sede").value.trim(),
      fechas: $$("#f-fechas input").map(i => i.value).filter(Boolean).sort(),
      cierre: $("#f-cierre").value.trim(),
      flyer
    });
    const preview = () => { const e = read(); if (!e.titulo) e.titulo = "Título de la edición"; $("#prev").innerHTML = flyerHTML(e) + `<p class="muted small" style="margin:16px 0 0">${esc(fmtFechas(e.fechas))}${e.sede ? " · " + esc(e.sede) : ""}</p>`; };
    const drawLocal = () => {
      const loc = getLocal();
      $("#local-wrap").innerHTML = loc.length ? `<span class="label" style="display:block;margin-top:28px">Guardadas en este navegador</span>
        <div class="local-list" style="margin-top:12px">${loc.map(e => `<div class="local-item"><span>${esc(e.titulo)}<br><small class="muted">${esc(fmtFechas(e.fechas))}</small></span><button class="link" style="background:none;border:0;cursor:pointer;color:var(--mist)" data-del="${esc(e.id)}" type="button">Quitar</button></div>`).join("")}</div>
        <div class="hero__ctas" style="margin-top:22px"><button class="btn" id="export" type="button">Exportar para data.js</button></div>` : "";
    };
    preview(); drawLocal();

    $("#f-curso").addEventListener("change", () => { const c = cursoBy($("#f-curso").value); if (c && !$("#f-titulo").value) $("#f-titulo").value = `${c.categoria} · ${c.titulo}`; preview(); });
    form.addEventListener("input", preview);
    $("#add-date").addEventListener("click", () => { addDate(); $$("#f-fechas input").at(-1).focus(); });
    $("#f-fechas").addEventListener("click", e => { const b = e.target.closest(".icon-btn"); if (!b) return; if ($$("#f-fechas .date-row").length > 1) b.parentElement.remove(); else b.previousElementSibling.value = ""; preview(); });

    const loadFile = file => {
      if (!file || !file.type.startsWith("image/")) return;
      const img = new Image();
      img.onload = () => {
        const max = 1100, k = Math.min(1, max / Math.max(img.width, img.height));
        const cv = document.createElement("canvas");
        cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
        cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
        flyer = cv.toDataURL("image/jpeg", .84);
        $("#drop-prev").innerHTML = `<img src="${flyer}" alt="">`;
        URL.revokeObjectURL(img.src);
        preview();
      };
      img.src = URL.createObjectURL(file);
    };
    $("#f-flyer").addEventListener("change", e => loadFile(e.target.files[0]));
    const drop = $("#drop");
    ["dragenter", "dragover"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add("is-over"); }));
    ["dragleave", "drop"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove("is-over"); }));
    drop.addEventListener("drop", e => loadFile(e.dataTransfer.files[0]));

    form.addEventListener("submit", e => {
      e.preventDefault();
      const ed = read();
      if (!ed.titulo) { $("#f-titulo").focus(); toast("Falta el título"); return; }
      if (!ed.fechas.length) { $$("#f-fechas input")[0].focus(); toast("Agregá al menos una fecha"); return; }
      try { setLocal([...getLocal(), ed]); } catch { toast("La imagen es muy pesada"); return; }
      toast("Edición guardada");
      form.reset(); flyer = ""; $("#f-fechas").innerHTML = ""; addDate(); $("#drop-prev").innerHTML = I.image;
      agendaState.mes = null; preview(); drawLocal();
    });
    $("#local-wrap").addEventListener("click", e => {
      const d = e.target.closest("[data-del]");
      if (d) { setLocal(getLocal().filter(x => x.id !== d.dataset.del)); drawLocal(); toast("Edición quitada"); }
      if (e.target.closest("#export")) {
        const data = getLocal().map(({ local, ...x }) => x);
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
        const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "agenda-ediciones.json" });
        a.click(); URL.revokeObjectURL(a.href);
      }
    });
  }

  function page404() {
    return `${pageHead([], "404", "No encontramos esta página.", "")}<div class="wrap" style="padding-bottom:120px"><a class="btn" href="index.html">Volver al inicio ${I.arrow}</a></div>`;
  }

  /* ---------------- footer ---------------- */
  function renderFooter() {
    const C = S.contacto, K = S.cenit;
    $("#contacto").innerHTML = `
      <div class="wrap">
        <span class="label label--gold" data-reveal>Contacto</span>
        <p class="footer__big" data-reveal>Hablemos.</p>
        <div class="hero__ctas" data-reveal>${waLink("Hola Francisco, quería consultar por los cursos.", "Escribime por WhatsApp")}</div>
        <div class="footer__grid">
          <div><h4>Cursos y formación</h4><a href="${wa("Hola Francisco, quería consultar por los cursos.")}" target="_blank" rel="noopener">WhatsApp ${esc(C.whatsappLabel)}</a><a href="mailto:${esc(C.mail)}">${esc(C.mail)}</a></div>
          <div><h4>Pacientes</h4><p>${esc(K.nombre)}</p><p class="muted">${esc(K.direccion)}, ${esc(K.ciudad)}</p><a href="tel:${esc(K.telefonoLink)}">Tel. ${esc(K.telefono)}</a></div>
          <div><h4>Redes</h4><a href="${esc(C.instagram.url)}" target="_blank" rel="noopener">Instagram ${esc(C.instagram.user)}</a><a href="${esc(C.youtube.url)}" target="_blank" rel="noopener">YouTube ${esc(C.youtube.user)}</a></div>
          <div><h4>Sitio</h4><a href="cursos.html">Cursos</a><a href="agenda.html">Agenda</a><a href="cenit.html">Clínica Cenit</a></div>
        </div>
        <div class="footer__bottom"><span>© ${new Date().getFullYear()} ${esc(S.persona.nombre)}</span><span>Consultas e inscripciones por WhatsApp</span></div>
      </div>`;
  }

  /* ---------------- modal ---------------- */
  const modal = $("#modal");
  let lastFocus = null;
  function openEdition(id) {
    const e = allEditions().find(x => x.id === id);
    if (!e) return;
    const c = cursoBy(e.curso);
    const msg = `Hola Francisco, quería consultar por "${e.titulo}" (${fmtFechas(e.fechas)}${e.sede ? ", " + e.sede : ""}).`;
    lastFocus = document.activeElement;
    modal.innerHTML = `
      <button class="modal__close" type="button" aria-label="Cerrar">${I.close}</button>
      <div class="modal__grid">
        <div class="modal__flyer">${flyerHTML(e)}</div>
        <div class="modal__body">
          <div style="display:flex;gap:20px;flex-wrap:wrap;align-items:center">${fmtTag(e.formato)}${e.estado ? `<span class="tag tag--plain">${esc(e.estado)}</span>` : ""}${e.ejemplo ? '<span class="tag tag--ejemplo">Fecha de ejemplo</span>' : ""}</div>
          <h2 class="h2" id="modal-title">${esc(e.titulo)}</h2>
          <dl class="facts">
            <div class="fact"><dt>Fechas</dt><dd>${esc(fmtFechas(e.fechas))}</dd></div>
            <div class="fact"><dt>Sede</dt><dd>${esc(e.sede || "A confirmar")}</dd></div>
            ${e.cierre ? `<div class="fact"><dt>Nota</dt><dd>${esc(e.cierre)}</dd></div>` : ""}
          </dl>
          <div class="modal__ctas">${waLink(msg, e.estado === "Completo" ? "Lista de espera" : "Consultar / inscribirme", "btn btn--solid")}${c ? `<a class="link" href="${cursoHref(c.slug)}">Ver el curso ${I.arrow}</a>` : ""}</div>
        </div>
      </div>`;
    modal.showModal();
    $(".modal__close", modal).focus();
  }
  modal.addEventListener("click", e => {
    if (e.target === modal || e.target.closest(".modal__close") || e.target.closest("a:not([target])")) modal.close();
  });
  modal.addEventListener("close", () => { if (lastFocus && document.contains(lastFocus)) lastFocus.focus(); });

  /* ---------------- toast ---------------- */
  let toastT;
  function toast(msg) {
    let t = $(".toast");
    if (!t) { t = Object.assign(document.createElement("div"), { className: "toast", role: "status" }); document.body.append(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600);
  }

  /* ---------------- aparición escalonada ----------------
     Los elementos que entran juntos en pantalla aparecen de a uno,
     en orden de lectura, con una pausa entre cada uno. */
  let io;
  function observe() {
    io && io.disconnect();
    const els = $$("[data-reveal],[data-draw]");
    if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach(el => el.classList.add("in")); return; }
    io = new IntersectionObserver(entries => {
      const visible = entries.filter(en => en.isIntersecting).map(en => en.target)
        .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1);
      visible.forEach((el, i) => {
        el.style.setProperty("--d", `${Math.min(i * 0.22, 1.4)}s`);
        el.classList.add("in");
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    els.forEach(el => io.observe(el));
  }


  /* ---------------- parallax ----------------
     Capas que se desplazan a distinta velocidad que el scroll.
     Usa las propiedades `translate` y `rotate` (no `transform`), así no
     interfiere con las animaciones de aparición. Movimiento amortiguado. */
  function parallax() {
    if (reduceMotion) return;
    const CONF = [
      [".hero__media", { s: .32 }],
      [".hero__content", { s: -.1 }],
      [".cavity > svg", { k: .08, m: 50 }],
      [".portrait-soft img", { k: -.09, m: 50 }],
      [".collection .well svg", { k: .06, m: 22 }],
      [".services .well svg", { k: .06, m: 22 }],
      [".course-row .well svg", { k: .05, m: 10 }],
      [".course-hero__obj .well svg", { k: .07, m: 30 }],
      [".course-hero__obj .closure-ring", { r: .035 }],
      [".ring-cta .closure-ring", { r: .03 }],
      [".orbit svg", { r: -.025 }]
    ];
    const items = [];
    CONF.forEach(([sel, o]) => $$(sel).forEach(el => {
      el.style.willChange = o.r != null ? "rotate" : "translate";
      items.push({ el, ...o, cur: 0, tgt: 0 });
    }));
    if (!items.length) return;
    let running = false;
    const measure = () => {
      const vh = innerHeight;
      for (const it of items) {
        if (it.s != null) { it.tgt = Math.min(scrollY, vh * 1.3) * it.s; continue; }
        const r = (it.el.parentElement || it.el).getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue;
        const off = (r.top + r.height / 2) - vh / 2;
        const v = it.r != null ? off * it.r : -off * it.k;
        it.tgt = it.m ? Math.max(-it.m, Math.min(it.m, v)) : v;
      }
    };
    const frame = () => {
      let moving = false;
      for (const it of items) {
        const d = it.tgt - it.cur;
        if (Math.abs(d) > .05) { it.cur += d * .09; moving = true; } else it.cur = it.tgt;
        if (it.r != null) it.el.style.rotate = `${it.cur.toFixed(2)}deg`;
        else it.el.style.translate = `0 ${it.cur.toFixed(1)}px`;
      }
      running = moving;
      if (moving) requestAnimationFrame(frame);
    };
    const kick = () => { measure(); if (!running) { running = true; requestAnimationFrame(frame); } };
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", kick);
    measure(); items.forEach(it => it.cur = it.tgt); frame();
  }

  /* ---------------- páginas ---------------- */
  const PAGES = {
    home: () => ({ html: pageHome(), nav: "" }),
    cursos: () => ({ html: pageCursos(), nav: "cursos" }),
    curso: () => ({ html: pageCurso(document.body.dataset.curso), nav: "cursos" }),
    agenda: () => ({ html: pageAgenda(), nav: "agenda", init: initAgenda }),
    cenit: () => ({ html: pageCenit(), nav: "cenit" }),
    admin: () => ({ html: pageAdmin(), nav: "", init: initAdmin })
  };

  function render() {
    const key = document.body.dataset.page || "home";
    const out = (PAGES[key] || (() => ({ html: page404(), nav: "" })))();
    const main = $("#main");
    main.innerHTML = out.html;
    out.init && out.init();
    $$("[data-scroll]", main).forEach(a => a.addEventListener("click", e => {
      e.preventDefault();
      const t = document.getElementById(a.dataset.scroll);
      t && t.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }));
    $$("[data-nav]").forEach(a => {
      if (a.dataset.nav === out.nav) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    document.body.classList.toggle("is-admin", key === "admin");
    document.body.classList.toggle("has-hero", key === "home");
  }

  /* ---------------- interacciones globales ---------------- */
  document.addEventListener("click", e => {
    const ed = e.target.closest("[data-ed]");
    if (ed) { e.preventDefault(); openEdition(ed.dataset.ed); return; }
    const skip = e.target.closest("[data-skip]");
    if (skip) { e.preventDefault(); $("#main").focus(); }
  });

  $$("[data-wa]").forEach(a => a.href = wa(a.dataset.wa));

  const toggle = $(".nav__toggle"), menu = $("#menu");
  function closeMenu() { toggle.setAttribute("aria-expanded", "false"); menu.hidden = true; document.body.style.overflow = ""; }
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open)); menu.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    $("#nav").classList.add("is-scrolled");
  });
  menu.addEventListener("click", e => { if (e.target.closest("a")) closeMenu(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !menu.hidden) { closeMenu(); toggle.focus(); } });

  let lastY = 0;
  const nav = $("#nav"), fab = $(".float-wa");
  addEventListener("scroll", () => {
    const y = scrollY;
    nav.classList.toggle("is-scrolled", y > 24 || !menu.hidden);
    nav.classList.toggle("is-hidden", y > 500 && y > lastY && menu.hidden);
    fab.classList.toggle("show", y > 900 && !document.body.classList.contains("is-admin"));
    lastY = y;
  }, { passive: true });

  renderFooter();
  render();
  observe();
  parallax();
})();
