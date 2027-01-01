import React from 'react';
import { Radio, Tv, ExternalLink } from 'lucide-react';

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

export function ReproductorCasterEvento({ caster }) {
  if (!caster) return null;
  const embedUrl = caster.en_vivo ? obtenerEmbedUrl(caster.stream_url) : null;

  return (
    <div className="bg-[#0F1522] border border-rose-500/30 rounded-3xl overflow-hidden shadow-xl">
      <div className="px-5 py-3.5 bg-gradient-to-r from-rose-950/50 via-[#131822] to-[#0F1522] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {caster.en_vivo ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-600 text-white text-[10px] font-black uppercase animate-pulse">
              <Radio className="w-3.5 h-3.5" /> EN VIVO AHORA
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-gray-400 text-[10px] font-black uppercase">
              <Tv className="w-3.5 h-3.5" /> CASTER OFICIAL
            </span>
          )}
          <span className="font-black text-sm text-white">{caster.gamertag}</span>
        </div>

        {caster.stream_url && (
          <a href={caster.stream_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-600/20 border border-rose-500/40 text-rose-300 hover:bg-rose-600 hover:text-white font-black text-xs transition">
            Ir al Canal Oficial <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {caster.en_vivo && embedUrl ? (
        <div className="aspect-video w-full bg-black">
          <iframe src={embedUrl} className="w-full h-full border-0" allowFullScreen allow="autoplay; encrypted-media"></iframe>
        </div>
      ) : (
        <div className="p-5 flex flex-wrap items-center justify-between gap-3 bg-[#07090F]/60">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <Tv className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-black text-white">Transmision oficial a cargo de {caster.gamertag}</p>
              <p className="text-xs text-gray-400">
                {caster.en_vivo ? 'El caster esta transmitiendo en plataforma externa.' : 'El canal esta offline en este momento. Visita su perfil para seguir las partidas.'}
              </p>
            </div>
          </div>
          {caster.stream_url && (
            <a href={caster.stream_url} target="_blank" rel="noreferrer" className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-purple-600 text-white font-black text-xs flex items-center gap-1.5">
              Ver Canal de {caster.gamertag} <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
