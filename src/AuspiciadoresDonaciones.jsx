import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { HeartHandshake, X, CheckCircle2, ImagePlus, Trophy, Sparkles, Copy, Check, Trash2, Search } from 'lucide-react';

export function BannerAuspiciadoresRotativo({ auspiciadores, esAdmin, recargarTodo }) {
  const activos = (auspiciadores || []).filter(a => a.banner_activo && a.banner_url);
  const [indice, setIndice] = useState(0);

  useEffect(() => {
    if (activos.length <= 1) return;
    const timer = setInterval(() => {
      setIndice(prev => (prev + 1) % activos.length);
    }, 10000);
    return () => clearInterval(timer);
  }, [activos.length]);

  if (activos.length === 0) return null;
  const actual = activos[indice % activos.length];

  async function eliminarBannerAdmin(auspId) {
    if (!confirm('Eliminar este banner de auspiciador ahora?')) return;
    await supabase.from('perfiles').update({
      banner_url: null,
      banner_activo: false
    }).eq('id', auspId);
    if (recargarTodo) recargarTodo();
  }

  return (
    <div className="mb-6 bg-[#0F1522] border border-amber-400/40 rounded-3xl overflow-hidden shadow-xl">
      <div className="px-4 py-2 bg-gradient-to-r from-amber-500/20 via-purple-900/30 to-[#0F1522] border-b border-white/10 flex items-center justify-between gap-2">
        <span className="text-[10px] font-black uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" /> Auspiciador Oficial • {actual.gamertag}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-gray-400 font-bold">{(indice % activos.length) + 1} / {activos.length}</span>
          {esAdmin && (
            <button
              type="button"
              onClick={() => eliminarBannerAdmin(actual.id)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 text-white font-black text-[10px]"
            >
              <Trash2 className="w-3 h-3" /> Eliminar Banner
            </button>
          )}
        </div>
      </div>
      <div className="w-full h-28 sm:h-40 bg-[#07090F] flex items-center justify-center overflow-hidden">
        <img src={actual.banner_url} alt={actual.gamertag} className="w-full h-full object-contain" />
      </div>
    </div>
  );
}

export function ModalDonarPago({ abierto, onClose, usuario, perfilActual, tipoInicial = 'donacion', eventos = [], recargarTodo }) {
  const [nombrePagador, setNombrePagador] = useState(perfilActual?.gamertag || '');
  const [monto, setMonto] = useState('');
  const [busquedaTorneo, setBusquedaTorneo] = useState('');
  const [torneoId, setTorneoId] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [copiado, setCopiado] = useState(false);

  if (!abierto) return null;

  const esAuspicioTorneo = tipoInicial === 'auspicio_torneo';
  const montoNum = Number(String(monto).replace(/\D/g, '')) || 0;
  const pozoPremio80 = Math.round(montoNum * 0.8);
  const retencion20 = Math.round(montoNum * 0.2);

  const eventosFiltrados = (eventos || []).filter(ev => {
    const q = busquedaTorneo.trim().toLowerCase();
    if (!q) return true;
    return (ev.titulo || '').toLowerCase().includes(q) || (ev.juego || '').toLowerCase().includes(q);
  });

  function copiarDatosCuenta() {
    const texto = `Nicolás Augusto Urrutia Varas\nRUT: 19680742K\nCuenta Vista: 14689962\nBanco: Prex\nCorreo: clubunionlaflorida@gmail.com`;
    navigator.clipboard.writeText(texto);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  async function reportarPagoRealizado(e) {
    e.preventDefault();
    if (esAuspicioTorneo && !torneoId) return alert('Selecciona el torneo que deseas auspiciar.');
    setEnviando(true);
    const nombreFinal = nombrePagador.trim() || perfilActual?.gamertag || 'Colaborador DALEPLAYGO';
    const emailFinal = usuario?.email || 'visitante@daleplaygo.com';

    const { error } = await supabase.from('pagos_donaciones').insert([{
      usuario_id: usuario?.id || null,
      nombre_pagador: nombreFinal,
      email_pagador: emailFinal,
      tipo: esAuspicioTorneo ? 'auspicio_torneo' : (perfilActual?.rol === 'auspiciador' ? 'banner_auspiciador' : 'donacion'),
      monto_reportado: monto || 'Aporte libre',
      torneo_id: esAuspicioTorneo && torneoId ? torneoId : null,
      estado: 'pendiente'
    }]);

    setEnviando(false);
    if (!error) {
      alert('Aviso enviado al Buzon del Administrador (n.urrutiavaras@gmail.com). En cuanto confirme tu transferencia se activaran tus beneficios!');
      if (recargarTodo) recargarTodo();
      onClose();
    } else {
      alert('Error al enviar aviso: ' + error.message);
    }
  }
    return (
    <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
      <form onSubmit={reportarPagoRealizado} className="bg-[#131822] border border-amber-400/40 rounded-3xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto space-y-4">
        <div className="flex justify-between items-center border-b border-white/10 pb-3">
          <h3 className="font-black text-lg flex items-center gap-2 text-amber-400">
            <HeartHandshake className="w-5 h-5" /> {esAuspicioTorneo ? 'Auspiciar Torneo Oficial' : 'Donacion & Auspicios'}
          </h3>
          <button type="button" onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>

        <div className="bg-[#07090F] border border-cyan-500/30 rounded-2xl p-4 space-y-1.5 text-xs">
          <div className="flex justify-between items-center mb-1">
            <span className="font-black text-[#00F0FF] uppercase">Datos Oficiales de Transferencia</span>
            <button type="button" onClick={copiarDatosCuenta} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/10 text-white font-bold text-[10px]">
              {copiado ? <><Check className="w-3 h-3 text-emerald-400" /> Copiado</> : <><Copy className="w-3 h-3" /> Copiar</>}
            </button>
          </div>
          <p className="text-white font-bold">Nicolás Augusto Urrutia Varas</p>
          <p className="text-gray-300">RUT: <b className="text-white">19680742K</b></p>
          <p className="text-gray-300">Tipo: <b className="text-white">Cuenta Vista</b></p>
          <p className="text-gray-300">N° Cuenta: <b className="text-[#00F0FF]">14689962</b></p>
          <p className="text-gray-300">Banco / Entidad: <b className="text-amber-400">Prex</b></p>
          <p className="text-gray-300">Correo: <b className="text-white">clubunionlaflorida@gmail.com</b></p>
        </div>

        {esAuspicioTorneo && (
          <div className="space-y-2">
            <label className="block text-xs text-amber-300 font-bold">Buscar Torneo o Liga a Auspiciar</label>
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Escribe nombre del torneo o juego..."
                value={busquedaTorneo}
                onChange={e => setBusquedaTorneo(e.target.value)}
                className="w-full bg-[#07090F] border border-amber-400/40 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>

            <div className="max-h-36 overflow-y-auto space-y-1.5 bg-[#07090F] p-2 rounded-xl border border-white/10">
              {eventosFiltrados.length === 0 ? (
                <p className="text-[11px] text-gray-500 text-center py-2">No se encontraron torneos con "{busquedaTorneo}"</p>
              ) : eventosFiltrados.map(ev => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setTorneoId(ev.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs transition flex items-center justify-between ${torneoId === ev.id ? 'bg-amber-500 text-black font-black' : 'bg-white/5 text-gray-200 hover:bg-white/10'}`}
                >
                  <span>{ev.titulo} <span className="opacity-75">({ev.juego})</span></span>
                  {torneoId === ev.id && <Check className="w-4 h-4 shrink-0" />}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Tu Nombre / Marca</label>
            <input required placeholder="Ej. Mi Marca" value={nombrePagador} onChange={e => setNombrePagador(e.target.value)} className="w-full bg-[#07090F] border border-white/10 rounded-xl px-3 py-2 text-xs text-white" />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Monto Transferido ($)</label>
            <input required placeholder="Ej. 10000" value={monto} onChange={e => setMonto(e.target.value)} className="w-full bg-[#07090F] border border-white/10 rounded-xl px-3 py-2 text-xs text-white" />
          </div>
        </div>

        {esAuspicioTorneo && montoNum > 0 && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3 text-xs space-y-1">
            <p className="text-emerald-300 font-bold">80% Pozo del Torneo: <b>${pozoPremio80.toLocaleString('es-CL')}</b></p>
            <p className="text-gray-400 text-[11px]">20% Retencion Plataforma: ${retencion20.toLocaleString('es-CL')}</p>
          </div>
        )}

        <button disabled={enviando} type="submit" className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-[#07090F] font-black text-sm flex items-center justify-center gap-2 shadow-lg">
          <CheckCircle2 className="w-4 h-4" /> {enviando ? 'Notificando al Admin...' : 'He realizado el pago'}
        </button>
      </form>
    </div>
  );
}

export function PanelAuspiciador({ perfilActual, abrirDonar, abrirAuspiciarTorneo, recargarTodo }) {
  const [subiendo, setSubiendo] = useState(false);
  if (!perfilActual || perfilActual.rol !== 'auspiciador') return null;

  const puedeSubirBanner = perfilActual.es_auspiciador_verificado || perfilActual.banner_activo;
  const diasDesdeUltimoCambio = perfilActual.banner_actualizado_en
    ? (Date.now() - new Date(perfilActual.banner_actualizado_en).getTime()) / (1000 * 60 * 60 * 24)
    : 999;
  const bloqueadoPorMes = perfilActual.banner_url && diasDesdeUltimoCambio < 30;

  function subirImagenBanner(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (bloqueadoPorMes) return alert('Solo puedes modificar tu imagen de banner 1 vez al mes.');
    setSubiendo(true);

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = async () => {
        const canvas = document.createElement('canvas');
        canvas.width = 1200;
        canvas.height = 300;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#07090F';
        ctx.fillRect(0, 0, 1200, 300);
        const ratio = Math.min(1200 / img.width, 300 / img.height);
        const w = img.width * ratio;
        const h = img.height * ratio;
        ctx.drawImage(img, (1200 - w) / 2, (300 - h) / 2, w, h);

        await supabase.from('perfiles').update({
          banner_url: canvas.toDataURL('image/png'),
          banner_activo: true,
          banner_actualizado_en: new Date().toISOString()
        }).eq('id', perfilActual.id);

        setSubiendo(false);
        alert('Banner publicado! Ya esta rotando en la portada de DALEPLAYGO.');
        recargarTodo();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="mb-6 bg-gradient-to-r from-amber-950/40 via-[#131822] to-purple-950/40 border border-amber-400/40 rounded-3xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-black uppercase text-amber-400">Panel Exclusivo Auspiciador</span>
          <h3 className="font-black text-lg text-white">Marca: {perfilActual.gamertag}</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={abrirDonar} className="px-4 py-2 rounded-xl bg-amber-500 text-black font-black text-xs flex items-center gap-1.5">
            <HeartHandshake className="w-4 h-4" /> Donacion / Activar Banner
          </button>
          {perfilActual.es_auspiciador_verificado && (
            <button onClick={abrirAuspiciarTorneo} className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00F0FF] to-purple-500 text-black font-black text-xs flex items-center gap-1.5">
              <Trophy className="w-4 h-4" /> Unirme como Auspiciador de Torneo
            </button>
          )}
        </div>
      </div>

      {puedeSubirBanner ? (
        <div className="bg-[#07090F] border border-white/10 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-emerald-400">Banner Habilitado (Cambio permitido: 1 vez por mes)</p>
            <p className="text-[11px] text-gray-400">Sube cualquier imagen; se encuadra automaticamente al formato banner sin deformarse.</p>
          </div>
          <label className={`cursor-pointer px-4 py-2 rounded-xl font-black text-xs flex items-center gap-1.5 ${bloqueadoPorMes ? 'bg-white/10 text-gray-500' : 'bg-cyan-500/20 text-[#00F0FF]'}`}>
            <ImagePlus className="w-4 h-4" /> {subiendo ? 'Subiendo...' : bloqueadoPorMes ? 'Cambio usado este mes' : 'Subir Imagen Banner'}
            <input disabled={bloqueadoPorMes || subiendo} type="file" accept="image/*" onChange={subirImagenBanner} className="hidden" />
          </label>
        </div>
      ) : (
        <p className="text-xs text-amber-200/80">Realiza tu aporte en el boton <b>Donacion</b> y presiona <b>"He realizado el pago"</b> para que el Administrador habilite tu banner rotativo.</p>
      )}
    </div>
  );
}
