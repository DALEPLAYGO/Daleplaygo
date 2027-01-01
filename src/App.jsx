import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { Trophy, Plus, Flame, Shield, Swords, Zap, Users, Crown, Sparkles, Gamepad2 } from 'lucide-react';
import { Modales } from './Modales';

const JUEGOS_CARDS = [
  { id: 'Todos', nombre: 'Todos los Juegos', tag: 'ARENA', color: 'from-cyan-500 to-purple-600' },
  { id: 'Mobile Legends', nombre: 'Mobile Legends', tag: 'MOBA 5v5', color: 'from-blue-600 to-indigo-900' },
  { id: 'Free Fire', nombre: 'Free Fire', tag: 'BATTLE ROYALE', color: 'from-orange-500 to-red-800' },
  { id: 'Valorant', nombre: 'Valorant', tag: 'SHOOTER', color: 'from-rose-600 to-slate-900' },
  { id: 'Clash Royale', nombre: 'Clash Royale', tag: '1v1 DUEL', color: 'from-sky-500 to-blue-800' },
  { id: 'FC Mobile', nombre: 'FC Mobile', tag: 'DEPORTES', color: 'from-emerald-500 to-teal-900' }
];
const JUEGOS = JUEGOS_CARDS.map(j => j.id);

export default function App() {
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
  const [nuevoEvento, setNuevoEvento] = useState({ titulo: '', juego: 'Mobile Legends', formato: 'torneo', premio: '$50 USD', cupos_max: 16 });
  const [nombreEquipo, setNombreEquipo] = useState('');
  const [nuevoPartido, setNuevoPartido] = useState({ jornada: 1, equipo_a: '', equipo_b: '' });

  useEffect(() => { cargarDatos(); }, []);

  async function cargarDatos() {
    setCargando(true);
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

  async function handleCrearEvento(e) {
    e.preventDefault();
    if (!nuevoEvento.titulo.trim()) return;
    const { data, error } = await supabase.from('eventos').insert([nuevoEvento]).select();
    if (!error && data) {
      setModalCrear(false);
      setNuevoEvento({ titulo: '', juego: 'Mobile Legends', formato: 'torneo', premio: '$50 USD', cupos_max: 16 });
      if (data[0].formato === 'liga') { setPestana('liga'); setLigaSeleccionada(data[0].id); }
      cargarDatos();
    } else alert('Error: ' + error?.message);
  }

  async function handleInscribir(e) {
    e.preventDefault();
    if (!nombreEquipo.trim() || !modalInscribir) return;
    const { error } = await supabase.from('participantes').insert([{ evento_id: modalInscribir.id, nombre_equipo: nombreEquipo.trim() }]);
    if (!error) { setNombreEquipo(''); setModalInscribir(null); cargarDatos(); }
    else alert('Error: ' + error?.message);
  }

  async function handleCrearPartido(e) {
    e.preventDefault();
    if (!nuevoPartido.equipo_a || !nuevoPartido.equipo_b || nuevoPartido.equipo_a === nuevoPartido.equipo_b) return alert('Elige equipos distintos');
    const { error } = await supabase.from('partidos').insert([{ evento_id: ligaSeleccionada, jornada: Number(nuevoPartido.jornada), equipo_a: nuevoPartido.equipo_a, equipo_b: nuevoPartido.equipo_b }]);
    if (!error) { setModalPartido(false); cargarDatos(); }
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
    cargarDatos();
  }

  const eventosFiltrados = eventos.filter(ev => juegoFiltro === 'Todos' || ev.juego === juegoFiltro);
  const torneos = eventosFiltrados.filter(ev => ev.formato === 'torneo');
  const ligas = eventosFiltrados.filter(ev => ev.formato === 'liga');
  const participantesLigaActual = participantes.filter(p => p.evento_id === ligaSeleccionada);
  const partidosLigaActual = partidos.filter(m => m.evento_id === ligaSeleccionada);
    return (
    <div className="min-h-screen bg-[#07090F] text-gray-100 font-sans pb-20">
      <nav className="sticky top-0 z-40 bg-[#07090F]/90 backdrop-blur-xl border-b border-cyan-500/20 px-4 py-3.5 shadow-lg shadow-cyan-950/20">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#00F0FF] via-blue-500 to-[#8B5CF6] flex items-center justify-center font-black text-[#07090F] text-lg shadow-lg shadow-cyan-500/30">
              <Zap className="w-6 h-6 fill-current" />
            </div>
            <div>
              <span className="font-black text-xl tracking-wider text-white block leading-none">
                DALEPLAY<span className="text-[#00F0FF]">GO</span>
              </span>
              <span className="text-[10px] font-bold tracking-widest text-purple-400 uppercase">Esports & Liga Arena</span>
            </div>
          </div>
          <button onClick={() => setModalCrear(true)} className="flex items-center gap-1.5 bg-gradient-to-r from-[#00F0FF] to-[#8B5CF6] text-[#07090F] font-black px-4 py-2.5 rounded-xl text-xs sm:text-sm shadow-lg shadow-cyan-500/25">
            <Plus className="w-4 h-4 stroke-[3]" /><span>Crear Evento</span>
          </button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 pt-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#090D16] border border-purple-500/30 p-6 sm:p-10 shadow-2xl">
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-black bg-amber-500/20 text-amber-300 border border-amber-400/40 mb-4">
              <Flame className="w-4 h-4 text-orange-400" /> TEMPORADA OFICIAL 2027 • INSCRIPCIONES ABIERTAS
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-3">
              Domina la Arena, sube en la <span className="bg-gradient-to-r from-[#00F0FF] via-cyan-300 to-[#A855F7] bg-clip-text text-transparent">Liga</span> y gana premios.
            </h1>
            <p className="text-gray-300 text-sm sm:text-base mb-6">
              Torneos relámpago estilo Community Gaming y competiciones por puntos jornada a jornada.
            </p>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => { setPestana('liga'); setModalCrear(true); }} className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#00F0FF] to-cyan-400 text-[#07090F] font-black text-xs sm:text-sm shadow-lg shadow-cyan-500/30">
                + Lanzar Nueva Liga
              </button>
              <button onClick={() => setPestana('liga')} className="px-5 py-3 rounded-xl bg-white/10 border border-white/15 text-white font-bold text-xs sm:text-sm">
                Ver Tabla de Posiciones
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 mb-6">
          <h2 className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-1.5 mb-3">
            <Gamepad2 className="w-4 h-4 text-[#00F0FF]" /> Elige tu Arena de Juego
          </h2>
          <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
            {JUEGOS_CARDS.map(j => {
              const activo = juegoFiltro === j.id;
              return (
                <button key={j.id} onClick={() => setJuegoFiltro(j.id)} className={`relative overflow-hidden min-w-[145px] p-4 rounded-2xl text-left border transition-all ${activo ? 'border-[#00F0FF] scale-[1.02] shadow-lg shadow-cyan-500/20' : 'border-white/10 opacity-80'}`}>
                  <div className={`absolute inset-0 bg-gradient-to-br ${j.color} ${activo ? 'opacity-90' : 'opacity-45'}`}></div>
                  <div className="relative z-10">
                    <span className="inline-block text-[9px] font-black px-2 py-0.5 rounded bg-black/40 text-white mb-2">{j.tag}</span>
                    <p className="font-black text-sm text-white">{j.nombre}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex gap-2 p-1.5 bg-[#0F1420] border border-white/10 rounded-2xl mb-6 max-w-md">
          <button onClick={() => setPestana('torneos')} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-black text-xs sm:text-sm ${pestana === 'torneos' ? 'bg-gradient-to-r from-[#00F0FF] to-cyan-400 text-[#07090F]' : 'text-gray-400'}`}>
            <Trophy className="w-4 h-4" /> Torneos ({torneos.length})
          </button>
          <button onClick={() => setPestana('liga')} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-black text-xs sm:text-sm ${pestana === 'liga' ? 'bg-gradient-to-r from-[#8B5CF6] to-purple-500 text-white' : 'text-gray-400'}`}>
            <Shield className="w-4 h-4" /> Formato Liga ({ligas.length})
          </button>
        </div>

        {cargando ? <div className="text-center py-16 text-cyan-400 font-bold">Cargando arena DALEPLAYGO...</div> : pestana === 'torneos' ? (
          torneos.length === 0 ? (
            <div className="bg-gradient-to-b from-[#111827] to-[#0B0F19] border border-cyan-500/20 rounded-3xl p-10 text-center">
              <Sparkles className="w-12 h-12 text-[#00F0FF] mx-auto mb-3" />
              <h3 className="text-xl font-black mb-1">Aún no hay torneos activos</h3>
              <p className="text-gray-400 text-sm mb-5">Publica el primer torneo y abre cupos para la comunidad.</p>
              <button onClick={() => setModalCrear(true)} className="bg-gradient-to-r from-[#00F0FF] to-[#8B5CF6] text-[#07090F] font-black px-6 py-3 rounded-xl text-sm">+ Crear Primer Torneo</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {torneos.map(t => {
                const ins = participantes.filter(p => p.evento_id === t.id);
                const pct = Math.min(100, Math.round((ins.length / (t.cupos_max || 16)) * 100));
                return (
                  <div key={t.id} className="bg-[#0F1522] border border-white/10 hover:border-[#00F0FF]/60 rounded-3xl overflow-hidden flex flex-col justify-between shadow-xl">
                    <div>
                      <div className="bg-gradient-to-r from-cyan-600/30 via-purple-600/30 to-slate-900 px-5 py-3 border-b border-white/10 flex justify-between items-center">
                        <span className="text-xs font-black text-[#00F0FF] uppercase">{t.juego}</span>
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">● {t.estado}</span>
                      </div>
                      <div className="p-5">
                        <h3 className="text-lg font-black text-white mb-4">{t.titulo}</h3>
                        <div className="grid grid-cols-2 gap-3 bg-[#07090F] p-3.5 rounded-2xl mb-4">
                          <div><p className="text-[11px] text-gray-400 font-bold">PREMIO</p><p className="font-black text-amber-400 text-base">{t.premio}</p></div>
                          <div><p className="text-[11px] text-gray-400 font-bold">CUPOS</p><p className="font-black text-white text-base flex items-center gap-1"><Users className="w-4 h-4 text-[#00F0FF]" /> {ins.length}/{t.cupos_max}</p></div>
                        </div>
                        <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-[#00F0FF] to-[#8B5CF6]" style={{ width: `${pct}%` }}></div>
                        </div>
                      </div>
                    </div>
                    <div className="px-5 pb-5">
                      <button onClick={() => setModalInscribir(t)} className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00F0FF] to-cyan-400 text-[#07090F] font-black text-sm">Inscribir Equipo</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : ligas.length === 0 ? (
          <div className="bg-gradient-to-b from-[#151226] to-[#0B0F19] border border-purple-500/30 rounded-3xl p-10 text-center">
            <Crown className="w-12 h-12 text-purple-400 mx-auto mb-3" />
            <h3 className="text-xl font-black mb-1">No hay ligas activas todavía</h3>
            <p className="text-gray-400 text-sm mb-5">Crea una liga oficial con tabla de puntos y jornadas.</p>
            <button onClick={() => { setNuevoEvento({ ...nuevoEvento, formato: 'liga' }); setModalCrear(true); }} className="bg-gradient-to-r from-[#8B5CF6] to-fuchsia-600 text-white font-black px-6 py-3 rounded-xl text-sm">+ Crear Primera Liga</button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap justify-between gap-3 bg-[#0F1522] p-4 rounded-2xl border border-purple-500/30">
              <select value={ligaSeleccionada || ''} onChange={e => setLigaSeleccionada(e.target.value)} className="bg-[#07090F] border border-purple-500/40 rounded-xl px-4 py-2.5 font-black text-sm text-white">
                {ligas.map(l => <option key={l.id} value={l.id}>🏆 {l.titulo} ({l.juego}) • {l.premio}</option>)}
              </select>
              <div className="flex gap-2">
                <button onClick={() => setModalInscribir(ligas.find(l => l.id === ligaSeleccionada))} className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-purple-600 text-white font-black text-xs">+ Inscribir Equipo</button>
                <button onClick={() => setModalPartido(true)} className="px-4 py-2.5 rounded-xl bg-[#00F0FF]/15 border border-[#00F0FF]/40 text-[#00F0FF] font-black text-xs">+ Programar Match</button>
                
