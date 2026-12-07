// Finner tabellen som gir et forskuddstrekk nærmest den beregnede skatten for året.
                                          
import { beregnSkatt,                                     } from './skatt.js';
import { tabelltrekk,                                  } from './trekk.js';

                             
                 
                       
                                                                                    
                    
                                                     
                     
  

                       
                         
                          
                                                                    
                                
  

/**
 * Forutsetter fast månedslønn fra en arbeidsgiver gjennom hele året, der lønn i grunnlaget
 * er årslønn inkludert feriepenger og maanedslonn er vanlig månedslønn.
 * Velger tabellen med minst restskatt, og blant dem den med minst penger tilbake.
 */
export function foreslaaTabell(
  r        ,
  k                ,
  tabeller                        ,
  grunnlag          ,
  maanedslonn        ,
)          {
  const skatt = beregnSkatt(r, grunnlag);
  const kandidater                  = Object.entries(tabeller)
    .filter(([, t]) => t.type === 'VANLIG')
    .map(([nr, t]) => {
      const maanedstrekk = tabelltrekk(r, k, t, maanedslonn);
      const aarstrekk = Math.round(maanedstrekk * 10.5);
      return { tabell: nr, maanedstrekk, aarstrekk, differanse: aarstrekk - skatt.sum };
    })
    .sort((a, b) => a.aarstrekk - b.aarstrekk);

  const utenRestskatt = kandidater.filter((k) => k.differanse >= 0);
  const anbefalt = utenRestskatt[0] ?? kandidater[kandidater.length - 1];
  const i = kandidater.indexOf(anbefalt);
  return { skatt, anbefalt, alternativer: kandidater.slice(Math.max(0, i - 1), i + 2).filter((k) => k !== anbefalt) };
}
