import funzioni as fn

def main():
    # I percorsi sono relativi alla cartella da cui viene avviato il programma.
    FILE_INPUT = "studenti.csv"
    FILE_OUTPUT = "studenti_elaborati.csv"

    print("--- SISTEMA EDUTRACKER PYTHON ---")  
    anagrafica_studenti, corsi_unici = fn.carica_dati_file(FILE_INPUT)

    if not anagrafica_studenti:
        print("Nessun dato valido trovato. Terminazione del programma.")
        return

    scelta = ""
    while scelta != "0":
        # Il ciclo mantiene attivo il menu finché l'utente non sceglie di uscire.
        print("\n--- MENU ---")
        print("1. Mostra anagrafica ordinata per matricola")
        print("2. Mostra elenco corsi unici")
        print("3. Cerca studente per matricola")
        print("4. Mostra studenti eccellenti")
        print("5. Esporta report CSV e analizza con Pandas")
        print("0. Esci")

        scelta = input("Seleziona un'opzione: ").strip()

        # Ogni caso gestisce una funzione del programma; il caso finale copre input inattesi.
        match scelta:
            case "1":
                print("\n--- Anagrafica Studenti Ordinata per Matricola ---")
                for matricola in sorted(anagrafica_studenti.keys()):
                    st = anagrafica_studenti[matricola]
                    print(f"Matricola: {st.matricola}, Nome Completo: {st.get_nome_completo()}, Media Voti: {round(st.media_voti(), 2)}, Numero Esami: {len(st.libretto)}")

            case "2":
                print("\n--- Elenco Corsi Unici ---")
                print(f"Totale corsi unici erogati: {len(corsi_unici)}")
                for corso in sorted(corsi_unici):
                    prefisso = corso[:3].upper()
                    print(f" * [{prefisso}] {corso}")

            case "3": 
                try:
                    matricola_cercata = int(input("Inserisci la matricola dello studente da cercare: ").strip())
                    if matricola_cercata in anagrafica_studenti:
                        st = anagrafica_studenti[matricola_cercata]
                        print(f"Matricola: {st.matricola}, Nome Completo: {st.get_nome_completo()}, Media Voti: {round(st.media_voti(), 2)}, Numero Esami: {len(st.libretto)}")
                    else:
                        print(f"[INFO] Studente con matricola {matricola_cercata} non trovato.")

                except ValueError:
                    print("[ERRORE] Matricola non valida. Inserisci una matricola valida!")

            case "4":
                top_studenti = [
                    f"{st.get_nome_completo()} (Matricola: {st.matricola}, Media: {round(st.media_voti(), 2)})"
                    for st in anagrafica_studenti.values() 
                    if st.media_voti() >= 27
                ]
                print("\n--- Studenti Eccellenti (Media >= 27) ---")
                for top in top_studenti:
                    print(f" - {top}")

            case "5":
                fn.esporta_dati_csv(anagrafica_studenti, FILE_OUTPUT)
                fn.analizza_pandas(FILE_OUTPUT)

            case "0":
                print("Uscita dal programma. Arrivederci!")

            case _:
                print("[ERRORE] Opzione non valida. Riprova.")

if __name__ == "__main__":
    main()