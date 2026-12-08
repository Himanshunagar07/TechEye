import io, os, secrets, hashlib
from datetime import datetime
import cv2, numpy as np
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Header
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from ultralytics import YOLO
from sqlalchemy import (create_engine, MetaData, Table, Column, Integer, String, Text,
                        DateTime, Boolean, select, insert, update)

BASE = os.path.dirname(os.path.abspath(__file__))
# Default SQLite = zero setup. For PostgreSQL: set DATABASE_URL=postgresql://user:pass@localhost/drishti
eng = create_engine(os.getenv("DATABASE_URL", "sqlite:///" + os.path.join(BASE, "drishti.db")))
md = MetaData()
users = Table("users", md, Column("id", Integer, primary_key=True), Column("name", String(80)),
    Column("email", String(120), unique=True), Column("password_hash", String(200)),
    Column("token", String(64), index=True), Column("language", String(5), default="en"),
    Column("save_history", Boolean, default=False), Column("created_at", DateTime, default=datetime.utcnow))
hist = Table("detection_history", md, Column("id", Integer, primary_key=True), Column("user_id", Integer),
    Column("feature", String(20)), Column("summary", Text), Column("ts", DateTime, default=datetime.utcnow))
md.create_all(eng)

det = YOLO("yolov8n.pt")  # downloads once (needs internet first run)
cp = os.path.join(BASE, "models", "currency.pt")
cur = YOLO(cp) if os.path.exists(cp) else None
_ocr = None
app = FastAPI(title="Drishti AI")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

def get_ocr():
    global _ocr
    if _ocr is None:
        from rapidocr_onnxruntime import RapidOCR
        _ocr = RapidOCR()
    return _ocr

def load(b): return np.array(Image.open(io.BytesIO(b)).convert("RGB"))

def quality(img):
    g = cv2.cvtColor(img, cv2.COLOR_RGB2GRAY)
    return {"dark": bool(g.mean() < 45), "blurry": bool(cv2.Laplacian(g, cv2.CV_64F).var() < 40)}

def run(model, img, conf):
    r = model.predict(img[:, :, ::-1], conf=conf, imgsz=480, verbose=False)[0]
    h, w = img.shape[:2]; out = []
    for b in r.boxes:
        x1, y1, x2, y2 = b.xyxy[0].tolist(); cx = (x1 + x2) / 2 / w; hf = (y2 - y1) / h
        out.append({"label": r.names[int(b.cls)], "conf": round(float(b.conf), 2),
                    "dir": "left" if cx < .33 else "right" if cx > .66 else "ahead",
                    # approximate only: RGB camera cannot measure real distance
                    "near": "very" if hf > .6 else "close" if hf > .35 else "far"})
    return out

def hp(p, s=None):
    s = s or secrets.token_hex(8)
    return s + "$" + hashlib.pbkdf2_hmac("sha256", p.encode(), s.encode(), 100000).hex()

def me(auth):
    if not auth: return None
    with eng.connect() as c:
        return c.execute(select(users).where(users.c.token == auth.replace("Bearer ", ""))).mappings().first()

def pub(u): return {"token": u["token"], "name": u["name"], "language": u["language"], "save_history": u["save_history"]}

@app.post("/api/detect")
async def detect(image: UploadFile = File(...), conf: float = 0.4):
    img = load(await image.read())
    return {"objects": run(det, img, conf), **quality(img)}

@app.post("/api/currency")
async def currency(image: UploadFile = File(...)):
    if cur is None: return {"model": False, "notes": []}
    img = load(await image.read())
    n = sorted(run(cur, img, 0.5), key=lambda o: -o["conf"])
    return {"model": True, "notes": n[:1], **quality(img)}

@app.post("/api/ocr")
async def ocr(image: UploadFile = File(...)):
    img = load(await image.read())
    res, _ = get_ocr()(img)
    lines = [r[1] for r in (res or []) if float(r[2]) > .5]
    return {"text": ". ".join(lines), **quality(img)}

@app.post("/api/register")
def register(name: str = Form(...), email: str = Form(...), password: str = Form(...)):
    if len(password) < 6: raise HTTPException(400, "Password too short")
    t = secrets.token_hex(24)
    try:
        with eng.begin() as c:
            c.execute(insert(users).values(name=name, email=email.lower(), password_hash=hp(password), token=t,
                                           language="en", save_history=False, created_at=datetime.utcnow()))
    except Exception: raise HTTPException(409, "Email already used")
    return {"token": t, "name": name, "language": "en", "save_history": False}

@app.post("/api/login")
def login(email: str = Form(...), password: str = Form(...)):
    with eng.begin() as c:
        u = c.execute(select(users).where(users.c.email == email.lower())).mappings().first()
        if not u or hp(password, u["password_hash"].split("$")[0]) != u["password_hash"]:
            raise HTTPException(401, "Wrong email or password")
        t = secrets.token_hex(24); c.execute(update(users).where(users.c.id == u["id"]).values(token=t))
    return {**pub(u), "token": t}

@app.post("/api/settings")
def settings(language: str = Form(...), save_history: bool = Form(False), authorization: str = Header(None)):
    u = me(authorization)
    if not u: raise HTTPException(401, "Login required")
    with eng.begin() as c: c.execute(update(users).where(users.c.id == u["id"]).values(language=language, save_history=save_history))
    return {"ok": True}

@app.post("/api/history")
def add_hist(feature: str = Form(...), summary: str = Form(...), authorization: str = Header(None)):
    u = me(authorization)
    if u and u["save_history"]:
        with eng.begin() as c: c.execute(insert(hist).values(user_id=u["id"], feature=feature, summary=summary[:500], ts=datetime.utcnow()))
    return {"ok": True}

@app.get("/api/history")
def get_hist(authorization: str = Header(None)):
    u = me(authorization)
    if not u: raise HTTPException(401, "Login required")
    with eng.connect() as c:
        rows = c.execute(select(hist).where(hist.c.user_id == u["id"]).order_by(hist.c.id.desc()).limit(20)).mappings().all()
    return [{"feature": r["feature"], "summary": r["summary"], "ts": r["ts"].isoformat()} for r in rows]

app.mount("/", StaticFiles(directory=os.path.join(BASE, "static"), html=True), name="static")
