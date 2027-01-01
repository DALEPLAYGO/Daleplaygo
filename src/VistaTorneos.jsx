import React from 'react';
import { Sparkles, Users, Trash2 } from 'lucide-react';

export function VistaTorneos({ torneos, participantes, puedeCrear, esAdmin, setModalCrear, setModalInscribir, borrarEvento }) {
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

  return (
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
            <div className="px-5 pb-5">
              <button onClick={() => setModalInscribir(t)} className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00F0FF] to-cyan-400 text-[#07090F] font-black text-sm">
                Inscribir Equipo Ahora
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
