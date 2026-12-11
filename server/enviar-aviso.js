/* Envía una notificación de prueba a la sala «general» de un servidor WebSocket.
   Sirve para demostrar el tiempo real en la versión publicada, donde el panel
   de herramientas de desarrollo no aparece.

   Uso:
     node enviar-aviso.js                                  (ws://localhost:3001)
     node enviar-aviso.js wss://wayra.tsdfact.com:9090
     node enviar-aviso.js wss://wayra.tsdfact.com:9090 "Título" "Mensaje" */
const WebSocket = require("ws");

const url = process.argv[2] || "ws://localhost:3001";
const titulo = process.argv[3] || "Nueva fecha de React desde cero";
const mensaje = process.argv[4] || "Se abrió un nuevo horario los sábados por la mañana.";

const ws = new WebSocket(url);
const plazo = setTimeout(() => {
  console.error(`Sin respuesta de ${url} en 10 s.`);
  process.exit(1);
}, 10_000);

ws.on("open", () => {
  ws.send(JSON.stringify({ action: "join-room", room: "general" }));
  ws.send(
    JSON.stringify({
      action: "publish-notification",
      payload: {
        id: `demo-${Date.now()}`,
        title: titulo,
        message: mensaje,
        createdAt: new Date().toISOString(),
        type: "SCHEDULE_CHANGE",
      },
    }),
  );
});

ws.on("message", (bruto) => {
  const datos = JSON.parse(bruto.toString());
  if (datos.event === "server:error") {
    console.error("El servidor rechazó el aviso:", datos.payload.message);
    process.exitCode = 1;
    ws.close();
  }
  if (datos.event === "notification:new") {
    console.log(`Aviso enviado a la sala «general»: ${datos.payload.title}`);
    ws.close();
  }
});

ws.on("close", () => clearTimeout(plazo));
ws.on("error", (error) => {
  console.error(`No se pudo conectar con ${url}: ${error.message}`);
  process.exit(1);
});
