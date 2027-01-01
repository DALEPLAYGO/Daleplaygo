import React, { useState } from 'react';
import { Crown, Trophy, Swords, Trash2, ArrowLeft, Shield, Radio } from 'lucide-react';

export function VistaLiga({
  ligas, ligaSeleccionada, setLigaSeleccionada,
  setModalInscribir, setModalPartido,
  participantesLigaActual, partidosLigaActual,
  registrarResultado, abrirCrearLiga,
  esAdmin, puedeCrear, usuarioEmail, borrarEvento, eliminarParticipante, hayCasterEnVivo
}) {
  const [ligaAbiertaId, setLigaAbiertaId] = useState(null);

  if (ligas.length === 0) {
    return (
      <div className="bg-gradient-to-b from-[#151226] to-[#0B0F19] border border-purple-500/30 rounded-3xl p-10 text-center">
        <Crown className="w-12 h-12 text-purple-400 mx-auto mb-3" />
        <h3 className="text-xl font-black mb-1">No hay ligas activas todavia</h3>
        {puedeCrear && (
          <button onClick={abrirCrearLiga} className="mt-4 bg-gradient-to-r from-[#8B5CF6] to-fuchsia-600 text-white font-black px-6 py-3 rounded-xl text-sm">
            + Crear Primera Liga
          </button>
        )}
      </div>
    );
  }

  if (!ligaAbiertaId) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {ligas.map(l => (
          <div key={l.id} onClick={() => { setLigaSeleccionada(l.id); setLigaAbiertaId(l.id); }} className="cursor-pointer bg-gradient-to-br from-[#131826] to-[#1D1536] border border-purple-500/30 hover:border-[#00F0FF] rounded-3xl p-6 space-y-4 shadow-xl transition">
            <div className="flex justify-between items-center">
              <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-black uppercase">{l.juego}</span>
              <span className="text-amber-400 font-black text-sm">{l.premio}</span>
            </div>
            <h3 className="text-2xl font-black text-white">{l.titulo}</h3>
            <div className="w-full py-3 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-purple-600 text-center text-white font-black text-xs">
              Ver Tabla en Vivo, Lideres y Jornadas →
            </div>
          </div>
        ))}
      </div>
    );
  }

  const ligaObj = ligas.find(l => l.id === ligaAbiertaId) || ligas[0];
  const puedeGestionarLiga = ligaObj && (esAdmin || (puedeCrear && ligaObj.creador_email === usuarioEmail));
  const totalEq = participantesLigaActual.length;
    return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button onClick={() => setLigaAbiertaId(null)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 text-xs font-black text-white">
          <ArrowLeft className="w-4 h-4 text-[#00F0FF]" /> Volver a Ligas
        </button>
        {hayCasterEnVivo && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-600/20 border border-rose-500/40 text-rose-300 text-xs font-black animate-pulse">
            <Radio className="w-3.5 h-3.5 text-rose-500" /> CASTER EN VIVO • TABLA SINCRONIZADA
          </span>
        )}
      </div>

      <div className="flex flex-wrap justify-between items-center gap-3 bg-[#0F1522] p-5 rounded-3xl border border-purple-500/30">
        <div>
          <span className="text-xs font-black text-purple-400 uppercase">{ligaObj.juego}</span>
          <h2 className="text-2xl font-black text-white">{ligaObj.titulo}</h2>
          <p className="text-xs text-amber-400 font-bold">Premio: {ligaObj.premio}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button onClick={() => setModalInscribir(ligaObj)} className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-purple-600 text-white font-black text-xs">
            + Inscribir Equipo
          </button>
          {puedeGestionarLiga && (
            <>
              <button onClick={() => setModalPartido(true)} className="px-4 py-2.5 rounded-xl bg-[#00F0FF]/15 border border-[#00F0FF]/40 text-[#00F0FF] font-black text-xs">
                + Programar Match
              </button>
              <button onClick={() => { borrarEvento(ligaObj.id); setLigaAbiertaId(null); }} className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400">
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="bg-[#0F1522] border border-white/10 rounded-3xl overflow-hidden shadow-xl">
        <div className="px-5 py-4 bg-gradient-to-r from-purple-900/40 to-cyan-900/20 border-b border-white/10 flex justify-between items-center">
          <h3 className="font-black text-base flex items-center gap-2"><Trophy className="w-5 h-5 text-amber-400" /> Clasificacion en Tiempo Real</h3>
          <span className="text-[11px] font-bold text-gray-300">1ro Lider | Ultimo Descenso</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#07090F] text-gray-400 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Escuadra</th>
                <th className="px-3 py-3 text-center">PJ</th>
                <th className="px-3 py-3 text-center">V</th>
                <th className="px-3 py-3 text-center">E</th>
                <th className="px-3 py-3 text-center">D</th>
                <th className="px-4 py-3 text-center text-[#00F0FF]">PTS</th>
                {puedeGestionarLiga && <th className="px-3 py-3 text-right">Accion</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {participantesLigaActual.map((eq, i) => {
                const esPrimero = i === 0;
                const esUltimo = totalEq > 1 && i === totalEq - 1;
                return (
                  <tr key={eq.id} className={`${esPrimero ? 'bg-amber-500/10' : esUltimo ? 'bg-rose-950/25' : 'hover:bg-white/5'}`}>
                    <td className="px-4 py-3.5 font-black">
                      <span className={`px-2 py-1 rounded-lg text-xs ${esPrimero ? 'bg-amber-400 text-black' : esUltimo ? 'bg-rose-600 text-white' : 'bg-white/10 text-gray-300'}`}>
                        {esPrimero ? '1ro' : esUltimo ? 'ULT' : i + 1}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-white">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-[#07090F] border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                          {eq.logo_url ? <img src={eq.logo_url} alt={eq.nombre_equipo} className="w-full h-full object-contain p-0.5" /> : <Shield className="w-4 h-4 text-gray-600" />}
                        </div>
                        <span>{eq.nombre_equipo}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-center text-gray-300">{eq.pj}</td>
                    <td className="px-3 py-3.5 text-center text-emerald-400 font-bold">{eq.v}</td>
                    <td className="px-3 py-3.5 text-center text-gray-400">{eq.e}</td>
                    <td className="px-3 py-3.5 text-center text-rose-400">{eq.d}</td>
                    <td className="px-4 py-3.5 text-center font-black text-[#00F0FF] text-base">{eq.puntos}</td>
                    {puedeGestionarLiga && (
                      <td className="px-3 py-3.5 text-right">
                        <button onClick={() => eliminarParticipante(eq.id)} className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 text-xs font-black">Quitar</button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-[#0F1522] border border-white/10 rounded-3xl p-5 space-y-3 shadow-xl">
        <h3 className="font-black text-base flex items-center gap-2"><Swords className="w-5 h-5 text-[#00F0FF]" /> Jornadas & Resultados</h3>
        {partidosLigaActual.map(p => (
          <div key={p.id} className="bg-[#07090F] border border-white/10 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm font-black">
              <span className="px-2.5 py-1 rounded-lg bg-purple-500/20 text-purple-300 text-xs">J{p.jornada}</span>
              <span>{p.equipo_a}</span>
              <span className="px-3 py-1 rounded-lg bg-[#131822] text-[#00F0FF]">{p.estado === 'Finalizado' ? `${p.marcador_a} - ${p.marcador_b}` : 'VS'}</span>
              <span>{p.equipo_b}</span>
            </div>
            {p.estado === 'Pendiente' && puedeGestionarLiga ? (
              <div className="flex gap-1.5">
                <button onClick={() => registrarResultado(p, 'A')} className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-black">Gano {p.equipo_a.slice(0, 8)}</button>
                <button onClick={() => registrarResultado(p, 'EMPATE')} className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold">Empate</button>
                <button onClick={() => registrarResultado(p, 'B')} className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-black">Gano {p.equipo_b.slice(0, 8)}</button>
              </div>
            ) : (
              <span className="text-xs text-emerald-400 font-black">{p.estado === 'Finalizado' ? `Ganador: ${p.ganador}` : 'Pendiente'}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
