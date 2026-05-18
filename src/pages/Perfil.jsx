/* =====================================================================
   Perfil — dados pessoais, saúde, plano e contato de emergência.
   Portado de perfil.html + perfil.js.
   ===================================================================== */
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { fmtDate } from '../lib/format';
import Icon from '../components/Icon';

const FIELDS = [
  { key: 'name', label: 'Nome completo' },
  { key: 'email', label: 'E-mail', type: 'email' },
  { key: 'phone', label: 'Telefone', type: 'tel' },
  { key: 'cpf', label: 'CPF' },
  { key: 'motherName', label: 'Nome da mãe' },
  { key: 'fatherName', label: 'Nome do pai' },
  { key: 'address', label: 'Endereço', full: true },
  { key: 'zip', label: 'CEP' },
  { key: 'cityState', label: 'Cidade / Estado' },
];

function ageFrom(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00');
  const now = new Date();
  let a = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) a--;
  return a;
}
function bmiCat(b) {
  if (b < 18.5) return { label: 'Abaixo do peso', color: 'var(--ht-amber)' };
  if (b < 25) return { label: 'Saudável', color: 'var(--ht-green)' };
  if (b < 30) return { label: 'Sobrepeso', color: 'var(--ht-amber)' };
  return { label: 'Obesidade', color: 'var(--ht-coral)' };
}

