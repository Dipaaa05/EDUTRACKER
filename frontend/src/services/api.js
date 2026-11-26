const API_BASE = 'http://localhost:8000/api';

async function request(endpoint, options = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || `Errore HTTP ${res.status}`);
  }
  return data;
}

export const eduApi = {
  getStudenti: (soloEccellenti = false) =>
    request(`/studenti?solo_eccellenti=${soloEccellenti}`),
  getStudente: (matricola) => request(`/studenti/${matricola}`),
  getCorsi: () => request('/corsi'),
  registraEsame: (payload) =>
    request('/esami', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  esportaCsv: () =>
    request('/esporta', {
      method: 'POST',
    }),
};