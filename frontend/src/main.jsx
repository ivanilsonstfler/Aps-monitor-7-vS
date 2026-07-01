import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Shield, UserRound, Activity, MapPin, Database, BarChart3, HeartPulse } from 'lucide-react';
import './style.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const perfis = [
  { codigo: 'ADMIN', nome: 'Administrador', icon: Shield, desc: 'Gestão total do sistema' },
  { codigo: 'GM', nome: 'Gestor Municipal', icon: BarChart3, desc: 'Indicadores e relatórios' },
  { codigo: 'ENF', nome: 'Enfermeiro', icon: HeartPulse, desc: 'Equipe, metas e produção' },
  { codigo: 'ACS', nome: 'ACS', icon: MapPin, desc: 'Microárea e visitas' },
  { codigo: 'VEPI', nome: 'Vigilância Epidemiológica', icon: Activity, desc: 'Agravos e surtos' },
  { codigo: 'VSAN', nome: 'Vigilância Sanitária', icon: Activity, desc: 'Fiscalizações' },
  { codigo: 'VAMB', nome: 'Vigilância Ambiental', icon: Activity, desc: 'Vetores e saneamento' }
];

function App() {
  const [tela, setTela] = useState('splash');
  const [perfil, setPerfil] = useState(null);
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [erro, setErro] = useState('');

  async function login(e) {
    e.preventDefault();
    setErro('');
    const form = new FormData(e.currentTarget);
    const res = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cpf: form.get('cpf'), senha: form.get('senha'), perfilEscolhido: perfil.codigo }) });
    const data = await res.json();
    if (!res.ok) return setErro(data.erro || 'Erro no login');
    setUsuario(data.usuario); setToken(data.token);
    const dash = await fetch(`${API}/dashboard`, { headers: { Authorization: `Bearer ${data.token}` } });
    setDashboard(await dash.json());
    setTela('dashboard');
  }

  if (tela === 'splash') return <section className="splash"><div className="logo">e-SAÚDE</div><p>APS Monitor — Governador Edison Lobão/MA</p><div className="choice"><button onClick={() => setTela('profissoes')}>Profissional</button><button onClick={() => { setPerfil({codigo:'UC', nome:'Usuário Comum'}); setTela('login') }}>Usuário comum</button></div></section>;

  if (tela === 'profissoes') return <main className="page"><h1>Escolha seu perfil profissional</h1><p className="muted">Selecione a função para acessar a área correspondente.</p><div className="grid">{perfis.map(p => { const Icon = p.icon; return <button className="profile-card" key={p.codigo} onClick={() => {setPerfil(p); setTela('login')}}><Icon size={38}/><strong>{p.nome}</strong><span>{p.desc}</span></button>})}</div></main>;

  if (tela === 'login') return <main className="login"><div className="panel"><h1>Login — {perfil.nome}</h1><form onSubmit={login}><label>CPF ou matrícula<input name="cpf" defaultValue={perfil.codigo === 'ADMIN' ? '00000000000' : perfil.codigo === 'GM' ? '11111111111' : ''}/></label><label>Senha<input name="senha" type="password" defaultValue="123456"/></label>{erro && <div className="error">{erro}</div>}<button>Entrar</button><button type="button" className="ghost" onClick={() => setTela('profissoes')}>Voltar</button></form></div></main>;

  return <main className="app"><aside><div className="brand">e-SAÚDE</div><button>Dashboard</button><button>Indicadores</button><button>Mapa</button><button>Relatórios</button>{usuario.perfil === 'ADMIN' && <><button><Database size={16}/> Integrações</button><button>Usuários</button><button>Logs</button></>}<button onClick={() => location.reload()}>Sair</button></aside><section className="content"><h1>Dashboard — {usuario.nome}</h1><p className="muted">{dashboard?.municipio}</p><div className="kpis">{dashboard?.indicadores?.map(i => <article className="kpi" key={i.id}><span>{i.categoria}</span><strong>{i.valor}{i.unidade}</strong><p>{i.nome} · Meta {i.meta}{i.unidade}</p></article>)}</div><div className="mapbox"><h2>Mapa inicial</h2><iframe title="Governador Edison Lobão" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15879.06375144006!2d-47.3639263!3d-5.7468005!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x92d002048fd20d77%3A0x166b5ec9fd9cfc69!2sGov.%20Edison%20Lob%C3%A3o%2C%20MA%2C%2065928-000!5e0!3m2!1spt-BR!2sbr!4v1782349612516!5m2!1spt-BR!2sbr" /></div></section></main>;
}

createRoot(document.getElementById('root')).render(<App />);
