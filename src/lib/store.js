/* =====================================================================
   HealTrack - Camada de dados
   Persistência em localStorage + funções de agregação.
   Portado fielmente do HT_STORE original (app.js).
   ===================================================================== */

const SCHEMA = 'v2';
export const KEYS = {
  USER: 'ht.user.' + SCHEMA,
  APPTS: 'ht.appointments.' + SCHEMA,
  REP: 'ht.reputation.' + SCHEMA,
  EXAMS: 'ht.exams.' + SCHEMA,
};

export function loadJSON(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    /* storage indisponível — ignora */
  }
}

/* ---------- Seed: popula o localStorage na primeira execução ---------- */
export function seedIfEmpty() {
  if (!loadJSON(KEYS.USER, null)) {
    saveJSON(KEYS.USER, {
      id: 'HT-2026-00481',
      name: 'Mariana Costa Almeida',
      email: 'mariana.almeida@email.com',
      phone: '(11) 98432-7710',
      cpf: '342.876.901-58',
      motherName: 'Helena Costa Almeida',
      fatherName: 'Ricardo Almeida Souza',
      address: 'Rua das Acácias, 1240 — Vila Madalena',
      zip: '05435-020',
      cityState: 'São Paulo / SP',
      avatarInitials: 'MA',
      memberSince: '2025-03-12',
      authed: false,
      birthDate: '1992-08-14',
      gender: 'Feminino',
      bloodType: 'O+',
      heightCm: 168,
      weightKg: 64,
      allergies: ['Penicilina', 'Frutos do mar'],
      chronicConditions: ['Hipertensão leve'],
      medications: [
        { name: 'Losartana 50mg', schedule: '1x ao dia · manhã' },
        { name: 'Vitamina D3 2000UI', schedule: '1x ao dia · almoço' },
      ],
      insurance: {
        provider: 'SulAmérica Saúde',
        plan: 'Executivo Nacional',
        cardNumber: '0024 5871 9930 0011',
        validUntil: '2027-05-31',
        type: 'Empresarial',
      },
      emergencyContact: {
        name: 'Helena Costa Almeida',
        relation: 'Mãe',
        phone: '(11) 97755-2210',
      },
    });
  }

  if (!loadJSON(KEYS.APPTS, null)) {
    const today = new Date();
    const y = today.getFullYear();
    const m = today.getMonth();
    const d = today.getDate();
    const fmt = (yy, mm, dd) =>
      `${yy}-${String(mm + 1).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
    const mk = (offset) => {
      const dt = new Date(y, m, d + offset);
      return fmt(dt.getFullYear(), dt.getMonth(), dt.getDate());
    };
    const FLM = 'Av. Brigadeiro Faria Lima, 3477 — Itaim Bibi, São Paulo';
    const VITA = 'Rua Joaquim Floriano, 820 — Itaim Bibi, São Paulo';
    const ALBERT = 'Av. Albert Einstein, 627 — Morumbi, São Paulo';
    const PLAN = 'SulAmérica · Executivo Nacional';

    saveJSON(KEYS.APPTS, [
      { id: 'A-001', date: mk(3), time: '14:30', doctor: 'Dra. Camila Ferreira', crm: 'CRM/SP 145.928', specialty: 'Cardiologia', hospital: 'Hospital São Lucas', address: FLM, status: 'confirmed', type: 'Retorno', mode: 'Presencial', insurance: PLAN, notes: 'Trazer exames de sangue recentes (hemograma e perfil lipídico). Estar em jejum de 4h.', duration: 40 },
      { id: 'A-002', date: mk(17), time: '09:00', doctor: 'Dr. Henrique Lopes', crm: 'CRM/SP 132.401', specialty: 'Endocrinologia', hospital: 'Clínica Vita', address: VITA, status: 'confirmed', type: 'Primeira consulta', mode: 'Presencial', insurance: PLAN, notes: 'Avaliação inicial. Levar histórico familiar de diabetes.', duration: 60 },
      { id: 'A-003', date: mk(-12), time: '15:00', doctor: 'Dra. Beatriz Andrade', crm: 'CRM/SP 119.760', specialty: 'Clínica Geral', hospital: 'Hospital São Lucas', address: FLM, status: 'confirmed', type: 'Check-up anual', mode: 'Presencial', insurance: PLAN, notes: 'Check-up realizado com sucesso. Próximo em 12 meses.', duration: 45 },
      { id: 'A-004', date: mk(-26), time: '11:30', doctor: 'Dr. Felipe Tanaka', crm: 'CRM/SP 188.220', specialty: 'Dermatologia', hospital: 'Clínica Vita', address: VITA, status: 'cancelled', type: 'Retorno', mode: 'Presencial', insurance: PLAN, notes: 'Cancelada por conflito de agenda. Remarcar.', duration: 30 },
      { id: 'A-005', date: mk(-48), time: '10:00', doctor: 'Dra. Camila Ferreira', crm: 'CRM/SP 145.928', specialty: 'Cardiologia', hospital: 'Hospital São Lucas', address: FLM, status: 'confirmed', type: 'Primeira consulta', mode: 'Presencial', insurance: PLAN, notes: 'Avaliação cardiológica inicial.', duration: 50 },
      { id: 'A-006', date: mk(-72), time: '16:30', doctor: 'Dra. Beatriz Andrade', crm: 'CRM/SP 119.760', specialty: 'Clínica Geral', hospital: 'Hospital São Lucas', address: FLM, status: 'confirmed', type: 'Retorno', mode: 'Telemedicina', insurance: PLAN, notes: 'Consulta online via plataforma.', duration: 25 },
      { id: 'A-007', date: mk(-95), time: '08:30', doctor: 'Dra. Luísa Rangel', crm: 'CRM/SP 201.553', specialty: 'Oftalmologia', hospital: 'Hospital Albert', address: ALBERT, status: 'confirmed', type: 'Primeira consulta', mode: 'Presencial', insurance: PLAN, notes: 'Exame de fundo de olho realizado.', duration: 45 },
      { id: 'A-008', date: mk(-132), time: '13:00', doctor: 'Dr. Felipe Tanaka', crm: 'CRM/SP 188.220', specialty: 'Dermatologia', hospital: 'Clínica Vita', address: VITA, status: 'confirmed', type: 'Primeira consulta', mode: 'Presencial', insurance: PLAN, notes: 'Mapeamento de pintas.', duration: 30 },
      { id: 'A-009', date: mk(-160), time: '17:00', doctor: 'Dr. Henrique Lopes', crm: 'CRM/SP 132.401', specialty: 'Endocrinologia', hospital: 'Clínica Vita', address: VITA, status: 'confirmed', type: 'Retorno', mode: 'Presencial', insurance: PLAN, notes: 'Resultado de exames hormonais.', duration: 35 },
    ]);
  }

  if (!loadJSON(KEYS.EXAMS, null)) {
    const today = new Date();
    const fmt = (offset) => {
      const dt = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
      return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    };
    saveJSON(KEYS.EXAMS, [
      { id: 'E-001', name: 'Hemograma completo', lab: 'Lab. Fleury', due: fmt(2), status: 'pending', requestedBy: 'Dra. Camila Ferreira' },
      { id: 'E-002', name: 'Perfil lipídico', lab: 'Lab. Fleury', due: fmt(2), status: 'pending', requestedBy: 'Dra. Camila Ferreira' },
      { id: 'E-003', name: 'Eletrocardiograma', lab: 'Hosp. São Lucas', due: fmt(15), status: 'pending', requestedBy: 'Dra. Camila Ferreira' },
      { id: 'E-004', name: 'Densitometria óssea', lab: 'Hosp. Albert', due: fmt(-22), status: 'completed', requestedBy: 'Dra. Beatriz Andrade' },
    ]);
  }

  if (!loadJSON(KEYS.REP, null)) {
    const appts = loadJSON(KEYS.APPTS, []);
    const cancels = appts.filter((a) => a.status === 'cancelled').length;
    const score = Math.max(0, 5 * Math.pow(0.95, cancels));
    saveJSON(KEYS.REP, { score: parseFloat(score.toFixed(2)), cancels });
  }
}

/* ---------- Agregações (funções puras sobre a lista de consultas) ---------- */
export function nextAppointment(appts) {
  const list = appts
    .filter((a) => a.status === 'confirmed')
    .filter(
      (a) =>
        new Date(a.date + 'T' + (a.time || '00:00')) >=
        new Date(new Date().toDateString())
    )
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  return list[0] || null;
}

export function stats(appts) {
  return {
    total: appts.length,
    confirmed: appts.filter((a) => a.status === 'confirmed').length,
    cancelled: appts.filter((a) => a.status === 'cancelled').length,
  };
}

export function bySpecialty(appts) {
  const map = {};
  appts.forEach((a) => {
    if (a.status !== 'confirmed') return;
    map[a.specialty] = (map[a.specialty] || 0) + 1;
  });
  return Object.entries(map)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export function byDoctor(appts) {
  const map = {};
  appts.forEach((a) => {
    if (a.status !== 'confirmed') return;
    if (!map[a.doctor])
      map[a.doctor] = { name: a.doctor, specialty: a.specialty, count: 0, last: a.date };
    map[a.doctor].count++;
    if (a.date > map[a.doctor].last) map[a.doctor].last = a.date;
  });
  return Object.values(map).sort((a, b) => b.count - a.count);
}

export function attendanceRate(appts) {
  if (appts.length === 0) return 100;
  const confirmed = appts.filter((a) => a.status === 'confirmed').length;
  return Math.round((confirmed / appts.length) * 100);
}

export function consecutiveAttendance(appts) {
  const past = appts
    .filter((a) => a.date < new Date().toISOString().slice(0, 10))
    .sort((a, b) => b.date.localeCompare(a.date));
  let n = 0;
  for (const a of past) {
    if (a.status === 'confirmed') n++;
    else break;
  }
  return n;
}
