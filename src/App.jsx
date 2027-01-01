import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { Trophy, Plus, Flame, Shield, Zap, Gamepad2, LogIn, LogOut, ShieldCheck } from 'lucide-react';
import { Modales } from './Modales';
import { VistaLiga } from './VistaLiga';
import { VistaTorneos } from './VistaTorneos';
import { PanelAuthAdmin } from './PanelAuthAdmin';

const JUEGOS_CARDS = [
  { id: 'Todos', nombre: 'Todos los Juegos', tag: 'ARENA', color: 'from-cyan-500 to-purple-600' },
  { id: 'Mobile Legends', nombre: 'Mobile Legends', tag: 'MOBA 5v5', color: 'from-blue-600 to-indigo-900' },
  { id: 'Free Fire', nombre: 'Free Fire', tag: 'BATTLE ROYALE', color: 'from-orange-500 to-red-800' },
  { id: 'Valorant Mobile', nombre: 'Valorant Mobile', tag: 'SHOOTER 5v5', color: 'from-rose-600 to-slate-900' },
  { id: 'Clash Royale', nombre: 'Clash Royale', tag: '1v1 DUEL', color: 'from-sky-500 to-blue-800' },
  { id: 'FC Mobile', nombre: 'FC Mobile', tag: 'DEPORTES', color: 'from-emerald-500 to-teal-900' }
];
const JUEGOS = JUEGOS_CARDS.map(j => j.id);

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [perfilActual, setPerfilActual] = useState(null);
  const [perfiles, setPerfiles] = useState([]);
  const [eventos, setEventos] = useState([]);
  const [participantes, setParticipantes] = useState([]);
  const [partidos, setPartidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [pestana, setPestana] = useState('torneos');
  const [juegoFiltro, setJuegoFiltro] = useState('Todos');
  const [ligaSeleccionada, setLigaSeleccionada] = useState(null);
  const [modalCrear, setModalCrear] = useState(false);
  const [modalInscribir, setModalInscribir] = useState(null);
  const [modalPartido, setModalPartido] = useState(false);
  const [modalAuth, setModalAuth] = useState(false);
  const [modoAuth, setModoAuth] = useState('login');
  const [modalAdmin, setModalAdmin] = useState(false);
  const [nuevoEvento, setNuevoEvento] = useState({ titulo: '', juego: 'Mobile Legends', formato: 'torneo', premio: '$50 USD', cupos_max: 16, bracket_tipo: 'Sin Lower Bracket' });
  const [nombreEquipo, setNombreEquipo] = useState('');
  const [nuevoPartido, setNuevoPartido] = useState({ jornada: 1, equipo_a: '', equipo_b: '' });

  useEffect(() => { cargarTodo(); }, []);

  async function cargarTodo() {
    setCargando(true);
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user || null;
    setUsuario(user);

    const { data: allPerfiles } = await supabase.from('perfiles').select('*').order('creado_en', { ascending: false });
    setPerfiles(allPerfiles || []);
    if (user && allPerfiles) setPerfilActual(allPerfiles.find(p => p.id === user.id) || null);
    else setPerfilActual(null);

    const { data: ev } = await supabase.from('eventos').select('*').order('creado_en', { ascending: false });
    const { data: part } = await supabase.from('participantes').select('*').order('puntos', { ascending: false });
    const { data: mat } = await supabase.from('partidos').select('*').order('jornada', { ascending: true });
    setEventos(ev || []);
    setParticipantes(part || []);
    setPartidos(mat || []);
    const ligas = (ev || []).filter(e => e.formato === 'liga');
    if (ligas.length > 0 && !ligaSeleccionada) setLigaSeleccionada(ligas[0].id);
    setCargando(false);
  }

  async function cerrarSesion() { await supabase.auth.signOut(); setUsuario(null); setPerfilActual(null); }

  async function solicitarCreador() {
    if (!perfilActual) return;
    await supabase.from('perfiles').update({ solicita_creador: true }).eq('id', perfilActual.id);
    alert('Solicitud enviada al Administrador');
    cargarTodo();
  }

  async function borrarEvento(id) {
    if (!confirm('Seguro que deseas eliminar este evento?')) return;
    await supabase.from('eventos').delete().eq('id', id);
    cargarTodo();
  }

  async function handleCrearEvento(e) {
    e.preventDefault();
    if (!nuevoEvento.titulo.trim()) return;
    const { data, error } = await supabase.from('eventos').insert([{ ...nuevoEvento, creador_email: usuario?.email }]).select();
    if (!error && data) {
      setModalCrear(false);
      setNuevoEvento({ titulo: '', juego: 'Mobile Legends', formato: 'torneo', premio: '$50 USD', cupos_max: 16, bracket_tipo: 'Sin Lower Bracket' });
      if (data[0].formato === 'liga') { setPestana('liga'); setLigaSeleccionada(data[0].id); }
      cargarTodo();
    } else alert('Error: ' + error?.message);
  }

  async function handleInscribir(e) {
    e.preventDefault();
    if (!usuario) { setModalInscribir(null); setModalAuth(true); return; }
    if (!nombreEquipo.trim() || !modalInscribir) return;
    const { error } = await supabase.from('participantes').insert([{ evento_id: modalInscribir.id, usuario_id: usuario.id, nombre_equipo: nombreEquipo.trim() }]);
    if (!error) { setNombreEquipo(''); setModalInscribir(null); cargarTodo(); }
    else alert('Error: ' + error?.message);
  }

  async function handleCrearPartido(e) {
    e.preventDefault();
    if (!nuevoPartido.equipo_a || !nuevoPartido.equipo_b || nuevoPartido.equipo_a === nuevoPartido.equipo_b) return alert('Elige equipos distintos');
    const { error } = await supabase.from('partidos').insert([{ evento_id: ligaSeleccionada, jornada: Number(nuevoPartido.jornada), equipo_a: nuevoPartido.equipo_a, equipo_b: nuevoPartido.equipo_b }]);
    if (!error) { setModalPartido(false); cargarTodo(); }
  }

  async function registrarResultado(partido, ganadorTipo) {
    const eqA = participantes.find(p => p.evento_id === partido.evento_id && p.nombre_equipo === partido.equipo_a);
    const eqB = participantes.find(p => p.evento_id === partido.evento_id && p.nombre_equipo === partido.equipo_b);
    let mA = 0, mB = 0, gan = 'Empate';
    if (ganadorTipo === 'A') { mA = 1; gan = partido.equipo_a; }
    if (ganadorTipo === 'B') { mB = 1; gan = partido.equipo_b; }
    await supabase.from('partidos').update({ marcador_a: mA, marcador_b: mB, estado: 'Finalizado', ganador: gan }).eq('id', partido.id);
    if (eqA) await supabase.from('participantes').update({ pj: eqA.pj + 1, v: eqA.v + (ganadorTipo === 'A' ? 1 : 0), e: eqA.e + (ganadorTipo === 'EMPATE' ? 1 : 0), d: eqA.d + (ganadorTipo === 'B' ? 1 : 0), puntos: eqA.puntos + (ganadorTipo === 'A' ? 3 : ganadorTipo === 'EMPATE' ? 1 : 0) }).eq('id', eqA.id);
    if (eqB) await supabase.from('participantes').update({ pj: eqB.pj + 1, v: eqB.v + (ganadorTipo === 'B' ? 1 : 0), e: eqB.e + (ganadorTipo === 'EMPATE' ? 1 : 0), d: eqB.d + (ganadorTipo === 'A' ? 1 : 0), puntos: eqB.puntos + (ganadorTipo === 'B' ? 3 : ganadorTipo === 'EMPATE' ? 1 : 0) }).eq('id', eqB.id);
    cargarTodo();
  }

  const esAdmin = perfilActual?.rol === 'admin';
  const puedeCrear = esAdmin || perfilActual?.rol === 'creador';
  const eventosFiltrados = eventos.filter(ev => juegoFiltro === 'Todos' || ev.juego === juegoFiltro);
  const torneos = eventosFiltrados.filter(ev => ev.formato === 'torneo');
  const ligas = eventosFiltrados.filter(ev => ev.formato === 'liga');
  const participantesLigaActual = participantes.filter(p => p.evento_id === ligaSeleccionada);
  const partidosLigaActual = partidos.filter(m => m.evento_id === ligaSeleccionada);
  
