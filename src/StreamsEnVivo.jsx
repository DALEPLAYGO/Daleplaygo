import React, { useState } from 'react';
import { Radio, ExternalLink, Tv } from 'lucide-react';

function obtenerEmbedUrl(url) {
  if (!url) return null;
  const host = window.location.hostname || 'daleplaygo.vercel.app';
  if (url.includes('twitch.tv/')) {
    const canal = url.split('twitch.tv/')[1].split('/')[0].split('?')[0];
    return `https://twitch.tv{canal}&parent=${host}&muted=true`;
  }
  if (url.includes('https://kick.com')) {
    const canal = url.split('https://kick.com')[1].split('/')[0].split('?')[0];
    return `https://kick.com{canal}`;
  }
  if (url.includes('https://youtube.com')) {
    const id = url.split('v=')[1].split('&')[0];
    return `https://youtube.com{id}?autoplay=1&mute=1`;
  }
  if (url.includes('youtu.be/')) {
    const id = url.split('youtu.be/')[1].split('?')[0];
    return `https://youtube.com{id}?autoplay=1&mute=1`;
  }
  return null;
}

export function StreamsEnVivo({ casters }) {
  const activos = (casters || []).filter(c => c.stream_url && c.en_vivo);
  const [seleccionado, setSeleccionado] = useState(0);

  if (activos.length === 0) return null;
  const actual = activos[seleccionado] || activos[0];
  const embedUrl = obtenerEmbedUrl(actual.stream_url);

  return (
    <div className="mb-8 bg-[#0F1522] border border-rose-500/40 rounded-3xl overflow-hidden shadow-2xl shadow-rose-950/20">
      <div className="px-5 py-3.5 bg-gradient-to-r from-rose-600/30 via-purple-900/30 to-[#0F1522] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-600 text-white text-[10px] font-black uppercase animate-pulse">
            <Radio className="w-3.5 h-3.5" /> EN VIVO AHORA
          </span>
          <h2 className="font-black text-sm sm:text-base text-white">Transmisiones Oficiales & Casters</h2>
        </div>
        <div className="flex gap-1.5 overflow-x-auto">
          {activos.map((c, idx) => (
            <button key={c.id} onClick={() => setSeleccionado(idx)} className={`px-3 py-1 rounded-lg text-xs font-black transition ${idx === seleccionado ? 'bg-rose-500 text-white' : 'bg-white/10 text-gray-300'}`}>
              <Tv className="w-3 h-3 inline mr-1" />{c.gamertag}
            </button>
          ))}
        </div>
      </div>

      <div className="aspect-video w-full bg-black relative">
        {embedUrl ? (
          <iframe src={embedUrl} className="w-full h-full border-0" allowFullScreen allow="autoplay; encrypted-media"></iframe>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
            <Tv className="w-12 h-12 text-rose-400" />
            <p className="font-black text-lg text-white">Transmision de {actual.gamertag}</p>
            <p className="text-xs text-gray-400 max-w-md">Esta plataforma externa (como TikTok Live) abre su reproductor directo en ventana oficial:</p>
            <a href={actual.stream_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 text-white font-black text-sm">
              Ver Directo de {actual.gamertag} <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