export default function Perfil() {
  const { user, register, showToast } = useApp();
  const u = user || {};

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(() => {
    const d = {};
    FIELDS.forEach((f) => { d[f.key] = u[f.key] || ''; });
    return d;
  });

  function startEdit() {
    const d = {};
    FIELDS.forEach((f) => { d[f.key] = u[f.key] || ''; });
    setDraft(d);
    setEditing(true);
  }

  function handleSave(e) {
    e.preventDefault();
    register(draft);
    setEditing(false);
    showToast({ variant: 'success', title: 'Perfil atualizado', message: 'Suas alterações foram salvas com sucesso.' });
  }

  // Saúde
  const age = ageFrom(u.birthDate);
  let bmi = null, bmiInfo = null;
  if (u.heightCm && u.weightKg) {
    bmi = u.weightKg / Math.pow(u.heightCm / 100, 2);
    bmiInfo = bmiCat(bmi);
  }

  const ins = u.insurance || {};
  const ec = u.emergencyContact || {};
  const ecInitials = ec.name
    ? ((ec.name.split(/\s+/)[0]?.[0] || '') + (ec.name.split(/\s+/).slice(-1)[0]?.[0] || '')).toUpperCase()
    : '—';
  const memberSince = u.memberSince
    ? fmtDate(u.memberSince).slice(3) // "MM/AAAA"
    : '—';

  return (
    <main className="app-main">
      <header className="page-header">
        <div>
          <h1 className="page-title">Meu perfil</h1>
          <p className="page-subtitle">
            Mantenha seus dados sempre atualizados — eles aparecem nas suas confirmações de consulta.
          </p>
        </div>
        <div className="d-flex gap-2">
          {editing && (
            <button
              type="button"
              className="btn btn-outline-soft d-inline-flex align-items-center gap-2"
              onClick={() => setEditing(false)}
            >
              <Icon name="x" size={16} /> Cancelar
            </button>
          )}
          <button
            type="button"
            className={'btn d-inline-flex align-items-center gap-2 ' + (editing ? 'btn-outline-soft' : 'btn-primary')}
            onClick={() => (editing ? setEditing(false) : startEdit())}
          >
            <Icon name="edit" size={16} /> {editing ? 'Cancelar edição' : 'Editar dados'}
          </button>
        </div>
      </header>

      {/* HERO */}
      <section className="profile-hero">
        <div className="profile-avatar">{(u.avatarInitials || 'U').slice(0, 2)}</div>
        <div className="profile-meta flex-grow-1">
          <p className="name">{u.name || '—'}</p>
          <div className="id-row">
            <span>ID do paciente</span>
            <span className="id-tag">{u.id || 'HT-0000-00000'}</span>
            <span className="status-pill status-confirmed">Conta verificada</span>
          </div>
        </div>
        <div className="text-end d-none d-md-block">
          <div className="text-muted-2 small">Membro desde</div>
          <div className="fw-semibold">{memberSince}</div>
        </div>
      </section>

      {/* DADOS PESSOAIS */}
      <section className="card mt-4">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h2 className="h5 mb-1">Dados pessoais</h2>
              <p className="text-muted-2 mb-0 small">
                Informações usadas em atendimentos e cadastros médicos.
              </p>
            </div>
            <span className="status-pill status-confirmed d-none d-sm-inline-flex">100% completo</span>
          </div>

          <form className="mt-3" onSubmit={handleSave}>
            <div className="field-grid">
              {FIELDS.map((f) => (
                <div key={f.key} className={f.full ? 'field-full' : undefined}>
                  <div className="field-label">{f.label}</div>
                  {editing ? (
                    <input
                      className="form-control"
                      type={f.type || 'text'}
                      required={['name', 'email', 'phone', 'cpf'].includes(f.key)}
                      minLength={f.key === 'name' ? 3 : undefined}
                      value={draft[f.key]}
                      onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
                    />
                  ) : (
                    <div className="field-value">{u[f.key] || '—'}</div>
                  )}
                </div>
              ))}
            </div>

            {editing && (
              <div className="d-flex justify-content-end mt-4">
                <button type="submit" className="btn btn-primary d-inline-flex align-items-center gap-2">
                  <Icon name="check" size={16} /> Salvar alterações
                </button>
              </div>
            )}
          </form>
        </div>
      </section>

      {/* INFORMAÇÕES DE SAÚDE + PLANO */}
      <section className="row g-3 mt-1">
        <div className="col-lg-7">
          <div className="card h-100">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <div className="card-section-title">Informações de saúde</div>
                  <h2 className="h5 mb-0">Seu perfil clínico</h2>
                </div>
                <span className="kpi-icon coral"><Icon name="heart" /></span>
              </div>

              <div className="field-grid">
                <div>
                  <div className="field-label">Data de nascimento</div>
                  <div className="field-value">
                    {u.birthDate ? fmtDate(u.birthDate) : '—'}{' '}
                    {age !== '' && <span className="text-muted-2">({age} anos)</span>}
                  </div>
                </div>
                <div>
                  <div className="field-label">Sexo</div>
                  <div className="field-value">{u.gender || '—'}</div>
                </div>
                <div>
                  <div className="field-label">Tipo sanguíneo</div>
                  <div className="field-value">
                    <span
                      className="badge"
                      style={{ background: 'var(--ht-coral)', color: '#fff', fontSize: '0.95rem', padding: '0.35rem 0.6rem', borderRadius: 6 }}
                    >
                      {u.bloodType || '—'}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="field-label">Altura</div>
                  <div className="field-value">{u.heightCm ? `${u.heightCm} cm` : '—'}</div>
                </div>
                <div>
                  <div className="field-label">Peso</div>
                  <div className="field-value">{u.weightKg ? `${u.weightKg} kg` : '—'}</div>
                </div>
                <div>
                  <div className="field-label">IMC</div>
                  <div className="field-value">
                    {bmi ? bmi.toFixed(1).replace('.', ',') : '—'}{' '}
                    {bmiInfo && (
                      <span className="text-muted-2 small" style={{ color: bmiInfo.color }}>
                        · {bmiInfo.label}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <hr className="my-4" style={{ borderColor: 'var(--ht-gray-100)' }} />

              <div>
                <div className="field-label mb-2">Alergias</div>
                <div className="d-flex flex-wrap gap-2">
                  {u.allergies && u.allergies.length ? (
                    u.allergies.map((a) => (
                      <span
                        key={a}
                        style={{ background: '#FEE2E2', color: '#991B1B', padding: '0.3rem 0.7rem', borderRadius: 999, fontSize: '0.82rem', fontWeight: 600 }}
                      >
                        {a}
                      </span>
                    ))
                  ) : (
                    <span className="text-muted-2 small">Nenhuma alergia registrada</span>
                  )}
                </div>
              </div>

              <div className="mt-3">
                <div className="field-label mb-2">Condições crônicas</div>
                <div className="d-flex flex-wrap gap-2">
                  {u.chronicConditions && u.chronicConditions.length ? (
                    u.chronicConditions.map((c) => (
                      <span
                        key={c}
                        style={{ background: '#FEF3C7', color: '#92400E', padding: '0.3rem 0.7rem', borderRadius: 999, fontSize: '0.82rem', fontWeight: 600 }}
                      >
                        {c}
                      </span>
                    ))
                  ) : (
                    <span className="text-muted-2 small">Nenhuma condição registrada</span>
                  )}
                </div>
              </div>

              <div className="mt-3">
                <div className="field-label mb-2">Medicações em uso</div>
                {u.medications && u.medications.length ? (
                  u.medications.map((m) => (
                    <div
                      key={m.name}
                      className="d-flex align-items-center gap-3 py-2"
                      style={{ borderBottom: '1px solid var(--ht-gray-100)' }}
                    >
                      <span className="kpi-icon blue" style={{ width: 36, height: 36 }}>
                        <Icon name="plus" size={16} />
                      </span>
                      <div className="flex-grow-1">
                        <div className="fw-semibold">{m.name}</div>
                        <div className="text-muted-2 small">{m.schedule}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <span className="text-muted-2 small">Sem medicações em uso</span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          {/* Plano de saúde */}
          <div className="card">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <div className="card-section-title">Plano de saúde</div>
                  <h2 className="h5 mb-0">{ins.provider || '—'}</h2>
                  <div className="text-muted-2 small">{ins.plan || '—'}</div>
                </div>
                <span className="kpi-icon blue"><Icon name="shield" /></span>
              </div>

              <div
                style={{
                  background: 'linear-gradient(135deg, var(--ht-blue) 0%, #6CA4FF 100%)',
                  color: '#fff', borderRadius: 12, padding: '1.1rem',
                  position: 'relative', overflow: 'hidden',
                }}
              >
                <div style={{ position: 'absolute', right: -30, top: -30, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,.1)' }} />
                <div style={{ position: 'absolute', right: -50, bottom: -50, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,.06)' }} />
                <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.85 }}>
                  Carteirinha
                </div>
                <div style={{ fontFamily: 'ui-monospace, monospace', fontSize: '1.1rem', letterSpacing: '0.05em', marginTop: '0.5rem' }}>
                  {ins.cardNumber || '— — — —'}
                </div>
                <div className="d-flex justify-content-between mt-3" style={{ fontSize: '0.78rem', opacity: 0.9 }}>
                  <div>
                    <div style={{ opacity: 0.7 }}>Titular</div>
                    <div className="fw-semibold">
                      {(u.name || '').split(' ').slice(0, 2).join(' ') || '—'}
                    </div>
                  </div>
                  <div>
                    <div style={{ opacity: 0.7 }}>Tipo</div>
                    <div className="fw-semibold">{ins.type || '—'}</div>
                  </div>
                  <div>
                    <div style={{ opacity: 0.7 }}>Validade</div>
                    <div className="fw-semibold">{ins.validUntil ? fmtDate(ins.validUntil) : '—'}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contato de emergência */}
          <div className="card mt-3">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <div className="card-section-title">Contato de emergência</div>
                  <h2 className="h5 mb-0">Em caso de necessidade</h2>
                </div>
                <span className="kpi-icon amber"><Icon name="phone" /></span>
              </div>
              <div className="d-flex align-items-center gap-3">
                <div
                  className="profile-avatar"
                  style={{ width: 48, height: 48, fontSize: '1.1rem', background: 'linear-gradient(135deg, var(--ht-amber), #FFC44D)' }}
                >
                  {ecInitials}
                </div>
                <div className="flex-grow-1">
                  <div className="fw-semibold">{ec.name || '—'}</div>
                  <div className="text-muted-2 small">
                    {ec.relation || '—'} · {ec.phone || '—'}
                  </div>
                </div>
                <a
                  className="btn btn-outline-soft d-inline-flex align-items-center gap-2"
                  href={ec.phone ? 'tel:' + ec.phone.replace(/\D/g, '') : '#'}
                >
                  <Icon name="phone" size={16} /> Ligar
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PREFERÊNCIAS */}
      <section className="row g-3 mt-1">
        <div className="col-md-6">
          <div className="card-soft h-100">
            <div className="card-section-title">Preferências de comunicação</div>
            {[
              { id: 'prefEmail', label: 'Lembretes por e-mail', def: true },
              { id: 'prefSms', label: 'Lembretes por SMS', def: true },
              { id: 'prefPush', label: 'Notificações no app', def: false },
            ].map((p) => (
              <div className="form-check form-switch mb-2" key={p.id}>
                <input className="form-check-input" type="checkbox" id={p.id} defaultChecked={p.def} />
                <label className="form-check-label" htmlFor={p.id}>{p.label}</label>
              </div>
            ))}
          </div>
        </div>
        <div className="col-md-6">
          <div className="card-soft h-100">
            <div className="card-section-title">Segurança</div>
            <button className="btn btn-outline-soft w-100 mb-2 d-flex align-items-center justify-content-between">
              Alterar senha <Icon name="chevron-right" size={16} />
            </button>
            <button className="btn btn-outline-soft w-100 mb-2 d-flex align-items-center justify-content-between">
              Verificação em duas etapas <span className="status-pill status-pending">Pendente</span>
            </button>
            <button
              className="btn btn-outline-soft w-100 d-flex align-items-center justify-content-between"
              style={{ color: 'var(--ht-coral)' }}
            >
              Excluir conta <Icon name="chevron-right" size={16} />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
