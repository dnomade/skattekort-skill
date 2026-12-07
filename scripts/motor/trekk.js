// Forskuddstrekk etter trekktabell, regnet på samme måte som Skatteetatens trekkrutine
// (github.com/Skatteetaten/trekktabell), men med satsene fra regler/ÅÅÅÅ.json.
// Det som bare finnes i trekkrutinen (justert minstefradrag i tabellene, standardfradrag,
// sjøfradrag, finnmarksfradrag), leses fra data/trekktabeller/ÅÅÅÅ/konstanter.json.

import { kr, pst, sumPst, skattore, fellesskatt, trinnskatt } from './skatt.js';

/** Verdier fra trekkrutinens Konstanter-klasse som ikke står i skattevedtaket. */

/** Periodene i trekkrutinen. Trekkperioden 10,5 betyr ingen trekk i desember og halvt trekk i juni. */
export const PERIODER                          = {
  maaned: { inntektsperiode: 12.12, trekkperiode: 10.5, inntektsperiodeStandard: 12, trekkperiodeStandard: 10.5, avrunding: 100, maksTrekkgrunnlag: 200000 },
  '14dager': { inntektsperiode: 26.26, trekkperiode: 23, inntektsperiodeStandard: 26, trekkperiodeStandard: 23, avrunding: 50, maksTrekkgrunnlag: 100000 },
  uke: { inntektsperiode: 52.52, trekkperiode: 46, inntektsperiodeStandard: 52, trekkperiodeStandard: 46, avrunding: 20, maksTrekkgrunnlag: 50000 } };

const erStandard = (t        ) => t.type === 'STANDARDFRADRAG' || t.type === 'SJØ' || t.type === 'FINNMARK';

function minstefradragTrekk(r        , k                , t        , pi        )         {
  const sjo = t.type === 'SJØ';
  const sats = sjo ? r.hent('minstefradrag.lonn.sats') : k.ANV_MINSTE_FRAD_PROSENT;
  const maks = sjo ? r.hent('minstefradrag.lonn.maks') : k.MAX_ANV_MINSTE_FRADRAG;
  const min = (sjo ? k.MIN_MINSTE_FRADRAG : k.MIN_ANV_MINSTE_FRADRAG) ?? 0;
  const lonnsfradrag = (sjo ? k.LONNSFRADRAG : k.ANV_LONNSFRADRAG) ?? 0;
  let mf = kr(pst(pi, sats));
  if (mf > maks) mf = maks;
  if (mf < min) mf = min;
  if (mf < lonnsfradrag) mf = lonnsfradrag;
  if (mf > pi) mf = pi;
  return mf;
}

function trygdeavgiftTrekk(r        , t        , pi        )         {
  const fri = r.hent('trygdeavgift.nedreGrense');
  if (pi < fri || t.trygdeavgift === 'Ingen') return 0;
  const opptrapping = r.hent('trygdeavgift.opptrapping');
  const sats = r.hent(t.trygdeavgift === 'Lav' ? 'trygdeavgift.pensjon' : 'trygdeavgift.lonn');
  // Grensen der vanlig sats tar over for opptrappingen, avrundet som i trekkrutinen.
  const grense = kr((fri * opptrapping) / (opptrapping - sats));
  return pi > grense ? kr(pst(pi, sats)) : kr(pst(pi - fri, opptrapping));
}

/** Årsskatten trekkrutinen regner med for en personinntekt (helårsinntekt). */
export function aarsskattForTabell(r        , k                , t        , pi        )         {
  const klassefradrag = t.type === 'FINNMARK' ? k.PERSONFRADRAG_FINNMARK : r.hent('personfradrag');
  const standardfradrag = erStandard(t) ? Math.min(kr(pst(pi, k.STFRADRAG_PROSENT)), k.MAX_STFRADRAG) : 0;
  const sjofradrag = t.type === 'SJØ' ? Math.min(kr(pst(pi, k.SJO_PROSENT)), k.MAX_SJO_FRADRAG) : 0;
  const alminnelig = pi - minstefradragTrekk(r, k, t, pi) - t.tabellfradrag - standardfradrag - sjofradrag - klassefradrag;

  const kommune = alminnelig > 0 ? kr(pst(alminnelig, skattore(r))) : 0;
  const felles = alminnelig >= 0 ? kr(pst(alminnelig, fellesskatt(r, t.type === 'FINNMARK'))) : 0;
  return kommune + felles + trinnskatt(r, pi) + trygdeavgiftTrekk(r, t, pi);
}

/** Tabelltrekk for ett trekkgrunnlag (lønn i perioden). */
export function tabelltrekk(r        , k                , t        , trekkgrunnlag        , periode          = PERIODER.maaned)         {
  if (t.maanederTrekk) return tabelltrekk2027(r, k, t, trekkgrunnlag, periode);
  const avrundet = Math.floor(trekkgrunnlag / periode.avrunding) * periode.avrunding + periode.avrunding / 2;
  const inntektsperiode = t.type === 'VANLIG' ? periode.inntektsperiode : periode.inntektsperiodeStandard;
  const pi = kr(avrundet * inntektsperiode);
  const skatt = aarsskattForTabell(r, k, t, pi);

  let trekkperiode = periode.trekkperiode;
  if (t.type !== 'VANLIG') trekkperiode = t.trekkI12Maaneder ? periode.inntektsperiodeStandard : periode.trekkperiodeStandard;
  const raatt = skatt / trekkperiode;
  const trekk = t.type === 'SJØ' ? Math.floor(raatt) : kr(raatt);
  return Math.min(trekk, trekkgrunnlag);
}

