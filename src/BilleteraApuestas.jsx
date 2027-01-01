import React, { useState } from 'react';
import { supabase } from './supabaseClient';
import { Wallet, ArrowUpRight, Flame, Trophy, CheckCircle2, Coins } from 'lucide-react';

export function BilleteraApuestas({ usuario, perfilActual, eventos, partidos, apuestas, esAdmin, recargarTodo }) {
  const [montoRecarga, setMontoRecarga] = useState('5000');
  const [bancoDatos, setBancoDatos] = useState(perfilActual?.banco_retiro || '');
  const [montoRetiro, setMontoRetiro] = useState('');
  const [eventoApuestaId, setEventoApuestaId] = useState('');
  const [equipoApostar, setEquipoApostar] = useState('');
  const [montoApostar, setMontoApostar] = useState('1000');
  const [matchSeleccionado, setMatchSeleccionado] = useState('');

  const saldoGo = Number(perfilActual?.puntos_go || 0);

  async function recargarPuntosPrueba(e) {
    e.preventDefault();
    if (!usuario || !perfilActual) return alert('Inicia sesion primero');
    const cant = Number(montoRecarga);
    if (cant <= 0) return;
    await supabase.from('perfiles').update({ puntos_go: saldoGo + cant }).eq('id', perfilActual.id);
    alert(`Se acreditaron ${cant} Puntos GO a tu billetera!`);
    recargarTodo();
  }

  async function solicitarRetiroBancario(e) {
    e.preventDefault();
    const cant = Number(montoRetiro);
    if (cant <= 0 || cant > saldoGo) return alert('Saldo insuficiente en Puntos GO.');
    if (!bancoDatos.trim()) return alert('Ingresa tu Banco, Tipo de Cuenta, Numero y RUT.');

    await supabase.from('perfiles').update({
      puntos_go: saldoGo - cant,
      banco_retiro: bancoDatos.trim()
    }).eq('id', perfilActual.id);

    await supabase.from('buzon_admin').insert([{
      tipo: 'retiro_puntos',
      usuario_id: perfilActual.id,
      usuario_email: perfilActual.email,
      usuario_gamertag: perfilActual.gamertag,
      monto: cant,
      detalle: `RETIRO RAPIDO PUNTOS GO: $${cant} CLP -> Datos Bancarios: ${bancoDatos.trim()}`
    }]);

    setMontoRetiro('');
    alert('Retiro solicitado con exito! Transferencia rapida enviada a procesamiento.');
    recargarTodo();
  }

  async function realizarApuestaEnVivo(e) {
    e.preventDefault();
    if (!usuario || !perfilActual) return alert('Inicia sesion para apostar Puntos GO');
    const cant = Number(montoApostar);
    if (cant <= 0 || cant > saldoGo) return alert('No tienes suficientes Puntos GO.');
    if (!matchSeleccionado || !equipoApostar) return alert('Selecciona el duelo y el equipo ganador.');

    const [evId, mId, eqA, eqB] = matchSeleccionado.split('|||');
    await supabase.from('perfiles').update({ puntos_go: saldoGo - cant }).eq('id', perfilActual.id);
    await supabase.from('apuestas_vivo').insert([{
      evento_id: evId,
      match_id: mId,
      match_titulo: `${eqA} vs ${eqB}`,
      usuario_id: perfilActual.id,
      usuario_gamertag: perfilActual.gamertag,
      equipo_elegido: equipoApostar,
      monto: cant,
      estado: 'activa'
    }]);

    setMontoApostar('1000');
    alert(`Apuesta confirmada de ${cant} Puntos GO por ${equipoApostar}!`);
    recargarTodo();
  }

  async function liquidarApuestasMatch(matchId, equipoGanador) {
    const apuestasMatch = (apuestas || []).filter(a => a.match_id === matchId && a.estado === 'activa');
    if (apuestasMatch.length === 0) return alert('No hay apuestas activas en este duelo.');

    const pozoTotal = apuestasMatch.reduce((acc, a) => acc + Number(a.monto), 0);
    const pozoRepartir75 = pozoTotal * 0.75; // 25% retencion plataforma, 75% ganadores
    const ganadoras = apuestasMatch.filter(a => a.equipo_elegido === equipoGanador);
    const perdedoras = apuestasMatch.filter(a => a.equipo_elegido !== equipoGanador);
    const totalApostadoGanadores = ganadoras.reduce((acc, a) => acc + Number(a.monto), 0);

    for (const ap of ganadoras) {
      const proporcion = totalApostadoGanadores > 0 ? Number(ap.monto) / totalApostadoGanadores : 0;
      const pago = Math.round(pozoRepartir75 * proporcion);
      await supabase.from('apuestas_vivo').update({ estado: 'ganada', premio_pagado: pago }).eq('id', ap.id);

      const { data: perf } = await supabase.from('perfiles').select('puntos_go').eq('id', ap.usuario_id).single();
      if (perf) {
        await supabase.from('perfiles').update({ puntos_go: Number(perf.puntos_go || 0) + pago }).eq('id', ap.usuario_id);
      }
    }

    for (const ap of perdedoras) {
      await supabase.from('apuestas_vivo').update({ estado: 'perdida', premio_pagado: 0 }).eq('id', ap.id);
    }

    alert(`Apuestas liquidadas! Pozo total: $${pozoTotal} | Repartido (75%): $${Math.round(pozoRepartir75)} proporcionalmente.`);
    recargarTodo();
  }
    const duelosDisponibles = [];
  (eventos || []).forEach(ev => {
    if (ev.brackets_json?.ronda1) {
      ev.brackets_json.ronda1.forEach(m => {
        if (!m.ganador && m.equipo_b !== 'BYE (Pase Directo)') {
          duelosDisponibles.push({ evId: ev.id, evTitulo: ev.titulo, mId: m.id, eqA: m.equipo_a, eqB: m.equipo_b });
        }
      });
    }
  });
  (partidos || []).filter(p => p.estado === 'Pendiente').forEach(p => {
    const ev = (eventos || []).find(e => e.id === p.evento_id);
    duelosDisponibles.push({ evId: p.evento_id, evTitulo: ev?.titulo || 'Liga', mId: p.id, eqA: p.equipo_a, eqB: p.equipo_b });
  });

  const apuestasActivas = (apuestas || []).filter(a => a.estado === 'activa');
  const matchInfo = matchSeleccionado ? matchSeleccionado.split('|||') : null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-gradient-to-br from-[#0F172A] via-[#13222F] to-[#090D16] border border-emerald-400/40 rounded-3xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-emerald-400 uppercase flex items-center gap-1.5">
              <Wallet className="w-4 h-4" /> Billetera Virtual Puntos GO
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">1 Punto GO = $1 CLP</span>
          </div>
          <div>
            <p className="text-3xl sm:text-4xl font-black text-white">{saldoGo.toLocaleString()} <span className="text-base text-emerald-400">PTS GO</span></p>
            <p className="text-xs text-gray-400 mt-1">Usa tus Puntos GO para apostar en vivo o retiralos directo a tu banco.</p>
          </div>

          {usuario && (
            <form onSubmit={recargarPuntosPrueba} className="flex gap-2 pt-2 border-t border-white/10">
              <select value={montoRecarga} onChange={e => setMontoRecarga(e.target.value)} className="bg-[#07090F] border border-white/15 rounded-xl px-3 py-2 text-xs text-white font-bold">
                <option value="1000">+ 1.000 PTS GO</option>
                <option value="5000">+ 5.000 PTS GO</option>
                <option value="10000">+ 10.000 PTS GO</option>
              </select>
              <button type="submit" className="flex-1 py-2 rounded-xl bg-emerald-500 text-black font-black text-xs flex items-center justify-center gap-1">
                <Coins className="w-3.5 h-3.5" /> Cargar Saldo Prueba
              </button>
            </form>
          )}
        </div>

        <form onSubmit={solicitarRetiroBancario} className="bg-[#0F1522] border border-cyan-500/30 rounded-3xl p-6 space-y-3 shadow-xl">
          <h3 className="font-black text-base text-white flex items-center gap-1.5">
            <ArrowUpRight className="w-5 h-5 text-[#00F0FF]" /> Retiro Rapido a Banco / Billetera
          </h3>
          <p className="text-xs text-gray-400">Retira tus Puntos GO a Cuenta RUT, Vista, Corriente, Prex, Tenpo o MercadoPago.</p>
          <input required placeholder="Banco, Tipo Cuenta, N° Cuenta y RUT" value={bancoDatos} onChange={e => setBancoDatos(e.target.value)} className="w-full bg-[#07090F] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white" />
          <div className="flex gap-2">
            <input required type="number" min="1000" max={saldoGo} placeholder="Monto a retirar" value={montoRetiro} onChange={e => setMontoRetiro(e.target.value)} className="w-full bg-[#07090F] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white" />
            <button disabled={!usuario || saldoGo <= 0} type="submit" className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00F0FF] to-cyan-400 disabled:opacity-40 text-black font-black text-xs whitespace-nowrap">
              Retirar Ahora
            </button>
          </div>
        </form>
      </div>

      <div className="bg-[#0F1522] border border-amber-500/30 rounded-3xl p-6 space-y-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-black text-lg text-white flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-400" /> Apuestas en Vivo (Reparto Proporcional 75% / 25%)
          </h3>
          <span className="text-[11px] font-bold text-amber-300 bg-amber-500/15 px-3 py-1 rounded-full">75% Pozo a Ganadores • 25% Plataforma</span>
        </div>

        <form onSubmit={realizarApuestaEnVivo} className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-[#07090F] p-4 rounded-2xl border border-white/10">
          <select required value={matchSeleccionado} onChange={e => { setMatchSeleccionado(e.target.value); setEquipoApostar(''); }} className="md:col-span-2 bg-[#131822] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white font-bold">
            <option value="">1. Elige Duelo en Vivo...</option>
            {duelosDisponibles.map((d, idx) => (
              <option key={idx} value={`${d.evId}|||${d.mId}|||${d.eqA}|||${d.eqB}`}>
                [{d.evTitulo}] {d.eqA} vs {d.eqB}
              </option>
            ))}
          </select>

          <select required value={equipoApostar} onChange={e => setEquipoApostar(e.target.value)} className="bg-[#131822] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white font-bold">
            <option value="">2. Tu Ganador...</option>
            {matchInfo && (
              <>
                <option value={matchInfo[2]}>{matchInfo[2]}</option>
                <option value={matchInfo[3]}>{matchInfo[3]}</option>
              </>
            )}
          </select>

          <div className="flex gap-2">
            <input required type="number" min="100" placeholder="Monto" value={montoApostar} onChange={e => setMontoApostar(e.target.value)} className="w-full bg-[#131822] border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold" />
            <button disabled={!usuario} type="submit" className="px-4 py-2 rounded-xl bg-amber-400 text-black font-black text-xs">Apostar</button>
          </div>
        </form>

        <div className="space-y-2">
          <p className="text-xs font-bold text-gray-400">Apuestas Activas en Curso ({apuestasActivas.length})</p>
          {apuestasActivas.length === 0 ? (
            <p className="text-xs text-gray-500 text-center py-4">Aun no hay apuestas activas en los duelos actuales.</p>
          ) : apuestasActivas.map(ap => (
            <div key={ap.id} className="bg-[#07090F] border border-white/5 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-black text-white">{ap.usuario_gamertag}</span> aposto <b className="text-emerald-400">${ap.monto} PTS GO</b> a <b className="text-[#00F0FF]">{ap.equipo_elegido}</b>
                <span className="block text-[10px] text-gray-500">{ap.match_titulo}</span>
              </div>
              {esAdmin && (
                <button onClick={() => liquidarApuestasMatch(ap.match_id, ap.equipo_elegido)} className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 font-black text-[11px] flex items-center gap-1">
                  <Trophy className="w-3 h-3" /> Pagar Ganador ({ap.equipo_elegido})
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
