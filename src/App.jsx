import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { Trophy, Plus, Flame, Shield, Zap, Gamepad2, LogIn, LogOut, ShieldCheck, Radio, Users, Award, HeartHandshake } from 'lucide-react';
import { Modales } from './Modales';
import { VistaLiga } from './VistaLiga';
import { VistaTorneos } from './VistaTorneos';
import { PanelAuthAdmin } from './PanelAuthAdmin';
import { StreamsEnVivo } from './StreamsEnVivo';
import { VistaEquipos } from './VistaEquipos';
import { VistaRanking } from './VistaRanking';
import { BannerAuspiciadoresRotativo, ModalDonarPago, PanelAuspiciador } from './AuspiciadoresDonaciones';
import { ContadorVisitas, BloqueAnuncioPublicitario } from './MonetizacionVisitas';

const JUEGOS_CARDS = [
  { id: 'Todos', nombre: 'Todos los Juegos', tag: 'ARENA GLOBAL', color: 'from-cyan-500 via-blue-600 to-purple-700' },
  { id: 'Honor of Kings', nombre: 'Honor of Kings', tag: 'MOBA 5v5 • NUEVO', color: 'from-amber-500 via-yellow-600 to-red-900' },
  { id: 'Mobile Legends', nombre: 'Mobile Legends', tag: 'MOBA 5v5', color: 'from-blue-600 to-indigo-900' },
  { id: 'Free Fire', nombre: 'Free Fire', tag: 'BATTLE ROYALE', color: 'from-orange-500 to-red-800' },
  { id: 'COD Mobile 5vs5', nombre: 'COD Mobile 5vs5', tag: 'MULTIPLAYER 5v5', color: 'from-yellow-500 to-amber-900' },
  { id: 'COD Mobile BR', nombre: 'COD Mobile BR', tag: 'BATTLE ROYALE', color: 'from-amber-600 to-stone-900' },
  { id: 'Valorant Mobile', nombre: 'Valorant Mobile', tag: 'SHOOTER 5v5', color: 'from-rose-600 to-slate-900' },
  { id: 'Clash Royale', nombre: 'Clash Royale', tag: '1v1 DUEL', color: 'from-sky-500 to-blue-800' },
  { id: 'FC Mobile', nombre: 'FC Mobile', tag: 'DEPORTES', color: 'from-emerald-500 to-teal-900' }
];
const JUEGOS = JUEGOS_CARDS.map(j => j.id);

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [perfilActual, setPerfilActual] = useState(null);
  const [perfiles, setPerfiles] = useState([]);
  const [pagos, setPagos] = useState([]);
  const [equipos, setEquipos] = useState([]);
  const [miembrosEquipo, setMiembrosEquipo] = useState([]);
  const [eventos, setEventos] = useState([]);
  const [participantes, setParticipantes] = useState([]);
  const [partidos, setPartidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [pestana, setPestana] = useState('torneos');
  const [juegoFiltro, setJuegoFiltro] = useState('Todos');
  const [ligaSeleccionada, setLigaSeleccionada] = useState(null);
  const [codigoInvitacionUrl, setCodigoInvitacionUrl] = useState('');
  const [modalCrear, setModalCrear] = useState(false);
  const [modalInscribir, setModalInscribir] = useState(null);
  const [modalPartido, setModalPartido] = useState(false);
  const [modalAuth, setModalAuth] = useState(false);
  const [modoAuth, setModoAuth] = useState('login');
  const [modalAdmin, setModalAdmin] = useState(false);
  const [modalDonar, setModalDonar] = useState(false);
  const [tipoDonacion, setTipoDonacion] = useState('donacion');
  const [nuevoEvento, setNuevoEvento] = useState({ titulo: '', juego: 'Honor of Kings', formato: 'torneo', premio: '$50 USD', cupos_max: 16, bracket_tipo: 'Sin Lower Bracket', liga_vueltas: 'Solo Ida', cantidad_ligas: 1, cupos_por_liga: new Array(4).fill(10), fecha_inicio: '', caster_id: null });
  const [equipoSeleccionadoId, setEquipoSeleccionadoId] = useState('');
  const [telefonoEquipo, setTelefonoEquipo] = useState('');
  const [nuevoPartido, setNuevoPartido] = useState({ jornada: 1, equipo_a: '', equipo_b: '' });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const codEq = params.get('equipo');
    if (codEq) { setCodigoInvitacionUrl(codEq); setPestana('equipos'); }
    cargarTodo();

    const canalVivo = supabase.channel('daleplaygo-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'participantes' }, () => refrescarTablas())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'partidos' }, () => refrescarTablas())
      .subscribe();

    return () => { supabase.removeChannel(canalVivo); };
  }, []);
    async function refrescarTablas() {
    const { data: part } = await supabase.from('participantes').select('*').order('puntos', { ascending: false });
    const { data: mat } = await supabase.from('partidos').select('*').order('jornada', { ascending: true });
    if (part) setParticipantes(part);
    if (mat) setPartidos(mat);
  }

  async function cargarTodo() {
    setCargando(true);
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user || null;
    setUsuario(user);

    const { data: allPerfiles } = await supabase.from('perfiles').select('*').order('creado_en', { ascending: false });
    setPerfiles(allPerfiles || []);
    if (user && allPerfiles) {
      const pActual = allPerfiles.find(p => p.id === user.id) || null;
      setPerfilActual(pActual);
      if (pActual?.rol === 'caster' && pActual?.stream_url && !pActual?.en_vivo) {
        await supabase.from('perfiles').update({ en_vivo: true }).eq('id', pActual.id);
      }
    } else {
      setPerfilActual(null);
      if (new URLSearchParams(window.location.search).get('equipo')) { setModoAuth('registro'); setModalAuth(true); }
    }

    const { data: pgs } = await supabase.from('pagos_donaciones').select('*').order('creado_en', { ascending: false });
    const { data: eqs } = await supabase.from('equipos').select('*');
    const { data: mbs } = await supabase.from('miembros_equipo').select('*');
    const { data: ev } = await supabase.from('eventos').select('*').order('creado_en', { ascending: false });
    const { data: part } = await supabase.from('participantes').select('*').order('puntos', { ascending: false });
    const { data: mat } = await supabase.from('partidos').select('*').order('jornada', { ascending: true });
    setPagos(pgs || []);
    setEquipos(eqs || []);
    setMiembrosEquipo(mbs || []);
    setEventos(ev || []);
    setParticipantes(part || []);
    setPartidos(mat || []);
    const ligas = (ev || []).filter(e => e.formato === 'liga');
    if (ligas.length > 0 && !ligaSeleccionada) setLigaSeleccionada(ligas[0].id);
    setCargando(false);
  }

  async function cerrarSesion() {
    if (perfilActual?.rol === 'caster') await supabase.from('perfiles').update({ en_vivo: false }).eq('id', perfilActual.id);
    await supabase.auth.signOut();
    setUsuario(null); setPerfilActual(null); cargarTodo();
  }

  async function toggleDirectoCaster() {
    if (!perfilActual) return;
    await supabase.from('perfiles').update({ en_vivo: !perfilActual.en_vivo }).eq('id', perfilActual.id);
    cargarTodo();
  }

  async function solicitarCreador() {
    if (!perfilActual) return;
    await supabase.from('perfiles').update({ solicita_creador: true }).eq('id', perfilActual.id);
    alert('Solicitud enviada al Administrador'); cargarTodo();
  }

  async function borrarEvento(id) {
    if (!confirm('Seguro que deseas eliminar este evento?')) return;
    const { error } = await supabase.from('eventos').delete().eq('id', id);
    if (error) alert('Error: ' + error.message); else { setLigaSeleccionada(null); cargarTodo(); }
  }

  async function eliminarParticipante(id) {
    if (!confirm('Eliminar a este equipo/jugador?')) return;
    const { error } = await supabase.from('participantes').delete().eq('id', id);
    if (error) alert('Error: ' + error.message); else cargarTodo();
  }

  async function handleCrearEvento(e) {
    e.preventDefault();
    if (!nuevoEvento.titulo.trim()) return;

    const { cantidad_ligas, cupos_por_liga, ...baseEvento } = nuevoEvento;
    const filasInsertar = [];

    if (baseEvento.formato === 'liga' && cantidad_ligas > 1) {
      for (let i = 0; i < cantidad_ligas; i++) {
        const cupoDiv = cupos_por_liga[i] || 10;
        filasInsertar.push({
          ...baseEvento,
          titulo: `${baseEvento.titulo.trim()} - Liga ${i + 1} (${cupoDiv} Eq)`,
          cupos_max: cupoDiv,
          creador_email: usuario?.email
        });
      }
    } else {
      const cupoUnico = baseEvento.formato === 'liga' ? (cupos_por_liga[0] || baseEvento.cupos_max) : baseEvento.cupos_max;
      filasInsertar.push({
        ...baseEvento,
        cupos_max: cupoUnico,
        creador_email: usuario?.email
      });
    }

    const { data, error } = await supabase.from('eventos').insert(filasInsertar).select();
    if (!error && data) {
      setModalCrear(false);
      setNuevoEvento({ titulo: '', juego: 'Honor of Kings', formato: 'torneo', premio: '$50 USD', cupos_max: 16, bracket_tipo: 'Sin Lower Bracket', liga_vueltas: 'Solo Ida', cantidad_ligas: 1, cupos_por_liga: new Array(4).fill(10), fecha_inicio: '', caster_id: null });
      if (data[0].formato === 'liga') { setPestana('liga'); setLigaSeleccionada(data[0].id); }
      cargarTodo();
    } else alert('Error: ' + error?.message);
  }

  async function handleInscribir(e) {
    e.preventDefault();
    if (!usuario) { setModalInscribir(null); setModalAuth(true); return; }
    if (!modalInscribir) return;

    const eqElegido = misEquiposUsuario.find(x => x.id === equipoSeleccionadoId);
    if (!eqElegido) return alert('Debes seleccionar un equipo constituido oficialmente en la plataforma.');

    const inscritosActuales = participantes.filter(p => p.evento_id === modalInscribir.id);
    if (modalInscribir.cupos_max && inscritosActuales.length >= modalInscribir.cupos_max) {
      return alert(`Cupos llenos (${modalInscribir.cupos_max} equipos maximo).`);
    }
    if (inscritosActuales.some(p => p.equipo_id === eqElegido.id)) {
      return alert('Este equipo ya esta inscrito en este evento.');
    }

    const prefijo = perfilActual?.codigo_pais || '+569';
    const numeroCompleto = `${prefijo} ${telefonoEquipo.trim()}`;

    const { error } = await supabase.from('participantes').insert([{
      evento_id: modalInscribir.id,
      usuario_id: usuario.id,
      equipo_id: eqElegido.id,
      logo_url: eqElegido.logo_url || null,
      nombre_equipo: eqElegido.nombre,
      telefono: numeroCompleto
    }]);
    if (!error) { setTelefonoEquipo(''); setEquipoSeleccionadoId(''); setModalInscribir(null); cargarTodo(); }
    else alert('Error: ' + error?.message);
  }

  async function handleCrearPartido(e) {
    e.preventDefault();
    if (!nuevoPartido.equipo_a || !nuevoPartido.equipo_b || nuevoPartido.equipo_a === nuevoPartido.equipo_b) return alert('Elige equipos distintos');
    const { error } = await supabase.from('partidos').insert([{ evento_id: ligaSeleccionada, jornada: Number(nuevoPartido.jornada), equipo_a: nuevoPartido.equipo_a, equipo_b: nuevoPartido.equipo_b }]);
    if (!error) { setModalPartido(false); cargarTodo(); }
  }

  async function sumarPuntosRanking(equipoId, ptsExtra) {
    if (!equipoId || ptsExtra <= 0) return;
    const eqGlobal = equipos.find(x => x.id === equipoId);
    if (eqGlobal) {
      await supabase.from('equipos').update({ puntos_rank: (eqGlobal.puntos_rank || 0) + ptsExtra }).eq('id', eqGlobal.id);
    }
  }

  async function registrarResultado(partido, ganadorTipo) {
    const eqA = participantes.find(p => p.evento_id === partido.evento_id && p.nombre_equipo === partido.equipo_a);
    const eqB = participantes.find(p => p.evento_id === partido.evento_id && p.nombre_equipo === partido.equipo_b);
    let mA = 0, mB = 0, gan = 'Empate';
    if (ganadorTipo === 'A') { mA = 1; gan = partido.equipo_a; }
    if (ganadorTipo === 'B') { mB = 1; gan = partido.equipo_b; }
    await supabase.from('partidos').update({ marcador_a: mA, marcador_b: mB, estado: 'Finalizado', ganador: gan }).eq('id', partido.id);

    if (eqA) {
      await supabase.from('participantes').update({ pj: eqA.pj + 1, v: eqA.v + (ganadorTipo === 'A' ? 1 : 0), e: eqA.e + (ganadorTipo === 'EMPATE' ? 1 : 0), d: eqA.d + (ganadorTipo === 'B' ? 1 : 0), puntos: eqA.puntos + (ganadorTipo === 'A' ? 3 : ganadorTipo === 'EMPATE' ? 1 : 0) }).eq('id', eqA.id);
      await sumarPuntosRanking(eqA.equipo_id, ganadorTipo === 'A' ? 25 : ganadorTipo === 'EMPATE' ? 10 : 0);
    }
    if (eqB) {
      await supabase.from('participantes').update({ pj: eqB.pj + 1, v: eqB.v + (ganadorTipo === 'B' ? 1 : 0), e: eqB.e + (ganadorTipo === 'EMPATE' ? 1 : 0), d: eqB.d + (ganadorTipo === 'A' ? 1 : 0), puntos: eqB.puntos + (ganadorTipo === 'B' ? 3 : ganadorTipo === 'EMPATE' ? 1 : 0) }).eq('id', eqB.id);
      await sumarPuntosRanking(eqB.equipo_id, ganadorTipo === 'B' ? 25 : ganadorTipo === 'EMPATE' ? 10 : 0);
    }
    cargarTodo();
  }

  const esAdmin = perfilActual?.rol === 'admin';
  const puedeCrear = esAdmin || perfilActual?.rol === 'creador';
  const casters = perfiles.filter(p => p.rol === 'caster');
  const auspiciadores = perfiles.filter(p => p.rol === 'auspiciador');
  const pagosPendientesCount = pagos.filter(p => p.estado === 'pendiente').length;
  const hayCasterEnVivo = casters.some(c => c.en_vivo && c.stream_url);
  const misIdsEq = usuario ? miembrosEquipo.filter(m => m.usuario_id === usuario.id).map(m => m.equipo_id) : [];
  const misEquiposUsuario = equipos.filter(eq => misIdsEq.includes(eq.id));
  const eventosFiltrados = eventos.filter(ev => juegoFiltro === 'Todos' || ev.juego === juegoFiltro);
  const torneos = eventosFiltrados.filter(ev => ev.formato === 'torneo');
  const ligas = eventosFiltrados.filter(ev => ev.formato === 'liga');
  const participantesLigaActual = participantes.filter(p => p.evento_id === ligaSeleccionada);
  const partidosLigaActual = partidos.filter(m => m.evento_id === ligaSeleccionada);
    return (
    <div className="min-h-screen bg-[#07090F] text-gray-100 font-sans pb-20">
      <nav className="sticky top-0 z-40 bg-[#07090F]/90 backdrop-blur-xl border-b border-cyan-500/20 px-3 py-3 shadow-lg">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-1.5">
          <div onClick={() => { if (esAdmin) setModalAdmin(true); }} className={`flex items-center gap-2 ${esAdmin ? 'cursor-pointer' : ''}`}>
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#00F0FF] via-blue-500 to-[#8B5CF6] flex items-center justify-center font-black text-[#07090F]"><Zap className="w-4 h-4 fill-current" /></div>
            <div><span className="font-black text-base sm:text-xl tracking-wider text-white block leading-none">DALEPLAY<span className="text-[#00F0FF]">GO</span></span><span className="text-[9px] font-bold tracking-widest text-purple-400 uppercase">{perfilActual ? `${perfilActual.gamertag} (${perfilActual.rol})` : 'Esports Arena'}</span></div>
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={() => { setTipoDonacion('donacion'); setModalDonar(true); }} className="flex items-center gap-1 bg-gradient-to-r from-amber-400 to-orange-500 text-black font-black px-2.5 py-2 rounded-xl text-[11px] shadow">
              <HeartHandshake className="w-3.5 h-3.5" /><span>Donar</span>
            </button>
            {perfilActual?.rol === 'caster' && (
              <button onClick={toggleDirectoCaster} className={`flex items-center gap-1 font-black px-2.5 py-2 rounded-xl text-[11px] ${perfilActual.en_vivo ? 'bg-rose-600 text-white' : 'bg-white/10 text-gray-300'}`}><Radio className="w-3.5 h-3.5" /><span>{perfilActual.en_vivo ? 'Vivo' : 'Off'}</span></button>
            )}
            {esAdmin && (
              <button onClick={() => setModalAdmin(true)} className="relative flex items-center gap-1 bg-amber-500/20 border border-amber-400/40 text-amber-300 font-black px-2.5 py-2 rounded-xl text-[11px]">
                <ShieldCheck className="w-4 h-4" /><span>Admin</span>
                {pagosPendientesCount > 0 && <span className="ml-1 px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[10px]">{pagosPendientesCount}</span>}
              </button>
            )}
            {puedeCrear && <button onClick={() => setModalCrear(true)} className="flex items-center gap-1 bg-gradient-to-r from-[#00F0FF] to-[#8B5CF6] text-[#07090F] font-black px-2.5 py-2 rounded-xl text-[11px]"><Plus className="w-3.5 h-3.5 stroke-[3]" /><span>Crear</span></button>}
            {!usuario ? (
              <button onClick={() => setModalAuth(true)} className="flex items-center gap-1 bg-white/10 border border-white/15 text-white font-bold px-3 py-2 rounded-xl text-[11px]"><LogIn className="w-3.5 h-3.5 text-[#00F0FF]" /><span>Entrar</span></button>
            ) : (
              <button onClick={cerrarSesion} className="p-2 rounded-xl bg-white/10 text-gray-300"><LogOut className="w-4 h-4" /></button>
            )}
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 pt-6">
        {usuario && perfilActual?.rol === 'usuario' && (
          <div className="mb-5 bg-purple-950/40 border border-purple-500/30 rounded-2xl p-3.5 flex items-center justify-between gap-3">
            <p className="text-xs text-purple-200">Quieres organizar tus propios torneos en DALEPLAYGO?</p>
            <button disabled={perfilActual.solicita_creador} onClick={solicitarCreador} className="px-3 py-1.5 rounded-xl bg-purple-600 text-white font-black text-xs whitespace-nowrap">{perfilActual.solicita_creador ? 'Solicitud Pendiente' : 'Solicitar Rol Creador'}</button>
          </div>
        )}

        <PanelAuspiciador
          perfilActual={perfilActual}
          abrirDonar={() => { setTipoDonacion('donacion'); setModalDonar(true); }}
          abrirAuspiciarTorneo={() => { setTipoDonacion('auspicio_torneo'); setModalDonar(true); }}
          recargarTodo={cargarTodo}
        />

        <BannerAuspiciadoresRotativo auspiciadores={auspiciadores} esAdmin={esAdmin} recargarTodo={cargarTodo} />

        <div className="mb-4 flex justify-end">
          <ContadorVisitas esAdmin={esAdmin} />
        </div>

        <BloqueAnuncioPublicitario slotId="ARENA-TOP" abrirAuspiciar={() => { setTipoDonacion('donacion'); setModalDonar(true); }} />

        <StreamsEnVivo casters={casters} />

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#090D16] border border-purple-500/30 p-6 sm:p-10 shadow-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-black bg-amber-500/20 text-amber-300 border border-amber-400/40 mb-4"><Flame className="w-4 h-4 text-orange-400" /> EQUIPOS OFICIALES • RULETA LIGA • RANGOS GOLD</div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-3">Domina la Arena en <span className="bg-gradient-to-r from-[#00F0FF] via-cyan-300 to-[#A855F7] bg-clip-text text-transparent">DALEPLAYGO</span> y sube a Gold.</h1>
          <p className="text-gray-300 text-sm sm:text-base mb-6">Compite con tu equipo registrado en Honor of Kings, COD Mobile, Valorant Mobile, Mobile Legends, Free Fire, Clash Royale y FC Mobile.</p>
          {!usuario && <button onClick={() => { setModoAuth('registro'); setModalAuth(true); }} className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#00F0FF] to-cyan-400 text-[#07090F] font-black text-xs sm:text-sm">Crear Cuenta Gratis</button>}
        </div>

        <div className="mt-8 mb-6">
          <h2 className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-1.5 mb-3"><Gamepad2 className="w-4 h-4 text-[#00F0FF]" /> Elige tu Arena de Juego</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {JUEGOS_CARDS.map(j => (
              <button key={j.id} onClick={() => setJuegoFiltro(j.id)} className={`relative overflow-hidden p-3.5 rounded-2xl text-left border transition ${juegoFiltro === j.id ? 'border-[#00F0FF] scale-[1.02]' : 'border-white/10 opacity-80'}`}>
                <div className={`absolute inset-0 bg-gradient-to-br ${j.color} ${juegoFiltro === j.id ? 'opacity-90' : 'opacity-45'}`}></div>
                <div className="relative z-10"><span className="inline-block text-[9px] font-black px-2 py-0.5 rounded bg-black/40 text-white mb-1.5">{j.tag}</span><p className="font-black text-xs sm:text-sm text-white">{j.nombre}</p></div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1.5 p-1.5 bg-[#0F1420] border border-white/10 rounded-2xl mb-6 max-w-2xl">
          <button onClick={() => setPestana('torneos')} className={`flex items-center justify-center gap-1 py-2.5 rounded-xl font-black text-[11px] sm:text-xs ${pestana === 'torneos' ? 'bg-gradient-to-r from-[#00F0FF] to-cyan-400 text-[#07090F]' : 'text-gray-400'}`}><Trophy className="w-3.5 h-3.5" /> Torneos</button>
          <button onClick={() => setPestana('liga')} className={`flex items-center justify-center gap-1 py-2.5 rounded-xl font-black text-[11px] sm:text-xs ${pestana === 'liga' ? 'bg-gradient-to-r from-[#8B5CF6] to-purple-500 text-white' : 'text-gray-400'}`}><Shield className="w-3.5 h-3.5" /> Liga</button>
          <button onClick={() => setPestana('equipos')} className={`flex items-center justify-center gap-1 py-2.5 rounded-xl font-black text-[11px] sm:text-xs ${pestana === 'equipos' ? 'bg-gradient-to-r from-emerald-400 to-teal-500 text-[#07090F]' : 'text-gray-400'}`}><Users className="w-3.5 h-3.5" /> Equipo</button>
          <button onClick={() => setPestana('ranking')} className={`flex items-center justify-center gap-1 py-2.5 rounded-xl font-black text-[11px] sm:text-xs ${pestana === 'ranking' ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-black' : 'text-gray-400'}`}><Award className="w-3.5 h-3.5" /> Rangos</button>
        </div>

        {cargando ? <div className="text-center py-16 text-cyan-400 font-bold">Cargando arena DALEPLAYGO...</div> : pestana === 'torneos' ? (
          <VistaTorneos torneos={torneos} participantes={participantes} miembrosEquipo={miembrosEquipo} casters={casters} puedeCrear={puedeCrear} esAdmin={esAdmin} usuarioEmail={usuario?.email} setModalCrear={setModalCrear} setModalInscribir={setModalInscribir} borrarEvento={borrarEvento} eliminarParticipante={eliminarParticipante} recargarTodo={cargarTodo} />
        ) : pestana === 'liga' ? (
          <VistaLiga ligas={ligas} ligaSeleccionada={ligaSeleccionada} setLigaSeleccionada={setLigaSeleccionada} setModalInscribir={setModalInscribir} setModalPartido={setModalPartido} participantesLigaActual={participantesLigaActual} partidosLigaActual={partidosLigaActual} registrarResultado={registrarResultado} abrirCrearLiga={() => { setNuevoEvento({ ...nuevoEvento, formato: 'liga' }); setModalCrear(true); }} esAdmin={esAdmin} puedeCrear={puedeCrear} usuarioEmail={usuario?.email} borrarEvento={borrarEvento} eliminarParticipante={eliminarParticipante} hayCasterEnVivo={hayCasterEnVivo} casters={casters} recargarTodo={cargarTodo} />
        ) : pestana === 'equipos' ? (
          <VistaEquipos usuario={usuario} perfilActual={perfilActual} JUEGOS={JUEGOS} codigoInvitacionUrl={codigoInvitacionUrl} limpiarCodigoUrl={() => { setCodigoInvitacionUrl(''); window.history.replaceState({}, '', '/'); cargarTodo(); }} />
        ) : (
          <VistaRanking equipos={equipos} perfiles={perfiles} />
        )}
      </div>
            <Modales JUEGOS={JUEGOS} perfilActual={perfilActual} misEquiposUsuario={misEquiposUsuario} casters={casters} modalCrear={modalCrear} setModalCrear={setModalCrear} nuevoEvento={nuevoEvento} setNuevoEvento={setNuevoEvento} handleCrearEvento={handleCrearEvento} modalInscribir={modalInscribir} setModalInscribir={setModalInscribir} equipoSeleccionadoId={equipoSeleccionadoId} setEquipoSeleccionadoId={setEquipoSeleccionadoId} telefonoEquipo={telefonoEquipo} setTelefonoEquipo={setTelefonoEquipo} handleInscribir={handleInscribir} irACrearEquipo={() => setPestana('equipos')} modalPartido={modalPartido} setModalPartido={setModalPartido} nuevoPartido={nuevoPartido} setNuevoPartido={setNuevoPartido} handleCrearPartido={handleCrearPartido} participantesLigaActual={participantesLigaActual} />
      <PanelAuthAdmin modalAuth={modalAuth} setModalAuth={setModalAuth} modoAuth={modoAuth} setModoAuth={setModoAuth} onLoginExitoso={cargarTodo} modalAdmin={modalAdmin} setModalAdmin={setModalAdmin} perfiles={perfiles} pagos={pagos} recargarPerfiles={cargarTodo} />
      <ModalDonarPago abierto={modalDonar} onClose={() => setModalDonar(false)} usuario={usuario} perfilActual={perfilActual} tipoInicial={tipoDonacion} eventos={eventos} recargarTodo={cargarTodo} />
    </div>
  );
}
