import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { Users, Plus, KeyRound, Share2, Copy, Check, Trash2, ShieldAlert, ImagePlus } from 'lucide-react';

export function VistaEquipos({ usuario, perfilActual, JUEGOS, codigoInvitacionUrl, limpiarCodigoUrl }) {
  const [equipos, setEquipos] = useState([]);
  const [miembros, setMiembros] = useState([]);
  const [nombreNuevo, setNombreNuevo] = useState('');
  const [tagNuevo, setTagNuevo] = useState('');
  const [juegoNuevo, setJuegoNuevo] = useState('Mobile Legends');
  const [logoBase64, setLogoBase64] = useState('');
  const [codigoUnirse, setCodigoUnirse] = useState(codigoInvitacionUrl || '');
  const [copiado, setCopiado] = useState(false);
  const [cargando, setCargando] = useState(false);

  useEffect(() => { cargarEquipos(); }, []);

  useEffect(() => {
    if (codigoInvitacionUrl && usuario && perfilActual) {
      unirsePorCodigoDirecto(codigoInvitacionUrl);
      limpiarCodigoUrl();
    }
  }, [codigoInvitacionUrl, usuario, perfilActual]);

  async function cargarEquipos() {
    const { data: eq } = await supabase.from('equipos').select('*').order('creado_en', { ascending: true });
    const { data: mb } = await supabase.from('miembros_equipo').select('*').order('unido_en', { ascending: true });
    setEquipos(eq || []);
    setMiembros(mb || []);
  }

  function manejarArchivoLogo(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSide = 256;
        let w = img.width, h = img.height;
        if (w > h) { if (w > maxSide) { h *= maxSide / w; w = maxSide; } }
        else { if (h > maxSide) { w *= maxSide / h; h = maxSide; } }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        setLogoBase64(canvas.toDataURL('image/png'));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  async function handleCrearEquipo(e) {
    e.preventDefault();
    if (!usuario || !perfilActual) return alert('Debes iniciar sesion primero');
    if (!nombreNuevo.trim()) return;
    setCargando(true);

    const { data, error } = await supabase.from('equipos').insert([{
      nombre: nombreNuevo.trim(),
      tag: tagNuevo.trim().toUpperCase() || nombreNuevo.trim().slice(0, 3).toUpperCase(),
      juego_principal: juegoNuevo,
      logo_url: logoBase64 || null,
      capitan_id: usuario.id,
      capitan_gamertag: perfilActual.gamertag
    }]).select();

    if (!error && data && data[0]) {
      await supabase.from('miembros_equipo').insert([{
        equipo_id: data[0].id,
        usuario_id: usuario.id,
        gamertag: perfilActual.gamertag,
        rol_equipo: 'Capitan'
      }]);
      setNombreNuevo('');
      setTagNuevo('');
      setLogoBase64('');
      cargarEquipos();
    } else {
      alert('Error al crear equipo: ' + error?.message);
    }
    setCargando(false);
  }

  async function unirsePorCodigoDirecto(cod) {
    const codigoLimpio = cod.trim().padStart(6, '0');
    const { data: eqDb } = await supabase.from('equipos').select('*').eq('codigo', codigoLimpio).single();
    if (!eqDb) return alert('Codigo de equipo no valido: ' + codigoLimpio);

    const { error } = await supabase.from('miembros_equipo').insert([{
      equipo_id: eqDb.id,
      usuario_id: usuario.id,
      gamertag: perfilActual.gamertag,
      rol_equipo: 'Jugador'
    }]);

    if (!error) {
      alert('Te uniste exitosamente al equipo ' + eqDb.nombre + '!');
      setCodigoUnirse('');
      cargarEquipos();
    } else {
      alert('Ya perteneces a este equipo.');
    }
  }

  async function handleUnirseSubmit(e) {
    e.preventDefault();
    if (!usuario || !perfilActual) return alert('Inicia sesion primero');
    if (!codigoUnirse.trim()) return;
    await unirsePorCodigoDirecto(codigoUnirse);
  }

  async function expulsarMiembro(miembroId) {
    if (!confirm('Quitar a este jugador del equipo?')) return;
    await supabase.from('miembros_equipo').delete().eq('id', miembroId);
    cargarEquipos();
  }

  async function eliminarEquipo(equipoId) {
    if (!confirm('Eliminar este equipo permanentemente?')) return;
    await supabase.from('equipos').delete().eq('id', equipoId);
    cargarEquipos();
  }

  function compartirWhatsApp(eq) {
    const urlInvitacion = window.location.origin + '/?equipo=' + eq.codigo;
    const texto = `Unete a mi equipo *${eq.nombre}* en DALEPLAYGO!\n\n1. Entra con este enlace: ${urlInvitacion}\n2. O ingresa el codigo unico: *${eq.codigo}*`;
    window.open('https://whatsapp.com' + encodeURIComponent(texto), '_blank');
  }

  function copiarCodigo(cod) {
    navigator.clipboard.writeText(cod);
    setCopiado(cod);
    setTimeout(() => setCopiado(false), 2000);
  }

  const misIdsEquipos = usuario ? miembros.filter(m => m.usuario_id === usuario.id).map(m => m.equipo_id) : [];
  const misEquipos = equipos.filter(eq => misIdsEquipos.includes(eq.id));
    return (
    <div className="space-y-6">
      {!usuario && (
        <div className="bg-amber-500/15 border border-amber-400/40 rounded-2xl p-4 flex items-center gap-3 text-xs text-amber-200">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />
          <span>Inicia sesion arriba para <b>crear tu equipo con logo PNG</b> o <b>unirte con codigo de 6 digitos</b>.</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <form onSubmit={handleCrearEquipo} className="bg-[#0F1522] border border-cyan-500/30 rounded-3xl p-6 space-y-4 shadow-xl">
          <h3 className="font-black text-lg flex items-center gap-2 text-white">
            <Plus className="w-5 h-5 text-[#00F0FF]" /> Crear Nuevo Equipo
          </h3>

          <div className="flex items-center gap-4 bg-[#07090F] p-3 rounded-2xl border border-white/10">
            <div className="w-16 h-16 rounded-2xl bg-[#131822] border border-cyan-500/30 flex items-center justify-center overflow-hidden shrink-0">
              {logoBase64 ? (
                <img src={logoBase64} alt="Logo" className="w-full h-full object-contain p-1" />
              ) : (
                <ImagePlus className="w-6 h-6 text-gray-500" />
              )}
            </div>
            <div className="flex-1">
              <label className="block text-xs font-bold text-white mb-1">Logo del Equipo (PNG)</label>
              <input type="file" accept="image/png,image/*" onChange={manejarArchivoLogo} className="text-xs text-gray-400 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-cyan-500/20 file:text-[#00F0FF] file:font-bold" />
              <p className="text-[10px] text-gray-500 mt-1">Se ajusta automaticamente sin deformarse.</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label className="block text-[11px] text-gray-400 mb-1">Nombre del Equipo</label>
              <input required placeholder="Ej. S8 Esports" value={nombreNuevo} onChange={e => setNombreNuevo(e.target.value)} className="w-full bg-[#07090F] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white" />
            </div>
            <div>
              <label className="block text-[11px] text-gray-400 mb-1">Tag</label>
              <input maxLength={5} placeholder="S8" value={tagNuevo} onChange={e => setTagNuevo(e.target.value)} className="w-full bg-[#07090F] border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white uppercase" />
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-gray-400 mb-1">Juego Principal</label>
            <select value={juegoNuevo} onChange={e => setJuegoNuevo(e.target.value)} className="w-full bg-[#07090F] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white">
              {JUEGOS.filter(j => j !== 'Todos').map(j => <option key={j} value={j}>{j}</option>)}
            </select>
          </div>
          <button disabled={cargando || !usuario} type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00F0FF] to-cyan-400 disabled:opacity-40 text-[#07090F] font-black text-sm">
            Crear Equipo y Generar Codigo
          </button>
        </form>

        <form onSubmit={handleUnirseSubmit} className="bg-[#0F1522] border border-purple-500/30 rounded-3xl p-6 flex flex-col justify-between space-y-4 shadow-xl">
          <div className="space-y-4">
            <h3 className="font-black text-lg flex items-center gap-2 text-white">
              <KeyRound className="w-5 h-5 text-purple-400" /> Unirme a un Equipo
            </h3>
            <p className="text-xs text-gray-400">Ingresa el codigo de 6 digitos que te envio tu capitan para entrar directo al roster.</p>
            <div>
              <label className="block text-[11px] text-gray-400 mb-1">Codigo de Invitacion (6 digitos)</label>
              <input required maxLength={6} placeholder="000001" value={codigoUnirse} onChange={e => setCodigoUnirse(e.target.value.replace(/\D/g, ''))} className="w-full bg-[#07090F] border border-purple-500/40 rounded-xl px-4 py-3 text-center font-mono text-2xl font-black tracking-[0.35em] text-[#00F0FF]" />
            </div>
          </div>
          <button disabled={!usuario} type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-purple-600 disabled:opacity-40 text-white font-black text-sm">
            Entrar al Equipo
          </button>
        </form>
      </div>

      {misEquipos.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-black text-base text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-[#00F0FF]" /> Mis Equipos Registrados ({misEquipos.length})
          </h3>
          {misEquipos.map(eq => {
            const roster = miembros.filter(m => m.equipo_id === eq.id);
            const soyCapitan = usuario && eq.capitan_id === usuario.id;
            const esAdmin = perfilActual?.rol === 'admin';
            return (
              <div key={eq.id} className="bg-[#0F1522] border border-white/10 rounded-3xl p-5 space-y-4 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#07090F] border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                      {eq.logo_url ? (
                        <img src={eq.logo_url} alt={eq.nombre} className="w-full h-full object-contain p-1" />
                      ) : (
                        <span className="font-black text-xs text-[#00F0FF]">{eq.tag}</span>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-[#00F0FF] font-black text-xs">[{eq.tag}]</span>
                        <h4 className="font-black text-xl text-white">{eq.nombre}</h4>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">{eq.juego_principal} • Capitan: {eq.capitan_gamertag}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="bg-[#07090F] border border-cyan-500/40 rounded-xl px-3 py-1.5 flex items-center gap-2">
                      <span className="text-[10px] text-gray-400 font-bold">CODIGO:</span>
                      <span className="font-mono font-black text-base text-[#00F0FF] tracking-widest">{eq.codigo}</span>
                      <button type="button" onClick={() => copiarCodigo(eq.codigo)} className="text-gray-300 hover:text-white">
                        {copiado === eq.codigo ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>

                    <button type="button" onClick={() => compartirWhatsApp(eq)} className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs">
                      <Share2 className="w-3.5 h-3.5" /> Invitar por WhatsApp
                    </button>

                    {(soyCapitan || esAdmin) && (
                      <button type="button" onClick={() => eliminarEquipo(eq.id)} className="p-2 rounded-xl bg-rose-500/20 text-rose-400">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-gray-400 mb-2">Jugadores en el Roster ({roster.length})</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {roster.map(mb => (
                      <div key={mb.id} className="bg-[#07090F] border border-white/5 rounded-xl px-3.5 py-2.5 flex items-center justify-between">
                        <div>
                          <span className="font-bold text-sm text-white">{mb.gamertag}</span>
                          <span className={`ml-2 text-[10px] font-black px-2 py-0.5 rounded ${mb.rol_equipo === 'Capitan' ? 'bg-amber-500/20 text-amber-300' : 'bg-white/10 text-gray-400'}`}>{mb.rol_equipo}</span>
                        </div>
                        {(soyCapitan || esAdmin) && mb.usuario_id !== eq.capitan_id && (
                          <button type="button" onClick={() => expulsarMiembro(mb.id)} className="text-xs text-rose-400 font-bold">Quitar</button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
