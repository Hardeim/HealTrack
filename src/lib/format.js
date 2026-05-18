/* Helpers de formatação — portado de HT_FMT_DATE e HT_HOURS_UNTIL (app.js) */

const MESES_CURTO = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const MESES_LONGO = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const DOW = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

export function fmtDate(iso, opts = {}) {
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d.getTime())) return iso;
  const dia = String(d.getDate()).padStart(2, '0');
  if (opts.long) return `${DOW[d.getDay()]}, ${dia} de ${MESES_LONGO[d.getMonth()]} de ${d.getFullYear()}`;
  if (opts.short) return `${dia} ${MESES_CURTO[d.getMonth()]}`;
  return `${dia}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

export function hoursUntil(isoDate, time) {
  const target = new Date(isoDate + 'T' + (time || '00:00') + ':00');
  return (target - new Date()) / 36e5;
}

export { MESES_CURTO };
