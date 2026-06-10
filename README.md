# Proyecto Python con museo web

Proyecto base en Python. Incluye una experiencia web premium llamada **The Frontier Arsenal**, servida con Flask y construida sin Node.js.

## Activar entorno virtual

```bash
source .venv/bin/activate
```

## Instalar dependencias

```bash
python -m pip install -r requirements.txt
```

## Configurar variables

```bash
cp .env.example .env
```

Luego completa `.env` con tus tokens reales.

## Ejecutar

```bash
python src/main.py status
```

## Ejecutar The Frontier Arsenal

```bash
python src/main.py web --port 8000
```

Luego abre:

```bash
http://127.0.0.1:8000
```

La web usa solo Python para servir la página:

- `Flask`: servidor web local y rutas.
- HTML templates: estructura de la interfaz.
- CSS propio: diseño premium responsive.
- JavaScript vanilla: filtros, buscador, galería, comparador, mapa y modo museo.
- JSON local: datos históricos de armas, personajes, eventos y ubicaciones.

## Dependencias iniciales

- `httpx`: peticiones HTTP a APIs oficiales.
- `python-dotenv`: carga segura de variables desde `.env`.
- `schedule`: tareas programadas simples.
- `typer`: comandos por terminal.
- `rich`: salida legible en consola.
- `flask`: servidor web para la página interactiva.
