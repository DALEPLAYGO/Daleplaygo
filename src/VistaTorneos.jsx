import React, { useState } from 'react';
import { Sparkles, Users, Trash2, Eye, X, Phone, GitBranch } from 'lucide-react';

export function VistaTorneos({ torneos, participantes, puedeCrear, esAdmin, usuarioEmail, setModalCrear, setModalInscribir, borrarEvento, eliminarParticipante }) {
  const [torneoDetalle, setTorneoDetalle] = useState(null);

  if (torneos.length === 0) {
    return (
      <div className="bg-gradient-to-b from-[#111827] to-[#0B0F19] border border-cyan-500/20 rounded-3xl p-10 text-center">
        <Sparkles className="w-12 h-12 text-[#00F0FF] mx-auto mb-3" />
        <h3 className="text-xl font-black mb-1">Aun no hay torneos activos</h3>
        <p className="text-gray-400 text-sm mb-5">Solo los creadores autorizados pueden lanzar torneos oficiales.</p>
        {puedeCrear && (
          <button onClick={() => setModalCrear(true)} className="bg-gradient-to-r from-[#00F0FF] to-[#8B5CF6] text-[#07090F] font-black px-6 py-3 rounded-xl text-sm">
            + Crear Primer Torneo
          </button>
        )}
      </div>
    );
  }

  const inscritosDetalle = torneoDetalle ? participantes.filter(p => p.evento_id === torneoDetalle.id) : [];
  const puedeGestionarDetalle = torneoDetalle && (esAdmin || (puedeCrear && torneoDetalle.creador_email === usuarioEmail));

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {torneos.map(t => {
          const ins = participantes.filter(p => p.evento_id === t.id);
          const pct = Math.min(100, Math.round((ins.length / (t.cupos_max || 16)) * 100));
          return (
            <div key={t.id} className="bg-[#0F1522] border border-white/10 hover:border-[#00F0FF]/60 rounded-3xl overflow-hidden flex flex-col justify-between shadow-xl">
              <div>
                <div className="bg-gradient-to-r from-cyan-600/30 via-purple-600/30 to-slate-900 px-5 py-3 border-b border-white/10 flex justify-between items-center">
                  <span className="text-xs font-black text-[#00F0FF] uppercase">{t.juego}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">{t.bracket_tipo || 'Sin Lower Bracket'}</span>
                    {esAdmin && <button onClick={() => borrarEvento(t.id)} className="text-rose-400 hover:text-rose-300"><Trash2 className="w-4 h-4" /></button>}
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-black text-white mb-4">{t.titulo}</h3>
                  <div className="grid grid-cols-2 gap-3 bg-[#07090F] p-3.5 rounded-2xl mb-4">
                    <div>
                      <p className="text-[11px] text-gray-400 font-bold">PREMIO</p>
                      <p className="font-black text-amber-400 text-base">{t.premio}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-gray-400 font-bold">CUPOS</p>
                      <p className="font-black text-white text-base flex items-center gap-1">
                        <Users className="w-4 h-4 text-[#00F0FF]" /> {ins.length}/{t.cupos_max}
                      </p>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#00F0FF] to-[#8B5CF6]" style={{ width: `${pct}%` }}></div>
                  </div>
                </div>
              </div>
              <div className="px-5 pb-5 flex gap-2">
                <button onClick={() => setTorneoDetalle(t)} className="px-3.5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1">
                  <Eye className="w-4 h-4 text-[#00F0FF]" /> Ver / Brackets
                </button>
                <button onClick={() => setModalInscribir(t)} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#00F0FF] to-cyan-400 text-[#07090F] font-black text-xs sm:text-sm">
                  Inscribirse
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {torneoDetalle && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="bg-[#131822] border border-cyan-500/30 rounded-3xl w-full max-w-2xl p-6 max-h-[88vh] overflow-y-auto space-y-5">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div>
                <h3 className="font-black text-lg text-white">{torneoDetalle.titulo}</h3>
                <p className="text-xs text-purple-300">{torneoDetalle.juego} • {torneoDetalle.bracket_tipo} • {inscritosDetalle.length}/{torneoDetalle.cupos_max} Equipos</p>
              </div>
              <button onClick={() => setTorneoDetalle(null)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>

            <div>
              <h4 className="text-xs font-black uppercase text-gray-400 mb-2.5 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#00F0FF]" /> Equipos Inscritos ({inscritosDetalle.length})
              </h4>
              {inscritosDetalle.length === 0 ? (
                <p className="text-xs text-gray-500 bg-[#07090F] p-4 rounded-xl text-center">Aun no hay equipos inscritos.</p>
              ) : (
                <div className="space-y-2">
                  {inscritosDetalle.map((eq, idx) => (
                    <div key={eq.id} className="bg-[#07090F] border border-white/10 rounded-xl p-3 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-black text-[#00F0FF] mr-2">#{idx + 1}</span>
                        <span className="font-bold text-sm text-white">{eq.nombre_equipo}</span>
                        {puedeGestionarDetalle && eq.telefono && (
                          <span className="ml-2 inline-flex items-center gap-1 text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                            <Phone className="w-3 h-3" /> {eq.telefono}
                          </span>
                        )}
                      </div>
                      {puedeGestionarDetalle && (
                        <button onClick={() => eliminarParticipante(eq.id)} className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 text-xs font-black flex items-center gap-1">
                          <Trash2 className="w-3.5 h-3.5" /> Quitar
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h4 className="text-xs font-black uppercase text-gray-400 mb-2.5 flex items-center gap-1.5">
                <GitBranch className="w-4 h-4 text-purple-400" /> Llaves / Cruces Ronda 1 ({torneoDetalle.bracket_tipo})
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {Array.from({ length: Math.max(1, Math.ceil(inscritosDetalle.length / 2)) }).map((_, mIdx) => {
                  const eq1 = inscritosDetalle[mIdx * 2]?.nombre_equipo || 'Por definir (BYE)';
                  const eq2 = inscritosDetalle[mIdx * 2 + 1]?.nombre_equipo || 'Por definir (BYE)';
                  return (
                    <div key={mIdx} className="bg-[#07090F] border border-purple-500/20 rounded-xl p-3 text-xs space-y-1.5">
                      <span className="text-[10px] font-black text-purple-400 uppercase">Match #{mIdx + 1}</span>
                      <div className="flex justify-between font-bold text-white bg-white/5 px-2.5 py-1.5 rounded"><span>{eq1}</span><span className="text-gray-500">-</span></div>
                      <div className="flex justify-between font-bold text-white bg-white/5 px-2.5 py-1.5 rounded"><span>{eq2}</span><span className="text-gray-500">-</span></div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
