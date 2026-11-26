import csv
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import classi as cl
import funzioni as fn

app = FastAPI(title="EduTracker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FILE_INPUT = os.path.join(BASE_DIR, "studenti.csv")
FILE_OUTPUT = os.path.join(BASE_DIR, "studenti_elaborati.csv")


class NuovoEsameRequest(BaseModel):
    matricola: int
    nome: str
    cognome: str
    corso: str
    voto: float


def serializza_studente(st: cl.Studente, dettaglio: bool = False) -> dict:
    dati = {
        "matricola": st.matricola,
        "nome": st.nome,
        "cognome": st.cognome,
        "nome_completo": st.get_nome_completo(),
        "media_voti": round(st.media_voti(), 2),
        "numero_esami": len(st.libretto),
        "eccellente": st.media_voti() >= 27,
    }
    if dettaglio:
        dati["libretto"] = st.libretto
    return dati


@app.get("/api/studenti")
def get_studenti(solo_eccellenti: bool = False):
    anagrafica, _ = fn.carica_dati_file(FILE_INPUT)
    risultati = []
    for matricola in sorted(anagrafica.keys()):
        st = anagrafica[matricola]
        if solo_eccellenti and st.media_voti() < 27:
            continue
        risultati.append(serializza_studente(st))
    return risultati


@app.get("/api/studenti/{matricola}")
def get_studente_dettaglio(matricola: int):
    anagrafica, _ = fn.carica_dati_file(FILE_INPUT)
    if matricola not in anagrafica:
        raise HTTPException(status_code=404, detail=f"Matricola {matricola} non trovata.")
    return serializza_studente(anagrafica[matricola], dettaglio=True)


@app.get("/api/corsi")
def get_corsi():
    anagrafica, corsi_unici = fn.carica_dati_file(FILE_INPUT)
    elenco = []
    for corso in sorted(corsi_unici):
        iscritti = sum(
            1 for st in anagrafica.values()
            if any(esame["corso"] == corso for esame in st.libretto)
        )
        elenco.append({
            "prefisso": corso[:3].upper(),
            "nome": corso,
            "esami_registrati": iscritti,
        })
    return elenco


@app.post("/api/esami")
def registra_esame(payload: NuovoEsameRequest):
    anagrafica, _ = fn.carica_dati_file(FILE_INPUT)

    studente = anagrafica.get(
        payload.matricola,
        cl.Studente(payload.nome, payload.cognome, payload.matricola),
    )

    try:
        studente.registra_voto(payload.corso, payload.voto)
    except ValueError as err:
        raise HTTPException(status_code=400, detail=str(err))

    file_esiste = os.path.exists(FILE_INPUT)
    with open(FILE_INPUT, mode="a", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        if not file_esiste or os.path.getsize(FILE_INPUT) == 0:
            writer.writerow(["matricola", "nome", "cognome", "corso", "voto"])
        writer.writerow([
            studente.matricola,
            studente.nome,
            studente.cognome,
            payload.corso.strip(),
            float(payload.voto),
        ])

    return serializza_studente(studente, dettaglio=True)


@app.post("/api/esporta")
def esporta_report():
    anagrafica, _ = fn.carica_dati_file(FILE_INPUT)
    if not anagrafica:
        raise HTTPException(status_code=400, detail="Nessun dato disponibile per l'esportazione.")
    fn.esporta_dati_csv(anagrafica, FILE_OUTPUT)
    return {"messaggio": f"Report esportato in {os.path.basename(FILE_OUTPUT)}", "totale_record": len(anagrafica)}