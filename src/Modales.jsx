import React from 'react';
import { X, Phone, Calendar, Tv, ShieldAlert } from 'lucide-react';

export function Modales({
  JUEGOS, perfilActual, misEquiposUsuario, casters,
  modalCrear, setModalCrear, nuevoEvento, setNuevoEvento, handleCrearEvento,
  modalInscribir, setModalInscribir, equipoSeleccionadoId, setEquipoSeleccionadoId, telefonoEquipo, setTelefonoEquipo, handleInscribir,
  modalPartido, setModalPartido, nuevoPartido, setNuevoPartido, handleCrearPartido,
  participantesLigaActual
}) {
  const prefijo = perfilActual?.codigo_pais || '+569';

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
                  <label className="block text-xs text-gray-400 mb-1">Cupos (8, 12, 16, 32, 64+)</label>
                  <input type="number" min="4" max="256" list="cupos-default" value={nuevoEvento.cupos_max} onChange={e => setNuevoEvento({ ...nuevoEvento, cupos_max: Number(e.target.value) })} className="w-full bg-[#0B0E14] border border-[#2A3447] rounded-xl px-3 py-2 text-xs text-white font-bold" />
                  <datalist id="cupos-default">
                    <option value="8" /><option value="12" /><option value="16" /><option value="32" /><option value="64" /><option value="128" />
                  </datalist>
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
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-purple-300 font-bold mb-1">Vueltas de Liga</label>
                    <select value={nuevoEvento.liga_vueltas} onChange={e => setNuevoEvento({ ...nuevoEvento, liga_vueltas: e.target.value })} className="w-full bg-[#0B0E14] border border-purple-500/40 rounded-xl px-2.5 py-2 text-xs text-white font-bold">
                      <option value="Solo Ida">Solo Ida</option>
                      <option value="Ida y Vuelta">Ida y Vuelta</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-purple-300 font-bold mb-1">Separar en Grupos</label>
                    <select value={nuevoEvento.liga_grupos || 1} onChange={e => setNuevoEvento({ ...nuevoEvento, liga_grupos: Number(e.target.value) })} className="w-full bg-[#0B0E14] border border-purple-500/40 rounded-xl px-2.5 py-2 text-xs text-white font-bold">
                      <option value={1}>Tabla Unica (1 Grupo)</option>
                      <option value={2}>2 Grupos (A y B)</option>
                      <option value={3}>3 Grupos (A, B y C)</option>
                      <option value={4}>4 Grupos (A, B, C y D)</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Cantidad de Equipos (8, 12, 16, 32, 64 o mayor)</label>
                  <input type="number" min="4" max="256" list="cupos-default" value={nuevoEvento.cupos_max} onChange={e => setNuevoEvento({ ...nuevoEvento, cupos_max: Number(e.target.value) })} className="w-full bg-[#0B0E14] border border-[#2A3447] rounded-xl px-3 py-2 text-xs text-white font-bold" />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs text-gray-400 mb-1">Nombre del Evento</label>
              <input required placeholder="Ej. MOBA 5vs5 Copa Oficial" value={nuevoEvento.titulo} onChange={e => setNuevoEvento({ ...nuevoEvento, titulo: e.target.value })} className="w-full bg-[#0B0E14] border border-[#2A3447] rounded-xl px-3.5 py-2.5 text-sm text-white" />
            </div>

            <div>
              <label className="block text-xs text-cyan-300 font-bold mb-1 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Fecha y Hora de Inicio</label>
              <input required type="datetime-local" value={nuevoEvento.fecha_inicio} onChange={e => setNuevoEvento({ ...nuevoEvento, fecha_inicio: e.target.value })} className="w-full bg-[#0B0E14] border border-cyan-500/40 rounded-xl px-3.5 py-2.5 text-sm text-white" />
            </div>

            <div>
              <label className="block text-xs text-rose-300 font-bold mb-1 flex items-center gap-1"><Tv className="w-3.5 h-3.5" /> Caster Oficial del Torneo (Opcional)</label>
              <select value={nuevoEvento.caster_id || ''} onChange={e => setNuevoEvento({ ...nuevoEvento, caster_id: e.target.value || null })} className="w-full bg-[#0B0E14] border border-rose-500/30 rounded-xl px-3 py-2.5 text-xs text-white font-bold">
                <option value="">-- Sin caster asignado --</option>
                {(casters || []).map(c => (
                  <option key={c.id} value={c.id}>{c.gamertag} ({c.en_vivo ? 'EN VIVO' : 'Canal Oficial'})</option>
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
              <h3 className="font-bold text-lg">Inscribirse a {modalInscribir.titulo}</h3>
              <button type="button" onClick={() => setModalInscribir(null)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>

            {!misEquiposUsuario || misEquiposUsuario.length === 0 ? (
              <div className="bg-rose-500/15 border border-rose-500/40 rounded-2xl p-4 space-y-2 text-xs text-rose-200">
                <p className="font-black flex items-center gap-1.5 text-rose-400"><ShieldAlert className="w-4 h-4" /> Solo Equipos Constituidos</p>
                <p>Para competir en DALEPLAYGO debes crear primero tu equipo oficial (o unirte a uno con codigo de 6 digitos) en la pestana <b>"Equipo"</b>.</p>
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-xs text-cyan-300 font-bold mb-1">Selecciona tu Equipo Oficial Registrado</label>
                  <select required value={equipoSeleccionadoId} onChange={e => setEquipoSeleccionadoId(e.target.value)} className="w-full bg-[#0B0E14] border border-cyan-500/40 rounded-xl px-3 py-2.5 text-sm text-white font-bold">
                    <option value="">-- Elige tu escuadra oficial --</option>
                    {misEquiposUsuario.map(eq => (
                      <option key={eq.id} value={eq.id}>[{eq.tag}] {eq.nombre} (Cod: {eq.codigo})</option>
                    ))}
                  </select>
                </div>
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
          
