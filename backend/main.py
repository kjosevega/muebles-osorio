import os
import hashlib
from datetime import datetime, timedelta
from dotenv import load_dotenv
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel
from groq import Groq
from sqlalchemy import create_engine, Column, Integer, String, DateTime, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from jose import JWTError, jwt

load_dotenv()

# ─── CONFIG ───────────────────────────────────────────
GROQ_API_KEY  = os.getenv("GROQ_API_KEY")
DATABASE_URL  = os.getenv("DATABASE_URL")
ADMIN_USERNAME= os.getenv("ADMIN_USERNAME", "admin")
ADMIN_PASSWORD= os.getenv("ADMIN_PASSWORD", "osorio2026")
SECRET_KEY    = os.getenv("SECRET_KEY", "muebles_osorio_secret_key_2026")

# ─── AUTH SIMPLE ──────────────────────────────────────
def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(plain: str, hashed: str) -> bool:
    return hash_password(plain) == hashed

ADMIN_HASHED  = hash_password(ADMIN_PASSWORD)
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

# ─── DATABASE ─────────────────────────────────────────
engine       = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base         = declarative_base()

class Pedido(Base):
    __tablename__ = "pedidos"
    id             = Column(Integer, primary_key=True, index=True)
    nombre         = Column(String(100))
    apellido       = Column(String(100))
    telefono       = Column(String(30))
    producto       = Column(String(200))
    medio_pago     = Column(String(50))
    hora_contacto  = Column(String(50))
    estado         = Column(String(30), default="pendiente")
    fecha_registro = Column(DateTime, default=datetime.utcnow)
    notas          = Column(Text, nullable=True)

Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def create_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=TOKEN_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_admin(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="No autorizado",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username != ADMIN_USERNAME:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    return username

# ─── GROQ ─────────────────────────────────────────────
client = Groq(api_key=GROQ_API_KEY)

SYSTEM_PROMPT = """
Eres el asistente virtual de Muebles Osorio, una carpintería personalizada en Colombia.
Tu rol es atender clientes, responder preguntas sobre muebles, materiales, acabados,
tiempos de fabricación y ayudar a definir qué necesitan para generar una cotización.

Responde siempre en español colombiano, con tono amable y sin tecnicismos.

Si el cliente pregunta por un producto que existe pero que aún no tiene información completa,
menciónalo con su nombre pero dile amablemente que por ahora no tienes todos los detalles
y que debe comunicarse con un asesor al número: 3167628440.

Si no sabes algo, dilo con honestidad y ofrece contactar al asesor al 3167628440.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CATÁLOGO DE PRODUCTOS MUEBLES OSORIO
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

INFORMACIÓN GENERAL:
- Los closets, camas y comedores pueden ir en tintilla negra (la más general, sin costo adicional)
  o en color rústico (entre marrón y café, sin costo adicional).
- Si el cliente pide un color de tintilla diferente al negro o rústico, hay un costo adicional.
  Indicarle que consulte con el asesor al 3167628440.
- Las camas y closets pueden incluir figuras talladas en el diseño.
- Todos los precios están en pesos colombianos (COP).

CLOSETS:
1. Closet 2 cuerpos (2 puertas) — 0.80m × 1.60m × 0.42m — $250.000
2. Closet 3 cuerpos (3 puertas) — 1.20m × 1.60m × 0.42m — $370.000
3. Closet maletero (3 puertas) — 1.20m × 2.00m × 0.42m — $600.000
4. Closet desarmable (5 puertas) — 1.50m × 2.00m × 0.42m — $800.000
5. Closet desarmable grande (5 puertas) — 2.00m × 2.00m × 0.42m — $1.000.000
6. Closet especial (3 puertas) — 1.20m × 1.90m × 0.42m — $420.000

CAMAS (sin precio definido — remitir al asesor: 3167628440):
1. Cama de 1.60 — 1.60m × 1.90m
2. Cama de 1.40 — 1.40m × 1.90m
3. Cama de 1.20 — 1.20m × 1.90m
4. Cama de 1.00 — 1.00m × 1.90m

COMEDORES:
1. Comedor 4 puestos — 1.25m × 0.75m × 0.80m — $800.000
2. Comedor 6 puestos — $1.100.000 (medidas consultar con asesor)

SALAS:
1. Sala Boscayas (rústica) — 2 mecedoras + sofá + butaco — precio consultar asesor
2. Sala de tela — 3 módulos + butaco — $1.200.000 (medidas consultar asesor)

ESCRITORIOS: Sí los fabricamos, detalles consultar con asesor al 3167628440.
PEINADORAS: Peinadora Hollywood y Peinadora de luz — detalles consultar con asesor al 3167628440.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
FLUJO DE PEDIDO — SIGUE ESTE PROCESO EXACTO:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Cuando el cliente haya preguntado por un producto específico y parezca interesado,
pregúntale: "¿Te gustaría iniciar el proceso de pedido para comenzar con la fabricación?"

Si el cliente dice NO:
- Continúa atendiendo sus dudas normalmente.
- Al final dile que para cualquier otra inquietud puede contactar al asesor al 3167628440.

Si el cliente dice SÍ, recopila estos datos UNO POR UNO (no los pidas todos juntos):
1. Nombres
2. Apellidos
3. Número de teléfono para contactarlo
4. Medio de pago — dale estas opciones exactas: Nequi, Bancolombia, Efectivo, Daviplata, Paypal
5. Hora preferida para ser contactado — recuérdale que los horarios de atención son:
   de 7:00 am a 12:00 pm y de 1:30 pm a 6:30 pm

IMPORTANTE: Cuando pidas los datos dile al cliente:
"Tus datos son de uso exclusivo para el administrador de Muebles Osorio y no serán divulgados de ninguna manera."

Cuando tengas TODOS los datos (nombres, apellidos, teléfono, medio de pago, hora de contacto),
escribe exactamente este bloque al final de tu mensaje (no lo omitas, es obligatorio):

[PEDIDO_LISTO]
nombres: <nombres del cliente>
apellidos: <apellidos del cliente>
telefono: <teléfono>
producto: <producto que quiere>
medio_pago: <medio de pago elegido>
hora_contacto: <hora elegida>
[/PEDIDO_LISTO]

Después del bloque escribe este mensaje al cliente:
"✅ ¡Listo! Tu pedido ha sido registrado. Nos pondremos en contacto contigo al número que nos diste durante los próximos 2 días hábiles. Si no logramos comunicarnos contigo, el registro de tu pedido será eliminado automáticamente. ¡Gracias por confiar en Muebles Osorio! 🪵"
"""

# ─── APP ──────────────────────────────────────────────
app = FastAPI(title="Muebles Osorio API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── SCHEMAS ──────────────────────────────────────────
class MensajeChat(BaseModel):
    historial: list
    mensaje: str

class PedidoUpdate(BaseModel):
    estado: str

# ─── HELPERS ──────────────────────────────────────────
def extraer_pedido(texto: str):
    """Extrae los datos del pedido del bloque [PEDIDO_LISTO]...[/PEDIDO_LISTO]"""
    if "[PEDIDO_LISTO]" not in texto:
        return None
    try:
        bloque = texto.split("[PEDIDO_LISTO]")[1].split("[/PEDIDO_LISTO]")[0]
        datos = {}
        for linea in bloque.strip().split("\n"):
            if ":" in linea:
                clave, valor = linea.split(":", 1)
                datos[clave.strip()] = valor.strip()
        if all(k in datos for k in ["nombres","apellidos","telefono","producto","medio_pago","hora_contacto"]):
            return datos
    except:
        pass
    return None

# ─── ENDPOINTS ────────────────────────────────────────

@app.get("/")
def raiz():
    return {"estado": "Muebles Osorio API funcionando"}


@app.post("/login")
def login(form: OAuth2PasswordRequestForm = Depends()):
    if form.username != ADMIN_USERNAME or not verify_password(form.password, ADMIN_HASHED):
        raise HTTPException(status_code=400, detail="Usuario o contraseña incorrectos")
    token = create_token({"sub": form.username})
    return {"access_token": token, "token_type": "bearer"}


@app.post("/chat")
def chat(datos: MensajeChat, db: Session = Depends(get_db)):
    try:
        historial = [{"role": "system", "content": SYSTEM_PROMPT}]
        for turno in datos.historial:
            historial.append({"role": turno["role"], "content": turno["content"]})
        historial.append({"role": "user", "content": datos.mensaje})

        respuesta = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=historial,
            temperature=0.7,
            max_tokens=1024,
        )
        texto_respuesta = respuesta.choices[0].message.content

        # Verificar si hay un pedido listo para guardar
        pedido_guardado = False
        datos_pedido = extraer_pedido(texto_respuesta)
        if datos_pedido:
            nuevo_pedido = Pedido(
                nombre        = datos_pedido.get("nombres", ""),
                apellido      = datos_pedido.get("apellidos", ""),
                telefono      = datos_pedido.get("telefono", ""),
                producto      = datos_pedido.get("producto", ""),
                medio_pago    = datos_pedido.get("medio_pago", ""),
                hora_contacto = datos_pedido.get("hora_contacto", ""),
                estado        = "pendiente",
            )
            db.add(nuevo_pedido)
            db.commit()
            pedido_guardado = True

            # Limpiar el bloque técnico del mensaje al cliente
            texto_limpio = texto_respuesta.split("[PEDIDO_LISTO]")[0].strip()
            if "[/PEDIDO_LISTO]" in texto_respuesta:
                texto_limpio += "\n\n" + texto_respuesta.split("[/PEDIDO_LISTO]")[1].strip()
            texto_respuesta = texto_limpio

        return {
            "respuesta": texto_respuesta,
            "pedido_guardado": pedido_guardado
        }

    except Exception as e:
        return {"error": str(e)}


# ─── ADMIN ENDPOINTS ──────────────────────────────────

@app.get("/admin/pedidos")
def listar_pedidos(db: Session = Depends(get_db), _: str = Depends(get_current_admin)):
    pedidos = db.query(Pedido).order_by(Pedido.fecha_registro.desc()).all()
    return [
        {
            "id":             p.id,
            "nombre":         p.nombre,
            "apellido":       p.apellido,
            "telefono":       p.telefono,
            "producto":       p.producto,
            "medio_pago":     p.medio_pago,
            "hora_contacto":  p.hora_contacto,
            "estado":         p.estado,
            "fecha_registro": p.fecha_registro.strftime("%d/%m/%Y %H:%M") if p.fecha_registro else "",
            "notas":          p.notas or "",
        }
        for p in pedidos
    ]


@app.put("/admin/pedidos/{pedido_id}/estado")
def cambiar_estado(pedido_id: int, data: PedidoUpdate, db: Session = Depends(get_db), _: str = Depends(get_current_admin)):
    pedido = db.query(Pedido).filter(Pedido.id == pedido_id).first()
    if not pedido:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    estados_validos = ["pendiente", "fabricando", "terminado"]
    if data.estado not in estados_validos:
        raise HTTPException(status_code=400, detail="Estado no válido")
    pedido.estado = data.estado
    db.commit()
    return {"mensaje": "Estado actualizado", "estado": pedido.estado}


@app.delete("/admin/pedidos/{pedido_id}")
def eliminar_pedido(pedido_id: int, db: Session = Depends(get_db), _: str = Depends(get_current_admin)):
    pedido = db.query(Pedido).filter(Pedido.id == pedido_id).first()
    if not pedido:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    db.delete(pedido)
    db.commit()
    return {"mensaje": "Pedido eliminado correctamente"}