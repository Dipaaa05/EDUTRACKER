import csv
import pandas as pd
import classi as cl

def carica_dati_file(percorso_file : str):
    # Crea una voce per matricola e raccoglie i corsi senza duplicati.
    anagrafica_studenti = {}
    corsi_unici = set()

    try:
        with open(percorso_file, mode='r', encoding='utf-8') as file:
            intestazione = file.readline().strip().split(',')

            for riga in file:
                riga_pulita = riga.rstrip()
                if not riga_pulita:
                    continue

                try:
                    # Interpreta i campi della riga e associa l'esame allo studente.
                    campi = riga_pulita.split(',')
                    matricola = int(campi[0])
                    nome = campi[1]
                    cognome = campi[2]
                    corso = campi[3]
                    voto = float(campi[4])

                    if matricola not in anagrafica_studenti:
                        anagrafica_studenti[matricola] = cl.Studente(nome, cognome, matricola)
                    
                    anagrafica_studenti[matricola].registra_voto(corso, voto)
                    corsi_unici.add(corso)

                except (ValueError, IndexError) as e:
                    # Una riga malformata viene segnalata, senza interrompere il caricamento.
                    print(f"[ATTENZIONE!] Scarto riga non valida: {riga_pulita}. Dettagli: {e}")

    except FileNotFoundError:
        print(f"[ERRORE!] File non trovato: {percorso_file}")
        return {}, set()

    return anagrafica_studenti, corsi_unici

def esporta_dati_csv(anagrafica_studenti : dict, file_output :str):
    # Prepara un riepilogo ordinato per matricola, con media e numero di esami.
    intestazioni = ["Matricola", "Nome Completo", "Media Voti", "Numero Esami"]

    lista_dizionari = []

    for matricola in sorted(anagrafica_studenti):
        st = anagrafica_studenti[matricola]
        lista_dizionari.append({
            "Matricola": st.matricola,
            "Nome Completo": st.get_nome_completo(),
            "Media Voti": round(st.media_voti(), 2),
            "Numero Esami": len(st.libretto)
        })

    with open(file_output, mode='w', newline='', encoding='utf-8') as file:
        scrittore = csv.DictWriter(file, fieldnames=intestazioni)
        scrittore.writeheader()
        scrittore.writerows(lista_dizionari)

    print(f"\n[OK] Dati esportati con successo in '{file_output}'")

def analizza_pandas(file_csv : str):
    # Rilegge il report esportato e mostra gli studenti con media almeno pari a 27.
    print(f"--- Analisi dati con Pandas ---")
    try:
        df = pd.read_csv(file_csv)
        print("\nPrime righe del dataframe:")
        print(df.head())

        eccellenti = df[df["Media Voti"] >= 27]
        print(f"\nStudenti con media >= 27 (filtro pandas):")
        print(eccellenti)

    except Exception as e:
        print(f"[ERRORE!] Errore durante l'analisi con Pandas: {e}")