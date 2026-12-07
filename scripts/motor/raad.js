// Setter det hele sammen: dagens skattekort + hendelser gir nye verdier per felt,
// ny skatt for året og hvilken tabell som passer.
                                          
import { beregnSkatt,                      } from './skatt.js';
import { tabelltrekk,                                  } from './trekk.js';
import { foreslaaTabell,                    } from './forslag.js';
import { finnHendelse,           } from './hendelser.js';
import { FELTNAVN, tilGrunnlag,                           } from './poster.js';

                                                     

                                                                                        

                    
                       
                             
                              
                                                                                           
                              
                          
                                
                       
  

                            
                 
                          
                      
                                                                    
                  
  

export function lagRaad(
  r        ,
  k                ,
  tabeller                        ,
  start              ,
  valgte         ,
)       {
  let poster = { ...start.poster };
  let maanedslonn = start.maanedslonn;
  const merknader            = [];
  for (const v of valgte) {
    const h = finnHendelse(v.hendelse);
    const svar = { ...Object.fromEntries(h.sporsmal.filter((s) => s.standard !== undefined).map((s) => [s.id, s.standard ])), ...v.svar };
    const ut = h.anvend(poster, svar, r);
    poster = ut.poster;
    if (ut.maanedslonn !== undefined) maanedslonn = ut.maanedslonn;
    merknader.push(...(ut.merknader ?? []));
  }

  const foer = tilGrunnlag(r, start.poster);
  const etter = tilGrunnlag(r, poster);
  merknader.push(...etter.merknader);

  const endringer = (Object.keys(FELTNAVN)                    )
    .filter((f) => start.poster[f] !== poster[f])
    .map((f) => ({ felt: f, navn: FELTNAVN[f] , foer: start.poster[f]          , etter: poster[f]           }));

  const forslag = foreslaaTabell(r, k, tabeller, etter.grunnlag, maanedslonn);

  let utenEndring                           ;
  if (start.tabell && tabeller[start.tabell]) {
    const maanedstrekk = tabelltrekk(r, k, tabeller[start.tabell], maanedslonn);
    const aarstrekk = Math.round(maanedstrekk * 10.5);
    utenEndring = { tabell: start.tabell, maanedstrekk, aarstrekk, differanse: aarstrekk - forslag.skatt.sum };
  }

  return {
    endringer,
    skattFoer: beregnSkatt(r, foer.grunnlag),
    skattEtter: forslag.skatt,
    utenEndring,
    anbefalt: forslag.anbefalt,
    alternativer: forslag.alternativer,
    merknader,
  };
}