// Trekkrutinen fra 2027 (trekkrutine2027 i Skatteetaten/trekktabell). Skatten på alminnelig inntekt
// regnes med en samlet sats og rundes en gang, og periodene regnes ut fra ukedager i året.

/** Ukedager i året (52 uker * 5), og i hver periode. */
const UKEDAGER_AAR = 260;
const UKEDAGER                         = { maaned: UKEDAGER_AAR / 12, '14dager': 10, uke: 5 };
/** Feriepengeinnstillingene i trekkrutinen: en måned trekkfri, og 10,4 prosent feriepenger. */
const FERIEDAGER = UKEDAGER_AAR / 12;
const ANDEL_FERIEPENGER = 0.104;

const rund3 = (x        ) => Math.round(x * 1000) / 1000;

/** Faktor fra periodelønn til årslønn, og antall perioder skatten fordeles på. */
export function periodefaktorer(maanederTrekk               , periode          = PERIODER.maaned) {
  const dagerPeriode = UKEDAGER[Object.keys(PERIODER).find((n) => PERIODER[n] === periode) ?? 'maaned'];
  const trekkfrie = { VANLIG_TREKKFRIE_FERIEPENGER_OG_HALV_SKATT_MAANED: FERIEDAGER, TREKK_12_MAANEDER: 0, TREKKFRI_MAANEDSLOENN_OG_HALV_SKATT_MAANED: UKEDAGER_AAR / 12 }[maanederTrekk];
  const feriepenger = { VANLIG_TREKKFRIE_FERIEPENGER_OG_HALV_SKATT_MAANED: ANDEL_FERIEPENGER, TREKK_12_MAANEDER: 0, TREKKFRI_MAANEDSLOENN_OG_HALV_SKATT_MAANED: 1 / 11 }[maanederTrekk];
  const halvMaaned = maanederTrekk === 'TREKK_12_MAANEDER' ? 0 : UKEDAGER_AAR / 24;
  const dagerAar = Math.max(UKEDAGER_AAR - trekkfrie, 0);
  return {
    tilAarslonn: rund3((dagerAar / dagerPeriode) * (1 + feriepenger)),
    perioder: rund3(Math.max(dagerAar - halvMaaned, 0) / dagerPeriode) };
}

/** Prosent som brøk, slik trekkrutinen fra 2027 regner (Konstanter.prosent: d / 100.0). */
const broek = (prosent        ) => prosent / 100;

/** Trinnskatt som i trekkrutinen fra 2027: summen av trinnene rundes en gang. */
function trinnskatt2027(r        , pi        )         {
  let skatt = 0;
  r.trinnskatt.forEach((trinn, i) => {
    const tak = r.trinnskatt[i + 1]?.grense ?? Infinity;
    if (pi >= trinn.grense) skatt += (Math.min(pi, tak) - trinn.grense) * broek(trinn.sats);
  });
  return kr(skatt);
}

/** Årsskatten trekkrutinen fra 2027 regner med for en personinntekt. */
export function aarsskattForTabell2027(r        , k                , t        , pi        )         {
  const sjo = t.type === 'SJØ';
  const finnmark = t.type === 'FINNMARK';
  const minstefradrag = sjo
    ? Math.min(kr(pi * broek(r.hent('minstefradrag.lonn.sats'))), r.hent('minstefradrag.lonn.maks'))
    : Math.min(kr(pi * broek(k.ANV_MINSTE_FRAD_PROSENT)), k.MAX_ANV_MINSTE_FRADRAG);
  const standardfradrag = erStandard(t) ? Math.min(kr(pi * broek(k.STFRADRAG_PROSENT)), k.MAX_STFRADRAG) : 0;
  const sjofradrag = sjo ? Math.min(kr(pi * broek(k.SJO_PROSENT)), k.MAX_SJO_FRADRAG) : 0;
  const personfradrag = finnmark ? k.PERSONFRADRAG_FINNMARK : r.hent('personfradrag');
  const alminnelig = Math.max(pi - (minstefradrag + t.tabellfradrag + standardfradrag + sjofradrag + personfradrag), 0);
  const skattAlminnelig = kr(alminnelig * broek(sumPst(skattore(r), fellesskatt(r, finnmark))));

  let trygdeavgift = 0;
  const fri = r.hent('trygdeavgift.nedreGrense');
  if (pi >= fri && t.trygdeavgift !== 'Ingen') {
    const avgiftssats = r.hent(t.trygdeavgift === 'Lav' ? 'trygdeavgift.pensjon' : 'trygdeavgift.lonn');
    trygdeavgift = kr(Math.min(pi * broek(avgiftssats), Math.max(pi - fri, 0) * broek(r.hent('trygdeavgift.opptrapping'))));
  }
  return skattAlminnelig + trinnskatt2027(r, pi) + trygdeavgift;
}

function tabelltrekk2027(r        , k                , t        , trekkgrunnlag        , periode         )         {
  if (trekkgrunnlag < 0) return 0;
  const avrundet = Math.floor(trekkgrunnlag / periode.avrunding) * periode.avrunding + periode.avrunding / 2;
  const f = periodefaktorer(t.maanederTrekk , periode);
  const pi = kr(avrundet * f.tilAarslonn);
  const raatt = aarsskattForTabell2027(r, k, t, pi) / f.perioder;
  const trekk = t.type === 'SJØ' ? Math.floor(raatt) : kr(raatt);
  return Math.min(trekk, trekkgrunnlag);
}
