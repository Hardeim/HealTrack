/* =====================================================================
   Relatório — KPIs, reputação, gráfico, especialidades, conquistas.
   Portado de relatorio.html + relatorio.js.
   ===================================================================== */
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  stats, bySpecialty, byDoctor, attendanceRate,
  consecutiveAttendance, nextAppointment,
} from '../lib/store';
import { fmtDate, hoursUntil, MESES_CURTO } from '../lib/format';
import Icon from '../components/Icon';

function Kpi({ label, icon, iconColor, value, valueStyle, meta }) {
  return (
    <div className="kpi-card">
      <div className="kpi-head">
        <div className="kpi-label">{label}</div>
        <span className={`kpi-icon ${iconColor}`}><Icon name={icon} /></span>
      </div>
      <div className="kpi-value" style={valueStyle}>{value}</div>
      <div className="kpi-meta">{meta}</div>
    </div>
  );
}

/* Estrela individual: cheia, meia ou vazia */
function Star({ kind, index }) {
  if (kind === 'half') {
    return (
      <span className="star half">
        <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
          <defs>
            <linearGradient id={`halfGrad-${index}`} x1="0" x2="1" y1="0" y2="0">
              <stop offset="50%" stopColor="#FBBF24" />
              <stop offset="50%" stopColor="#E2E8F0" />
            </linearGradient>
          </defs>
          <polygon
            points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
            fill={`url(#halfGrad-${index})`}
            stroke="#FBBF24"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    );
  }
  const color = kind === 'filled' ? '#FBBF24' : '#E2E8F0';
  return (
    <span className={`star ${kind}`}>
      <Icon name="star" size={26} fill={color} stroke={color} />
    </span>
  );
}

