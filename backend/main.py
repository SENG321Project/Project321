from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.database import Base, engine

Base.metadata.create_all(bind=engine)

app = FastAPI(title="CampusEvent API", version="3.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "CampusEvent MVP API is running", "version": "3.0.0"}


@app.get("/health")
def health_check():
    return {"status": "ok"}
