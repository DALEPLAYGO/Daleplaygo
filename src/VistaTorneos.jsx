import React, { useState } from 'react';
import { Sparkles, Users, Trash2, ArrowLeft, Phone, GitBranch, Shield } from 'lucide-react';

export function VistaTorneos({ torneos, participantes, miembrosEquipo, puedeCrear, esAdmin, usuarioEmail, setModalCrear, setModalInscribir, borrarEvento, eliminarParticipante }) {
  const [torneoAbiertoId, setTorneoAbiertoId] = useState(null);

  const torneoActual = torneos.find(t => t.id === torneoAbiertoId);

  if (torneoActual) {
    const inscritos = participantes.filter(p => p.evento_id === torneoActual.id);
    const soyCreadorOAdmin = esAdmin || (puedeCrear && torneoActual.creador_email === usuarioEmail);

    return (
      <div className="space-y-6">
        <button onClick={() => setTorneoAbiertoId(null)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-black text-white">
          <ArrowLeft className="w-4 h-4 text-[#00F0FF]" /> Volver a todos los Torneos
        </button>

        <div className="bg-gradient-to-r from-[#111827] via-[#1E1B4B] to-[#0F1522] border border-cyan-500/30 rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-black text-[#00F0FF] uppercase tracking-wider">{torneoActual.juego} • {torneoActual.bracket_tipo}</span>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">{torneoActual.titulo}</h2>
            <p className="text-xs text-gray-300 mt-1">Premio: <b className="text-amber-400">{torneoActual.premio}</b> • Cupos: <b>{inscritos.length}/{torneoActual.cupos_max}</b></p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setModalInscribir(torneoActual)} className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#00F0FF] to-cyan-400 text-[#07090F] font-black text-xs sm:text-sm">
              + Inscribir mi Equipo
            </button>
            {soyCreadorOAdmin && (
              <button onClick={() => { borrarEvento(torneoActual.id); setTorneoAbiertoId(null); }} className="p-3 rounded-xl bg-rose-500/20 text-rose-400">
                <Trash2 className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        <div className="bg-[#0F1522] border border-white/10 rounded-3xl p-5 space-y-4">
          <div className="flex justify-between items-center border-b border-white/10 pb-3">
            <h3 className="font-black text-base flex items-center gap-2 text-white">
              <Users className="w-5 h-5 text-[#00F0FF]" /> Equipos Registrados ({inscritos.length})
            </h3>
            {soyCreadorOAdmin && <span className="text-[11px] font-bold text-amber-400">Vista Organizador: Jugadores y Logos activos</span>}
          </div>

          {inscritos.length === 0 ? (
            <p className="text-xs text-gray-500 text-center py-8">Aun no hay equipos inscritos en este torneo.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {inscritos.map((eq, idx) => {
                const jugadoresRoster = eq.equipo_id ? (miembrosEquipo || []).filter(m => m.equipo_id === eq.equipo_id) : [];
                return (
                  <div key={eq.id} className="bg-[#07090F] border border-white/10 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-black text-gray-500">#{idx + 1}</span>
                        {soyCreadorOAdmin && (
                          <div className="w-11 h-11 rounded-xl bg-[#131822] border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                            {eq.logo_url ? (
                              <img src={eq.logo_url} alt={eq.nombre_equipo} className="w-full h-full object-contain p-1" />
                            ) : (
                              <Shield className="w-5 h-5 text-gray-600" />
                            )}
                          </div>
                        )}
                        <div>
                          <p className="font-black text-sm text-white">{eq.nombre_equipo}</p>
                          {soyCreadorOAdmin && (
                            <p className="text-[11px] text-cyan-400 font-bold">
                              {jugadoresRoster.length > 0 ? `${jugadoresRoster.length} Jugadores registrados` : 'Inscripcion individual'}
                            </p>
                          )}
                        </div>
                      </div>

                      {soyCreadorOAdmin && (
                        <button onClick={() => eliminarParticipante(eq.id)} className="px-2.5 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 text-xs font-black">
                          Quitar
                        </button>
                      )}
                    </div>

                    {soyCreadorOAdmin && (
                      <div className="pt-2 border-t border-white/5 text-xs space-y-1.5">
                        {eq.telefono && (
                          <p className="text-emerald-400 font-bold flex items-center gap-1"><Phone className="w-3 h-3" /> {eq.telefono}</p>
                        )}
                        {jugadoresRoster.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {jugadoresRoster.map(j => (
                              <span key={j.id} className="px-2 py-0.5 rounded bg-white/10 text-gray-200 text-[11px]">
                                {j.gamertag} ({j.rol_equipo})
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-[#0F1522] border border-white/10 rounded-3xl p-5 space-y-3">
          <h3 className="font-black text-base flex items-center gap-2 text-white">
            <GitBranch className="w-5 h-5 text-purple-400" /> Llaves Ronda 1 ({torneoActual.bracket_tipo})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Array.from({ length: Math.max(1, Math.ceil(inscritos.length / 2)) }).map((_, mIdx) => {
              const eq1 = inscritos[mIdx * 2]?.nombre_equipo || 'BYE / Por definir';
              const eq2 = inscritos[mIdx * 2 + 1]?.nombre_equipo || 'BYE / Por definir';
              return (
                <div key={mIdx} className="bg-[#07090F] border border-purple-500/20 rounded-xl p-3 text-xs space-y-1.5">
                  <span className="text-[10px] font-black text-purple-400 uppercase">Enfrentamiento #{mIdx + 1}</span>
                  <div className="flex justify-between font-bold text-white bg-white/5 px-3 py-1.5 rounded"><span>{eq1}</span><span>-</span></div>
                  <div className="flex justify-between font-bold text-white bg-white/5 px-3 py-1.5 rounded"><span>{eq2}</span><span>-</span></div>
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
                <h3 className="text-lg font-black text-white mb-4">{t.titulo}</h3>
                <div className="grid grid-cols-2 gap-3 bg-[#07090F] p-3.5 rounded-2xl mb-4">
                  <div><p className="text-[11px] text-gray-400 font-bold">PREMIO</p><p className="font-black text-amber-400 text-base">{t.premio}</p></div>
                  <div><p className="text-[11px] text-gray-400 font-bold">CUPOS</p><p className="font-black text-white text-base flex items-center gap-1"><Users className="w-4 h-4 text-[#00F0FF]" /> {ins.length}/{t.cupos_max}</p></div>
                </div>
                <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-[#00F0FF] to-[#8B5CF6]" style={{ width: `${pct}%` }}></div></div>
              </div>
            </div>
            <div className="px-5 pb-5">
              <div className="w-full py-2.5 rounded-xl bg-white/10 text-center text-[#00F0FF] font-black text-xs">
                Entrar al Torneo ({ins.length} Equipos) →
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
