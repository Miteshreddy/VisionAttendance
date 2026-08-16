"""WSGI entry point for production."""

import os
from dotenv import load_dotenv

load_dotenv()

from main import create_app

app = create_app()

if __name__ == '__main__':
    app.run()
