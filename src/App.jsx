import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { Trophy, Plus, Flame, Shield, X } from 'lucide-react';

const JUEGOS = ['Todos', 'Mobile Legends', 'Free Fire', 'Valorant', 'Clash Royale', 'FC Mobile'];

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

  const [nuevoEvento, setNuevoEvento] = useState({
    titulo: '',
    juego: 'Mobile Legends',
    formato: 'torneo',
    premio: '$50 USD',
    cupos_max: 16
  });
  const [nombreEquipo, setNombreEquipo] = useState('');
  const [nuevoPartido, setNuevoPartido] = useState({ jornada: 1, equipo_a: '', equipo_b: '' });

  useEffect(() => {
    cargarDatos();
  }, []);

  async function cargarDatos() {
    setCargando(true);
    const { data: ev } = await supabase.from('eventos').select('*').order('creado_en', { ascending: false });
    const { data: part } = await supabase.from('participantes').select('*').order('puntos', { ascending: false });
    const { data: mat } = await supabase.from('partidos').select('*').order('jornada', { ascending: true });

    setEventos(ev || []);
    setParticipantes(part || []);
    setPartidos(mat || []);

    const ligas = (ev || []).filter(e => e.formato === 'liga');
    if (ligas.length > 0 && !ligaSeleccionada) {
      setLigaSeleccionada(ligas[0].id);
    }
    setCargando(false);
  }

  async function handleCrearEvento(e) {
    e.preventDefault();
    if (!nuevoEvento.titulo.trim()) return;
    const { data, error } = await supabase.from('eventos').insert([nuevoEvento]).select();
    if (!error && data) {
      setModalCrear(false);
      setNuevoEvento({ titulo: '', juego: 'Mobile Legends', formato: 'torneo', premio: '$50 USD', cupos_max: 16 });
      if (data[0].formato === 'liga') {
        setPestana('liga');
        setLigaSeleccionada(data[0].id);
      }
      cargarDatos();
    } else {
      alert('Error al crear: ' + error?.message);
    }
  }

  async function handleInscribir(e) {
    e.preventDefault();
    if (!nombreEquipo.trim() || !modalInscribir) return;
    const { error } = await supabase.from('participantes').insert([{
      evento_id: modalInscribir.id,
      nombre_equipo: nombreEquipo.trim()
    }]);
    if (!error) {
      setNombreEquipo('');
      setModalInscribir(null);
      cargarDatos();
    } else {
      alert('Error al inscribir: ' + error?.message);
    }
  }

  async function handleCrearPartido(e) {
    e.preventDefault();
    if (!nuevoPartido.equipo_a || !nuevoPartido.equipo_b || nuevoPartido.equipo_a === nuevoPartido.equipo_b) {
      alert('Selecciona dos equipos diferentes');
      return;
    }
    const { error } = await supabase.from('partidos').insert([{
      evento_id: ligaSeleccionada,
      jornada: Number(nuevoPartido.jornada),
      equipo_a: nuevoPartido.equipo_a,
      equipo_b: nuevoPartido.equipo_b
    }]);
    if (!error) {
      setModalPartido(false);
      cargarDatos();
    }
  }

  async function registrarResultado(partido, ganadorTipo) {
    const eqA = participantes.find(p => p.evento_id === partido.evento_id && p.nombre_equipo === partido.equipo_a);
    const eqB = participantes.find(p => p.evento_id === partido.evento_id && p.nombre_equipo === partido.equipo_b);

    let marcadorA = 0, marcadorB = 0, ganadorNombre = 'Empate';
    if (ganadorTipo === 'A') { marcadorA = 1; ganadorNombre = partido.equipo_a; }
    if (ganadorTipo === 'B') { marcadorB = 1; ganadorNombre = partido.equipo_b; }

    await supabase.from('partidos').update({
      marcador_a: marcadorA,
      marcador_b: marcadorB,
      estado: 'Finalizado',
      ganador: ganadorNombre
    }).eq('id', partido.id);

    if (eqA) {
      await supabase.from('participantes').update({
        pj: eqA.pj + 1,
        v: eqA.v + (ganadorTipo === 'A' ? 1 : 0),
        e: eqA.e + (ganadorTipo === 'EMPATE' ? 1 : 0),
        d: eqA.d + (ganadorTipo === 'B' ? 1 : 0),
        puntos: eqA.puntos + (ganadorTipo === 'A' ? 3 : ganadorTipo === 'EMPATE' ? 1 : 0)
      }).eq('id', eqA.id);
    }

    if (eqB) {
      await supabase.from('participantes').update({
        pj: eqB.pj + 1,
        v: eqB.v + (ganadorTipo === 'B' ? 1 : 0),
        e: eqB.e + (ganadorTipo === 'EMPATE' ? 1 : 0),
        d: eqB.d + (ganadorTipo === 'A' ? 1 : 0),
        puntos: eqB.puntos + (ganadorTipo === 'B' ? 3 : ganadorTipo === 'EMPATE' ? 1 : 0)
      }).eq('id', eqB.id);
    }

    cargarDatos();
  }

  const eventosFiltrados = eventos.filter(ev => juegoFiltro === 'Todos' || ev.juego === juegoFiltro);
  const torneos = eventosFiltrados.filter(ev => ev.formato === 'torneo');
  const ligas = eventosFiltrados.filter(ev => ev.formato === 'liga');
  const participantesLigaActual = participantes.filter(p => p.evento_id === ligaSeleccionada);
  const partidosLigaActual = partidos.filter(m => m.evento_id === ligaSeleccionada);
    return (
    <div className="min-h-screen bg-[#0B0E14] text-gray-100 font-sans pb-16">
      <nav className="sticky top-0 z-40 bg-[#0B0E14]/90 backdrop-blur-md border-b border-[#1E2634] px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#00F0FF] to-[#7C3AED] flex items-center justify-center font-black text-[#0B0E14] text-lg">
              DP
            </div>
            <span className="font-black text-xl tracking-wider text-white">
              DALEPLAY<span className="text-[#00F0FF]">GO</span>
            </span>
          </div>
          <button
            onClick={() => setModalCrear(true)}
            className="flex items-center gap-1.5 bg-gradient-to-r from-[#00F0FF] to-[#7C3AED] text-[#0B0E14] font-bold px-3.5 py-2 rounded-lg text-sm"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Crear Evento</span>
          </button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 pt-6">
        <div className="rounded-2xl bg-gradient-to-r from-[#131822] via-[#191636] to-[#131822] border border-[#2A3447] p-6 sm:p-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/30 mb-3">
            <Flame className="w-3.5 h-3.5" /> ARENA COMPETITIVA LATAM
          </span>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight mb-2">
            Compite, escala en la <span className="text-[#00F0FF]">Liga</span> y gana premios reales.
          </h1>
          <p className="text-gray-400 text-sm sm:text-base">
            Inscribe a tu escuadra en torneos relampago o demuestra consistencia jornada a jornada en nuestras ligas oficiales.
          </p>
        </div>

        <div className="flex gap-2 overflow-x-auto py-5">
          {JUEGOS.map(juego => (
            <button
              key={juego}
              onClick={() => setJuegoFiltro(juego)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap border transition ${
                juegoFiltro === juego
                  ? 'bg-[#00F0FF] text-[#0B0E14] border-[#00F0FF]'
                  : 'bg-[#131822] text-gray-300 border-[#1E2634]'
              }`}
            >
              {juego}
            </button>
          ))}
        </div>

        <div className="flex border-b border-[#1E2634] mb-6">
          <button
            onClick={() => setPestana('torneos')}
            className={`flex items-center gap-2 px-5 py-3 font-bold text-sm border-b-2 transition ${
              pestana === 'torneos' ? 'border-[#00F0FF] text-[#00F0FF]' : 'border-transparent text-gray-400'
            }`}
          >
            <Trophy className="w-4 h-4" />
            Torneos ({torneos.length})
          </button>
          <button
            onClick={() => setPestana('liga')}
            className={`flex items-center gap-2 px-5 py-3 font-bold text-sm border-b-2 transition ${
              pestana === 'liga' ? 'border-[#7C3AED] text-[#a78bfa]' : 'border-transparent text-gray-400'
            }`}
          >
            <Shield className="w-4 h-4" />
            Formato Liga ({ligas.length})
          </button>
        </div>

        {cargando ? (
          <div className="text-center py-16 text-gray-400">Cargando arena DALEPLAYGO...</div>
        ) : pestana === 'torneos' ? (
          torneos.length === 0 ? (
            <div className="bg-[#131822] border border-[#1E2634] rounded-2xl p-10 text-center">
              <Trophy className="w-12 h-12 text-[#00F0FF] mx-auto mb-3 opacity-80" />
              <h3 className="text-lg font-bold mb-1">Aun no hay torneos activos</h3>
              <p className="text-gray-400 text-sm mb-4">Crea el primer torneo para abrir las inscripciones.</p>
              <button onClick={() => setModalCrear(true)} className="bg-[#00F0FF] text-[#0B0E14] font-bold px-5 py-2.5 rounded-xl text-sm">
                + Crear Primer Torneo
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {torneos.map(torneo => {
                const inscritos = participantes.filter(p => p.evento_id === torneo.id);
                return (
                  <div key={torneo.id} className="bg-[#131822] border border-[#1E2634] rounded-2xl p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-3">
                        <span className="px-2.5 py-1 rounded-md bg-[#00F0FF]/10 text-[#00F0FF] font-bold">{torneo.juego}</span>
                        <span className="text-emerald-400 font-semibold">● {torneo.estado}</span>
                      </div>
                      <h3 className="text-lg font-bold mb-4">{torneo.titulo}</h3>
                      <div className="grid grid-cols-2 gap-2 text-xs bg-[#0B0E14] p-3 rounded-xl border border-[#1E2634] mb-4">
                        <div>
                          <p className="text-gray-400">Premio</p>
                          <p className="font-bold text-[#00F0FF] text-sm">{torneo.premio}</p>
                        </div>
                        <div>
                          <p className="text-gray-400">Cupos</p>
                          <p className="font-bold text-white text-sm">{inscritos.length} / {torneo.cupos_max}</p>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => setModalInscribir(torneo)}
                      className="w-full py-2.5 rounded-xl bg-[#1E2634] hover:bg-[#00F0FF] hover:text-[#0B0E14] font-bold text-sm transition"
                    >
                      Inscribir Equipo
                    </button>
                  </div>
                );
              })}
            </div>
          )
        ) : ligas.length === 0 ? (
          <div className="bg-[#131822] border border-[#1E2634] rounded-2xl p-10 text-center">
            <Shield className="w-12 h-12 text-[#7C3AED] mx-auto mb-3 opacity-80" />
            <h3 className="text-lg font-bold mb-1">No hay ligas creadas todavia</h3>
            <p className="text-gray-400 text-sm mb-4">Crea una liga con tabla de posiciones, puntos y jornadas.</p>
            <button
              onClick={() => { setNuevoEvento({ ...nuevoEvento, formato: 'liga' }); setModalCrear(true); }}
              className="bg-[#7C3AED] text-white font-bold px-5 py-2.5 rounded-xl text-sm"
            >
              + Crear Primera Liga
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#131822] p-4 rounded-2xl border border-[#1E2634]">
              <select
                value={ligaSeleccionada || ''}
                onChange={e => setLigaSeleccionada(e.target.value)}
                className="bg-[#0B0E14] border border-[#2A3447] rounded-xl px-3 py-2 font-bold text-sm text-white"
              >
                {ligas.map(l => (
                  <option key={l.id} value={l.id}>{l.titulo} ({l.juego}) - Premio: {l.premio}</option>
                ))}
              </select>

              <div className="flex gap-2">
                <button
                  onClick={() => setModalInscribir(ligas.find(l => l.id === ligaSeleccionada))}
                  className="px-3.5 py-2 rounded-xl bg-[#7C3AED] text-white font-bold text-xs sm:text-sm"
                >
                  + Inscribir Equipo
                </button>
                <button
                  onClick={() => setModalPartido(true)}
                  className="px-3.5 py-2 rounded-xl bg-[#1E2634] text-[#00F0FF] font-bold text-xs sm:text-sm"
                >
                  + Programar Partido
                </button>
              </div>
            </div>

            <div className="bg-[#131822] border border-[#1E2634] rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-[#1E2634] flex items-center justify-between">
                <h3 className="font-bold text-base">Tabla de Posiciones</h3>
                <span className="text-xs text-gray-400">Victoria = 3 PTS | Empate = 1 PTS</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#0B0E14] text-gray-400 text-xs uppercase">
                    <tr>
                      <th className="px-4 py-3">#</th>
                      <th className="px-4 py-3">Equipo</th>
                      <th className="px-3 py-3 text-center">PJ</th>
                      <th className="px-3 py-3 text-center">V</th>
                      <th className="px-3 py-3 text-center">E</th>
                      <th className="px-3 py-3 text-center">D</th>
                      <th className="px-4 py-3 text-center text-[#00F0FF]">PTS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E2634]">
                    {participantesLigaActual.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="px-4 py-8 text-center text-gray-400">
                          Inscribe equipos a esta liga para ver la tabla de posiciones.
                        </td>
                      </tr>
                    ) : (
                      participantesLigaActual.map((eq, idx) => (
                        <tr key={eq.id} className="hover:bg-[#19202D]">
                          <td className="px-4 py-3 font-bold">{idx + 1}</td>
                          
  
