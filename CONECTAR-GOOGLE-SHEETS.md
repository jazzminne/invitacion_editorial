# Conectar las confirmaciones a Google Sheets

Se hace **una sola vez**. La misma hoja sirve para todos tus eventos:
cada confirmación trae el nombre del evento en la columna `evento`.

Tiempo: unos 10 minutos.

---

## 1. Crea la hoja

1. Entra a [sheets.google.com](https://sheets.google.com) con tu cuenta de Google.
2. Crea una hoja en blanco y ponle nombre, por ejemplo **Confirmaciones invitaciones**.

## 2. Pega el script

1. En la hoja ve a **Extensiones → Apps Script**.
2. Borra lo que aparece en el editor (`function myFunction() {}`).
3. Abre el archivo [`google-sheets/Codigo.gs`](google-sheets/Codigo.gs), copia **todo** su contenido y pégalo.
4. Guarda con el ícono del disco (o `Ctrl + S`).

## 3. Prepara las pestañas y da permisos

1. Arriba, en la lista de funciones, elige **`preparar`** y presiona **Ejecutar**.
2. Google te pedirá permisos:
   - **Revisar permisos** → elige tu cuenta.
   - Te dirá *"Google no ha verificado esta app"*: es normal, porque el script es tuyo.
     Haz clic en **Configuración avanzada** → **Ir a (nombre del proyecto)** → **Permitir**.
3. Regresa a tu hoja: ahora tiene dos pestañas nuevas.
   - **Confirmaciones**: aquí van llegando las respuestas.
   - **Paneles**: un renglón por evento con la contraseña de su panel.

## 4. Pon la contraseña del panel

En la pestaña **Paneles**, en el renglón de `valentina-y-sebastian`, cambia
`cambia-esta-clave` por la contraseña que les darás a los novios.

> Para cada evento nuevo agregas un renglón: el nombre de la carpeta del evento y su contraseña.
> **Si un evento no está en "Paneles", la hoja rechaza sus confirmaciones.**

## 5. Publica el script

1. En Apps Script: **Implementar → Nueva implementación**.
2. En el engrane ⚙️ de "Seleccionar tipo", elige **Aplicación web**.
3. Llena así:
   - **Ejecutar como:** Yo
   - **Quién tiene acceso:** Cualquier persona
4. **Implementar** y copia la **URL de la aplicación web** (termina en `/exec`).

Para comprobar que funciona, abre esa URL en tu navegador: debe decir `{"ok":true,"servicio":"confirmaciones"}`.

## 6. Conecta la invitación

En `sitio/valentina-y-sebastian/evento.js` pega la URL:

```js
rsvpEndpoint: "https://script.google.com/macros/s/XXXXXXXX/exec",
```

Vuelve a subir la carpeta `sitio` a Cloudflare Pages y listo:

- Cada confirmación aparece en la pestaña **Confirmaciones**.
- Si un invitado cambia su respuesta, **se actualiza su mismo renglón** (no se duplica).
- El **panel** (`.../valentina-y-sebastian/panel.html`) pide la contraseña y lee la hoja.
  Tiene un botón **Actualizar** para ver las respuestas nuevas.

---

## Para cada evento nuevo

1. Copia la carpeta del evento y cambia su `evento.js` (pon la misma `rsvpEndpoint`).
2. En la pestaña **Paneles** agrega un renglón con el nombre de la carpeta y su contraseña.

## Si cambias el script más adelante

**Implementar → Gestionar implementaciones →** lápiz ✏️ **→ Versión: Nueva versión → Implementar.**
Así la URL sigue siendo la misma y no tienes que cambiar nada en las invitaciones.

## Bueno saber

- **La hoja es tuya:** solo tú la ves en Google Drive. Puedes compartir la pestaña con la novia si quiere,
  o mandarle el link del panel con su contraseña.
- **Probar sin Google:** con el servidor local, pon `rsvpEndpoint: "/__prueba-sheets"`.
  Usa el mismo script con una hoja en memoria (contraseña del panel: `prueba`; se borra al reiniciar).
- **Pendiente:** la lista de invitados todavía va dentro de `evento.js`, así que alguien con conocimientos
  podría verla. El siguiente paso sería pasarla también a la hoja.
