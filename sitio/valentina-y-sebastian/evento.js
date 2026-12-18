// ============================================================
//  VALENTINA & SEBASTIÁN · Luxury Editorial
//  Todo lo personalizable está aquí: textos, fecha, lugar,
//  fotos e invitados. El diseño y las animaciones no se tocan.
// ============================================================
window.EVENTO = {
  id: "valentina-y-sebastian",          // igual que el nombre de la carpeta
  novios: ["Valentina", "Sebastián"],

  // Fecha con zona horaria (Guadalajara: -06:00)
  inicio: "2027-10-24T17:00:00-06:00",
  fin: "2027-10-25T02:00:00-06:00",
  fechaTexto: "Domingo 24 de octubre de 2027",
  horaTexto: "17:00 h",
  confirmarAntesDe: "24 de septiembre",

  fraseApertura: "Para siempre empieza aquí",
  frasePrincipal: "Dos almas, una hermosa historia.",
  fraseSecundaria: "Nos encantaría compartir contigo el comienzo de nuestro para siempre.",

  historia: {
    titulo: "Una historia que empezó en una sobremesa.",
    texto: "Nos conocimos una tarde de lluvia en Guadalajara, en una sobremesa que se alargó mucho más de lo previsto. Seis años, dos ciudades y mil cafés después, decidimos que el resto de la historia la queremos escribir juntos.",
    pie: "Guadalajara, 2021",
  },

  lugar: {
    nombre: "Hacienda San Miguel",
    direccion: "Guadalajara, Jalisco, México",
    mapa: "Hacienda San Miguel, Guadalajara, Jalisco",
    etiqueta: "Etiqueta rigurosa",
  },

  // Mesa de regalos. Para quitar la sección, borra este bloque.
  regalos: {
    texto: "Tu presencia es nuestro mejor regalo. Si además deseas tener un detalle con nosotros, aquí te dejamos algunas opciones.",
    mesas: [
      // Número de ejemplo: cámbialo por el número de evento real de Liverpool
      { tienda: "Liverpool", numero: "51234567", url: "https://mesaderegalos.liverpool.com.mx/milistaderegalo/51234567" },
    ],
    sobres: "El día de la boda también habrá lluvia de sobres en la recepción.",
  },

  despedida: "Gracias por ser parte de nuestra historia. Te esperamos para celebrar el amor.",

  // Fotos: un id de Unsplash ("photo-...") o una ruta propia ("fotos/portada.jpg")
  fotos: {
    // Sesión casual de la pareja (Unsplash · @micahandsammiechaffin)
    portada: "photo-1726766406089-0308c800b6b2",
    editorial: "photo-1741377772412-b1bbbcb58896",
    historia: "photo-1739909139794-e4f36d1838f8",
    detalles: "photo-1764731080428-0d8141ff1f7e",
    cierre: "photo-1739312023925-19eca8ca00aa",
    galeria: [
      "photo-1738956952892-7553e0327906",
      "photo-1748628727234-90a141445150",
      "photo-1732147124876-669f11fecd14",
      "photo-1726855500757-658894d298eb",
    ],
  },

  // Sin link personal, ¿cuántos acompañantes puede poner alguien?
  maxAcompanantesGeneral: 3,

  // Dirección de tu Google Sheets (termina en /exec). Ver CONECTAR-GOOGLE-SHEETS.md
  // Vacío = demo: las respuestas se guardan solo en el navegador de quien confirma.
  // "/__prueba-sheets" = hoja de prueba del servidor local (contraseña "prueba").
  rsvpEndpoint: "",

  // ----------------------------------------------------------
  //  INVITADOS · su link: .../valentina-y-sebastian/?i=CODIGO
  // ----------------------------------------------------------
  invitados: [
    { codigo: "v7k2", nombre: "Familia Pérez",  lugares: 4, telefono: "" },
    { codigo: "r4m9", nombre: "Tía Rosa",       lugares: 1, telefono: "" },
    { codigo: "j3q8", nombre: "Juan y Laura",   lugares: 2, telefono: "" },
    { codigo: "d5w1", nombre: "Daniela Ortiz",  lugares: 2, telefono: "" },
  ],
};
