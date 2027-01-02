import React from 'react';
import { X, Phone, Calendar, Tv, ShieldAlert, Users } from 'lucide-react';

export function Modales({
  JUEGOS, perfilActual, misEquiposUsuario, casters,
  modalCrear, setModalCrear, nuevoEvento, setNuevoEvento, handleCrearEvento,
  modalInscribir, setModalInscribir, equipoSeleccionadoId, setEquipoSeleccionadoId, telefonoEquipo, setTelefonoEquipo, handleInscribir, irACrearEquipo,
  modalPartido, setModalPartido, nuevoPartido, setNuevoPartido, handleCrearPartido,
  participantesLigaActual
}) {
  const prefijo = perfilActual?.codigo_pais || '+569';
  const cantDivisiones = nuevoEvento.cantidad_ligas || 1;
    const cuposPorLiga = Array.isArray(nuevoEvento.cupos_por_liga) ? nuevoEvento.cupos_por_liga : new Array(4).fill(10);
  
  function cambiarCantidadLigas(num) {
    setNuevoEvento({ ...nuevoEvento, cantidad_ligas: num });
  }

  function cambiarCupoDivision(idx, valor) {
    const copia = [...cuposPorLiga];
    copia[idx] = Number(valor) || 8;
    setNuevoEvento({ ...nuevoEvento, cupos_por_liga: copia });
  }

  return (
    <>
      {modalCrear && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form onSubmit={handleCrearEvento} className="bg-[#131822] border border-[#2A3447] rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg">Crear Nuevo Evento</h3>
              <button type="button" onClick={() => setModalCrear(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Modo de Competicion</label>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setNuevoEvento({ ...nuevoEvento, formato: 'torneo' })} className={`py-2 rounded-xl font-bold text-xs border ${nuevoEvento.formato === 'torneo' ? 'bg-[#00F0FF] text-[#0B0E14] border-[#00F0FF]' : 'bg-[#0B0E14] border-[#1E2634]'}`}>Torneo (Brackets)</button>
                <button type="button" onClick={() => setNuevoEvento({ ...nuevoEvento, formato: 'liga' })} className={`py-2 rounded-xl font-bold text-xs border ${nuevoEvento.formato === 'liga' ? 'bg-[#7C3AED] text-white border-[#7C3AED]' : 'bg-[#0B0E14] border-[#1E2634]'}`}>Formato Liga</button>
              </div>
            </div>

            {nuevoEvento.formato === 'torneo' ? (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Cupos (Hasta 64+)</label>
                  <input type="number" min="4" max="256" value={nuevoEvento.cupos_max} onChange={e => setNuevoEvento({ ...nuevoEvento, cupos_max: Number(e.target.value) })} className="w-full bg-[#0B0E14] border border-[#2A3447] rounded-xl px-3 py-2 text-xs text-white font-bold" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Brackets</label>
                  <select value={nuevoEvento.bracket_tipo} onChange={e => setNuevoEvento({ ...nuevoEvento, bracket_tipo: e.target.value })} className="w-full bg-[#0B0E14] border border-[#2A3447] rounded-xl px-3 py-2 text-xs text-white font-bold">
                    <option value="Sin Lower Bracket">Sin Lower Bracket</option>
                    <option value="Con Lower Bracket">Con Lower Bracket</option>
                  </select>
                </div>
              </div>
            ) : (
              <div className="space-y-3 bg-[#0B0E14] p-3.5 rounded-2xl border border-purple-500/30">
                <div>
                  <label className="block text-xs text-purple-300 font-bold mb-1">Enfrentamientos de Liga</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => setNuevoEvento({ ...nuevoEvento, liga_vueltas: 'Solo Ida' })} className={`py-2 rounded-xl font-black text-xs border ${nuevoEvento.liga_vueltas === 'Solo Ida' ? 'bg-purple-600 text-white border-purple-400' : 'bg-[#131822] border-[#1E2634] text-gray-400'}`}>Solo Ida</button>
                    <button type="button" onClick={() => setNuevoEvento({ ...nuevoEvento, liga_vueltas: 'Ida y Vuelta' })} className={`py-2 rounded-xl font-black text-xs border ${nuevoEvento.liga_vueltas === 'Ida y Vuelta' ? 'bg-purple-600 text-white border-purple-400' : 'bg-[#131822] border-[#1E2634] text-gray-400'}`}>Ida y Vuelta</button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-cyan-300 font-bold mb-1">Dividir Liga en Grupos / Divisiones</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map(n => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => cambiarCantidadLigas(n)}
                        className={`py-1.5 rounded-lg text-xs font-black border ${cantDivisiones === n ? 'bg-[#00F0FF] text-black border-[#00F0FF]' : 'bg-[#131822] border-white/10 text-gray-400'}`}
                      >
                        {n === 1 ? '1 Unica' : `${n} Ligas`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {Array.from({ length: cantDivisiones }).map((_, idx) => (
                    <div key={idx}>
                      <label className="block text-[10px] text-gray-400 font-bold mb-0.5">
                        {cantDivisiones === 1 ? 'Cupos de Equipos' : `Liga ${idx + 1} (Equipos)`}
                      </label>
                      <input
                        type="number"
                        min="2"
                        max="128"
                        value={cuposPorLiga[idx] || 10}
                        onChange={e => cambiarCupoDivision(idx, e.target.value)}
                        className="w-full bg-[#131822] border border-purple-500/40 rounded-lg px-2.5 py-1.5 text-xs text-white font-bold"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs text-gray-400 mb-1">Nombre Base del Evento</label>
              <input required placeholder="Ej. Liga Mobile Legends 5vs5" value={nuevoEvento.titulo} onChange={e => setNuevoEvento({ ...nuevoEvento, titulo: e.target.value })} className="w-full bg-[#0B0E14] border border-[#2A3447] rounded-xl px-3.5 py-2.5 text-sm text-white" />
            </div>

            <div>
              <label className="block text-xs text-cyan-300 font-bold mb-1 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Fecha y Hora del Evento</label>
              <input required type="datetime-local" value={nuevoEvento.fecha_inicio} onChange={e => setNuevoEvento({ ...nuevoEvento, fecha_inicio: e.target.value })} className="w-full bg-[#0B0E14] border border-cyan-500/40 rounded-xl px-3.5 py-2.5 text-sm text-white" />
            </div>

            <div>
              <label className="block text-xs text-rose-300 font-bold mb-1 flex items-center gap-1"><Tv className="w-3.5 h-3.5" /> Caster Oficial (Opcional)</label>
              <select value={nuevoEvento.caster_id || ''} onChange={e => setNuevoEvento({ ...nuevoEvento, caster_id: e.target.value || null })} className="w-full bg-[#0B0E14] border border-rose-500/30 rounded-xl px-3 py-2.5 text-xs text-white font-bold">
                <option value="">-- Sin caster asignado --</option>
                {(casters || []).map(c => (
                  <option key={c.id} value={c.id}>{c.gamertag}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Juego</label>
                <select value={nuevoEvento.juego} onChange={e => setNuevoEvento({ ...nuevoEvento, juego: e.target.value })} className="w-full bg-[#0B0E14] border border-[#2A3447] rounded-xl px-3 py-2.5 text-sm text-white">
                  {JUEGOS.filter(j => j !== 'Todos').map(j => <option key={j} value={j}>{j}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Premio</label>
                <input required value={nuevoEvento.premio} onChange={e => setNuevoEvento({ ...nuevoEvento, premio: e.target.value })} className="w-full bg-[#0B0E14] border border-[#2A3447] rounded-xl px-3.5 py-2.5 text-sm text-white" />
              </div>
            </div>
            <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00F0FF] to-[#7C3AED] text-[#0B0E14] font-black text-sm">Publicar en DALEPLAYGO</button>
          </form>
        </div>
      )}
            {modalInscribir && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form onSubmit={handleInscribir} className="bg-[#131822] border border-[#2A3447] rounded-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg">Inscribir Equipo Oficial</h3>
              <button type="button" onClick={() => setModalInscribir(null)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>

            {(!misEquiposUsuario || misEquiposUsuario.length === 0) ? (
              <div className="bg-amber-500/15 border border-amber-400/40 rounded-2xl p-5 text-center space-y-3">
                <ShieldAlert className="w-10 h-10 text-amber-400 mx-auto" />
                <h4 className="font-black text-base text-white">No tienes un equipo constituido</h4>
                <p className="text-xs text-gray-300">
                  En <b>DALEPLAYGO</b> solo pueden participar equipos creados oficialmente en la plataforma. No se permiten nombres ficticios.
                </p>
                <button type="button" onClick={() => { setModalInscribir(null); irACrearEquipo(); }} className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 text-[#07090F] font-black text-xs flex items-center justify-center gap-1.5">
                  <Users className="w-4 h-4" /> Ir a Crear o Unirme a un Equipo
                </button>
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-xs text-cyan-300 font-bold mb-1">Selecciona tu Equipo Constituido</label>
                  <select
                    required
                    value={equipoSeleccionadoId}
                    onChange={e => setEquipoSeleccionadoId(e.target.value)}
                    className="w-full bg-[#0B0E14] border border-cyan-500/40 rounded-xl px-3.5 py-3 text-sm text-white font-black"
                  >
                    <option value="">-- Elige tu equipo oficial --</option>
                    {misEquiposUsuario.map(eq => (
                      <option key={eq.id} value={eq.id}>[{eq.tag}] {eq.nombre} • Cod #{eq.codigo}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1 flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-[#00F0FF]" /> WhatsApp del Capitan ({perfilActual?.pais || 'Chile'})</label>
                  <div className="flex items-center bg-[#0B0E14] border border-[#2A3447] rounded-xl overflow-hidden">
                    <span className="px-3.5 py-2.5 bg-[#1E2634] text-[#00F0FF] font-black text-sm select-none">{prefijo}</span>
                    <input required type="tel" placeholder="12345678" value={telefonoEquipo} onChange={e => setTelefonoEquipo(e.target.value)} className="w-full bg-transparent px-3 py-2.5 text-sm text-white focus:outline-none" />
                  </div>
                </div>
                <button type="submit" className="w-full py-3 rounded-xl bg-[#00F0FF] text-[#0B0E14] font-black text-sm">Inscribir Equipo Oficial</button>
              </>
            )}
          </form>
        </div>
      )}

      {modalPartido && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form onSubmit={handleCrearPartido} className="bg-[#131822] border border-[#2A3447] rounded-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg">Programar Partido Manual</h3>
              <button type="button" onClick={() => setModalPartido(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Jornada</label>
              <input type="number" min="1" max="30" value={nuevoPartido.jornada} onChange={e => setNuevoPartido({ ...nuevoPartido, jornada: e.target.value })} className="w-full bg-[#0B0E14] border border-[#2A3447] rounded-xl px-3 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Equipo Local</label>
              <select required value={nuevoPartido.equipo_a} onChange={e => setNuevoPartido({ ...nuevoPartido, equipo_a: e.target.value })} className="w-full bg-[#0B0E14] border border-[#2A3447] rounded-xl px-3 py-2 text-sm text-white">
                <option value="">Selecciona equipo...</option>
                {participantesLigaActual.map(p => <option key={p.id} value={p.nombre_equipo}>{p.nombre_equipo}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Equipo Visitante</label>
              <select required value={nuevoPartido.equipo_b} onChange={e => setNuevoPartido({ ...nuevoPartido, equipo_b: e.target.value })} className="w-full bg-[#0B0E14] border border-[#2A3447] rounded-xl px-3 py-2 text-sm text-white">
                <option value="">Selecciona equipo...</option>
                {participantesLigaActual.map(p => <option key={p.id} value={p.nombre_equipo}>{p.nombre_equipo}</option>)}
              </select>
            </div>
            <button type="submit" className="w-full py-3 rounded-xl bg-[#7C3AED] text-white font-black text-sm">Guardar Enfrentamiento</button>
          </form>
        </div>
      )}
    </>
  );
}
