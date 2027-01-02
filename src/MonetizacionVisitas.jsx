import React, { useEffect, useState } from 'react';
import { supabase } from './supabaseClient';
import { Eye, TrendingUp } from 'lucide-react';

export function ContadorVisitas({ esAdmin }) {
  const [visitas, setVisitas] = useState(0);

  useEffect(() => {
    registrarYSumarVisita();
  }, []);

  async function registrarYSumarVisita() {
    const { data } = await supabase
      .from('estadisticas_web')
      .select('visitas_totales')
      .eq('id', 'global')
      .single();

    const actual = Number(data?.visitas_totales || 0);
    const yaContada = sessionStorage.getItem('dpg_visita_contada');

    if (!yaContada) {
      const nuevoTotal = actual + 1;
      sessionStorage.setItem('dpg_visita_contada', '1');
      await supabase
        .from('estadisticas_web')
        .update({ visitas_totales: nuevoTotal })
        .eq('id', 'global');
      setVisitas(nuevoTotal);
    } else {
      setVisitas(actual);
    }
  }

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0F1522] border border-cyan-500/30 text-xs font-black text-cyan-300">
      <Eye className="w-3.5 h-3.5 text-[#00F0FF]" />
      <span>{visitas.toLocaleString('es-CL')} Visitas</span>
      {esAdmin && <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />}
    </div>
  );
}

export function BloqueAnuncioPublicitario({ slotId = 'BANNER-PRINCIPAL', abrirAuspiciar }) {
  return (
    <div className="my-6 bg-[#0B0F19] border border-dashed border-white/15 rounded-2xl p-4 text-center space-y-1.5">
      <span className="text-[9px] font-black uppercase tracking-widest text-gray-500 block">
        Espacio Publicitario • {slotId}
      </span>
      <div id={`ad-container-${slotId}`} className="min-h-[70px] flex flex-col items-center justify-center">
        <p className="text-xs text-gray-400 font-bold">
          Anuncia tu marca, tienda gamer o torneo aqui frente a miles de jugadores.
        </p>
        {abrirAuspiciar && (
          <button
            type="button"
            onClick={abrirAuspiciar}
            className="mt-1.5 px-3 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-black text-[11px] hover:bg-amber-500 hover:text-black transition"
          >
            Publicar mi Anuncio / Auspiciar
          </button>
        )}
      </div>
    </div>
  );
}
