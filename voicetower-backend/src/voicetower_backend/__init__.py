import uvicorn


def main() -> None:
    uvicorn.run("voicetower_backend.main:app", host="0.0.0.0", port=8000, reload=False)
