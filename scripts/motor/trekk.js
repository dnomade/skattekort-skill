// Forskuddstrekk etter trekktabell, regnet på samme måte som Skatteetatens trekkrutine
// (github.com/Skatteetaten/trekktabell), men med satsene fra regler/ÅÅÅÅ.json.
// Det som bare finnes i trekkrutinen (justert minstefradrag i tabellene, standardfradrag,
// sjøfradrag, finnmarksfradrag), leses fra data/trekktabeller/ÅÅÅÅ/konstanter.json.
                                          
import { kr, pst, skattore, fellesskatt, trinnskatt } from './skatt.js';

                                                                                       

                      
                   
                                                                                   
                        
                                        
                            
  

/** Verdier fra trekkrutinens Konstanter-klasse som ikke står i skattevedtaket. */
                              
                                  
                                 
                                 
                           
                             
                       
                            
                        
                      
                          
                                 
  

                
                          
                       
                                  
                               
                    
                            
  

/** Periodene i trekkrutinen. Trekkperioden 10,5 betyr ingen trekk i desember og halvt trekk i juni. */
export const PERIODER                          = {
  maaned: { inntektsperiode: 12.12, trekkperiode: 10.5, inntektsperiodeStandard: 12, trekkperiodeStandard: 10.5, avrunding: 100, maksTrekkgrunnlag: 200000 },
  '14dager': { inntektsperiode: 26.26, trekkperiode: 23, inntektsperiodeStandard: 26, trekkperiodeStandard: 23, avrunding: 50, maksTrekkgrunnlag: 100000 },
  uke: { inntektsperiode: 52.52, trekkperiode: 46, inntektsperiodeStandard: 52, trekkperiodeStandard: 46, avrunding: 20, maksTrekkgrunnlag: 50000 },
};

const erStandard = (t        ) => t.type === 'STANDARDFRADRAG' || t.type === 'SJØ' || t.type === 'FINNMARK';

function minstefradragTrekk(r        , k                , t        , pi        )         {
  const sjo = t.type === 'SJØ';
  const sats = sjo ? r.hent('minstefradrag.lonn.sats') : k.ANV_MINSTE_FRAD_PROSENT;
  const maks = sjo ? r.hent('minstefradrag.lonn.maks') : k.MAX_ANV_MINSTE_FRADRAG;
  const min = sjo ? k.MIN_MINSTE_FRADRAG : k.MIN_ANV_MINSTE_FRADRAG;
  const lonnsfradrag = sjo ? k.LONNSFRADRAG : k.ANV_LONNSFRADRAG;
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
