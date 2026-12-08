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
    arrow: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>',
    left: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg>',
    right: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>',
    close: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13"/></svg>',
    plus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M8 3v10M3 8h10"/></svg>',
    minus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M3 8h10"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 16.5h6"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m4 18 5-5 4 4 3-3 4 4"/></svg>'
  };

  /* ---------------- ilustraciones lineales ---------------- */
  const MOLAR = "M52 46C50 24 66 14 80 22c8 5 14 5 20 0 8-7 22-7 28 2 8-8 24-2 22 22-1 26-6 46-12 60-4 22-6 54-12 88-2 12-12 12-14 0l-8-60c-2-10-10-10-12 0l-8 62c-2 12-12 12-14 0-6-34-8-66-12-90-6-14-10-34-6-60Z";
  const ILL = {
    molar: () => `<svg class="ill" viewBox="0 0 200 240" aria-hidden="true">
      <path class="draw fillsoft" d="${MOLAR}"/>
      <path class="soft draw" d="M60 72c20 8 60 8 80 0"/>
      <path class="dash" d="M54 104h92"/>
      <path class="soft draw" d="M74 40c4 10 10 14 14 14M126 40c-4 10-10 14-14 14"/>
      <path class="soft" d="M100 104v36"/></svg>`,
    incisivo: () => `<svg class="ill" viewBox="0 0 200 240" aria-hidden="true">
      <path class="draw fillsoft" d="M76 30c0-14 48-14 48 0l4 66c1 16-6 28-15 32l-7 84c-2 12-10 12-12 0l-7-84c-9-4-16-16-15-32Z"/>
      <path class="soft draw" d="M80 42c12 4 28 4 40 0"/>
      <path class="dash" d="M78 96h44"/>
      <path class="soft" d="M90 50v40M100 50v42M110 50v40"/>
      <path class="soft draw" d="M84 24c-4-4-4-10 0-12"/></svg>`,
    escaneo: () => `<svg class="ill" viewBox="0 0 200 240" aria-hidden="true">
      <path d="M30 40V22h18M152 22h18v18M170 200v18h-18M48 218H30v-18" />
      <g transform="translate(26 22) scale(.74)"><path class="draw fillsoft" d="${MOLAR}"/></g>
      <path class="draw" d="M24 120h152"/>
      <path class="dash" d="M24 96h152M24 144h152"/>
      <g class="soft">${Array.from({ length: 7 }, (_, i) => `<circle cx="${46 + i * 18}" cy="232" r="1.2"/>`).join("")}</g></svg>`,
    implante: () => `<svg class="ill" viewBox="0 0 200 240" aria-hidden="true">
      <path class="draw fillsoft" d="M64 46c0-22 72-22 72 0 0 24-10 40-20 46H84c-10-6-20-22-20-46Z"/>
      <path class="soft" d="M70 58c18 6 42 6 60 0"/>
      <path d="M90 92h20v16H90z"/>
      <path class="draw" d="M84 112h32l-6 108H90Z"/>
      <path class="soft" d="${Array.from({ length: 9 }, (_, i) => { const y = 122 + i * 11; const w = 16 - i * 0.7; return `M${100 - w - 3} ${y}l${2 * w + 6} 6`; }).join("")}"/>
      <path class="dash" d="M40 128h120"/></svg>`,
    aislamiento: () => `<svg class="ill" viewBox="0 0 200 240" aria-hidden="true">
      <path class="draw fillsoft" d="M30 60l140-14 6 150-142 14Z"/>
      <circle class="draw" cx="102" cy="128" r="22"/>
      <path class="soft" d="M86 120c0-12 32-12 32 0"/>
      <path class="draw" d="M68 128c0-30 68-30 68 0M60 132h-12M144 124h12"/>
      <path class="dash" d="M30 60 20 40M170 46l10-20"/></svg>`,
    clinica: () => `<svg class="ill" viewBox="0 0 200 240" aria-hidden="true">
      <path class="draw" d="M50 220V40h100v180"/>
      <path class="soft" d="${Array.from({ length: 12 }, (_, i) => `M50 ${56 + i * 14}h100`).join("")}"/>
      <path class="draw fillsoft" d="M50 68h100v14H50z"/>
      <path d="M30 220h140"/></svg>`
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
  function flyerHTML(e) {
    if (e.flyer) return `<img src="${esc(e.flyer)}" alt="Flyer: ${esc(e.titulo)}" loading="lazy">`;
    const c = cursoBy(e.curso);
    const title = c ? c.categoria : e.titulo;
    return `<div class="flyer-auto f-${esc(e.formato || "presencial")}" role="img" aria-label="Flyer: ${esc(e.titulo)}">
      <div class="flyer-auto__ill">${ill(c ? c.ilustracion : "molar")}</div>
      <div class="flyer-auto__top"><span>FLM · Cursos</span><span>${esc((S.formatos[e.formato] || {}).corto || "")}</span></div>
      <div>
        <div class="flyer-auto__cat">${c ? "Curso" : "Evento"}</div>
        <div class="flyer-auto__title">${esc(title)}</div>
        <div class="flyer-auto__date">${esc(fmtFechas(e.fechas))}<br>${esc(e.sede || "")}</div>
      </div>
    </div>`;
  }

  function edRow(e) {
    const d = e.fechas[0] ? parseD(e.fechas[0]) : null;
    return `<button class="ed" type="button" data-ed="${esc(e.id)}" aria-label="Ver detalle: ${esc(e.titulo)}">
      <div class="ed__date">${d ? `<b>${pad(d.getDate())}</b><span>${MES_C[d.getMonth()]} ${d.getFullYear()}</span>` : `<b>—</b><span>A confirmar</span>`}</div>
      <div class="ed__flyer">${flyerHTML(e)}</div>
      <div>
        <h3 class="ed__title">${esc(e.titulo)}</h3>
        <div class="ed__meta">${fmtTag(e.formato)}<span>${esc(fmtFechas(e.fechas))}</span>${e.sede ? `<span>· ${esc(e.sede)}</span>` : ""}${e.ejemplo ? '<span class="tag tag--ejemplo">Fecha de ejemplo</span>' : ""}</div>
      </div>
      <span class="ed__go">${I.arrow}</span>
    </button>`;
  }

  function courseCard(c, i) {
    const soon = c.estado === "proximamente";
    return `<a class="course-card ${soon ? "course-card--soon" : ""}" href="curso-${c.slug}.html" data-reveal data-draw style="--d:${(i % 3) * 0.08}s">
      <div class="course-card__top"><span class="course-card__n">${pad(i + 1)}</span>${soon ? '<span class="tag tag--soft tag--plain">Próximamente · On demand</span>' : `<span class="tag tag--soft tag--plain">${esc(c.formato.slice(0, 2).join(" · "))}</span>`}</div>
      <div class="course-card__ill">${ill(c.ilustracion)}</div>
      <div class="course-card__foot">
        <div><span class="course-card__cat">${esc(c.categoria)}</span>${c.titulo !== c.categoria ? `<h3 class="h3">${esc(c.titulo)}</h3>` : `<h3 class="h3">Curso on demand</h3>`}</div>
        <span class="course-card__go">${I.arrow}</span>
      </div>
    </a>`;
  }

  function modesHTML() {
    return `<div class="modes">
      ${S.modalidades.map((m, i) => `<article class="mode" data-reveal style="--d:${i * 0.1}s">
        <div class="mode__icon" aria-hidden="true">${i === 0 ? "<i class=on></i><i class=on></i><i class=on></i><i class=on></i><i class=on></i><i></i>" : "<i class=on></i><i></i><i></i><i></i>"}</div>
        <h3 class="h3">${esc(m.titulo)}</h3>
        <p>${esc(m.texto)}</p>
        <div class="mode__foot"><span>${esc(m.detalle)}</span>${i === 0 ? `<a class="link-arrow" href="agenda.html">Agenda ${I.arrow}</a>` : `<a class="link-arrow" href="${wa("Hola Francisco, me interesa un curso en formato personalizado.")}" target="_blank" rel="noopener">Consultar ${I.arrow}</a>`}</div>
      </article>`).join("")}
    </div>
    <div class="formats" data-reveal><span>Las ediciones de la agenda se identifican por formato:</span>${Object.keys(S.formatos).map(fmtTag).join("")}</div>`;
  }

  function bandHTML() {
    return `<section class="section--tight"><div class="wrap">
      <div class="band dark" data-reveal>
        <div class="band__ill">${ill("molar")}</div>
        <div><span class="eyebrow">Para instituciones</span><h2 class="h2" style="margin-top:18px">¿Querés organizar un curso en tu ciudad o institución?</h2></div>
        <a class="btn btn--dark" href="${wa("Hola Francisco, quería consultarte por organizar un curso en nuestra institución.")}" target="_blank" rel="noopener">Escribime <span class="arrow">${I.arrow}</span></a>
      </div>
    </div></section>`;
  }

  const waBtn = (msg, label = "Consultar por WhatsApp", cls = "btn--dark") =>
    `<a class="btn ${cls}" href="${wa(msg)}" target="_blank" rel="noopener">${esc(label)} <span class="arrow">${I.arrow}</span></a>`;

  /* ---------------- páginas ---------------- */
  function pageHome() {
    const p = S.persona;
    const next = upcoming().slice(0, 3);
    const [n1, ...rest] = p.nombre.split(" ");
    return `
    <section class="hero">
      <div class="wrap hero__grid">
        <div class="hero__copy">
          <span class="eyebrow">${esc(p.titulo)}</span>
          <h1 class="display"><span class="line"><span>${esc(n1)} ${esc(rest[0])}</span></span><span class="line"><span>${esc(rest.slice(1).join(" "))}</span></span></h1>
          <div class="hero__sub"><p class="lead">${esc(p.bio)}</p></div>
          <div class="hero__ctas">
            <a class="btn btn--dark" href="cursos.html">Ver cursos <span class="arrow">${I.arrow}</span></a>
            <a class="btn btn--ghost btn--noarrow" href="agenda.html">Próximas fechas</a>
          </div>
        </div>
        <div class="hero__media">
          <svg class="hero__arc" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96"/><circle class="solid" cx="100" cy="100" r="96" transform="rotate(200 100 100)" style="stroke-dasharray:180 600"/></svg>
          <figure class="portrait" style="margin:0">
            <img src="${esc(p.foto)}" alt="Retrato de ${esc(p.nombre)}" fetchpriority="high">
            <figcaption class="portrait__caption"><span>Neuquén · AR</span><span>Cenit Odontología</span></figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section class="creds" aria-label="Trayectoria">
      <div class="wrap creds__grid">
        <div class="cred" data-reveal><b>+10 años</b><span>formando profesionales</span></div>
        <div class="cred" data-reveal style="--d:.06s"><b>UNLP · UBA</b><span>Odontólogo y especialista en prótesis</span></div>
        <div class="cred" data-reveal style="--d:.12s"><b>2016–2023</b><span>Docente de grado, UNRN</span></div>
        <div class="cred" data-reveal style="--d:.18s"><b>Conferencista</b><span>nacional e internacional</span></div>
      </div>
    </section>

    <section class="section" id="sobre-mi">
      <div class="wrap about">
        <div data-reveal>
          <span class="eyebrow">Sobre mí</span>
          <p class="about__quote">Ciencia, tecnología y <em>criterio clínico</em>, en equilibrio.</p>
        </div>
        <div class="about__body" data-reveal style="--d:.1s">
          <p class="lead">Soy odontólogo egresado de la UNLP y especialista en Prótesis Dentobucomaxilar por la UBA. Hace más de diez años que enseño odontología restauradora aditiva y biomimética, implantología y flujo digital.</p>
          <p class="muted">Atiendo pacientes en Cenit Odontología, en Neuquén, y dicto cursos en formato grupal o personalizado para profesionales que quieren protocolos simples, predecibles y aplicables a su práctica diaria.</p>
          <div class="areas">${p.areas.map(a => `<span class="tag tag--soft tag--plain">${esc(a)}</span>`).join("")}</div>
          <ol class="timeline">${p.formacion.map((f, i) => `<li><span class="n">${pad(i + 1)}</span><div><b>${esc(f.titulo)}</b><span>${esc(f.lugar)}</span></div></li>`).join("")}</ol>
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:0" id="cursos">
      <div class="wrap">
        <div class="section-head" data-reveal>
          <div><span class="eyebrow">Oferta académica</span><h2 class="h2">Cursos para ordenar la práctica clínica.</h2></div>
          <a class="link-arrow" href="cursos.html">Ver todos los cursos ${I.arrow}</a>
        </div>
        <div class="courses">${S.cursos.map(courseCard).join("")}</div>
      </div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="wrap">
        <div class="section-head" data-reveal>
          <div><span class="eyebrow">Modalidades</span><h2 class="h2">Todos los cursos, en dos formatos.</h2></div>
        </div>
        ${modesHTML()}
      </div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="wrap">
        <div class="section-head" data-reveal>
          <div><span class="eyebrow">Agenda</span><h2 class="h2">Próximas ediciones.</h2></div>
          <a class="link-arrow" href="agenda.html">Ver agenda completa ${I.arrow}</a>
        </div>
        ${next.length ? `<div class="ed-list" data-reveal>${next.map(edRow).join("")}</div>` : emptyAgenda()}
      </div>
    </section>

    ${bandHTML()}

    <section class="section">
      <div class="wrap cenit-hero">
        <div data-reveal>
          <span class="eyebrow">Pacientes</span>
          <h2 class="h2" style="margin-top:18px">Atiendo en Cenit Odontología, Neuquén.</h2>
          <p class="lead" style="margin-top:22px">${esc(S.cenit.direccion)} · ${esc(S.cenit.ciudad)}. Turnos al ${esc(S.cenit.telefono)}.</p>
          <div class="hero__ctas"><a class="btn btn--ghost" href="cenit.html">Conocé la clínica <span class="arrow">${I.arrow}</span></a></div>
        </div>
        ${cenitCard()}
      </div>
    </section>`;
  }

  function emptyAgenda() {
    return `<div class="empty" data-reveal>
      <span class="eyebrow eyebrow--plain">Agenda</span>
      <p class="h3">Próximas ediciones: consultar.</p>
      <p class="muted" style="margin:0">Todavía no hay fechas confirmadas. Escribime y te aviso cuando abra la próxima edición.</p>
      ${waBtn("Hola Francisco, quería consultar por las próximas ediciones de los cursos.")}
    </div>`;
  }

  function cenitCard() {
    return `<div class="cenit-card" data-reveal style="--d:.1s">
      <div class="cenit-card__sky" aria-hidden="true">
        <svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid slice">
          <defs><radialGradient id="g" cx="80%" cy="0%" r="90%"><stop offset="0" stop-color="#3a3935"/><stop offset="1" stop-color="#0F0F0E"/></radialGradient></defs>
          <rect width="400" height="320" fill="url(#g)"/>
          ${Array.from({ length: 9 }, (_, i) => `<circle cx="330" cy="-30" r="${60 + i * 42}" fill="none" stroke="rgba(242,239,233,${0.12 - i * 0.01})" stroke-width=".7"/>`).join("")}
        </svg>
      </div>
      <span class="eyebrow" style="color:#B7B2AA">Clínica</span>
      <div><b>Cenit<br>Odontología</b><p style="margin:14px 0 0;color:#B7B2AA">${esc(S.cenit.direccion)} · ${esc(S.cenit.ciudad)}</p></div>
    </div>`;
  }

  function pageCursos() {
    return `
    <section class="page-head">
      <div class="wrap">
        <nav class="crumbs" aria-label="Ruta"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><span>Cursos</span></nav>
        <h1 class="h1" data-reveal>Oferta académica.</h1>
        <p class="lead" data-reveal style="--d:.08s">Cinco cursos con foco en protocolos simples y predecibles. Cada uno se puede tomar en formato grupal o personalizado, en el consultorio, de 1 a 4 profesionales.</p>
      </div>
    </section>
    <section class="section--tight" style="padding-top:0">
      <div class="wrap">
        <div class="course-list">
          ${S.cursos.map((c, i) => `<a class="course-row" href="curso-${c.slug}.html" data-reveal>
            <span class="course-row__n">${pad(i + 1)}</span>
            <div><span class="course-row__cat">${esc(c.categoria)}</span><h2 class="h3">${esc(c.estado === "proximamente" ? "Próximamente · On demand" : c.titulo)}</h2></div>
            <p class="course-row__desc">${esc(c.resumen)}</p>
            <div class="course-row__meta">${c.estado === "proximamente" ? fmtTag("ondemand") : `<span class="tag tag--soft tag--plain">${esc(c.formato[0])}</span>`}<span class="course-row__ill">${ill(c.ilustracion)}</span></div>
          </a>`).join("")}
        </div>
      </div>
    </section>
    <section class="section">
      <div class="wrap">
        <div class="section-head" data-reveal><div><span class="eyebrow">Modalidades</span><h2 class="h2">Grupal o personalizado.</h2></div></div>
        ${modesHTML()}
      </div>
    </section>
    ${bandHTML()}`;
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
    <section class="page-head">
      <div class="wrap course-hero">
        <div>
          <nav class="crumbs" aria-label="Ruta"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><a href="cursos.html">Cursos</a><span aria-hidden="true">/</span><span>${esc(c.categoria)}</span></nav>
          <span class="eyebrow" style="margin-top:36px;display:flex">${esc(c.categoria)}</span>
          <h1 class="h1" data-reveal>${esc(soon ? "Aislamiento absoluto" : c.titulo)}</h1>
          <p class="lead" data-reveal style="--d:.08s">${esc(c.resumen)}</p>
          <div class="hero__ctas" data-reveal style="--d:.14s">${waBtn(msg, soon ? "Avisame cuando esté" : "Consultar por WhatsApp")}${soon ? "" : `<a class="btn btn--ghost btn--noarrow" href="#fechas" data-scroll="fechas">Ver fechas</a>`}</div>
        </div>
        <div class="course-hero__panel" data-reveal data-draw>
          <div class="grid-bg"></div>
          <span class="n">${pad(i + 1)} / ${pad(S.cursos.length)}</span>
          <span class="cat">${soon ? "Próximamente" : esc(c.formato[0])}</span>
          ${ill(c.ilustracion)}
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:clamp(24px,4vw,56px)">
      <div class="wrap course-body">
        <div class="course-body__main">
          ${c.destacado ? `<blockquote class="pull" data-reveal>${esc(c.destacado)}</blockquote>` : ""}
          ${c.temas.length ? `<div data-reveal><span class="eyebrow block-label">Temas clave</span><ol class="topics">${c.temas.map(t => `<li>${esc(t)}</li>`).join("")}</ol></div>` : ""}
          <div data-reveal>
            <span class="eyebrow block-label">Ficha</span>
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
            <span class="eyebrow block-label">Próximas ediciones</span>
            ${eds.length ? `<div class="ed-list">${eds.map(edRow).join("")}</div>` : `<div class="empty"><p class="h3">Próximas ediciones: consultar.</p><p class="muted" style="margin:0">También podés tomarlo en formato personalizado, en el consultorio.</p>${waBtn(msg)}</div>`}
          </div>
        </div>
        <aside class="aside-card" aria-label="Consultas">
          <span class="eyebrow" style="color:#A7A29A">${esc(c.categoria)}</span>
          <p class="h3">${soon ? "En preparación" : "¿Te interesa este curso?"}</p>
          <p class="muted">Consultas e inscripciones por WhatsApp. Te respondo con fechas, sede y disponibilidad.</p>
          ${waBtn(msg, "Escribime", "btn--dark")}
          <hr>
          <div class="row"><span>Grupal</span><span>${eds.length ? `${eds.length} ${eds.length === 1 ? "edición" : "ediciones"}` : "A consultar"}</span></div>
          <div class="row"><span>Personalizado</span><span>1 a 4 profesionales</span></div>
          <div class="pdf">${I.doc}<div>Temario completo (PDF)<small>Disponible próximamente</small></div></div>
        </aside>
      </div>
    </section>

    <section class="section--tight" style="padding-top:0">
      <div class="wrap pager">
        <a href="curso-${prev.slug}.html"><span class="eyebrow eyebrow--plain">← Anterior</span><span class="h3">${esc(prev.categoria)}</span></a>
        <a href="curso-${next.slug}.html"><span class="eyebrow eyebrow--plain">Siguiente →</span><span class="h3">${esc(next.categoria)}</span></a>
      </div>
    </section>`;
  }

  /* ---------- agenda ---------- */
  const agendaState = { filtro: "todas", mes: null };

  function pageAgenda() {
    return `
    <section class="page-head">
      <div class="wrap">
        <nav class="crumbs" aria-label="Ruta"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><span>Agenda</span></nav>
        <h1 class="h1" data-reveal>Agenda.</h1>
        <p class="lead" data-reveal style="--d:.08s">Fechas y sedes confirmadas de cada edición. Tocá una edición para ver el flyer y consultar.</p>
      </div>
    </section>
    <section class="section--tight" style="padding-top:0">
      <div class="wrap agenda">
        <div>
          <div class="filters" role="group" aria-label="Filtrar por formato" id="filters"></div>
          <div id="ed-out"></div>
        </div>
        <aside class="agenda__aside">
          <div class="cal" id="cal"></div>
          <div class="callout">
            <span class="eyebrow" style="color:#A7A29A">Formato personalizado</span>
            <p>¿No te sirven estas fechas? Cualquier curso se puede tomar en el consultorio, de 1 a 4 profesionales.</p>
            ${waBtn("Hola Francisco, me interesa un curso en formato personalizado.", "Consultar", "btn--dark")}
          </div>
        </aside>
      </div>
    </section>
    ${bandHTML()}`;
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
        .map(([k, l]) => `<button class="chip" type="button" data-f="${k}" aria-pressed="${agendaState.filtro === k}">${esc(l)} <span class="count">${counts[k]}</span></button>`).join("");
    };
    const drawList = () => {
      const list = eds.filter(e => agendaState.filtro === "todas" || (e.formato || "presencial") === agendaState.filtro);
      if (!list.length) { $("#ed-out").innerHTML = eds.length ? `<div class="empty"><p class="h3">No hay ediciones en este formato por ahora.</p>${waBtn("Hola Francisco, quería consultar por las próximas ediciones.")}</div>` : emptyAgenda().replace("data-reveal", ""); return; }
      // agrupar por mes
      const groups = [];
      list.forEach(e => {
        const k = e.fechas[0] ? e.fechas[0].slice(0, 7) : "zz";
        let g = groups.find(g => g.k === k);
        if (!g) { g = { k, items: [] }; groups.push(g); }
        g.items.push(e);
      });
      $("#ed-out").innerHTML = groups.map(g => {
        const label = g.k === "zz" ? "A confirmar" : `${MESES[+g.k.slice(5) - 1]} ${g.k.slice(0, 4)}`;
        return `<div style="margin-bottom:40px"><h2 class="eyebrow block-label" style="text-transform:uppercase">${esc(label)}</h2><div class="ed-list">${g.items.map(edRow).join("")}</div></div>`;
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
    return `
    <section class="page-head">
      <div class="wrap cenit-hero">
        <div>
          <nav class="crumbs" aria-label="Ruta"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><span>Clínica Cenit</span></nav>
          <span class="eyebrow" style="margin-top:36px;display:flex">Atención a pacientes</span>
          <h1 class="h1" data-reveal>Cenit Odontología.</h1>
          <p class="lead" data-reveal style="--d:.08s">Francisco atiende pacientes en Cenit Odontología, en Neuquén Capital. Para turnos y consultas clínicas, comunicate directamente con la clínica.</p>
          <div class="hero__ctas" data-reveal style="--d:.14s">
            <a class="btn btn--dark" href="tel:${esc(C.telefonoLink)}">Llamar a la clínica <span class="arrow">${I.arrow}</span></a>
            <a class="btn btn--ghost btn--noarrow" href="${mapLink}" target="_blank" rel="noopener">Cómo llegar</a>
          </div>
        </div>
        ${cenitCard()}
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

    <section class="section--tight">
      <div class="wrap">
        <div class="section-head" data-reveal><div><span class="eyebrow">Áreas de atención</span><h2 class="h2">Odontología restauradora con flujo digital.</h2></div></div>
        <div class="services">
          ${[["molar", "Restauraciones posteriores", "Directas, con fibras e indirectas."], ["incisivo", "Estética anterior", "Resina, carillas y coronas cerámicas."], ["implante", "Implantes", "Planificación y cirugía guiada."], ["escaneo", "Flujo digital", "Escaneo intraoral e impresión 3D."]]
            .map(([k, t, d], i) => `<div class="service" data-reveal data-draw style="--d:${i * 0.06}s">${ill(k)}<div><h3 class="h3">${t}</h3><p class="muted" style="margin:6px 0 0;font-size:15px">${d}</p></div></div>`).join("")}
        </div>
      </div>
    </section>

    <section class="section--tight">
      <div class="wrap">
        <div class="map" data-reveal>
          <iframe title="Mapa: ${esc(C.nombre)}, ${esc(C.direccion)}" src="${mapSrc}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
        </div>
      </div>
    </section>

    <section class="section--tight">
      <div class="wrap split-note">
        <div class="note-card" data-reveal>
          <span class="eyebrow">Si sos paciente</span>
          <p class="h3">Turnos y consultas clínicas.</p>
          <p>Llamá a Cenit Odontología al ${esc(C.telefono)}.</p>
          <a class="link-arrow" href="tel:${esc(C.telefonoLink)}">Llamar ${I.arrow}</a>
        </div>
        <div class="note-card" data-reveal style="--d:.08s">
          <span class="eyebrow">Si sos profesional</span>
          <p class="h3">Cursos y mentorías.</p>
          <p>Consultas por WhatsApp al ${esc(S.contacto.whatsappLabel)}.</p>
          <a class="link-arrow" href="cursos.html">Ver cursos ${I.arrow}</a>
        </div>
      </div>
    </section>`;
  }

  /* ---------- admin (cargar ediciones en este navegador) ---------- */
  function pageAdmin() {
    return `
    <section class="page-head">
      <div class="wrap">
        <nav class="crumbs" aria-label="Ruta"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><a href="agenda.html">Agenda</a><span aria-hidden="true">/</span><span>Cargar edición</span></nav>
        <h1 class="h1">Cargar edición.</h1>
        <p class="lead">Título, flyer y fechas. Se guarda en este navegador y aparece al instante en la agenda. Para publicarla para todos, exportá y pegá el contenido en <code>js/data.js</code>.</p>
      </div>
    </section>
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
          <div class="field"><span class="label">Fechas</span><div class="dates" id="f-fechas"></div>
            <button type="button" class="btn btn--ghost btn--sm" id="add-date" style="justify-self:start">${I.plus.replace("<svg", '<svg width="14" height="14"')} Agregar fecha</button></div>
          <div class="field"><label for="f-cierre">Nota (opcional)</label><input class="input" id="f-cierre" placeholder="Ej. Cierre de inscripción: 1 de marzo"></div>
          <div class="field"><span class="label">Flyer</span>
            <label class="drop" id="drop"><span class="drop__preview" id="drop-prev">${I.image}</span><span><b>Subir imagen</b><br><small>JPG o PNG, vertical 4:5 ideal. Si no subís nada, se genera un flyer automático.</small></span>
            <input type="file" id="f-flyer" accept="image/*" hidden></label></div>
          <div class="hero__ctas" style="margin-top:8px"><button class="btn btn--dark" type="submit">Guardar edición <span class="arrow">${I.arrow}</span></button></div>
        </form>
        <div class="preview-stage">
          <span class="eyebrow">Vista previa</span>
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
    const preview = () => { const e = read(); if (!e.titulo) e.titulo = "Título de la edición"; $("#prev").innerHTML = flyerHTML(e) + `<p class="muted" style="margin:14px 0 0;font-size:14px">${esc(fmtFechas(e.fechas))}${e.sede ? " · " + esc(e.sede) : ""}</p>`; };
    const drawLocal = () => {
      const loc = getLocal();
      $("#local-wrap").innerHTML = loc.length ? `<span class="eyebrow" style="margin-top:20px;display:flex">Guardadas en este navegador</span>
        <div class="local-list" style="margin-top:14px">${loc.map(e => `<div class="local-item"><span>${esc(e.titulo)}<br><small class="muted">${esc(fmtFechas(e.fechas))}</small></span><button class="btn btn--ghost btn--sm" data-del="${esc(e.id)}" type="button">Quitar</button></div>`).join("")}</div>
        <div class="hero__ctas" style="margin-top:16px"><button class="btn btn--ghost btn--sm" id="export" type="button">Exportar para data.js</button></div>` : "";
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
      try { setLocal([...getLocal(), ed]); } catch { toast("La imagen es muy pesada para guardarla acá"); return; }
      toast("Edición guardada · ya figura en la agenda");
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
    return `<section class="page-head"><div class="wrap"><span class="eyebrow">404</span><h1 class="h1">No encontramos esta página.</h1><div class="hero__ctas"><a class="btn btn--dark" href="index.html">Volver al inicio <span class="arrow">${I.arrow}</span></a></div></div></section>`;
  }

  /* ---------------- footer ---------------- */
  function renderFooter() {
    const C = S.contacto, K = S.cenit;
    $("#contacto").innerHTML = `
      <svg class="footer__tooth ill" viewBox="0 0 200 240" aria-hidden="true"><path d="${MOLAR}"/></svg>
      <div class="wrap">
        <span class="eyebrow">Contacto</span>
        <p class="footer__big" style="margin-top:24px">Hablemos.</p>
        <div class="hero__ctas" style="margin-top:40px">${waBtn("Hola Francisco, quería consultar por los cursos.", "Escribime por WhatsApp")}</div>
        <div class="footer__grid">
          <div><h4>Cursos y formación</h4><a href="${wa("Hola Francisco, quería consultar por los cursos.")}" target="_blank" rel="noopener">WhatsApp ${esc(C.whatsappLabel)}</a><a href="mailto:${esc(C.mail)}">${esc(C.mail)}</a></div>
          <div><h4>Pacientes</h4><p>${esc(K.nombre)}</p><p class="muted">${esc(K.direccion)}, ${esc(K.ciudad)}</p><a href="tel:${esc(K.telefonoLink)}">Tel. ${esc(K.telefono)}</a></div>
          <div><h4>Redes</h4><a href="${esc(C.instagram.url)}" target="_blank" rel="noopener">Instagram ${esc(C.instagram.user)}</a><a href="${esc(C.youtube.url)}" target="_blank" rel="noopener">YouTube ${esc(C.youtube.user)}</a></div>
          <div><h4>Sitio</h4><a href="cursos.html">Cursos</a><a href="agenda.html">Agenda</a><a href="cenit.html">Clínica Cenit</a></div>
        </div>
        <div class="footer__bottom"><span>© ${new Date().getFullYear()} ${esc(S.persona.nombre)}</span><span>Consultas e inscripciones por WhatsApp.</span></div>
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
          <div style="display:flex;gap:8px;flex-wrap:wrap">${fmtTag(e.formato)}${e.estado ? `<span class="tag tag--soft tag--plain">${esc(e.estado)}</span>` : ""}${e.ejemplo ? '<span class="tag tag--ejemplo">Fecha de ejemplo</span>' : ""}</div>
          <h2 class="h2" id="modal-title" style="font-size:clamp(1.8rem,3vw,2.6rem)">${esc(e.titulo)}</h2>
          <dl class="facts">
            <div class="fact"><dt>Fechas</dt><dd>${esc(fmtFechas(e.fechas))}</dd></div>
            <div class="fact"><dt>Sede</dt><dd>${esc(e.sede || "A confirmar")}</dd></div>
            ${e.cierre ? `<div class="fact"><dt>Nota</dt><dd>${esc(e.cierre)}</dd></div>` : ""}
          </dl>
          <div class="modal__ctas">${waBtn(msg, e.estado === "Completo" ? "Anotarme en lista de espera" : "Consultar / inscribirme")}${c ? `<a class="btn btn--ghost btn--noarrow" href="curso-${c.slug}.html">Ver el curso</a>` : ""}</div>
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

  /* ---------------- reveal ---------------- */
  let io;
  function observe() {
    io && io.disconnect();
    if (reduceMotion || !("IntersectionObserver" in window)) { $$("[data-reveal],[data-draw]").forEach(el => el.classList.add("in")); return; }
    io = new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    $$("[data-reveal],[data-draw]").forEach(el => io.observe(el));
  }

  /* ---------------- páginas (cada .html indica la suya en <body data-page>) ---------------- */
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
    bindPage(main);
    observe();
    $$("[data-nav]").forEach(a => {
      if (a.dataset.nav === out.nav) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    document.body.classList.toggle("is-admin", key === "admin");
  }

  function bindPage(root) {
    $$("[data-scroll]", root).forEach(a => a.addEventListener("click", e => { e.preventDefault(); const t = document.getElementById(a.dataset.scroll); t && t.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }); }));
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
    nav.classList.toggle("is-scrolled", y > 12 || !menu.hidden);
    nav.classList.toggle("is-hidden", y > 400 && y > lastY && menu.hidden);
    fab.classList.toggle("show", y > 700 && !document.body.classList.contains("is-admin"));
    lastY = y;
  }, { passive: true });

  renderFooter();
  render();
})();
