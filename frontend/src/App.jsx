import { useState, useEffect, useMemo } from 'react';
import { eduApi } from './services/api';
import './App.css';

export default function App() {
  const [sezione, setSezione] = useState('anagrafica'); // 'anagrafica' | 'libretto' | 'corsi'
  const [studenti, setStudenti] = useState([]);
  const [corsi, setCorsi] = useState([]);
  const [studenteSelezionato, setStudenteSelezionato] = useState(null);

  const [filtroTesto, setFiltroTesto] = useState('');
  const [soloEccellenti, setSoloEccellenti] = useState(false);

  const [loading, setLoading] = useState(true);
  const [notifica, setNotifica] = useState(null);

  // Form registrazione nuovo esame
  const [formEsame, setFormEsame] = useState({
    matricola: '',
    nome: '',
    cognome: '',
    corso: '',
    voto: '',
  });

  async function caricaDatiIniziali() {
    setLoading(true);
    try {
      const [listaStudenti, listaCorsi] = await Promise.all([
        eduApi.getStudenti(false),
        eduApi.getCorsi(),
      ]);
      setStudenti(listaStudenti);
      setCorsi(listaCorsi);
    } catch (err) {
      mostraNotifica('errore', err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    caricaDatiIniziali();
  }, []);

  function mostraNotifica(tipo, testo) {
    setNotifica({ tipo, testo });
    setTimeout(() => setNotifica(null), 4500);
  }

  async function apriLibretto(matricola) {
    try {
      const dettaglio = await eduApi.getStudente(matricola);
      setStudenteSelezionato(dettaglio);
      setFormEsame((prev) => ({
        ...prev,
        matricola: String(dettaglio.matricola),
        nome: dettaglio.nome,
        cognome: dettaglio.cognome,
      }));
      setSezione('libretto');
    } catch (err) {
      mostraNotifica('errore', err.message);
    }
  }

  async function handleRegistraEsame(e) {
    e.preventDefault();
    try {
      const aggiornato = await eduApi.registraEsame({
        matricola: Number(formEsame.matricola),
        nome: formEsame.nome,
        cognome: formEsame.cognome,
        corso: formEsame.corso,
        voto: Number(formEsame.voto),
      });
      setStudenteSelezionato(aggiornato);
      setFormEsame((prev) => ({ ...prev, corso: '', voto: '' }));
      await caricaDatiIniziali();
      mostraNotifica('successo', `Esame registrato per matricola ${aggiornato.matricola}.`);
    } catch (err) {
      mostraNotifica('errore', err.message);
    }
  }

  async function handleEsportaCsv() {
    try {
      const res = await eduApi.esportaCsv();
      mostraNotifica('successo', `${res.messaggio} (${res.totale_record} studenti).`);
    } catch (err) {
      mostraNotifica('errore', err.message);
    }
  }

  const studentiFiltrati = useMemo(() => {
    return studenti.filter((st) => {
      if (soloEccellenti && !st.eccellente) return false;
      if (!filtroTesto.trim()) return true;
      const query = filtroTesto.toLowerCase();
      return (
        String(st.matricola).includes(query) ||
        st.nome_completo.toLowerCase().includes(query)
      );
    });
  }, [studenti, soloEccellenti, filtroTesto]);

  const kpi = useMemo(() => {
    const totale = studenti.length;
    const eccellenti = studenti.filter((s) => s.eccellente).length;
    const mediaGenerale =
      totale > 0
        ? (studenti.reduce((acc, s) => acc + s.media_voti, 0) / totale).toFixed(2)
        : '0.00';
    return { totale, eccellenti, mediaGenerale, corsiAttivi: corsi.length };
  }, [studenti, corsi]);

  return (
    <div className="portal-shell">
      {/* Topbar istituzionale */}
      <header className="portal-header">
        <div className="brand-area">
          <div className="crest">ET</div>
          <div>
            <h1>Portale Servizi Didattici — EduTracker</h1>
            <span className="subtitle">Segreteria Studenti & Gestione Carriere • A.A. 2026/2027</span>
          </div>
        </div>
        <div className="header-actions">
          <button className="btn btn-outline-light" onClick={handleEsportaCsv}>
            Esporta Report CSV
          </button>
        </div>
      </header>

      <div className="portal-body">
        {/* Sidebar navigazione */}
        <aside className="portal-sidebar">
          <div className="sidebar-section-title">MENU CARRIERA</div>
          <nav>
            <button
              className={`nav-item ${sezione === 'anagrafica' ? 'active' : ''}`}
              onClick={() => setSezione('anagrafica')}
            >
              Anagrafica Studenti
            </button>
            <button
              className={`nav-item ${sezione === 'libretto' ? 'active' : ''}`}
              onClick={() => setSezione('libretto')}
            >
              Libretto & Verbalizzazione
            </button>
            <button
              className={`nav-item ${sezione === 'corsi' ? 'active' : ''}`}
              onClick={() => setSezione('corsi')}
            >
              Offerta Formativa (Corsi)
            </button>
          </nav>

          <div className="sidebar-info-box">
            <strong>Stato Sistema</strong>
            <p>Sorgente: <code>studenti.csv</code></p>
            <p>Soglia Merito: Media ≥ 27/30</p>
          </div>
        </aside>

        {/* Area Contenuti */}
        <main className="portal-main">
          {notifica && (
            <div className={`alert ${notifica.tipo === 'errore' ? 'alert-error' : 'alert-success'}`}>
              {notifica.testo}
            </div>
          )}

          {/* Barra KPI */}
          <section className="kpi-grid">
            <div className="kpi-card">
              <span className="kpi-label">Studenti Iscritti</span>
              <strong className="kpi-value">{kpi.totale}</strong>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Media Generale Ateneo</span>
              <strong className="kpi-value">{kpi.mediaGenerale} / 30</strong>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Studenti Eccellenti (≥ 27)</span>
              <strong className="kpi-value accent-gold">{kpi.eccellenti}</strong>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Insegnamenti Attivi</span>
              <strong className="kpi-value">{kpi.corsiAttivi}</strong>
            </div>
          </section>

          {loading ? (
            <div className="panel">Caricamento dati di segreteria in corso...</div>
          ) : (
            <>
              {/* VISTA 1: ANAGRAFICA STUDENTI */}
              {sezione === 'anagrafica' && (
                <section className="panel">
                  <div className="panel-header">
                    <h2>Anagrafica Studenti Ordinata per Matricola</h2>
                    <div className="toolbar">
                      <input
                        type="text"
                        className="input-control"
                        placeholder="Cerca matricola o nominativo..."
                        value={filtroTesto}
                        onChange={(e) => setFiltroTesto(e.target.value)}
                      />
                      <label className="checkbox-filter">
                        <input
                          type="checkbox"
                          checked={soloEccellenti}
                          onChange={(e) => setSoloEccellenti(e.target.checked)}
                        />
                        Solo Eccellenti (Media ≥ 27)
                      </label>
                    </div>
                  </div>

                  <div className="table-wrapper">
                    <table className="uni-table">
                      <thead>
                        <tr>
                          <th>Matricola</th>
                          <th>Nominativo</th>
                          <th>Esami Superati</th>
                          <th>Media Voti</th>
                          <th>Fascia Merito</th>
                          <th>Azioni</th>
                        </tr>
                      </thead>
                      <tbody>
                        {studentiFiltrati.length === 0 ? (
                          <tr>
                            <td colSpan="6" className="empty-row">
                              Nessuno studente corrisponde ai criteri selezionati.
                            </td>
                          </tr>
                        ) : (
                          studentiFiltrati.map((st) => (
                            <tr key={st.matricola}>
                              <td className="mono">{st.matricola}</td>
                              <td><strong>{st.nome_completo}</strong></td>
                              <td>{st.numero_esami}</td>
                              <td className="mono">{st.media_voti.toFixed(2)}</td>
                              <td>
                                {st.eccellente ? (
                                  <span className="badge badge-gold">Eccellente</span>
                                ) : (
                                  <span className="badge badge-neutral">Ordinario</span>
                                )}
                              </td>
                              <td>
                                <button
                                  className="btn btn-primary-sm"
                                  onClick={() => apriLibretto(st.matricola)}
                                >
                                  Apri Libretto
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* VISTA 2: LIBRETTO E VERBALIZZAZIONE */}
              {sezione === 'libretto' && (
                <div className="two-col-layout">
                  <section className="panel">
                    <div className="panel-header">
                      <h2>
                        {studenteSelezionato
                          ? `Libretto: ${studenteSelezionato.nome_completo} (Matr. ${studenteSelezionato.matricola})`
                          : 'Libretto Studente'}
                      </h2>
                      {studenteSelezionato && (
                        <span className="badge badge-navy">
                          Media: {studenteSelezionato.media_voti.toFixed(2)} / 30
                        </span>
                      )}
                    </div>

                    {!studenteSelezionato ? (
                      <p className="muted-text">
                        Seleziona uno studente dall'Anagrafica oppure inserisci una matricola nel modulo a fianco per verbalizzare un esame.
                      </p>
                    ) : (
                      <table className="uni-table">
                        <thead>
                          <tr>
                            <th>Codice</th>
                            <th>Insegnamento</th>
                            <th>Esito (Voto)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {studenteSelezionato.libretto.map((esame, idx) => (
                            <tr key={`${esame.corso}-${idx}`}>
                              <td className="mono">[{esame.corso.slice(0, 3).toUpperCase()}]</td>
                              <td>{esame.corso}</td>
                              <td>
                                <span className={`badge ${esame.voto >= 27 ? 'badge-gold' : 'badge-ok'}`}>
                                  {esame.voto} / 30
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </section>

                  <section className="panel">
                    <div className="panel-header">
                      <h2>Verbalizzazione Nuovo Esame</h2>
                    </div>
                    <form className="uni-form" onSubmit={handleRegistraEsame}>
                      <label>
                        Matricola
                        <input
                          type="number"
                          required
                          className="input-control"
                          value={formEsame.matricola}
                          onChange={(e) => setFormEsame({ ...formEsame, matricola: e.target.value })}
                        />
                      </label>
                      <div className="form-row">
                        <label>
                          Nome
                          <input
                            type="text"
                            required
                            className="input-control"
                            value={formEsame.nome}
                            onChange={(e) => setFormEsame({ ...formEsame, nome: e.target.value })}
                          />
                        </label>
                        <label>
                          Cognome
                          <input
                            type="text"
                            required
                            className="input-control"
                            value={formEsame.cognome}
                            onChange={(e) => setFormEsame({ ...formEsame, cognome: e.target.value })}
                          />
                        </label>
                      </div>
                      <label>
                        Denominazione Corso
                        <input
                          type="text"
                          required
                          placeholder="es. Analisi Matematica I"
                          className="input-control"
                          value={formEsame.corso}
                          onChange={(e) => setFormEsame({ ...formEsame, corso: e.target.value })}
                        />
                      </label>
                      <label>
                        Voto (0 - 30)
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max="30"
                          required
                          className="input-control"
                          value={formEsame.voto}
                          onChange={(e) => setFormEsame({ ...formEsame, voto: e.target.value })}
                        />
                      </label>
                      <button type="submit" className="btn btn-primary">
                        Registra nel Libretto
                      </button>
                    </form>
                  </section>
                </div>
              )}

              {/* VISTA 3: CORSI UNICI */}
              {sezione === 'corsi' && (
                <section className="panel">
                  <div className="panel-header">
                    <h2>Elenco Insegnamenti Erogati ({corsi.length})</h2>
                  </div>
                  <div className="courses-grid">
                    {corsi.map((corso) => (
                      <div key={corso.nome} className="course-card">
                        <span className="course-code">[{corso.prefisso}]</span>
                        <h3>{corso.nome}</h3>
                        <p>{corso.esami_registrati} esami verbalizzati</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}