/* =====================================================================
   Agendamento — calendário mensal, detalhes da consulta, lista e modais.
   Portado de agendamento.html + agendamento.js.
   ===================================================================== */
import { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { nextAppointment } from '../lib/store';
import { fmtDate, hoursUntil, MESES_CURTO } from '../lib/format';
import Icon from '../components/Icon';
import Modal from '../components/Modal';

const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const DOW = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const HOSPITAL_ADDRESS = {
  'Hospital São Lucas': 'Av. Brigadeiro Faria Lima, 3477 — Itaim Bibi, São Paulo',
  'Clínica Vita': 'Rua Joaquim Floriano, 820 — Itaim Bibi, São Paulo',
  'Hospital Albert': 'Av. Albert Einstein, 627 — Morumbi, São Paulo',
};

function isoFromYMD(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export default function Agendamento() {
  const { appointments, exams, user, addAppointment, cancelAppointment, showToast } = useApp();

  const today = new Date();
  const todayISO = isoFromYMD(today.getFullYear(), today.getMonth(), today.getDate());

  // Vista inicial: mês da próxima consulta (ou hoje)
  const firstNext = nextAppointment(appointments);
  const initialStart = firstNext ? new Date(firstNext.date + 'T00:00:00') : today;

  const [viewYear, setViewYear] = useState(initialStart.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialStart.getMonth());
  const [selectedDate, setSelectedDate] = useState(firstNext ? firstNext.date : todayISO);
  const [activeFilter, setActiveFilter] = useState('all');
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);

  const newFormRef = useRef(null);
  const [naForm, setNaForm] = useState({
    specialty: '', hospital: '', doctor: '',
    date: todayISO, time: '14:00', type: 'Retorno', mode: 'Presencial', notes: '',
  });

  const next = nextAppointment(appointments);

  // ---- Navegação de mês ----
  function navMonth(dir) {
    let m = viewMonth + dir;
    let y = viewYear;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    setViewMonth(m);
    setViewYear(y);
  }

  function goToday() {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedDate(todayISO);
  }

  // ---- Células do calendário (42 = 6 semanas) ----
  const eventsByDate = new Set(
    appointments.filter((a) => a.status === 'confirmed').map((a) => a.date)
  );
  const firstDay = new Date(viewYear, viewMonth, 1);
  const startWeekDay = firstDay.getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrev = new Date(viewYear, viewMonth, 0).getDate();
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const cellIndex = i - startWeekDay;
    let y, m, d, outside = false;
    if (cellIndex < 0) {
      d = daysInPrev + cellIndex + 1;
      m = viewMonth - 1; y = viewYear;
      if (m < 0) { m = 11; y--; }
      outside = true;
    } else if (cellIndex >= daysInMonth) {
      d = cellIndex - daysInMonth + 1;
      m = viewMonth + 1; y = viewYear;
      if (m > 11) { m = 0; y++; }
      outside = true;
    } else {
      d = cellIndex + 1; m = viewMonth; y = viewYear;
    }
    cells.push({ iso: isoFromYMD(y, m, d), d, y, m, outside });
  }

  function pickDay(cell) {
    setSelectedDate(cell.iso);
    if (cell.outside) {
      setViewYear(cell.y);
      setViewMonth(cell.m);
    }
  }

  // ---- Detalhes do dia selecionado ----
  const dayAppts = appointments.filter((a) => a.date === selectedDate);
  const conf = dayAppts.find((a) => a.status === 'confirmed') || dayAppts[0] || null;

  // ---- Lista filtrável ----
  const apptList = appointments
    .filter((a) => activeFilter === 'all' || a.status === activeFilter)
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

  function openAppointmentFromList(iso) {
    setSelectedDate(iso);
    const d = new Date(iso + 'T00:00:00');
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---- Próxima consulta (texto) ----
  let nextWhen = '';
  if (next) {
    nextWhen = fmtDate(next.date, { short: true }) + ' às ' + next.time;
    const h = hoursUntil(next.date, next.time);
    if (h >= 0 && h <= 24 * 14) {
      const days = Math.floor(h / 24);
      const hrs = Math.floor(h % 24);
      nextWhen += days >= 1 ? ` · em ${days} dia${days > 1 ? 's' : ''}` : ` · em ${hrs}h`;
    }
  }

  // ---- Modais ----
  function openNewModal() {
    const sel = selectedDate >= todayISO ? selectedDate : todayISO;
    setNaForm({
      specialty: '', hospital: '', doctor: '',
      date: sel, time: '14:00', type: 'Retorno', mode: 'Presencial', notes: '',
    });
    if (newFormRef.current) newFormRef.current.classList.remove('was-validated');
    setNewModalOpen(true);
  }

  function confirmNew(e) {
    e.preventDefault();
    const form = newFormRef.current;
    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      return;
    }
    const insurance = user?.insurance
      ? `${user.insurance.provider} · ${user.insurance.plan}`
      : '';
    const a = {
      id: 'A-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
      date: naForm.date,
      time: naForm.time,
      doctor: naForm.doctor.trim(),
      specialty: naForm.specialty,
      hospital: naForm.hospital,
      address: HOSPITAL_ADDRESS[naForm.hospital],
      status: 'confirmed',
      type: naForm.type,
      mode: naForm.mode,
      notes: naForm.notes.trim() || 'Sem observações.',
      insurance,
      duration: 40,
    };
    addAppointment(a);
    setNewModalOpen(false);
    setSelectedDate(a.date);
    const d = new Date(a.date + 'T00:00:00');
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    showToast({
      variant: 'success', title: 'Consulta agendada!',
      message: `${a.doctor} em ${fmtDate(a.date, { short: true })} às ${a.time}.`,
    });
  }

  function confirmCancel() {
    if (!conf) return;
    const ok = cancelAppointment(conf.id);
    setCancelModalOpen(false);
    if (ok) {
      showToast({
        variant: 'warn', title: 'Consulta cancelada',
        message: 'Sua nota de reputação foi reduzida em 5%.',
      });
    }
  }

  return (
    <main className="app-main">
      <header className="page-header">
        <div>
          <h1 className="page-title">Agendamento</h1>
          <p className="page-subtitle">
            Escolha um dia no calendário para ver horários disponíveis e marcar uma nova consulta.
          </p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-soft d-inline-flex align-items-center gap-2" onClick={goToday}>
            <Icon name="calendar" size={16} /> Hoje
          </button>
          <button className="btn btn-primary d-inline-flex align-items-center gap-2" onClick={openNewModal}>
            <Icon name="plus" size={16} /> Nova consulta
          </button>
        </div>
      </header>

      {/* LINHA 1: calendário + próxima consulta */}
      <section className="row g-3">
        <div className="col-lg-7">
          <div className="cal">
            <div className="cal-head">
              <h3 className="cal-title">{MONTHS[viewMonth]} {viewYear}</h3>
              <div className="cal-nav">
                <button aria-label="Mês anterior" onClick={() => navMonth(-1)}>
                  <Icon name="chevron-left" />
                </button>
                <button aria-label="Próximo mês" onClick={() => navMonth(1)}>
                  <Icon name="chevron-right" />
                </button>
              </div>
            </div>
            <div className="cal-grid">
              {DOW.map((d) => (
                <div className="cal-dow" key={d}>{d}</div>
              ))}
              {cells.map((cell, i) => {
                const cls = ['cal-day'];
                if (cell.outside) cls.push('outside');
                if (cell.iso === todayISO) cls.push('today');
                if (eventsByDate.has(cell.iso)) cls.push('has-event');
                if (cell.iso === selectedDate) cls.push('selected');
                return (
                  <button
                    key={i}
                    type="button"
                    className={cls.join(' ')}
                    onClick={() => pickDay(cell)}
                  >
                    {cell.d}
                  </button>
                );
              })}
            </div>
            <div className="cal-legend">
              <span><span className="dot" style={{ background: 'var(--ht-blue)' }} />Dia selecionado</span>
              <span><span className="dot" style={{ background: 'var(--ht-coral)' }} />Consulta agendada</span>
              <span><span className="dot" style={{ background: 'var(--ht-gray-300)' }} />Mês anterior/próximo</span>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          {/* Próxima consulta */}
          <div className="next-appt">
            <span className="label">Sua próxima consulta</span>
            {next ? (
              <>
                <div className="doctor">{next.doctor}</div>
                <div className="specialty">{next.specialty} · {next.hospital}</div>
                <div className="when">{nextWhen}</div>
              </>
            ) : (
              <>
                <div className="doctor mt-2">Nenhuma consulta agendada</div>
                <div className="specialty">Que tal marcar uma agora?</div>
                <div className="when" style={{ cursor: 'pointer' }} onClick={openNewModal}>
                  + Agendar nova consulta
                </div>
              </>
            )}
          </div>

          {/* Detalhes */}
          <div className="card mt-3">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <div className="card-section-title mb-0">Informações da consulta</div>
                {conf && (
                  <span className={'status-pill ' + (conf.status === 'cancelled' ? 'status-cancelled' : 'status-confirmed')}>
                    {conf.status === 'cancelled' ? 'Cancelada' : 'Agendada'}
                  </span>
                )}
              </div>

              <div>
                <InfoRow icon="stethoscope" k="Médico"
                  v={conf ? `${conf.doctor} · ${conf.specialty}` : '—'}
                  sub={conf ? conf.crm : ''} />
                <InfoRow icon="building" k="Hospital / Clínica" v={conf ? conf.hospital : '—'} />
                <InfoRow icon="calendar" k="Data e horário"
                  v={conf
                    ? fmtDate(conf.date, { long: true }) + ' às ' + conf.time
                    : fmtDate(selectedDate, { long: true }) + ' — nenhuma consulta'} />
                <InfoRow icon="clock" k="Tipo & modalidade"
                  v={conf
                    ? `${conf.type || '—'} · ${conf.mode || 'Presencial'} · ${conf.duration ? conf.duration + ' min' : '—'}`
                    : '—'} />
                <InfoRow icon="shield" k="Convênio" v={conf ? (conf.insurance || '—') : '—'} />
                <InfoRow icon="map-pin" k="Endereço" v={conf ? conf.address : '—'} />
                <InfoRow icon="info" k="Preparo / observações"
                  v={conf ? (conf.notes || 'Sem observações.') : 'Nenhuma observação.'} />
              </div>

              {conf && (
                <div className="d-flex gap-2 mt-3">
                  <button
                    className="btn btn-outline-soft flex-grow-1 d-inline-flex align-items-center justify-content-center gap-2"
                    onClick={() => showToast({
                      variant: 'info', title: 'Remarcar',
                      message: 'Escolha um novo dia no calendário e clique em "Nova consulta".',
                    })}
                  >
                    <Icon name="calendar" size={16} /> Remarcar
                  </button>
                  <button
                    className="btn btn-outline-soft d-inline-flex align-items-center justify-content-center gap-2"
                    style={{ color: 'var(--ht-coral)', borderColor: '#FAD7D2' }}
                    disabled={conf.status === 'cancelled'}
                    onClick={() => setCancelModalOpen(true)}
                  >
                    <Icon name="trash" size={16} /> Cancelar
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* LINHA 2: mapa + lista */}
      <section className="row g-3 mt-1">
        <div className="col-lg-7">
          <div className="card">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <div className="card-section-title mb-1">Localização</div>
                  <div className="fw-semibold">{conf ? conf.hospital : '—'}</div>
                  <div className="text-muted-2 small">
                    {conf ? conf.address : 'Selecione um dia com consulta para ver a localização.'}
                  </div>
                </div>
                <a
                  href={conf
                    ? `https://www.google.com/maps/search/${encodeURIComponent(conf.hospital + ' ' + conf.address)}`
                    : '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-ghost btn-sm d-inline-flex align-items-center gap-1"
                >
                  Abrir no Maps <Icon name="chevron-right" size={14} />
                </a>
              </div>
              <div className="map-placeholder">
                <div className="roads">
                  <span className="road h1" />
                  <span className="road h2" />
                  <span className="road v1" />
                  <span className="road v2" />
                </div>
                <span className="pin" />
                <span className="map-attr">Mapa demonstrativo · integração com Google Maps</span>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card h-100">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h3 className="h6 mb-0">Minhas consultas</h3>
                <div className="d-flex gap-1">
                  {[
                    { f: 'all', label: 'Todas' },
                    { f: 'confirmed', label: 'Agendadas' },
                    { f: 'cancelled', label: 'Canceladas' },
                  ].map((b) => (
                    <button
                      key={b.f}
                      className={'btn btn-ghost btn-sm appt-filter' + (activeFilter === b.f ? ' active' : '')}
                      onClick={() => setActiveFilter(b.f)}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                {apptList.length === 0 ? (
                  <p className="text-muted-2 small mb-0 py-3">Nenhuma consulta para este filtro.</p>
                ) : (
                  apptList.map((a) => {
                    const d = new Date(a.date + 'T00:00:00');
                    return (
                      <div
                        key={a.id}
                        className="appt-list-item"
                        style={{ cursor: 'pointer' }}
                        onClick={() => openAppointmentFromList(a.date)}
                      >
                        <div className="appt-date-box">
                          <div className="m">{MESES_CURTO[d.getMonth()]}</div>
                          <div className="d">{String(d.getDate()).padStart(2, '0')}</div>
                        </div>
                        <div className="body">
                          <div className="who">{a.doctor}</div>
                          <div className="sub">{a.specialty} · {a.time} · {a.hospital}</div>
                        </div>
                        <div>
                          <span className={'status-pill ' + (a.status === 'confirmed' ? 'status-confirmed' : 'status-cancelled')}>
                            {a.status === 'confirmed' ? 'Agendada' : 'Cancelada'}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LINHA 3: exames */}
      <section className="row g-3 mt-1">
        <div className="col-12">
          <div className="card">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <div className="card-section-title">Exames solicitados</div>
                  <h3 className="h6 mb-0">Pendentes & concluídos</h3>
                </div>
                <span className="kpi-icon amber"><Icon name="info" /></span>
              </div>
              <div>
                {exams.length === 0 ? (
                  <p className="text-muted-2 small mb-0 py-3">Nenhum exame solicitado.</p>
                ) : (
                  exams.map((e) => {
                    const pending = e.status === 'pending';
                    const color = pending ? 'var(--ht-amber)' : 'var(--ht-green)';
                    return (
                      <div
                        key={e.id}
                        className="d-flex align-items-center gap-3 py-2"
                        style={{ borderBottom: '1px solid var(--ht-gray-100)' }}
                      >
                        <div
                          className="appt-date-box"
                          style={{
                            background: pending ? 'var(--ht-amber-50)' : 'var(--ht-green-50)',
                            borderColor: 'transparent',
                          }}
                        >
                          <div className="m" style={{ color }}>{pending ? 'PRZ' : 'OK'}</div>
                          <div className="d" style={{ color, fontSize: '0.95rem' }}>
                            {fmtDate(e.due, { short: true })}
                          </div>
                        </div>
                        <div className="flex-grow-1 min-w-0">
                          <div className="fw-semibold text-truncate">{e.name}</div>
                          <div className="text-muted-2 small text-truncate">
                            {e.lab} · solicitado por {e.requestedBy}
                          </div>
                        </div>
                        <span className={'status-pill ' + (pending ? 'status-pending' : 'status-confirmed')}>
                          {pending ? 'Pendente' : 'Concluído'}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MODAL: nova consulta */}
      <Modal show={newModalOpen} onClose={() => setNewModalOpen(false)} title="Agendar nova consulta">
        <form ref={newFormRef} noValidate onSubmit={confirmNew}>
          <div className="modal-body">
            <div className="row g-3">
              <div className="col-sm-7">
                <label className="form-label">Especialidade</label>
                <select
                  className="form-select"
                  required
                  value={naForm.specialty}
                  onChange={(e) => setNaForm({ ...naForm, specialty: e.target.value })}
                >
                  <option value="" disabled>Escolha uma especialidade</option>
                  {['Cardiologia', 'Dermatologia', 'Endocrinologia', 'Clínica Geral', 'Oftalmologia', 'Pediatria'].map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </div>
              <div className="col-sm-5">
                <label className="form-label">Hospital</label>
                <select
                  className="form-select"
                  required
                  value={naForm.hospital}
                  onChange={(e) => setNaForm({ ...naForm, hospital: e.target.value })}
                >
                  <option value="" disabled>Selecione</option>
                  {Object.keys(HOSPITAL_ADDRESS).map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </div>
              <div className="col-12">
                <label className="form-label">Médico</label>
                <input
                  className="form-control"
                  placeholder="Dr(a). Nome do profissional"
                  required
                  value={naForm.doctor}
                  onChange={(e) => setNaForm({ ...naForm, doctor: e.target.value })}
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label">Data</label>
                <input
                  className="form-control"
                  type="date"
                  required
                  min={todayISO}
                  value={naForm.date}
                  onChange={(e) => setNaForm({ ...naForm, date: e.target.value })}
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label">Horário</label>
                <input
                  className="form-control"
                  type="time"
                  required
                  value={naForm.time}
                  onChange={(e) => setNaForm({ ...naForm, time: e.target.value })}
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label">Tipo de consulta</label>
                <select
                  className="form-select"
                  required
                  value={naForm.type}
                  onChange={(e) => setNaForm({ ...naForm, type: e.target.value })}
                >
                  {['Primeira consulta', 'Retorno', 'Check-up', 'Urgência'].map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </div>
              <div className="col-sm-6">
                <label className="form-label">Modalidade</label>
                <select
                  className="form-select"
                  required
                  value={naForm.mode}
                  onChange={(e) => setNaForm({ ...naForm, mode: e.target.value })}
                >
                  {['Presencial', 'Telemedicina'].map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </div>
              <div className="col-12">
                <label className="form-label">Observações / preparo</label>
                <textarea
                  className="form-control"
                  rows="2"
                  placeholder="Ex.: trazer exames recentes, estar em jejum…"
                  value={naForm.notes}
                  onChange={(e) => setNaForm({ ...naForm, notes: e.target.value })}
                />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline-soft" onClick={() => setNewModalOpen(false)}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">Confirmar agendamento</button>
          </div>
        </form>
      </Modal>

      {/* MODAL: confirmar cancelamento */}
      <Modal show={cancelModalOpen} onClose={() => setCancelModalOpen(false)} title="Cancelar consulta">
        <div className="modal-body">
          <p className="mb-2">Tem certeza que deseja cancelar esta consulta?</p>
          <div className="card-soft" style={{ background: 'var(--ht-amber-50)', borderColor: '#FDE6B8' }}>
            <div className="d-flex gap-2 align-items-start">
              <span style={{ color: 'var(--ht-amber)', marginTop: 2 }}>
                <Icon name="alert-circle" />
              </span>
              <div>
                <div className="fw-semibold" style={{ color: '#92400E' }}>
                  Isto afeta sua reputação
                </div>
                <div className="small" style={{ color: '#92400E' }}>
                  Cada cancelamento reduz sua nota em 5%. Tente remarcar sempre que possível.
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-outline-soft" onClick={() => setCancelModalOpen(false)}>
            Manter consulta
          </button>
          <button type="button" className="btn btn-coral" onClick={confirmCancel}>
            Sim, cancelar
          </button>
        </div>
      </Modal>
    </main>
  );
}

/* Linha de informação da consulta */
function InfoRow({ icon, k, v, sub }) {
  return (
    <div className="appt-info-row">
      <span className="ic"><Icon name={icon} /></span>
      <div>
        <div className="k">{k}</div>
        <div className="v">{v}</div>
        {sub ? <div className="text-muted-2 small">{sub}</div> : null}
      </div>
    </div>
  );
}
