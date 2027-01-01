import React, { useState } from 'react';
import { supabase } from './supabaseClient';
import { PAISES_LATAM } from './paises';
import { X, ShieldCheck, UserPlus, Ban, Tv, Megaphone, Bell, Check, XCircle } from 'lucide-react';

const ADMIN_EMAIL = 'n.urrutiavaras@gmail.com';

export function PanelAuthAdmin({
  modalAuth, setModalAuth, modoAuth, setModoAuth, onLoginExitoso,
  modalAdmin, setModalAdmin, perfiles, mensajesBuzon, recargarPerfiles
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [gamertag, setGamertag] = useState('');
  const [pais, setPais] = useState('Chile');
  const [tipoCuenta, setTipoCuenta] = useState('usuario'); // 'usuario' | 'caster' | 'auspiciador'
  const [streamUrl, setStreamUrl] = useState('');
  const [tabAdmin, setTabAdmin] = useState('buzon');
  const [cargando, setCargando] = useState(false);

  async function handleSubmitAuth(e) {
    e.preventDefault();
    setCargando(true);
    const correoLimpio = email.trim().toLowerCase();

    if (modoAuth === 'registro') {
      const { data, error } = await supabase.auth.signUp({ email: correoLimpio, password });
      if (error) { alert('Error: ' + error.message); setCargando(false); return; }
      if (data?.user) {
        const paisObj = PAISES_LATAM.find(p => p.nombre === pais) || PAISES_LATAM[0];
        const rolInicial = correoLimpio === ADMIN_EMAIL ? 'admin' : tipoCuenta;
        await supabase.from('perfiles').insert([{
          id: data.user.id,
          email: correoLimpio,
          gamertag: gamertag.trim() || correoLimpio.split('@')[0],
          rol: rolInicial,
          pais: paisObj.nombre,
          codigo_pais: paisObj.codigo,
          stream_url: tipoCuenta === 'caster' ? streamUrl.trim() : null,
          en_vivo: tipoCuenta === 'caster' && streamUrl.trim() !== ''
        }]);
        setModalAuth(false);
        onLoginExitoso();
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: correoLimpio, password });
      if (error) { alert('Error: ' + error.message); setCargando(false); return; }
      setModalAuth(false);
      onLoginExitoso();
    }
    setCargando(false);
  }

  async function cambiarRol(perfilId, nuevoRol) {
    await supabase.from('perfiles').update({ rol: nuevoRol, solicita_creador: false }).eq('id', perfilId);
    recargarPerfiles();
  }

  async function responderBuzon(msg, aprobado) {
    await supabase.from('buzon_admin').update({ estado: aprobado ? 'aprobado' : 'rechazado' }).eq('id', msg.id);

    if (msg.tipo === 'donacion_auspicio') {
      await supabase.from('perfiles').update({
        auspicio_aprobado: aprobado,
        auspicio_pendiente: false
      }).eq('id', msg.usuario_id);
    }

    if (msg.tipo === 'patrocinio_torneo' && aprobado && msg.evento_id) {
      const pozo80 = Math.round(Number(msg.monto) * 0.80);
      await supabase.from('eventos').update({
        auspiciador_nombre: msg.usuario_gamertag,
        auspiciador_monto: pozo80,
        premio: `+$${pozo80} Auspicio ${msg.usuario_gamertag}`
      }).eq('id', msg.evento_id);
    }

    if (msg.tipo === 'retiro_puntos' && !aprobado) {
      const { data: perf } = await supabase.from('perfiles').select('puntos_go').eq('id', msg.usuario_id).single();
      if (perf) {
        await supabase.from('perfiles').update({ puntos_go: Number(perf.puntos_go || 0) + Number(msg.monto) }).eq('id', msg.usuario_id);
      }
    }

    recargarPerfiles();
  }
    const pendientesBuzon = (mensajesBuzon || []).filter(m => m.estado === 'pendiente');

  return (
    <>
      {modalAuth && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <form onSubmit={handleSubmitAuth} className="bg-[#131822] border border-cyan-500/30 rounded-3xl w-full max-w-sm p-6 max-h-[90vh] overflow-y-auto space-y-3.5">
            <div className="flex justify-between items-center">
              <h3 className="font-black text-lg">{modoAuth === 'login' ? 'Iniciar Sesion' : 'Crear Cuenta'}</h3>
              <button type="button" onClick={() => setModalAuth(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-[#07090F] p-1 rounded-xl">
              <button type="button" onClick={() => setModoAuth('login')} className={`py-2 rounded-lg text-xs font-black ${modoAuth === 'login' ? 'bg-[#00F0FF] text-black' : 'text-gray-400'}`}>Ingresar</button>
              <button type="button" onClick={() => setModoAuth('registro')} className={`py-2 rounded-lg text-xs font-black ${modoAuth === 'registro' ? 'bg-[#8B5CF6] text-white' : 'text-gray-400'}`}>Registrarse</button>
            </div>

            {modoAuth === 'registro' && (
              <>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Tipo de Cuenta</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button type="button" onClick={() => setTipoCuenta('usuario')} className={`py-2 px-1 rounded-xl text-[11px] font-black border ${tipoCuenta === 'usuario' ? 'bg-cyan-500/20 border-[#00F0FF] text-[#00F0FF]' : 'bg-[#07090F] border-white/10 text-gray-400'}`}>Jugador</button>
                    <button type="button" onClick={() => setTipoCuenta('caster')} className={`py-2 px-1 rounded-xl text-[11px] font-black border flex items-center justify-center gap-1 ${tipoCuenta === 'caster' ? 'bg-rose-500/20 border-rose-500 text-rose-300' : 'bg-[#07090F] border-white/10 text-gray-400'}`}><Tv className="w-3 h-3" /> Caster</button>
                    <button type="button" onClick={() => setTipoCuenta('auspiciador')} className={`py-2 px-1 rounded-xl text-[11px] font-black border flex items-center justify-center gap-1 ${tipoCuenta === 'auspiciador' ? 'bg-amber-500/20 border-amber-400 text-amber-300' : 'bg-[#07090F] border-white/10 text-gray-400'}`}><Megaphone className="w-3 h-3" /> Sponsor</button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">{tipoCuenta === 'auspiciador' ? 'Nombre Marca / Auspiciador' : 'Gamertag / Nombre Canal'}</label>
                  <input required placeholder="Ej. RedBull Chile / ProPlayer" value={gamertag} onChange={e => setGamertag(e.target.value)} className="w-full bg-[#07090F] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white" />
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">Pais (Asigna codigo automatico)</label>
                  <select value={pais} onChange={e => setPais(e.target.value)} className="w-full bg-[#07090F] border border-white/10 rounded-xl px-3 py-2 text-sm text-white font-bold">
                    {PAISES_LATAM.map(p => <option key={p.nombre} value={p.nombre}>{p.nombre} ({p.codigo})</option>)}
                  </select>
                </div>

                {tipoCuenta === 'caster' && (
                  <div>
                    <label className="block text-xs text-rose-300 font-bold mb-1">Link de Canal (Twitch, Kick, YouTube)</label>
                    <input required type="url" placeholder="https://kick.com" value={streamUrl} onChange={e => setStreamUrl(e.target.value)} className="w-full bg-[#07090F] border border-rose-500/40 rounded-xl px-3.5 py-2 text-xs text-white" />
                  </div>
                )}
              </>
            )}

            <div>
              <label className="block text-xs text-gray-400 mb-1">Correo Electronico</label>
              <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-[#07090F] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Contrasena (min. 6)</label>
              <input required type="password" minLength={6} value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-[#07090F] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white" />
            </div>
            <button disabled={cargando} type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00F0FF] to-[#8B5CF6] text-[#07090F] font-black text-sm">
              {cargando ? 'Procesando...' : modoAuth === 'login' ? 'Entrar a la Arena' : 'Crear Cuenta'}
            </button>
          </form>
        </div>
      )}

      {modalAdmin && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="bg-[#131822] border border-amber-500/40 rounded-3xl w-full max-w-lg p-6 max-h-[88vh] overflow-y-auto space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="font-black text-lg flex items-center gap-2 text-amber-400"><ShieldCheck className="w-5 h-5" /> Panel Admin ({ADMIN_EMAIL})</h3>
              <button onClick={() => setModalAdmin(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-[#07090F] p-1 rounded-xl">
              <button onClick={() => setTabAdmin('buzon')} className={`py-2 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 ${tabAdmin === 'buzon' ? 'bg-rose-600 text-white' : 'text-gray-400'}`}>
                <Bell className="w-3.5 h-3.5" /> Buzon Pagos ({pendientesBuzon.length})
              </button>
              <button onClick={() => setTabAdmin('roles')} className={`py-2 rounded-lg text-xs font-black ${tabAdmin === 'roles' ? 'bg-amber-400 text-black' : 'text-gray-400'}`}>
                Poderes & Usuarios
              </button>
            </div>

            {tabAdmin === 'buzon' ? (
              <div className="space-y-2.5">
                {pendientesBuzon.length === 0 ? (
                  <p className="text-xs text-center text-gray-500 py-8">No hay pagos o retiros pendientes en el buzon.</p>
                ) : pendientesBuzon.map(msg => (
                  <div key={msg.id} className="bg-[#07090F] border border-rose-500/30 rounded-2xl p-4 space-y-3">
                    <div>
                      <span className="text-[10px] font-black px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 uppercase">{msg.tipo}</span>
                      <p className="text-xs text-white font-bold mt-1.5">{msg.detalle}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={() => responderBuzon(msg, true)} className="py-2 rounded-xl bg-emerald-500 text-black font-black text-xs flex items-center justify-center gap-1">
                        <Check className="w-4 h-4" /> Si recibi el pago
                      </button>
                      <button onClick={() => responderBuzon(msg, false)} className="py-2 rounded-xl bg-rose-600 text-white font-black text-xs flex items-center justify-center gap-1">
                        <XCircle className="w-4 h-4" /> No recibi pago
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2.5">
                {perfiles.filter(p => p.email !== ADMIN_EMAIL).map(u => (
                  <div key={u.id} className="bg-[#07090F] border border-white/10 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">{u.gamertag}</span>
                        <span className="text-[10px] font-black px-2 py-0.5 rounded bg-white/10 text-cyan-300 uppercase">{u.rol}</span>
                      </div>
                      <p className="text-xs text-gray-500">{u.email}</p>
                    </div>
                    {u.rol !== 'creador' ? (
                      <button onClick={() => cambiarRol(u.id, 'creador')} className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-black"><UserPlus className="w-3.5 h-3.5" /> Dar Poder Creador</button>
                    ) : (
                      <button onClick={() => cambiarRol(u.id, 'usuario')} className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 text-xs font-black"><Ban className="w-3.5 h-3.5" /> Quitar Poder</button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
