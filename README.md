# Invitaciones digitales

Invitaciones de boda (y otros eventos) en HTML, CSS y JavaScript, sin dependencias de compilación.
Cada invitado recibe **su propio link**, con su nombre y los lugares que tiene reservados, y puede confirmar su asistencia.

## Demos

| Evento | Estilo | Carpeta |
|---|---|---|
| Valentina & Sebastián | Luxury Editorial: apertura cinematográfica, animaciones con GSAP, galería con visor | [`sitio/valentina-y-sebastian`](sitio/valentina-y-sebastian) |
| Ana & Luis | Clásica: sobre de entrada, botánica | [`sitio/ana-y-luis`](sitio/ana-y-luis) |

Cada evento tiene:

- `index.html`: la invitación. Link personal: `.../valentina-y-sebastian/?i=CODIGO`
- `panel.html`: panel de los novios, con totales, confirmaciones y botón para mandar cada link por WhatsApp.
- `evento.js`: **lo único que se cambia en cada venta**: nombres, fecha, lugar, textos, fotos e invitados.

## Verlo en tu computadora

```bash
node servidor-local.mjs
```

Abre <http://localhost:4321>. Links de prueba:

- Invitación de la Familia Pérez: <http://localhost:4321/valentina-y-sebastian/?i=v7k2>
- Panel: <http://localhost:4321/valentina-y-sebastian/panel.html>

## Publicar

Sube **solo la carpeta `sitio/`** a Cloudflare Pages o Netlify. No necesita compilarse.
Con dominio propio, los links quedan como `tudominio.com/valentina-y-sebastian/?i=CODIGO`.

## Confirmaciones

Mientras no se conecte una base de datos, la invitación funciona en **modo demo**:
cada confirmación se guarda solo en el navegador de quien confirma.

Hay dos conexiones preparadas:

- **Supabase** ([`supabase/`](supabase)): tablas, seguridad y funciones. El esquema está listo y probado,
  pero la invitación y el panel **todavía no lo usan**.
- **Google Sheets** ([`google-sheets/`](google-sheets), guía en [`CONECTAR-GOOGLE-SHEETS.md`](CONECTAR-GOOGLE-SHEETS.md)):
  funciona con la invitación Luxury Editorial al poner la URL en `rsvpEndpoint` de `evento.js`.

## Fotos

Las de las demos son de [Unsplash](https://unsplash.com) (licencia libre). Las de la sesión casual son de
[@micahandsammiechaffin](https://unsplash.com/@micahandsammiechaffin). Para una clienta se reemplazan en `evento.js`.
