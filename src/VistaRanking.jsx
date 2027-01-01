import React from 'react';
import { Award, Shield, Sparkles } from 'lucide-react';

export function obtenerRango(puntos) {
  if (puntos >= 250) return { nombre: 'GOLD', badge: 'bg-gradient-to-r from-amber-400 to-yellow-500 text-black' };
  if (puntos >= 100) return { nombre: 'SILVER', badge: 'bg-gradient-to-r from-slate-300 to-gray-400 text-black' };
  return { nombre: 'BRONZE', badge: 'bg-gradient-to-r from-amber-700 to-orange-800 text-white' };
}

export function VistaRanking({ equipos }) {
  const equiposOrdenados = [...(equipos || [])].sort((a, b) => (b.puntos_rank || 0) - (a.puntos_rank || 0));

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#171226] via-[#1E1B4B] to-[#0F1522] border border-amber-400/30 rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <span className="text-xs font-black text-amber-300 uppercase tracking-wider">Sistema Acumulativo Beta • Temporada 2027</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-white">Divisiones & Rangos Competitivos</h2>
        <p className="text-xs sm:text-sm text-gray-300">
          Cada victoria suma <b>+25 PTS</b> (+10 PTS por empate) al ranking global de tu equipo para desbloquear premios monetarios exclusivos.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="bg-[#07090F] border border-orange-700/40 rounded-2xl p-4">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-black bg-gradient-to-r from-amber-700 to-orange-800 text-white">BRONZE</span>
            <p className="font-black text-white text-base mt-2">0 - 99 PTS</p>
            <p className="text-[11px] text-gray-400">Escuadras en ascenso</p>
          </div>
          <div className="bg-[#07090F] border border-slate-400/40 rounded-2xl p-4">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-black bg-gradient-to-r from-slate-300 to-gray-400 text-black">SILVER</span>
            <p className="font-black text-white text-base mt-2">100 - 249 PTS</p>
            <p className="text-[11px] text-gray-400">Nivel Intermedio Competitivo</p>
          </div>
          <div className="bg-[#07090F] border border-amber-400/60 rounded-2xl p-4 shadow-lg shadow-amber-500/10">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-black bg-gradient-to-r from-amber-400 to-yellow-500 text-black">GOLD</span>
            <p className="font-black text-amber-400 text-base mt-2">250+ PTS</p>
            <p className="text-[11px] text-amber-200/80">Premios Monetarios Exclusivos</p>
          </div>
        </div>
      </div>

      <div className="bg-[#0F1522] border border-white/10 rounded-3xl overflow-hidden shadow-xl">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
          <h3 className="font-black text-base flex items-center gap-2 text-white">
            <Award className="w-5 h-5 text-[#00F0FF]" /> Ranking Global de Escuadras
          </h3>
          <span className="text-xs text-gray-400">Actualizado en vivo</span>
        </div>

        <div className="divide-y divide-white/5">
          {equiposOrdenados.length === 0 ? (
            <p className="text-xs text-gray-500 text-center py-8">Crea un equipo en "Equipo" para empezar a sumar puntos de rango.</p>
          ) : equiposOrdenados.map((eq, idx) => {
            const pts = eq.puntos_rank || 0;
            const rango = obtenerRango(pts);
            return (
              <div key={eq.id} className="p-4 flex items-center justify-between gap-3 hover:bg-white/5">
                <div className="flex items-center gap-3">
                  <span className="font-black text-sm text-gray-400 w-6">#{idx + 1}</span>
                  <div className="w-10 h-10 rounded-xl bg-[#07090F] border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                    {eq.logo_url ? <img src={eq.logo_url} alt={eq.nombre} className="w-full h-full object-contain p-1" /> : <Shield className="w-4 h-4 text-gray-600" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-sm text-white">{eq.nombre}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black ${rango.badge}`}>{rango.nombre}</span>
                    </div>
                    <p className="text-[11px] text-gray-400">{eq.juego_principal} • Capitan: {eq.capitan_gamertag}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-black text-lg text-[#00F0FF]">{pts}</span>
                  <span className="block text-[10px] text-gray-500 font-bold">PTS RANK</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
