(() => {
  const E = window.EVENTO;
  const $ = (id) => document.getElementById(id);

  // ---------- ¿Quién abrió la invitación? ----------
  const codigo = new URLSearchParams(location.search).get("i");
  const invitado = E.invitados.find((g) => g.codigo === codigo) || null;
  const varios = invitado ? invitado.lugares > 1 : true;

  // ---------- Respuestas ----------
  // Demo: se guardan en este navegador. En la versión real, estas dos
  // funciones hablan con la base de datos y lo demás queda igual.
  const clave = (c) => `rsvp:${E.id}:${c}`;
  const leerRespuesta = (c) => {
    try { return JSON.parse(localStorage.getItem(clave(c))); } catch { return null; }
  };
  const guardarRespuesta = (c, r) => localStorage.setItem(clave(c), JSON.stringify(r));

  // ---------- Textos ----------
  const [n1, n2] = E.novios;
  const inicio = new Date(E.inicio);
  const fin = new Date(E.fin);
  const dd = (n) => String(n).padStart(2, "0");
  const fechaLocal = new Intl.DateTimeFormat("es-MX", {
    day: "2-digit", month: "2-digit", year: "numeric", timeZone: zonaDe(E.inicio),
  }).formatToParts(inicio).reduce((o, p) => (o[p.type] = p.value, o), {});

  document.title = `${n1} & ${n2} · ${E.tipo}`;
  ["sobre-iniciales", "pie-iniciales"].forEach((id) => {
    $(id).replaceChildren(n1[0], Object.assign(document.createElement("i"), { textContent: "&" }), n2[0]);
  });
  $("sobre-para").textContent = invitado ? invitado.nombre : `${n1} & ${n2}`;
  $("tipo").textContent = E.tipo;
  $("nombres").innerHTML = "";
  $("nombres").append(n1, Object.assign(document.createElement("span"), { className: "y", textContent: "&" }), n2);
  $("fecha-grande").textContent = `${fechaLocal.day} · ${fechaLocal.month} · ${fechaLocal.year}`;
  $("fecha-texto").textContent = E.fechaTexto;
  $("pie-fecha").textContent = `${n1} & ${n2} · ${fechaLocal.day}.${fechaLocal.month}.${fechaLocal.year}`;
  $("frase").textContent = `“${E.frase}”`;

  if (invitado) {
    $("saludo").hidden = false;
    $("saludo-para").textContent = invitado.nombre;
    $("saludo-texto").textContent = varios
      ? "Nos haría muy felices que nos acompañen en este día tan especial."
      : "Nos haría muy feliz que nos acompañes en este día tan especial.";
    $("saludo-lugares").textContent = invitado.lugares === 1
      ? "Hemos reservado 1 lugar para ti"
      : `Hemos reservado ${invitado.lugares} lugares para ustedes`;
  }

  $("padres-novia").textContent = E.padres.novia.join(" y ");
  $("padres-novio").textContent = E.padres.novio.join(" y ");
  $("padrinos").textContent = E.padrinos.join(", ");

  // Lugares
  const lugares = $("lugares");
  E.lugares.forEach((l) => {
    const div = document.createElement("div");
    div.className = "lugar revelar";
    const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(l.mapa || l.direccion)}`;
    div.innerHTML = `<h2></h2><p class="hora"></p><p class="nombre"></p><p class="direccion"></p>
      <a class="enlace" target="_blank" rel="noopener">Cómo llegar</a>`;
    div.querySelector("h2").textContent = l.titulo;
    div.querySelector(".hora").textContent = l.hora;
    div.querySelector(".nombre").textContent = l.nombre;
    div.querySelector(".direccion").textContent = l.direccion;
    div.querySelector("a").href = mapa;
    lugares.append(div);
  });

  // Itinerario
  E.itinerario.forEach((p) => {
    const li = document.createElement("li");
    li.innerHTML = `<span class="h"></span><span></span>`;
    li.children[0].textContent = p.hora;
    li.children[1].textContent = p.que;
    $("itinerario").append(li);
  });

  $("vestimenta").textContent = E.vestimenta.codigo;
  $("vestimenta-nota").textContent = E.vestimenta.nota;

  E.regalos.forEach((r) => {
    const el = document.createElement(r.link ? "a" : "div");
    el.className = "regalo";
    if (r.link) { el.href = r.link; el.target = "_blank"; el.rel = "noopener"; }
    el.innerHTML = `<p class="t"></p><p class="d"></p>`;
    el.querySelector(".t").textContent = r.titulo;
    el.querySelector(".d").textContent = r.detalle;
    $("regalos").append(el);
  });

  if (E.ninos) $("ninos").textContent = E.ninos; else $("ninos-seccion").hidden = true;

  // Calendario (Google)
  const utc = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lugarCal = E.lugares[E.lugares.length - 1];
  $("calendario").href = "https://calendar.google.com/calendar/render?action=TEMPLATE"
    + `&text=${encodeURIComponent(`Boda de ${n1} y ${n2}`)}`
    + `&dates=${utc(inicio)}/${utc(fin)}`
    + `&location=${encodeURIComponent(`${lugarCal.nombre}, ${lugarCal.direccion}`)}`
    + `&details=${encodeURIComponent(location.href)}`;

  // ---------- Cuenta regresiva ----------
  function tic() {
    let s = Math.max(0, Math.floor((inicio - Date.now()) / 1000));
    const d = Math.floor(s / 86400); s %= 86400;
    const h = Math.floor(s / 3600); s %= 3600;
    const m = Math.floor(s / 60); s %= 60;
    $("c-dias").textContent = d;
    $("c-horas").textContent = dd(h);
    $("c-min").textContent = dd(m);
    $("c-seg").textContent = dd(s);
  }
  tic(); setInterval(tic, 1000);

  // ---------- Sobre ----------
  $("abrir").addEventListener("click", () => {
    $("sobre").classList.add("abierta");
    document.body.classList.remove("cerrada");
    window.scrollTo(0, 0);
    revelarVisibles();
  });

  // ---------- Confirmación ----------
  const form = $("rsvp-form");
  if (!invitado) {
    $("rsvp-sin-codigo").hidden = false;
  } else {
    $("rsvp-limite").textContent = `Por favor confírmanos antes del ${E.confirmarAntesDe}.`;
    $("op-si").textContent = varios ? "Sí, ahí estaremos" : "Sí, ahí estaré";
    $("op-no").textContent = varios ? "No podremos asistir" : "No podré asistir";
    const sel = $("cuantos");
    for (let n = invitado.lugares; n >= 1; n--) {
      sel.append(new Option(n === 1 ? "1 persona" : `${n} personas`, n));
    }

    form.addEventListener("change", () => {
      const va = form.va.value;
      $("campo-cuantos").hidden = !(va === "si" && invitado.lugares > 1);
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const va = form.va.value;
      const r = {
        va,
        cuantos: va === "si" ? Number(sel.value || 1) : 0,
        mensaje: $("mensaje").value.trim(),
        fecha: new Date().toISOString(),
      };
      guardarRespuesta(invitado.codigo, r);
      mostrarGracias(r);
    });

    $("cambiar").addEventListener("click", () => {
      const r = leerRespuesta(invitado.codigo);
      $("rsvp-gracias").hidden = true;
      form.hidden = false;
      if (r) {
        form.querySelector(`input[value="${r.va}"]`).checked = true;
        sel.value = String(r.cuantos || invitado.lugares);
        $("mensaje").value = r.mensaje || "";
        form.dispatchEvent(new Event("change"));
      }
    });

    const previa = leerRespuesta(invitado.codigo);
    if (previa) mostrarGracias(previa); else form.hidden = false;
  }

  function mostrarGracias(r) {
    form.hidden = true;
    $("rsvp-gracias").hidden = false;
    if (r.va === "si") {
      $("gracias-titulo").textContent = "¡Gracias!";
      $("gracias-texto").textContent = r.cuantos === 1
        ? "Confirmaste 1 lugar. Nos vemos el gran día."
        : `Confirmaste ${r.cuantos} lugares. Nos vemos el gran día.`;
    } else {
      $("gracias-titulo").textContent = "Te vamos a extrañar";
      $("gracias-texto").textContent = "Gracias por avisarnos. Estarán en nuestros corazones.";
    }
  }

  // ---------- Aparición al bajar ----------
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((ents) => ents.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("visto"); io.unobserve(en.target); }
      }), { rootMargin: "0px 0px -8% 0px" })
    : null;
  function revelarVisibles() {
    document.querySelectorAll(".revelar:not(.visto)").forEach((el) => io ? io.observe(el) : el.classList.add("visto"));
  }
  // Se activa al abrir el sobre, para que la portada aparezca con su animación.

  // Zona horaria aproximada a partir del desfase de la fecha (-07:00, -06:00…)
  function zonaDe(iso) {
    const m = /([+-])(\d{2}):(\d{2})$/.exec(iso);
    if (!m) return undefined;
    const h = Number(m[2]) * (m[1] === "-" ? 1 : -1);
    return m[3] === "00" ? `Etc/GMT${h >= 0 ? "+" : ""}${h}` : undefined;
  }
})();
