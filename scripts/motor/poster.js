// Feltene på skattekortet, omtrent som på «Endre skattekort» hos Skatteetaten.
// Brukeren fyller inn det som står der i dag, og hendelsene endrer feltene.
// Her gjøres beløpene om til grunnlaget for skatteberegningen, med grensene for året.
                                          
                                           
import { belop, kr, pst } from './skatt.js';

                      
               
                  
                         
                                                            
                 
                                                                                   
                       
                        
                                                                       
                       
                                                                                        
                            
                            
                      
                
                      
                
                       
                        
  

export const TOMME_POSTER         = {
  lonn: 0, pensjon: 0, renteinntekter: 0, utleie: 0, aksjegevinst: 0, renteutgifter: 0,
  reisefradrag: 0, barnepassUtgifter: 0, antallBarnUnder12: 0, fagforening: 0, gaver: 0,
  bsuInnskudd: 0, alder: 40, andreFradrag: 0, tiltakssonen: false,
};

/** Navn på feltene slik brukeren ser dem, i den rekkefølgen de vises. */
export const FELTNAVN                                        = {
  lonn: 'Lønn og andre ytelser',
  pensjon: 'Pensjon',
  renteinntekter: 'Renteinntekter',
  utleie: 'Inntekt fra utleie',
  aksjegevinst: 'Gevinst eller tap på aksjer og fond',
  renteutgifter: 'Renteutgifter',
  reisefradrag: 'Reisefradrag',
  barnepassUtgifter: 'Utgifter til barnepass (foreldrefradrag)',
  fagforening: 'Fagforeningskontingent',
  gaver: 'Gaver til frivillige organisasjoner',
  bsuInnskudd: 'Innskudd på BSU',
  andreFradrag: 'Andre fradrag',
};

                                                        

export function foreldrefradragMaks(r        , antallBarn        )         {
  if (antallBarn <= 0) return 0;
  return r.hent('foreldrefradrag.ettBarn') + (antallBarn - 1) * r.hent('foreldrefradrag.perEkstraBarn');
}

export function reisefradrag(r        , kmTurRetur        , dager        )         {
  const brutto = kr(kmTurRetur * dager * r.hent('reisefradrag.kmSats'));
  return Math.max(0, Math.min(brutto, r.hent('reisefradrag.maks')) - r.hent('reisefradrag.bunnbelop'));
}

/** Gjør feltene om til grunnlag for skatteberegningen, med årets grenser. */
export function tilGrunnlag(r        , p        )                                               {
  const merknader            = [];

  const foreldreMaks = foreldrefradragMaks(r, p.antallBarnUnder12);
  const foreldrefradrag = Math.min(p.barnepassUtgifter, foreldreMaks);
  if (p.barnepassUtgifter > foreldreMaks) {
    merknader.push({ tekst: `Foreldrefradraget er begrenset til ${belop(foreldreMaks)} kr for ${p.antallBarnUnder12} barn under 12 år.`, regel: 'foreldrefradrag.ettBarn' });
  }

  const fagforening = Math.min(p.fagforening, r.hent('fagforeningskontingent.maks'));
  if (p.fagforening > fagforening) merknader.push({ tekst: `Fradrag for fagforeningskontingent er maks ${belop(fagforening)} kr.`, regel: 'fagforeningskontingent.maks' });

  const gaver = p.gaver < r.hent('gaver.minst') ? 0 : Math.min(p.gaver, r.hent('gaver.maks'));
  if (p.gaver > 0 && gaver !== p.gaver) merknader.push({ tekst: `Gaver gir fradrag fra ${belop(r.hent('gaver.minst'))} til ${belop(r.hent('gaver.maks'))} kr.`, regel: 'gaver.maks' });

  const bsuGrunnlag = p.alder <= r.hent('bsu.maksAlder') ? Math.min(p.bsuInnskudd, r.hent('bsu.maksInnskudd')) : 0;
  if (p.bsuInnskudd > 0 && p.alder > r.hent('bsu.maksAlder')) merknader.push({ tekst: `BSU gir skattefradrag til og med året du fyller ${r.hent('bsu.maksAlder')}.`, regel: 'bsu.maksAlder' });
  else if (p.bsuInnskudd > bsuGrunnlag) merknader.push({ tekst: `BSU gir fradrag for inntil ${belop(r.hent('bsu.maksInnskudd'))} kr i året.`, regel: 'bsu.maksInnskudd' });

  const aksjer = kr(p.aksjegevinst * r.hent('aksjer.oppjustering'));
  const kapitalinntekt = p.renteinntekter + p.utleie + aksjer;
  const fradrag = p.renteutgifter + p.reisefradrag + foreldrefradrag + fagforening + gaver + p.andreFradrag;

  return {
    grunnlag: {
      lonn: p.lonn,
      pensjon: p.pensjon,
      kapitalinntekt,
      fradrag,
      skattefradrag: kr(pst(bsuGrunnlag, r.hent('bsu.sats'))),
      tiltakssonen: p.tiltakssonen,
    },
    merknader,
  };
}
