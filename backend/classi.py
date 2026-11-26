# Raccoglie i dati comuni a una persona e normalizza nome e cognome.
class Persona:
    def __init__(self, nome : str, cognome : str):
        self.nome = nome.strip().capitalize()
        self.cognome = cognome.strip().capitalize()
    
    def get_nome_completo(self):
        return f"{self.nome} {self.cognome}"

# Estende Persona con matricola, libretto degli esami e operazioni sui voti.
class Studente(Persona):
    def __init__(self, nome : str, cognome : str, matricola : int):
        super().__init__(nome, cognome)
        self.matricola = int(matricola)
        self.libretto = []

    @staticmethod
    def valida_voto(voto : float) -> bool:
        # La conversione consente di validare anche voti ricevuti come testo.
        try:
            voto = float(voto)
            if 18 <= voto <= 30:
                return True
            else:
                return False
        except ValueError:
            return False

    def registra_voto(self, corso : str, voto : float):
        # Un esame entra nel libretto solo se il voto supera la validazione.
        if self.valida_voto(voto):
            record_esame = {"corso": corso.strip(), "voto": float(voto)}
            self.libretto.append(record_esame)
        else:
            raise ValueError(f"Voto {voto} non valido. Deve essere compreso tra 18 e 30.")

    def media_voti(self) -> float:
        # Restituisce 0.0 quando lo studente non ha ancora esami registrati.
        if self.libretto:
            voti = [v["voto"] for v in self.libretto if v is not None]
            return sum(voti) / len(voti)
        else:
            return 0.0