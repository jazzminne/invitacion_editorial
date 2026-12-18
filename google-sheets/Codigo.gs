/**
 * CONFIRMACIONES DE INVITACIONES → GOOGLE SHEETS
 *
 * Una sola hoja sirve para TODOS tus eventos (columna "evento").
 * Se pega en: Hoja de cálculo → Extensiones → Apps Script.
 * Instrucciones completas en CONECTAR-GOOGLE-SHEETS.md
 */

const HOJA_RESPUESTAS = "Confirmaciones";
const HOJA_PANELES = "Paneles";
const COLUMNAS = ["id", "evento", "codigo", "nombre", "asiste", "personas", "acompanantes", "restricciones", "actualizado"];

/** Ejecútala una vez a mano para crear las pestañas y dar permisos. */
function preparar() {
  hojaRespuestas_();
  const p = hojaPaneles_();
  if (p.getLastRow() < 2) p.appendRow(["valentina-y-sebastian", "cambia-esta-clave"]);
}

/** Todo llega por POST (así nada sensible viaja en la dirección). */
function doPost(e) {
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (d.accion === "panel") return panel_(d);
    return guardar_(d);
  } catch (err) {
    return json_({ ok: false, error: "servidor" });
  }
}

/** Abrir la URL en el navegador solo confirma que está funcionando. */
function doGet() {
  return json_({ ok: true, servicio: "confirmaciones" });
}

// ---------------------------------------------------------------

function guardar_(d) {
  const evento = texto_(d.evento, 60);
  if (!evento || !claveDe_(evento)) return json_({ ok: false, error: "evento" });

  const codigo = texto_(d.codigo, 20);
  const libreId = texto_(d.libreId, 40);
  if (!codigo && !libreId) return json_({ ok: false, error: "id" });
  const id = codigo ? `${evento}:${codigo}` : `${evento}:libre:${libreId}`;

  const va = d.va === "si" || d.va === "no" ? d.va : "";
  if (!va) return json_({ ok: false, error: "asiste" });
  const nombre = texto_(d.nombre, 80);
  if (nombre.length < 2) return json_({ ok: false, error: "nombre" });
  const acomp = va === "si" ? Math.max(0, Math.min(20, parseInt(d.acompanantes, 10) || 0)) : 0;

  const fila = [
    id, evento, codigo, celda_(nombre), va,
    va === "si" ? 1 + acomp : 0, acomp,
    va === "si" ? celda_(texto_(d.restricciones, 160)) : "",
    new Date(),
  ];

  const candado = LockService.getScriptLock();
  candado.waitLock(10000);
  try {
    const hoja = hojaRespuestas_();
    const filas = Math.max(hoja.getLastRow() - 1, 0);
    const ids = filas ? hoja.getRange(2, 1, filas, 1).getValues().map((r) => r[0]) : [];
    const i = ids.indexOf(id);
    if (i > -1) hoja.getRange(i + 2, 1, 1, fila.length).setValues([fila]); // cambió su respuesta
    else hoja.appendRow(fila);
  } finally {
    candado.releaseLock();
  }
  return json_({ ok: true });
}

function panel_(d) {
  const evento = texto_(d.evento, 60);
  const clave = claveDe_(evento);
  if (!clave || String(d.clave || "") !== clave) return json_({ ok: false, error: "clave" });

  const hoja = hojaRespuestas_();
  const filas = Math.max(hoja.getLastRow() - 1, 0);
  const datos = filas ? hoja.getRange(2, 1, filas, COLUMNAS.length).getValues() : [];
  const respuestas = datos
    .filter((r) => r[1] === evento)
    .map((r) => ({
      codigo: String(r[2] || ""),
      nombre: String(r[3]).replace(/^'/, ""),
      va: r[4],
      cuantos: Number(r[5]) || 0,
      acompanantes: Number(r[6]) || 0,
      restricciones: String(r[7] || "").replace(/^'/, ""),
      fecha: r[8] instanceof Date ? r[8].toISOString() : String(r[8]),
    }));
  return json_({ ok: true, respuestas });
}

// ---------------------------------------------------------------

function hojaRespuestas_() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let h = libro.getSheetByName(HOJA_RESPUESTAS);
  if (!h) {
    h = libro.insertSheet(HOJA_RESPUESTAS);
    h.appendRow(COLUMNAS);
    h.setFrozenRows(1);
    h.getRange(1, 1, 1, COLUMNAS.length).setFontWeight("bold");
  }
  return h;
}

function hojaPaneles_() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let h = libro.getSheetByName(HOJA_PANELES);
  if (!h) {
    h = libro.insertSheet(HOJA_PANELES);
    h.appendRow(["evento", "clave del panel"]);
    h.setFrozenRows(1);
    h.getRange(1, 1, 1, 2).setFontWeight("bold");
  }
  return h;
}

/** La clave del panel de un evento; si el evento no está en "Paneles", no existe. */
function claveDe_(evento) {
  if (!evento) return "";
  const h = hojaPaneles_();
  const filas = Math.max(h.getLastRow() - 1, 0);
  if (!filas) return "";
  const fila = h.getRange(2, 1, filas, 2).getValues().find((r) => String(r[0]).trim() === evento);
  return fila ? String(fila[1]).trim() : "";
}

function texto_(v, max) {
  return String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, max);
}

/** Evita que un texto como "=ALGO()" se convierta en fórmula dentro de la hoja. */
function celda_(v) {
  return /^[=+\-@]/.test(v) ? `'${v}` : v;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
