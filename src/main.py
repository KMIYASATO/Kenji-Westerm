import os
from pathlib import Path

import typer
from dotenv import load_dotenv
from rich.console import Console

from frontier_arsenal.web import run_web


app = typer.Typer(help="Herramientas para automatizar contenido en redes sociales.")
console = Console()


@app.callback()
def main() -> None:
    """Automatizacion de contenido para redes sociales."""


@app.command()
def status() -> None:
    """Verifica que el proyecto base este listo."""
    load_dotenv()

    content_dir = Path(os.getenv("CONTENT_DIR", "content"))
    content_dir.mkdir(exist_ok=True)

    console.print("[green]Proyecto listo para empezar.[/green]")
    console.print(f"Carpeta de contenido: [bold]{content_dir.resolve()}[/bold]")
    console.print("Configura tus tokens en .env antes de publicar contenido real.")


@app.command()
def web(host: str = "127.0.0.1", port: int = 5000, debug: bool = True) -> None:
    """Ejecuta el museo web The Frontier Arsenal usando solo Python."""
    console.print("[bold antique_white1]Iniciando The Frontier Arsenal...[/bold antique_white1]")
    console.print(f"Abre: [bold]http://{host}:{port}[/bold]")
    run_web(host=host, port=port, debug=debug)


if __name__ == "__main__":
    app()
