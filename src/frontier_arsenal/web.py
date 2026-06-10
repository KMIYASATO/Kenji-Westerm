import json
from pathlib import Path
from typing import Any

from flask import Flask, abort, jsonify, render_template, send_file


BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "arsenal.json"
CREATOR_IMAGE_PATH = BASE_DIR.parent.parent / "kenjiw.jpeg"


def load_arsenal() -> dict[str, Any]:
    with DATA_PATH.open(encoding="utf-8") as file:
        return json.load(file)


def create_app() -> Flask:
    app = Flask(
        __name__,
        template_folder=str(BASE_DIR / "templates"),
        static_folder=str(BASE_DIR / "static"),
    )

    @app.get("/")
    def index() -> str:
        return render_template("index.html", arsenal=load_arsenal())

    @app.get("/api/arsenal")
    def api_arsenal():
        return jsonify(load_arsenal())

    @app.get("/creator-image")
    def creator_image():
        if not CREATOR_IMAGE_PATH.exists():
            abort(404)
        return send_file(CREATOR_IMAGE_PATH)

    return app


def run_web(host: str = "127.0.0.1", port: int = 5000, debug: bool = True) -> None:
    create_app().run(host=host, port=port, debug=debug)
