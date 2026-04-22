const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();

// CONFIGURACIÓN
const config = require("./config.json")

const PUERTO = config.puerto || 3000;

const CARPETA_MENSAJES = config.buzon;
const CONTADOR = CARPETA_MENSAJES + "/contador.txt";

const MAX_ARCHIVOS = config.limites.MAX_ARCHIVOS;
const MAX_TAMAÑO_CARPETA = config.limites.MAX_TAMAÑO_CARPETA * 1024;
const MAX_TAMAÑO_MENSAJE = config.limites.MAX_TAMAÑO_MENSAJE * 1024;


app.use(express.urlencoded({ extended: false }));

// ----------------------
// INICIALIZACIÓN
// ----------------------

// crear carpeta si no existe
if (!fs.existsSync(CARPETA_MENSAJES)) {
    fs.mkdirSync(CARPETA_MENSAJES);
}

// crear contador si no existe
if (!fs.existsSync(CONTADOR)) {
    fs.writeFileSync(CONTADOR, "0", "utf8");
}

// ----------------------
// FUNCIONES AUXILIARES
// ----------------------

function obtenerTamañoCarpeta() {
    const archivos = fs.readdirSync(CARPETA_MENSAJES);
    let total = 0;

    for (const file of archivos) {
        const filePath = path.join(CARPETA_MENSAJES, file);
        const stats = fs.statSync(filePath);
        total += stats.size;
    }

    return total;
}

function obtenerSiguienteID() {
    const actual = parseInt(fs.readFileSync(CONTADOR, "utf8"), 10) || 0;
    const siguiente = actual + 1;
    fs.writeFileSync(CONTADOR, String(siguiente), "utf8");

    return siguiente;
}

// ----------------------
// RUTAS
// ----------------------

app.get("/", (req, res) => {
    res.send(`
        <html>
            <body>
                <h1>Buzón anónimo</h1>
                <form method="POST" action="/submit">
                    <textarea name="mensaje" required></textarea><br>
                    <button type="submit">Enviar</button>
                </form>
            </body>
        </html>
    `);
});

app.post("/submit", (req, res) => {
    const mensaje = req.body.mensaje;

    // validar existencia
    if (!mensaje) {
        return res.status(400).send("Mensaje vacío");
    }

    // validar tamaño mensaje
    const tamañoMensaje = Buffer.byteLength(mensaje, "utf8");
    if (tamañoMensaje > MAX_TAMAÑO_MENSAJE) {
        return res.status(400).send("Mensaje demasiado largo");
    }

    // validar número de archivos
    const id = obtenerSiguienteID();
    if (id > MAX_ARCHIVOS) {
        return res.status(400).send("Límite de mensajes alcanzado");
    }

    // validar tamaño total de carpeta
    const totalSize = obtenerTamañoCarpeta();
    if (totalSize >= MAX_TAMAÑO_CARPETA) {
        return res.status(400).send("Buzón lleno");
    }

    try {
        const nombre = `${id}.txt`;
        const ruta = path.join(CARPETA_MENSAJES, nombre);

        fs.writeFileSync(ruta, mensaje + "\n", "utf8");

        res.send(`
            <html>
                <body>
                    <h2>Mensaje enviado correctamente</h2>
                    <a href="/">Volver</a>
                </body>
            </html>
        `);
    } catch (err) {
        console.error(err);
        res.status(500).send("Error interno");
    }
});

app.listen(PUERTO, () => {
    console.log(`Servidor abierto en el puerto ${PUERTO}`);
});
