import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { Megaphone, Sparkles, Upload, CheckCircle2, Copy, Check, X, DollarSign } from 'lucide-react';

export function BannersAuspiciadores({ perfiles, perfilActual, eventos, recargarTodo }) {
  const auspiciadoresActivos = (perfiles || []).filter(p => p.rol === 'auspiciador' && p.auspicio_aprobado && p.banner_url);
  const [indice, setIndice] = useState(0);
  const [modalAuspicio, setModalAuspicio] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [bannerPreview, setBannerPreview] = useState('');
  const [torneoAuspiciarId, setTorneoAuspiciarId] = useState('');
  const [montoAuspicio, setMontoAuspicio] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (auspiciadoresActivos.length <= 1) return;
    const timer = setInterval(() => {
      setIndice(prev => (prev + 1) % auspiciadoresActivos.length);
    }, 10000);
    return () => clearInterval(timer);
  }, [auspiciadoresActivos.length]);

  const datosPago = `Nicolás Augusto Urrutia Varas\n19680742K\nCuenta Vista\n14689962\nPrex\nclubunionlaflorida@gmail.com`;

  function copiarDatosCuenta() {
    navigator.clipboard.writeText(datosPago);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2500);
  }

  function manejarSubidaBanner(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 1200;
        let w = img.width, h = img.height;
        if (w > maxW) { h *= maxW / w; w = maxW; }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        setBannerPreview(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  async function reportarPagoDonacion() {
    if (!perfilActual) return;
    setEnviando(true);
    await supabase.from('perfiles').update({ auspicio_pendiente: true }).eq('id', perfilActual.id);
    await supabase.from('buzon_admin').insert([{
      tipo: 'donacion_auspicio',
      usuario_id: perfilActual.id,
      usuario_email: perfilActual.email,
      usuario_gamertag: perfilActual.gamertag,
      detalle: `Solicitud de activacion de Banner Auspiciador enviada por ${perfilActual.gamertag} (${perfilActual.email}). Revisar Prex clubunionlaflorida@gmail.com`
    }]);
    setEnviando(false);
    alert('Aviso enviado al Administrador (n.urrutiavaras@gmail.com). Apenas confirme el pago se habilitara tu banner!');
    recargarTodo();
  }

  async function guardarBannerMensual(e) {
    e.preventDefault();
    if (!bannerPreview || !perfilActual) return;
    if (perfilActual.ultimo_cambio_banner) {
      const diffDias = (Date.now() - new Date(perfilActual.ultimo_cambio_banner).getTime()) / (1000 * 60 * 60 * 24);
      if (diffDias < 30) {
        return alert(`Solo puedes cambiar tu imagen de banner 1 vez al mes. Faltan ${Math.ceil(30 - diffDias)} dias.`);
      }
    }
    await supabase.from('perfiles').update({
      banner_url: bannerPreview,
      ultimo_cambio_banner: new Date().toISOString()
    }).eq('id', perfilActual.id);
    setBannerPreview('');
    alert('Banner publicado y rotando en portada!');
    recargarTodo();
  }

  async function unirmeComoAuspiciadorTorneo(e) {
    e.preventDefault();
    const montoNum = Number(montoAuspicio);
    if (!torneoAuspiciarId || montoNum <= 0) return alert('Elige un torneo y un monto valido.');
    const pozoPremio80 = Math.round(montoNum * 0.80);
    const retencion20 = Math.round(montoNum * 0.20);

    await supabase.from('buzon_admin').insert([{
      tipo: 'patrocinio_torneo',
      usuario_id: perfilActual.id,
      usuario_email: perfilActual.email,
      usuario_gamertag: perfilActual.gamertag,
      evento_id: torneoAuspiciarId,
      monto: montoNum,
      detalle: `Auspicio de $${montoNum} CLP (80% Premio: $${pozoPremio80} / 20% Plataforma: $${retencion20}) por ${perfilActual.gamertag}`
    }]);
    setMontoAuspicio('');
    setTorneoAuspiciarId('');
    alert(`Solicitud de auspicio por $${montoNum} enviada al Admin (80% ira directo al premio del torneo y 20% retencion plataforma).`);
    recargarTodo();
  }
    const bannerActual = auspiciadoresActivos[indice % Math.max(1, auspiciadoresActivos.length)];

  return (
    <div className="mb-6 space-y-3">
      {auspiciadoresActivos.length > 0 && bannerActual && (
        <div className="relative rounded-3xl overflow-hidden border border-amber-400/40 bg-[#0F1522] shadow-xl">
          <div className="w-full h-32 sm:h-44 bg-black flex items-center justify-center overflow-hidden">
            <img src={bannerActual.banner_url} alt={bannerActual.gamertag} className="w-full h-full object-cover" />
          </div>
          <div className="px-4 py-2 bg-gradient-to-r from-amber-500/20 via-[#0F1522] to-purple-900/20 flex items-center justify-between text-xs">
            <span className="font-black text-amber-300 flex items-center gap-1.5">
              <Megaphone className="w-3.5 h-3.5" /> AUSPICIADOR OFICIAL: {bannerActual.gamertag}
            </span>
            <div className="flex gap-1">
              {auspiciadoresActivos.map((_, i) => (
                <span key={i} className={`w-2 h-2 rounded-full ${i === indice ? 'bg-amber-400' : 'bg-white/20'}`}></span>
              ))}
            </div>
          </div>
        </div>
      )}

      {perfilActual?.rol === 'auspiciador' && (
        <div className="bg-gradient-to-r from-amber-950/40 via-[#131822] to-purple-950/40 border border-amber-400/40 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-black text-amber-300 uppercase flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" /> Portal de Auspiciador Oficial
            </p>
            <p className="text-xs text-gray-300">
              {perfilActual.auspicio_aprobado
                ? 'Tu cuenta esta habilitada para subir tu Banner mensual y patrocinar torneos.'
                : perfilActual.auspicio_pendiente
                ? 'Tu pago esta en revision por el Administrador.'
                : 'Realiza tu donacion para activar tu Banner publicitario en portada.'}
            </p>
          </div>
          <button onClick={() => setModalAuspicio(true)} className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-black font-black text-xs">
            {perfilActual.auspicio_aprobado ? 'Gestionar Banner y Patrocinar' : 'Donacion / Activar Banner'}
          </button>
        </div>
      )}

      {modalAuspicio && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="bg-[#131822] border border-amber-400/40 rounded-3xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto space-y-5">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="font-black text-lg text-amber-400">Portal Auspiciador DALEPLAYGO</h3>
              <button onClick={() => setModalAuspicio(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>

            <div className="bg-[#07090F] border border-cyan-500/30 rounded-2xl p-4 space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-xs font-black text-[#00F0FF] uppercase">Datos Oficiales de Donacion / Pago</span>
                <button type="button" onClick={copiarDatosCuenta} className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-xs font-bold text-white">
                  {copiado ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiado ? 'Copiado' : 'Copiar Datos'}
                </button>
              </div>
              <div className="text-xs text-gray-200 space-y-1 font-mono bg-black/40 p-3 rounded-xl border border-white/5">
                <p><b>Nombre:</b> Nicolás Augusto Urrutia Varas</p>
                <p><b>RUT:</b> 19680742K</p>
                <p><b>Tipo:</b> Cuenta Vista</p>
                <p><b>Número:</b> 14689962</p>
                <p><b>Banco:</b> Prex</p>
                <p><b>Correo:</b> clubunionlaflorida@gmail.com</p>
              </div>

              {!perfilActual?.auspicio_aprobado && (
                <button disabled={enviando || perfilActual?.auspicio_pendiente} onClick={reportarPagoDonacion} className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-black text-xs flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  {perfilActual?.auspicio_pendiente ? 'Pago Notificado (Esperando Admin)' : 'He realizado el pago'}
                </button>
              )}
            </div>

            {perfilActual?.auspicio_aprobado && (
              <>
                <form onSubmit={guardarBannerMensual} className="bg-[#07090F] border border-white/10 rounded-2xl p-4 space-y-3">
                  <h4 className="font-black text-sm text-white flex items-center gap-1.5">
                    <Upload className="w-4 h-4 text-[#00F0FF]" /> Subir Imagen de Banner (1 vez al mes)
                  </h4>
                  <input required type="file" accept="image/*" onChange={manejarSubidaBanner} className="text-xs text-gray-400 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-cyan-500/20 file:text-[#00F0FF] file:font-bold" />
                  {bannerPreview && (
                    <div className="w-full h-28 rounded-xl overflow-hidden border border-white/10">
                      <img src={bannerPreview} alt="Vista previa" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <button type="submit" className="w-full py-2.5 rounded-xl bg-[#00F0FF] text-black font-black text-xs">Publicar Banner en Portada</button>
                </form>

                <form onSubmit={unirmeComoAuspiciadorTorneo} className="bg-[#07090F] border border-amber-400/30 rounded-2xl p-4 space-y-3">
                  <h4 className="font-black text-sm text-amber-300 flex items-center gap-1.5">
                    <DollarSign className="w-4 h-4" /> Unirme como Auspiciador de Torneo
                  </h4>
                  <p className="text-[11px] text-gray-400">Transfiere el monto a la misma cuenta Prex. Se retiene un 20% para la plataforma y el <b>80% restante va directo al premio</b>.</p>
                  <select required value={torneoAuspiciarId} onChange={e => setTorneoAuspiciarId(e.target.value)} className="w-full bg-[#131822] border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold">
                    <option value="">Selecciona Torneo o Liga...</option>
                    {(eventos || []).map(ev => <option key={ev.id} value={ev.id}>{ev.titulo} ({ev.juego})</option>)}
                  </select>
                  <input required type="number" min="1000" placeholder="Monto auspicio (ej. 10000)" value={montoAuspicio} onChange={e => setMontoAuspicio(e.target.value)} className="w-full bg-[#131822] border border-white/10 rounded-xl px-3 py-2 text-xs text-white" />
                  {Number(montoAuspicio) > 0 && (
                    <p className="text-[11px] text-emerald-400 font-bold">
                      80% Premio Torneo: ${Math.round(Number(montoAuspicio) * 0.8)} • 20% Plataforma: ${Math.round(Number(montoAuspicio) * 0.2)}
                    </p>
                  )}
                  <button type="submit" className="w-full py-2.5 rounded-xl bg-amber-400 text-black font-black text-xs">Notificar Auspicio de Torneo</button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