export default function Relatorio() {
  const { appointments, reputation } = useApp();
  const [period, setPeriod] = useState('6m');

  const s = stats(appointments);
  const next = nextAppointment(appointments);
  const specialties = bySpecialty(appointments);
  const doctors = byDoctor(appointments);
  const todayISO = new Date().toISOString().slice(0, 10);

  // ---- KPIs de tempo ----
  let nextHoursLabel = '—', nextHoursSub = 'Agende para acompanhar.';
  if (next) {
    const h = Math.max(0, Math.round(hoursUntil(next.date, next.time)));
    if (h >= 48) {
      nextHoursLabel = Math.floor(h / 24) + 'd';
      nextHoursSub = `≈ ${h} horas restantes`;
    } else {
      nextHoursLabel = h + 'h';
      nextHoursSub = 'Falta pouco! Confirme presença.';
    }
  }

  const totalMin = appointments
    .filter((a) => a.status === 'confirmed' && a.date < todayISO)
    .reduce((acc, a) => acc + (a.duration || 30), 0);
  const hrs = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  const minutesSub = hrs > 0
    ? `≈ ${hrs}h${mins ? ' ' + mins + 'min' : ''} dedicadas à saúde`
    : 'Sem consultas concluídas ainda.';

  // ---- Reputação ----
  const score = Math.max(0, Math.min(5, reputation.score));
  const starKinds = [];
  for (let i = 1; i <= 5; i++) {
    if (score >= i) starKinds.push('filled');
    else if (score >= i - 0.5) starKinds.push('half');
    else starKinds.push('empty');
  }
  let repInsight;
  if (score >= 4.5) {
    repInsight = { icon: 'check-circle', color: 'var(--ht-green)', strong: 'Excelente!', text: 'Você está entre os 5% pacientes mais responsáveis da plataforma.' };
  } else if (score >= 3.5) {
    repInsight = { icon: 'info', color: 'var(--ht-blue)', strong: 'Boa pontuação.', text: 'Evite cancelamentos para chegar às 5 estrelas.' };
  } else {
    repInsight = { icon: 'alert-circle', color: 'var(--ht-coral)', strong: 'Atenção.', text: 'Sua nota está baixa. Que tal remarcar em vez de cancelar?' };
  }

  // ---- Gráfico: agrupa por mês ----
  const months = period === '3m' ? 3 : period === '12m' ? 12 : 6;
  const buckets = [];
  const now = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: MESES_CURTO[d.getMonth()],
      confirmed: 0,
      cancelled: 0,
    });
  }
  appointments.forEach((a) => {
    const b = buckets.find((x) => x.key === a.date.slice(0, 7));
    if (!b) return;
    if (a.status === 'confirmed') b.confirmed++;
    else if (a.status === 'cancelled') b.cancelled++;
  });
  const maxBucket = Math.max(1, ...buckets.map((b) => b.confirmed + b.cancelled));

  // ---- Conquistas ----
  const streak = consecutiveAttendance(appointments);
  const achievements = [
    { id: 'first', title: 'Primeira consulta', desc: 'Você começou sua jornada!', icon: 'heart', unlocked: s.confirmed >= 1 },
    { id: 'five', title: 'Cinco encontros', desc: '5 consultas concluídas.', icon: 'check-circle', unlocked: s.confirmed >= 5 },
    { id: 'streak3', title: 'Sequência de ouro', desc: '3 consultas seguidas sem faltar.', icon: 'trending-up', unlocked: streak >= 3 },
    { id: 'fivestars', title: '5 estrelas', desc: 'Reputação máxima na plataforma.', icon: 'star', unlocked: reputation.score >= 5 },
    { id: 'multi', title: 'Cuidado integral', desc: '3+ especialidades diferentes.', icon: 'shield', unlocked: specialties.length >= 3 },
    { id: 'noshow0', title: 'Zero no-show', desc: 'Nunca faltou a uma consulta marcada.', icon: 'check', unlocked: s.cancelled === 0 },
  ];
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const palette = ['var(--ht-blue)', 'var(--ht-coral)', 'var(--ht-green)', 'var(--ht-amber)', '#8B5CF6', '#0EA5E9'];
  const docPalette = ['#3B82F6', '#FB6A5C', '#10B981', '#F59E0B', '#8B5CF6'];

  return (
    <main className="app-main">
      <header className="page-header">
        <div>
          <h1 className="page-title">Relatório</h1>
          <p className="page-subtitle">
            Visão geral da sua jornada de cuidado com a saúde nos últimos meses.
          </p>
        </div>
        <div className="d-flex gap-2">
          <select
            className="form-select"
            style={{ width: 200 }}
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            <option value="6m">Últimos 6 meses</option>
            <option value="3m">Últimos 3 meses</option>
            <option value="12m">Últimos 12 meses</option>
          </select>
        </div>
      </header>

      {/* KPIs principais */}
      <section className="row g-3">
        <div className="col-sm-6 col-xl-3">
          <Kpi label="Consultas agendadas" icon="check-circle" iconColor="green" value={s.confirmed}
            meta={<span className="kpi-trend up"><Icon name="trending-up" size={14} />+2 vs. mês anterior</span>} />
        </div>
        <div className="col-sm-6 col-xl-3">
          <Kpi label="Consultas canceladas" icon="x-circle" iconColor="coral" value={s.cancelled}
            meta={s.cancelled === 0 ? 'Zero cancelamentos — continue assim!' : `${s.cancelled} cancelamento(s) este período.`} />
        </div>
        <div className="col-sm-6 col-xl-3">
          <Kpi label="Data da próxima consulta" icon="calendar" iconColor="blue"
            value={next ? fmtDate(next.date, { short: true }) : '—'}
            valueStyle={{ fontSize: '1.55rem' }}
            meta={next ? `${next.doctor} · ${next.time}` : 'Nenhuma consulta agendada.'} />
        </div>
        <div className="col-sm-6 col-xl-3">
          <Kpi label="Horas até a próxima" icon="clock" iconColor="amber"
            value={nextHoursLabel} meta={nextHoursSub} />
        </div>
      </section>

      {/* KPIs secundários */}
      <section className="row g-3 mt-1">
        <div className="col-sm-6 col-xl-3">
          <Kpi label="Taxa de comparecimento" icon="check" iconColor="green"
            value={<>{attendanceRate(appointments)}%</>} meta="Sobre o total de consultas marcadas." />
        </div>
        <div className="col-sm-6 col-xl-3">
          <Kpi label="Especialidades distintas" icon="stethoscope" iconColor="blue"
            value={specialties.length} meta="Diversidade de cuidado." />
        </div>
        <div className="col-sm-6 col-xl-3">
          <Kpi label="Sequência de presença" icon="trending-up" iconColor="amber"
            value={streak} meta="Consultas seguidas sem faltar." />
        </div>
        <div className="col-sm-6 col-xl-3">
          <Kpi label="Tempo total em consultas" icon="clock" iconColor="coral"
            value={<>{totalMin}<span style={{ fontSize: '1rem', color: 'var(--ht-gray-500)', fontWeight: 500 }}>&nbsp;min</span></>}
            meta={minutesSub} />
        </div>
      </section>

      {/* REPUTAÇÃO + GRÁFICO */}
      <section className="row g-3 mt-1">
        <div className="col-lg-5">
          <div className="reputation-card h-100">
            <div className="rep-head">
              <div>
                <div className="rep-label">Reputação do paciente</div>
                <h3 className="rep-title">Sua nota de compromisso</h3>
                <p className="rep-sub">Comece com 5 estrelas — cada cancelamento reduz 5%.</p>
              </div>
              <span className="kpi-icon coral"><Icon name="heart" /></span>
            </div>
            <div className="rep-score">
              <span className="num">{score.toFixed(2).replace('.', ',')}</span>
              <span className="max">/ 5,00</span>
            </div>
            <div className="stars" aria-label="Avaliação em estrelas">
              {starKinds.map((k, i) => <Star key={i} kind={k} index={i + 1} />)}
            </div>
            <div className="rep-bar-wrap">
              <div className="rep-bar">
                <div style={{ width: ((score / 5) * 100).toFixed(1) + '%' }} />
              </div>
              <div className="rep-foot">
                <span>0</span>
                <span>{reputation.cancels || 0} cancelamento(s)</span>
                <span>5</span>
              </div>
            </div>
            <div className="mt-3">
              <div className="card-soft" style={{ background: '#fff' }}>
                <div className="d-flex gap-2 align-items-start">
                  <span style={{ color: repInsight.color }}><Icon name={repInsight.icon} /></span>
                  <div className="small">
                    <strong>{repInsight.strong}</strong> {repInsight.text}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="chart-card h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="card-section-title">Histórico de consultas</div>
                <h3 className="h5 mb-0">Agendadas vs. canceladas</h3>
              </div>
              <div className="chart-legend">
                <span><span className="swatch" style={{ background: 'var(--ht-blue)' }} />Agendadas</span>
                <span><span className="swatch" style={{ background: 'var(--ht-coral)' }} />Canceladas</span>
              </div>
            </div>
            <div
              className="chart-bars"
              style={{ gridTemplateColumns: `repeat(${buckets.length}, 1fr)` }}
              aria-hidden="true"
            >
              {buckets.map((b) => {
                const total = b.confirmed + b.cancelled;
                const totalH = total === 0 ? 0 : Math.max(8, (total / maxBucket) * 160);
                const confH = total === 0 ? 0 : (b.confirmed / total) * totalH;
                const canH = total === 0 ? 0 : (b.cancelled / total) * totalH;
                return (
                  <div className="col" key={b.key}>
                    <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', width: '100%', justifyContent: 'center' }}>
                      <div className="stack" style={{ height: totalH }}>
                        {b.cancelled > 0 && <div className="bar b2" style={{ height: canH }} />}
                        {b.confirmed > 0 && <div className="bar" style={{ height: confH }} />}
                        {total === 0 && (
                          <div style={{ height: 6, background: 'var(--ht-gray-100)', borderRadius: 3 }} />
                        )}
                      </div>
                    </div>
                    <div className="lbl">{b.label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ESPECIALIDADES + TOP MÉDICOS */}
      <section className="row g-3 mt-1">
        <div className="col-lg-6">
          <div className="card h-100">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <div className="card-section-title">Especialidades</div>
                  <h3 className="h5 mb-0">Por onde você mais foi</h3>
                </div>
                <span className="kpi-icon blue"><Icon name="bar-chart" /></span>
              </div>
              {specialties.length === 0 ? (
                <p className="text-muted-2 small mb-0 py-3">Sem dados ainda.</p>
              ) : (
                specialties.map((sp, i) => (
                  <div className="mb-3" key={sp.name}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="fw-semibold">{sp.name}</span>
                      <span className="text-muted-2 small">
                        {sp.count} consulta{sp.count > 1 ? 's' : ''}
                      </span>
                    </div>
                    <div style={{ height: 10, background: 'var(--ht-gray-100)', borderRadius: 999, overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: ((sp.count / specialties[0].count) * 100) + '%',
                          background: palette[i % palette.length],
                          borderRadius: 999,
                          transition: 'width .4s ease',
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card h-100">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <div className="card-section-title">Profissionais mais consultados</div>
                  <h3 className="h5 mb-0">Seu círculo de cuidado</h3>
                </div>
                <span className="kpi-icon coral"><Icon name="stethoscope" /></span>
              </div>
              {doctors.length === 0 ? (
                <p className="text-muted-2 small mb-0 py-3">Sem dados ainda.</p>
              ) : (
                doctors.slice(0, 5).map((doc, i) => {
                  const parts = doc.name.replace(/^Dr[a]?\.\s*/i, '').split(/\s+/);
                  const ini = ((parts[0]?.[0] || '') + (parts[parts.length - 1]?.[0] || '')).toUpperCase();
                  const color = docPalette[i % docPalette.length];
                  return (
                    <div
                      key={doc.name}
                      className="d-flex align-items-center gap-3 py-2"
                      style={{ borderBottom: '1px solid var(--ht-gray-100)' }}
                    >
                      <div style={{ width: 24, textAlign: 'center', fontWeight: 700, color: 'var(--ht-gray-400)', fontSize: '0.95rem' }}>
                        #{i + 1}
                      </div>
                      <div
                        style={{
                          width: 42, height: 42, borderRadius: '50%',
                          background: color + '22', color,
                          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 700, fontSize: '0.9rem', flexShrink: 0,
                        }}
                      >
                        {ini}
                      </div>
                      <div className="flex-grow-1 min-w-0">
                        <div className="fw-semibold text-truncate">{doc.name}</div>
                        <div className="text-muted-2 small">{doc.specialty}</div>
                      </div>
                      <div className="text-end">
                        <div className="fw-semibold">{doc.count}x</div>
                        <div className="text-muted-2 small">consultas</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>

      {/* CONQUISTAS */}
      <section className="card mt-3">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <div className="card-section-title">Conquistas</div>
              <h3 className="h5 mb-0">Marcos da sua jornada</h3>
            </div>
            <div className="text-end">
              <div className="fw-semibold">{unlockedCount} / {achievements.length}</div>
              <div className="text-muted-2 small">desbloqueadas</div>
            </div>
          </div>
          <div className="row g-3">
            {achievements.map((a) => (
              <div className="col-6 col-md-4 col-lg-2" key={a.id}>
                <div
                  style={{
                    borderRadius: 14, padding: '1rem 0.85rem', textAlign: 'center',
                    background: a.unlocked ? 'linear-gradient(135deg, var(--ht-amber-50) 0%, #fff 100%)' : 'var(--ht-gray-50)',
                    border: '1px solid ' + (a.unlocked ? '#FDE6B8' : 'var(--ht-gray-200)'),
                    opacity: a.unlocked ? 1 : 0.55, height: '100%',
                  }}
                >
                  <div
                    style={{
                      width: 48, height: 48, borderRadius: '50%',
                      background: a.unlocked ? 'linear-gradient(135deg, #FBBF24, #FB6A5C)' : 'var(--ht-gray-200)',
                      color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      marginBottom: '0.5rem',
                      boxShadow: a.unlocked ? '0 6px 14px rgba(251,191,36,.35)' : 'none',
                    }}
                  >
                    <Icon name={a.icon} size={22} />
                  </div>
                  <div className="fw-semibold" style={{ fontSize: '0.88rem' }}>{a.title}</div>
                  <div className="text-muted-2" style={{ fontSize: '0.74rem', lineHeight: 1.3, marginTop: 2 }}>
                    {a.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RECOMENDAÇÕES */}
      <section className="card mt-3">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <div className="card-section-title">Recomendações</div>
              <h3 className="h5 mb-0">Pequenos hábitos, grandes resultados</h3>
            </div>
          </div>
          <div className="row g-3">
            {[
              { icon: 'bell', color: 'blue', title: 'Ative os lembretes', text: 'Receba notificações 24h e 2h antes da consulta. Reduz o no-show em até 70%.' },
              { icon: 'calendar', color: 'green', title: 'Marque com antecedência', text: 'Consultas agendadas com 7+ dias têm 3x mais chance de acontecer.' },
              { icon: 'heart', color: 'coral', title: 'Remarque, não cancele', text: 'Remarcar preserva sua nota. Cancelar reduz 5% por evento.' },
            ].map((r) => (
              <div className="col-md-4" key={r.title}>
                <div className="card-soft h-100">
                  <span className={`kpi-icon ${r.color}`}><Icon name={r.icon} /></span>
                  <h6 className="mt-2 mb-1">{r.title}</h6>
                  <p className="text-muted-2 small mb-0">{r.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
