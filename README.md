# EduTracker — Portale Servizi Didattici & Gestione Carriere

**EduTracker** è un'applicazione full-stack progettata per la gestione delle carriere universitarie, dei libretti degli studenti e dell'offerta formativa. Il progetto integra un motore di elaborazione dati in **Python** (utilizzabile sia da riga di comando che tramite API REST **FastAPI**) con un'interfaccia web in **React** ispirata ai portali universitari istituzionali.

---

## Indice

1. [Funzionalità Principali](#funzionalità-principali)
2. [Architettura e Struttura del Progetto](#architettura-e-struttura-del-progetto)
3. [Requisiti di Sistema](#requisiti-di-sistema)
4. [Installazione e Avvio](#installazione-e-avvio)
5. [Formato del File Dati (`studenti.csv`)](#formato-del-file-dati-studenticsv)
6. [Documentazione API REST](#documentazione-api-rest)
7. [Note Tecniche](#note-tecniche)

---

## Funzionalità Principali

### Interfaccia Web (Portale Universitario)
* **Dashboard KPI**: riepilogo in tempo reale di studenti iscritti, media generale di ateneo, numero di studenti in fascia di merito ($\text{media} \ge 27/30$) e insegnamenti attivi.
* **Anagrafica Studenti**: tabella ordinata per matricola con ricerca istantanea per nominativo o matricola e filtro rapido per gli studenti eccellenti.
* **Libretto e Verbalizzazione**: consultazione degli esami sostenuti dal singolo studente e modulo dedicato alla registrazione di nuovi voti con aggiornamento immediato della media e persistenza su CSV.
* **Offerta Formativa**: panoramica dei corsi unici erogati, completi di codice identificativo a 3 lettere e conteggio degli esami verbalizzati.
* **Esportazione Report**: generazione del file riepilogativo `studenti_elaborati.csv` direttamente dall'intestazione del portale.

### Interfaccia a Riga di Comando (CLI)
* Mantiene la piena compatibilità con l'esecuzione da terminale tramite `eduTracker.py`, includendo l'analisi statistica tabellare tramite **Pandas**.

---

## Architettura e Struttura del Progetto

Il backend separa il dominio applicativo (`classi.py`, `funzioni.py`) dai punti di ingresso (`eduTracker.py` per la CLI e `api.py` per il web), consentendo a entrambi di operare sulla stessa sorgente dati.

```text
EDUTRACKER/
├── backend/
│   ├── api.py                  # Server REST FastAPI (espone i dati al frontend)
│   ├── classi.py               # Modelli OOP: Persona e Studente (validazione voti e media)
│   ├── funzioni.py             # Lettura/scrittura CSV e analisi con Pandas
│   ├── eduTracker.py           # Interfaccia CLI interattiva da terminale
│   ├── studenti.csv            # Database CSV sorgente (matricola, nome, cognome, corso, voto)
│   └── studenti_elaborati.csv  # Report riepilogativo generato su richiesta
│
└── frontend/
    ├── index.html              # Entry point HTML
    ├── package.json            # Dipendenze Node/Vite/React
    └── src/
        ├── main.jsx            # Montaggio dell'applicazione React nel DOM
        ├── App.jsx             # Interfaccia principale del portale universitario
        ├── App.css             # Foglio di stile istituzionale (palette Navy & Gold)
        ├── index.css           # Reset CSS globale
        └── services/
            └── api.js          # Client HTTP (fetch) verso il backend FastAPI
```

---

## Requisiti di Sistema

* **Python**: versione `3.10` o superiore (necessario per il costrutto `match/case` in `eduTracker.py`)
* **Node.js**: versione `18` o superiore (con `npm`)

---

## Installazione e Avvio

Per utilizzare il portale web è necessario avviare **contemporaneamente** il backend FastAPI e il frontend React in due terminali distinti.

### 1. Avvio del Backend (API REST)

Spostati nella cartella `backend/`, crea un ambiente virtuale e installa le dipendenze:

```bash
cd backend
python -m venv venv
```

Attiva l'ambiente virtuale:
* **Windows (PowerShell)**:
  ```powershell
  .\venv\Scripts\activate
  ```
* **macOS / Linux**:
  ```bash
  source venv/bin/activate
  ```

Installa i pacchetti richiesti e avvia il server Uvicorn sulla porta `8000`:

```bash
python -m pip install fastapi uvicorn pandas
uvicorn api:app --reload --port 8000
```

Il backend sarà attivo su `http://localhost:8000` (documentazione interattiva Swagger disponibile su `http://localhost:8000/docs`).

*(Opzionale)* Per avviare la versione classica da terminale:
```bash
python eduTracker.py
```

---

### 2. Avvio del Frontend (React + Vite)

In un secondo terminale, spostati nella cartella `frontend/`, installa i pacchetti e avvia il server di sviluppo:

```bash
cd frontend
npm install
npm run dev
```

Apri il browser all'indirizzo indicato da Vite (solitamente `http://localhost:5173`).

---

## Formato del File Dati (`studenti.csv`)

Il file `backend/studenti.csv` utilizza la virgola come delimitatore e prevede una riga di intestazione seguita dai singoli esami verbalizzati:

```csv
matricola,nome,cognome,corso,voto
1001,Marco,Rossi,Analisi Matematica I,28
1001,Marco,Rossi,Programmazione Python,30
1002,Laura,Bianchi,Basi di Dati,26.5
1003,Giulia,Verdi,Algoritmi e Strutture Dati,29
```

* Le righe malformate o con voti fuori intervallo vengono scartate automaticamente in fase di caricamento senza bloccare l'applicazione.
* Se uno studente non esiste ancora in anagrafica, la registrazione di un nuovo esame dal portale crea automaticamente la sua scheda in `studenti.csv`.

---

## Documentazione API REST

Tutti gli endpoint rispondono in formato `application/json` sotto il prefisso `/api`:

| Metodo | Endpoint | Descrizione | Parametri / Body |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/studenti` | Restituisce l'elenco degli studenti ordinati per matricola. | Query param opzionale: `?solo_eccellenti=true` |
| `GET` | `/api/studenti/{matricola}` | Restituisce i dati anagrafici e il libretto completo di uno studente. | Path param: `matricola` (intero) |
| `GET` | `/api/corsi` | Restituisce l'elenco dei corsi unici con prefisso e numero di esami. | Nessuno |
| `POST` | `/api/esami` | Valida e registra un nuovo esame nel libretto e in `studenti.csv`. | JSON: `{"matricola": int, "nome": str, "cognome": str, "corso": str, "voto": float}` |
| `POST` | `/api/esporta` | Genera o aggiorna il report `studenti_elaborati.csv`. | Nessuno |

---

## Note Tecniche

* **CORS**: `api.py` è configurato per accettare richieste provenienti da `http://localhost:5173`. Se il frontend viene avviato su una porta differente, aggiornare `allow_origins` in `backend/api.py`.
* **Validazione Voti**: la classe `Studente` accetta valori numerici compresi tra `0` e `30` (inclusi mezzi voti decimali). Per restringere la verbalizzazione ai soli esami superati, modificare l'intervallo in `Studente.valida_voto` all'interno di `backend/classi.py` (`18 <= voto <= 30`).