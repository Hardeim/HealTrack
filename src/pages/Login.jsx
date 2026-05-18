/* =====================================================================
   Login — tela de acesso e cadastro.
   Portado de index.html + login.js.
   ===================================================================== */
import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Logo from '../components/Logo';
import Icon from '../components/Icon';

// ---- Máscaras (portadas de login.js) ----
function maskCPF(v) {
  v = v.replace(/\D/g, '').slice(0, 11);
  return v
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1-$2');
}
function maskPhone(v) {
  v = v.replace(/\D/g, '').slice(0, 11);
  if (v.length <= 10) {
    return v.replace(/^(\d{2})(\d{0,4})(\d{0,4}).*/, (_, a, b, c) => {
      let out = '';
      if (a) out = '(' + a + ')';
      if (b) out += ' ' + b;
      if (c) out += '-' + c;
      return out.trim();
    });
  }
  return v.replace(/^(\d{2})(\d{5})(\d{0,4}).*/, '($1) $2-$3');
}
function passwordStrength(p) {
  let s = 0;
  if (p.length >= 8) s++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
  if (/\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
}
const STRENGTH_LABEL = ['', 'Fraca', 'Razoável', 'Boa', 'Forte'];
const STRENGTH_COLOR = ['var(--ht-gray-200)', 'var(--ht-coral)', 'var(--ht-amber)', 'var(--ht-blue)', 'var(--ht-green)'];

function Feature({ icon, title, text }) {
  return (
    <div className="auth-feature">
      <span className="auth-feature-icon"><Icon name={icon} /></span>
      <h6>{title}</h6>
      <p>{text}</p>
    </div>
  );
}

export default function Login() {
  const { login, register, showToast } = useApp();
  const navigate = useNavigate();

  const [tab, setTab] = useState('login');
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [showRegPw, setShowRegPw] = useState(false);

  const loginFormRef = useRef(null);
  const registerFormRef = useRef(null);

  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [reg, setReg] = useState({ name: '', email: '', cpf: '', phone: '', password: '', terms: false });

  const strength = passwordStrength(reg.password);

  function handleLogin(e) {
    e.preventDefault();
    const form = loginFormRef.current;
    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      showToast({ variant: 'error', title: 'Verifique os campos', message: 'Preencha e-mail e senha corretamente.' });
      return;
    }
    login(loginData.email);
    showToast({ variant: 'success', title: 'Bem-vinda!', message: 'Estamos te redirecionando…' });
    setTimeout(() => navigate('/agendamento'), 600);
  }

  function handleRegister(e) {
    e.preventDefault();
    const form = registerFormRef.current;
    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      showToast({ variant: 'error', title: 'Quase lá', message: 'Revise os campos destacados.' });
      return;
    }
    register({
      name: reg.name.trim(),
      email: reg.email.trim(),
      cpf: reg.cpf,
      phone: reg.phone,
    });
    showToast({ variant: 'success', title: 'Conta criada!', message: 'Vamos configurar seu perfil.' });
    setTimeout(() => navigate('/perfil'), 700);
  }

  function handleDemo() {
    login('mariana.almeida@email.com');
    showToast({ variant: 'info', title: 'Conta demo ativada', message: 'Explorando como Mariana Almeida.' });
    setTimeout(() => navigate('/agendamento'), 500);
  }

  return (
    <main className="auth-shell">
      {/* ===== Lado esquerdo: marca + slogan ===== */}
      <section className="auth-brand">
        <div className="auth-deco">
          <span className="blob blob-1" />
          <span className="blob blob-2" />
        </div>

        <div>
          <Logo size="xl" />
          <p className="text-muted-2 mt-2 mb-0" style={{ fontWeight: 500 }}>
            Acompanhe sua saúde.
          </p>
        </div>

        <div>
          <h1 className="auth-tagline">
            A gestão da sua saúde, <em>sem faltas</em> e sem esquecimentos.
          </h1>
          <p className="auth-sub">
            Agende, lembre e acompanhe suas consultas em um só lugar. Construa sua
            reputação como paciente responsável e cuide do que importa.
          </p>

          <div className="auth-feature-grid">
            <Feature icon="calendar" title="Agenda inteligente" text="Próximas consultas com lembretes automáticos." />
            <Feature icon="shield" title="Reputação positiva" text="Mostre seu compromisso com clínicas e médicos." />
            <Feature icon="bell" title="Alertas claros" text="Você nunca perde uma data importante." />
            <Feature icon="heart" title="Saúde como hábito" text="Acompanhe seu histórico e indicadores." />
          </div>
        </div>

        <div className="text-muted-2 small">© 2026 HealTrack · Termos · Privacidade</div>
      </section>

      {/* ===== Lado direito: formulário ===== */}
      <section className="auth-form-wrap">
        <div className="auth-form">
          <h2 className="h3 mb-1">
            {tab === 'login' ? 'Bem-vinda de volta' : 'Crie sua conta'}
          </h2>
          <p className="text-muted-2 mb-4">
            {tab === 'login'
              ? 'Entre na sua conta para continuar acompanhando sua saúde.'
              : 'Em menos de um minuto você já pode agendar sua primeira consulta.'}
          </p>

          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              className={tab === 'login' ? 'active' : ''}
              onClick={() => setTab('login')}
              role="tab"
              aria-selected={tab === 'login'}
            >
              Acessar
            </button>
            <button
              type="button"
              className={tab === 'register' ? 'active' : ''}
              onClick={() => setTab('register')}
              role="tab"
              aria-selected={tab === 'register'}
            >
              Criar conta
            </button>
          </div>

          {/* ---- LOGIN ---- */}
          {tab === 'login' && (
            <form ref={loginFormRef} className="auth-pane" noValidate onSubmit={handleLogin}>
              <div className="mb-3">
                <label className="form-label" htmlFor="loginEmail">E-mail</label>
                <div className="input-group">
                  <span className="input-group-text"><Icon name="mail" /></span>
                  <input
                    type="email"
                    className="form-control"
                    id="loginEmail"
                    placeholder="voce@email.com"
                    required
                    autoComplete="email"
                    value={loginData.email}
                    onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                  />
                  <div className="invalid-feedback">Informe um e-mail válido.</div>
                </div>
              </div>

              <div className="mb-2">
                <div className="d-flex justify-content-between align-items-center">
                  <label className="form-label mb-0" htmlFor="loginPassword">Senha</label>
                  <a href="#" className="small text-decoration-none" style={{ color: 'var(--ht-blue)' }}>
                    Esqueceu?
                  </a>
                </div>
                <div className="input-group mt-1">
                  <span className="input-group-text"><Icon name="lock" /></span>
                  <input
                    type={showLoginPw ? 'text' : 'password'}
                    className="form-control"
                    id="loginPassword"
                    placeholder="Sua senha"
                    required
                    minLength={6}
                    autoComplete="current-password"
                    value={loginData.password}
                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                  />
                  <button
                    className="btn btn-outline-soft"
                    type="button"
                    tabIndex={-1}
                    aria-label="Mostrar senha"
                    onClick={() => setShowLoginPw((v) => !v)}
                  >
                    <Icon name={showLoginPw ? 'eye-off' : 'eye'} size={16} />
                  </button>
                  <div className="invalid-feedback">Digite ao menos 6 caracteres.</div>
                </div>
              </div>

              <div className="form-check mt-3 mb-4">
                <input className="form-check-input" type="checkbox" id="remember" />
                <label className="form-check-label small" htmlFor="remember">
                  Manter conectado neste dispositivo
                </label>
              </div>

              <button type="submit" className="btn btn-primary w-100">Entrar</button>

              <div className="auth-divider">ou</div>
              <button type="button" className="btn btn-outline-soft w-100" onClick={handleDemo}>
                Entrar com conta demo
              </button>
            </form>
          )}

          {/* ---- CADASTRO ---- */}
          {tab === 'register' && (
            <form ref={registerFormRef} className="auth-pane" noValidate onSubmit={handleRegister}>
              <div className="mb-3">
                <label className="form-label" htmlFor="regName">Nome completo</label>
                <input
                  type="text"
                  className="form-control"
                  id="regName"
                  placeholder="Como devemos te chamar?"
                  required
                  minLength={3}
                  value={reg.name}
                  onChange={(e) => setReg({ ...reg, name: e.target.value })}
                />
                <div className="invalid-feedback">Informe seu nome completo.</div>
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="regEmail">E-mail</label>
                <div className="input-group">
                  <span className="input-group-text"><Icon name="mail" /></span>
                  <input
                    type="email"
                    className="form-control"
                    id="regEmail"
                    placeholder="voce@email.com"
                    required
                    value={reg.email}
                    onChange={(e) => setReg({ ...reg, email: e.target.value })}
                  />
                  <div className="invalid-feedback">Informe um e-mail válido.</div>
                </div>
              </div>

              <div className="row g-3">
                <div className="col-sm-6">
                  <label className="form-label" htmlFor="regCpf">CPF</label>
                  <input
                    type="text"
                    className="form-control"
                    id="regCpf"
                    placeholder="000.000.000-00"
                    required
                    value={reg.cpf}
                    onChange={(e) => setReg({ ...reg, cpf: maskCPF(e.target.value) })}
                  />
                  <div className="invalid-feedback">CPF é obrigatório.</div>
                </div>
                <div className="col-sm-6">
                  <label className="form-label" htmlFor="regPhone">Telefone</label>
                  <input
                    type="tel"
                    className="form-control"
                    id="regPhone"
                    placeholder="(11) 90000-0000"
                    required
                    value={reg.phone}
                    onChange={(e) => setReg({ ...reg, phone: maskPhone(e.target.value) })}
                  />
                  <div className="invalid-feedback">Informe um telefone válido.</div>
                </div>
              </div>

              <div className="mt-3">
                <label className="form-label" htmlFor="regPassword">Senha</label>
                <div className="input-group">
                  <span className="input-group-text"><Icon name="lock" /></span>
                  <input
                    type={showRegPw ? 'text' : 'password'}
                    className="form-control"
                    id="regPassword"
                    placeholder="Mínimo 8 caracteres"
                    required
                    minLength={8}
                    value={reg.password}
                    onChange={(e) => setReg({ ...reg, password: e.target.value })}
                  />
                  <button
                    className="btn btn-outline-soft"
                    type="button"
                    tabIndex={-1}
                    aria-label="Mostrar senha"
                    onClick={() => setShowRegPw((v) => !v)}
                  >
                    <Icon name={showRegPw ? 'eye-off' : 'eye'} size={16} />
                  </button>
                  <div className="invalid-feedback">Senha precisa ter ao menos 8 caracteres.</div>
                </div>
                <div className="d-flex gap-1 mt-2" aria-hidden="true">
                  {[0, 1, 2, 3].map((i) => (
                    <span
                      key={i}
                      style={{
                        flex: 1,
                        height: 4,
                        borderRadius: 2,
                        background: i < strength ? STRENGTH_COLOR[strength] : 'var(--ht-gray-200)',
                      }}
                    />
                  ))}
                </div>
                <small
                  className="text-muted-2"
                  style={{ color: reg.password ? STRENGTH_COLOR[strength] : undefined }}
                >
                  {reg.password
                    ? 'Força da senha: ' + STRENGTH_LABEL[strength]
                    : 'Use letras, números e um símbolo para uma senha forte.'}
                </small>
              </div>

              <div className="form-check mt-3 mb-3">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="regTerms"
                  required
                  checked={reg.terms}
                  onChange={(e) => setReg({ ...reg, terms: e.target.checked })}
                />
                <label className="form-check-label small" htmlFor="regTerms">
                  Concordo com os{' '}
                  <a href="#" className="text-decoration-none" style={{ color: 'var(--ht-blue)' }}>
                    Termos de Uso
                  </a>{' '}
                  e a{' '}
                  <a href="#" className="text-decoration-none" style={{ color: 'var(--ht-blue)' }}>
                    Política de Privacidade
                  </a>.
                </label>
                <div className="invalid-feedback">É preciso aceitar para continuar.</div>
              </div>

              <button type="submit" className="btn btn-primary w-100">Criar minha conta</button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
