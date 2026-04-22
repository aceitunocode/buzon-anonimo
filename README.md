# Buzón anónimo
Recibe mensajes anónimos y los almacena como archivos `.txt`.

# Instalación
Prerrequisitos:
- NodeJS (Desarrollado en Node v24.13.0, puede funcionar en otras versiones)

```bash
git clone https://github.com/aceitunocode/buzon-anonimo.git
cd buzon-anonimo
npm install
```
# Configuración
Copie el archivo `plantilla-config.json` en `config.json` para empezar.

Opciones:
- `puerto`: El puerto en el que se va a exponer el buzón. `3000` por defecto.
- `limites`:
    - `MAX_ARCHIVOS`: Numero máximo de mensajes almacenados.
    - `MAX_TAMAÑO_CARPETA`: Tamaño máximo en KiB que puede alcanzar el buzon de mensajes.
    - `MAX_TAMAÑO_MENSAJE`: Tamaño máximo en KiB que puede tener un mensaje.
- `buzon`: Ruta a la carpeta donde se almacenan los mensajes.
