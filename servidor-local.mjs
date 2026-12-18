// Servidor solo para probar en tu compu. No se sube: lo que se publica es la carpeta "sitio".
// Se porta como Cloudflare Pages: /valentina-y-sebastian -> /valentina-y-sebastian/ (conservando ?i=...).
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(fileURLToPath(new URL(".", import.meta.url)), "sitio");
const puerto = Number(process.env.PORT) || 4321;
const tipos = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".mp3": "audio/mpeg",
};

// ---- Hoja de Google de prueba (solo local) ----
// POST /__prueba-sheets ejecuta google-sheets/Codigo.gs con una hoja en memoria,
// para probar la invitación y el panel sin una cuenta de Google.
// Contraseña del panel de prueba: "prueba".
import vm from "node:vm";
const scriptGs = join(fileURLToPath(new URL(".", import.meta.url)), "google-sheets", "Codigo.gs");
const hojasPrueba = {};
function hojaFalsa() {
  const filas = [];
  return {
    filas,
    appendRow: (r) => filas.push([...r]),
    getLastRow: () => filas.length,
    setFrozenRows() {},
    getRange: (f, c, nf, nc) => ({
      setFontWeight() { return this; },
      getValues: () => filas.slice(f - 1, f - 1 + nf).map((r) => { const x = r.slice(c - 1, c - 1 + nc); while (x.length < nc) x.push(""); return x; }),
      setValues: (vals) => vals.forEach((v, i) => { filas[f - 1 + i] = [...v]; }),
    }),
  };
}
async function pruebaSheets(cuerpo) {
  const ctx = vm.createContext({
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: (n) => hojasPrueba[n] || null, insertSheet: (n) => (hojasPrueba[n] = hojaFalsa()) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: (t) => ({ setMimeType() { return this; }, t }) },
  });
  vm.runInContext(await readFile(scriptGs, "utf8"), ctx);
  if (!hojasPrueba.Paneles) {
    ctx.preparar();
    hojasPrueba.Paneles.filas[1][1] = "prueba";
  }
  return ctx.doPost({ postData: { contents: cuerpo } }).t;
}

createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/__prueba-sheets" && req.method === "POST") {
    let cuerpo = "";
    for await (const parte of req) cuerpo += parte;
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" }).end(await pruebaSheets(cuerpo));
    return;
  }
  const ruta = normalize(decodeURIComponent(url.pathname)).replace(/^([\\/])+/, "");
  let archivo = join(raiz, ruta);
  if (!archivo.startsWith(raiz)) { res.writeHead(403).end(); return; }
  try {
    const info = await stat(archivo);
    if (info.isDirectory()) {
      if (!url.pathname.endsWith("/")) {
        res.writeHead(308, { Location: url.pathname + "/" + url.search }).end();
        return;
      }
      archivo = join(archivo, "index.html");
    }
    const datos = await readFile(archivo);
    res.writeHead(200, { "Content-Type": tipos[extname(archivo)] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(datos);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("No encontrado");
  }
}).listen(puerto, () => console.log(`Invitaciones en http://localhost:${puerto}`));
