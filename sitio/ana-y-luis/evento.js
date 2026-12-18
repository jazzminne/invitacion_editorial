// ============================================================
//  DATOS DEL EVENTO: en cada venta solo cambias este archivo
//  (y las fotos, si la plantilla lleva).
// ============================================================
window.EVENTO = {
  id: "ana-y-luis",              // igual que el nombre de la carpeta
  tipo: "Nos casamos",
  novios: ["Ana", "Luis"],
  // Fecha y hora con la zona horaria (Nayarit: -07:00, CDMX/Jalisco: -06:00)
  inicio: "2027-04-17T17:00:00-07:00",
  fin: "2027-04-18T02:00:00-07:00",
  fechaTexto: "Sábado 17 de abril de 2027",
  confirmarAntesDe: "15 de marzo",

  frase: "Hay momentos en la vida que son especiales por sí solos, pero compartirlos con las personas que más queremos los hace inolvidables.",

  padres: {
    novia: ["María Elena Ramírez", "Jorge Castillo"],
    novio: ["Patricia Núñez", "Roberto Medina"],
  },
  padrinos: ["Sofía y Alejandro Torres"],

  lugares: [
    {
      titulo: "Ceremonia religiosa",
      hora: "5:00 PM",
      nombre: "Parroquia de San Miguel",
      direccion: "Calle Hidalgo 120, Centro, Tepic, Nay.",
      mapa: "Parroquia de San Miguel, Tepic, Nayarit",
    },
    {
      titulo: "Recepción",
      hora: "7:30 PM",
      nombre: "Jardín Los Olivos",
      direccion: "Carretera a Jalisco km 4, Tepic, Nay.",
      mapa: "Jardín Los Olivos, Tepic, Nayarit",
    },
  ],

  itinerario: [
    { hora: "5:00 PM", que: "Ceremonia" },
    { hora: "7:30 PM", que: "Cóctel de bienvenida" },
    { hora: "8:30 PM", que: "Cena" },
    { hora: "9:30 PM", que: "Primer baile" },
    { hora: "10:00 PM", que: "¡A bailar!" },
  ],

  vestimenta: { codigo: "Formal", nota: "Les pedimos de favor reservar el color blanco para la novia." },

  regalos: [
    { titulo: "Mesa de regalos", detalle: "Liverpool · Evento 50123456", link: "" },
    { titulo: "Lluvia de sobres", detalle: "Habrá una caja para sobres el día del evento." },
  ],

  ninos: "Amamos a sus pequeños, pero este evento será solo para adultos.",

  // ----------------------------------------------------------
  //  INVITADOS: un renglón por familia o persona.
  //  El código va al final de su link: .../ana-y-luis/?i=k7p2
  //  En la versión real esto vive en una base de datos (no en la página).
  // ----------------------------------------------------------
  invitados: [
    { codigo: "k7p2", nombre: "Familia Pérez",   lugares: 4, telefono: "" },
    { codigo: "m9x4", nombre: "Tía Rosa",        lugares: 1, telefono: "" },
    { codigo: "q3z8", nombre: "Juan y Laura",    lugares: 2, telefono: "" },
    { codigo: "t5w1", nombre: "Daniela Ortiz",   lugares: 2, telefono: "" },
  ],
};
