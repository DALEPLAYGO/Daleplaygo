import React, { useState } from 'react';
import { supabase } from './supabaseClient';
import { Sparkles, Users, Trash2, ArrowLeft, Phone, GitBranch, Shield, Calendar, Shuffle, Trophy } from 'lucide-react';
import { ReproductorCasterEvento } from './ReproductorCasterEvento';

export function VistaTorneos({ torneos, participantes, miembrosEquipo, casters, puedeCrear, esAdmin, usuarioEmail, setModalCrear, setModalInscribir, borrarEvento, eliminarParticipante, recargarTodo }) {
  const [torneoAbiertoId, setTorneoAbiertoId] = useState(null);
  const [generando, setGenerando] = useState(false);

  const torneoActual = torneos.find(t => t.id === torneoAbiertoId);

  async function generarBracketsTorneo(torneo, inscritos) {
    if (inscritos.length < 2) return alert('Necesitas al menos 2 equipos inscritos para generar los brackets.');
    setGenerando(true);
    const mezclados = [...inscritos].sort(() => Math.random() - 0.5);
    const matchesRonda1 = [];
    for (let i = 0; i < mezclados.length; i += 2) {
      const eqA = mezclados[i];
      const eqB = mezclados[i + 1] || null;
      matchesRonda1.push({
        id: `R1-M${i / 2 + 1}`,
        ronda: 1,
        equipo_a: eqA.nombre_equipo,
        equipo_b: eqB ? eqB.nombre_equipo : 'BYE (Pase Directo)',
        ganador: eqB ? null : eqA.nombre_equipo
      });
    }
    const estructura = { ronda1: matchesRonda1, ronda2: [], lower: [] };
    await supabase.from('eventos').update({ brackets_json: estructura }).eq('id', torneo.id);
    setGenerando(false);
    recargarTodo();
  }

  async function avanzarGanadorBracket(torneo, matchId, ganadorNombre) {
    if (!torneo.brackets_json) return;
    const copia = JSON.parse(JSON.stringify(torneo.brackets_json));
    const m = copia.ronda1.find(x => x.id === matchId);
    if (m) m.ganador = ganadorNombre;

    const ganadoresR1 = copia.ronda1.filter(x => x.ganador).map(x => x.ganador);
    if (ganadoresR1.length >= 2) {
      const r2 = [];
      for (let i = 0; i < ganadoresR1.length; i += 2) {
        r2.push({
          id: `R2-M${i / 2 + 1}`,
          equipo_a: ganadoresR1[i],
          equipo_b: ganadoresR1[i + 1] || 'Esperando rival...',
          ganador: null
        });
      }
      copia.ronda2 = r2;
    }

    if (torneo.bracket_tipo === 'Con Lower Bracket') {
      const perdedores = copia.ronda1
        .filter(x => x.ganador && x.equipo_b !== 'BYE (Pase Directo)')
        .map(x => (x.ganador === x.equipo_a ? x.equipo_b : x.equipo_a));
      const low = [];
      for (let i = 0; i < perdedores.length; i += 2) {
        low.push({
          id: `LB-M${i / 2 + 1}`,
          equipo_a: perdedores[i],
          equipo_b: perdedores[i + 1] || 'BYE Lower',
          ganador: null
        });
      }
      copia.lower = low;
    }

    await supabase.from('eventos').update({ brackets_json: copia }).eq('id', torneo.id);
    recargarTodo();
  }

  function formatearFecha(f) {
    if (!f) return 'Fecha por confirmar';
    return f.replace('T', ' • ') + ' hrs';
  }
    if (torneoActual) {
    const inscritos = participantes.filter(p => p.evento_id === torneoActual.id);
    const soyCreadorOAdmin = esAdmin || (puedeCrear && torneoActual.creador_email === usuarioEmail);
    const brackets = torneoActual.brackets_json;
    const casterTorneo = (casters || []).find(c => c.id === torneoActual.caster_id);

    return (
      <div className="space-y-6">
        <button onClick={() => setTorneoAbiertoId(null)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-black text-white">
          <ArrowLeft className="w-4 h-4 text-[#00F0FF]" /> Volver a todos los Torneos
        </button>

        <ReproductorCasterEvento caster={casterTorneo} />

        <div className="bg-gradient-to-r from-[#111827] via-[#1E1B4B] to-[#0F1522] border border-cyan-500/30 rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-black text-[#00F0FF] uppercase tracking-wider">{torneoActual.juego} • {torneoActual.bracket_tipo}</span>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">{torneoActual.titulo}</h2>
            <p className="text-xs text-cyan-300 font-bold mt-1 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {formatearFecha(torneoActual.fecha_inicio)}</p>
            <p className="text-xs text-gray-300 mt-1">Premio: <b className="text-amber-400">{torneoActual.premio}</b> • Cupos: <b>{inscritos.length}/{torneoActual.cupos_max}</b></p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setModalInscribir(torneoActual)} className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00F0FF] to-cyan-400 text-[#07090F] font-black text-xs">
              + Inscribir Equipo
            </button>
            {soyCreadorOAdmin && (
              <>
                <button disabled={generando} onClick={() => generarBracketsTorneo(torneoActual, inscritos)} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-purple-600 text-white font-black text-xs">
                  <Shuffle className="w-3.5 h-3.5" /> {brackets ? 'Re-Sortear Brackets' : 'Generar Brackets'}
                </button>
                <button onClick={() => { borrarEvento(torneoActual.id); setTorneoAbiertoId(null); }} className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400">
                  <Trash2 className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>

        <div className="bg-[#0F1522] border border-white/10 rounded-3xl p-5 space-y-4">
          <h3 className="font-black text-base flex items-center gap-2 text-white">
            <GitBranch className="w-5 h-5 text-purple-400" /> Cuadro de Brackets ({torneoActual.bracket_tipo})
          </h3>
          {!brackets ? (
            <p className="text-xs text-gray-500 bg-[#07090F] p-5 rounded-2xl text-center">
              El creador del torneo aun no ha sorteado los brackets.
            </p>
          ) : (
            <div className="space-y-5">
              <div>
                <p className="text-xs font-black text-[#00F0FF] uppercase mb-2">Upper Bracket - Ronda 1</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {brackets.ronda1.map(m => (
                    <div key={m.id} className="bg-[#07090F] border border-cyan-500/20 rounded-2xl p-3.5 space-y-2 text-xs">
                      <div className="flex justify-between text-[10px] text-gray-400 font-bold">
                        <span>{m.id}</span>
                        {m.ganador && <span className="text-emerald-400">Avanza: {m.ganador}</span>}
                      </div>
                      <div className="flex items-center justify-between bg-white/5 px-3 py-2 rounded-xl">
                        <span className="font-bold text-white">{m.equipo_a}</span>
                        {soyCreadorOAdmin && !m.ganador && (
                          <button onClick={() => avanzarGanadorBracket(torneoActual, m.id, m.equipo_a)} className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-black text-[10px]">Ganador</button>
                        )}
                      </div>
                      <div className="flex items-center justify-between bg-white/5 px-3 py-2 rounded-xl">
                        <span className="font-bold text-white">{m.equipo_b}</span>
                        {soyCreadorOAdmin && !m.ganador && m.equipo_b !== 'BYE (Pase Directo)' && (
                          <button onClick={() => avanzarGanadorBracket(torneoActual, m.id, m.equipo_b)} className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-black text-[10px]">Ganador</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {brackets.ronda2 && brackets.ronda2.length > 0 && (
                <div>
                  <p className="text-xs font-black text-amber-400 uppercase mb-2 flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> Siguiente Ronda (Clasificados)</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {brackets.ronda2.map(m => (
                      <div key={m.id} className="bg-[#07090F] border border-amber-500/30 rounded-2xl p-3.5 space-y-1.5 text-xs">
                        <span className="text-[10px] text-amber-400 font-bold">{m.id}</span>
                        <div className="bg-white/5 px-3 py-2 rounded-xl font-bold text-white">{m.equipo_a}</div>
                        <div className="bg-white/5 px-3 py-2 rounded-xl font-bold text-white">{m.equipo_b}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {torneoActual.bracket_tipo === 'Con Lower Bracket' && brackets.lower && brackets.lower.length > 0 && (
                <div>
                  <p className="text-xs font-black text-rose-400 uppercase mb-2">Lower Bracket (Segunda Oportunidad)</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {brackets.lower.map(m => (
                      <div key={m.id} className="bg-[#07090F] border border-rose-500/30 rounded-2xl p-3.5 space-y-1.5 text-xs">
                        <span className="text-[10px] text-rose-400 font-bold">{m.id}</span>
                        <div className="bg-white/5 px-3 py-2 rounded-xl font-bold text-white">{m.equipo_a}</div>
                        <div className="bg-white/5 px-3 py-2 rounded-xl font-bold text-white">{m.equipo_b}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="bg-[#0F1522] border border-white/10 rounded-3xl p-5 space-y-4">
          <div className="flex justify-between items-center border-b border-white/10 pb-3">
            <h3 className="font-black text-base flex items-center gap-2 text-white">
              <Users className="w-5 h-5 text-[#00F0FF]" /> Equipos Registrados ({inscritos.length})
            </h3>
            {soyCreadorOAdmin && <span className="text-[11px] font-bold text-amber-400">Vista Creador: Jugadores y Logos</span>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {inscritos.map((eq, idx) => {
              const jugadoresRoster = eq.equipo_id ? (miembrosEquipo || []).filter(m => m.equipo_id === eq.equipo_id) : [];
              return (
                <div key={eq.id} className="bg-[#07090F] border border-white/10 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-black text-gray-500">#{idx + 1}</span>
                      {soyCreadorOAdmin && (
                        <div className="w-10 h-10 rounded-xl bg-[#131822] border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                          {eq.logo_url ? <img src={eq.logo_url} alt={eq.nombre_equipo} className="w-full h-full object-contain p-1" /> : <Shield className="w-4 h-4 text-gray-600" />}
                        </div>
                      )}
                      <div>
                        <p className="font-black text-sm text-white">{eq.nombre_equipo}</p>
                        {soyCreadorOAdmin && <p className="text-[11px] text-cyan-400 font-bold">{jugadoresRoster.length} Jugadores</p>}
                      </div>
                    </div>
                    {soyCreadorOAdmin && (
                      <button onClick={() => eliminarParticipante(eq.id)} className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 text-xs font-black">Quitar</button>
                    )}
                  </div>
                  {soyCreadorOAdmin && (
                    <div className="pt-2 border-t border-white/5 text-xs space-y-1">
                      {eq.telefono && <p className="text-emerald-400 font-bold flex items-center gap-1"><Phone className="w-3 h-3" /> {eq.telefono}</p>}
                      {jugadoresRoster.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {jugadoresRoster.map(j => <span key={j.id} className="px-2 py-0.5 rounded bg-white/10 text-gray-200 text-[10px]">{j.gamertag}</span>)}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (torneos.length === 0) {
    return (
            <div className="bg-gradient-to-b from-[#111827] to-[#0B0F19] border border-cyan-500/20 rounded-3xl p-10 text-center">
        <Sparkles className="w-12 h-12 text-[#00F0FF] mx-auto mb-3" />
        <h3 className="text-xl font-black mb-1">Aun no hay torneos activos</h3>
        {puedeCrear && (
          <button onClick={() => setModalCrear(true)} className="mt-4 bg-gradient-to-r from-[#00F0FF] to-[#8B5CF6] text-[#07090F] font-black px-6 py-3 rounded-xl text-sm">
            + Crear Primer Torneo
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {torneos.map(t => {
        const ins = participantes.filter(p => p.evento_id === t.id);
        const pct = Math.min(100, Math.round((ins.length / (t.cupos_max || 16)) * 100));
        return (
          <div key={t.id} onClick={() => setTorneoAbiertoId(t.id)} className="cursor-pointer bg-[#0F1522] border border-white/10 hover:border-[#00F0FF] rounded-3xl overflow-hidden flex flex-col justify-between shadow-xl transition">
            <div>
              <div className="bg-gradient-to-r from-cyan-600/30 via-purple-600/30 to-slate-900 px-5 py-3 border-b border-white/10 flex justify-between items-center">
                <span className="text-xs font-black text-[#00F0FF] uppercase">{t.juego}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">{t.bracket_tipo}</span>
              </div>
              <div className="p-5">
                <h3 className="text-lg font-black text-white mb-1">{t.titulo}</h3>
                <p className="text-[11px] text-cyan-300 font-bold mb-3 flex items-center gap-1"><Calendar className="w-3 h-3" /> {formatearFecha(t.fecha_inicio)}</p>
                <div className="grid grid-cols-2 gap-3 bg-[#07090F] p-3.5 rounded-2xl mb-4">
                  <div><p className="text-[11px] text-gray-400 font-bold">PREMIO</p><p className="font-black text-amber-400 text-base">{t.premio}</p></div>
                  <div><p className="text-[11px] text-gray-400 font-bold">CUPOS</p><p className="font-black text-white text-base flex items-center gap-1"><Users className="w-4 h-4 text-[#00F0FF]" /> {ins.length}/{t.cupos_max}</p></div>
                </div>
                <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-[#00F0FF] to-[#8B5CF6]" style={{ width: `${pct}%` }}></div></div>
              </div>
            </div>
            <div className="px-5 pb-5">
              <div className="w-full py-2.5 rounded-xl bg-white/10 text-center text-[#00F0FF] font-black text-xs">Entrar al Torneo ({ins.length} Equipos) →</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
