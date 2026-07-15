import uvicorn
from fastapi import FastAPI

from app.core.config import settings

app = FastAPI(title="CivicResolve AI Service")


@app.get("/health")
def health():
    return {"status": "ok"}


if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=settings.PORT, reload=True)