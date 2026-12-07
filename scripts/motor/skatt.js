// Beregner skatt for et inntektsår for en person, ut fra reglene for året.
// Forenklinger: ingen skattebegrensning ved lav inntekt, ingen ektefelleregler,
// kommunal skattøre er maksimumssatsen (alle kommuner bruker den).
                                          

                        
                                                                                 
                
                                                     
                   
                                                                                                            
                   
                                                                                                  
                          
                                                      
                         
                                                                 
                         
  

                               
                        
                        
                            
                                    
                                 
                     
                       
                        
              
  

export const kr = Math.round;
/** Beløp med mellomrom som tusenskille, slik det skrives på norsk: 25 000. */
export const belop = (n        ) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
/** Prosent av et beløp, regnet i samme rekkefølge som Skatteetatens trekkrutine (beløp * prosent / 100). */
export const pst = (belop        , prosent        ) => (belop * prosent) / 100;
/** Summerer prosentsatser uten flyttallsstøy (11,35 + 2,40 = 13,75). */
export const sumPst = (...p          ) => Math.round(p.reduce((a, b) => a + b, 0) * 1e6) / 1e6;

export function minstefradrag(r        , lonn        , pensjon        )         {
  const iLonn = Math.min(kr(pst(lonn, r.hent('minstefradrag.lonn.sats'))), r.hent('minstefradrag.lonn.maks'));
  const iPensjon = Math.min(kr(pst(pensjon, r.hent('minstefradrag.pensjon.sats'))), r.hent('minstefradrag.pensjon.maks'));
  // Summen kan ikke overstige grensen for lønn (skatteloven § 6-32 første ledd bokstav d).
  return Math.min(iLonn + iPensjon, r.hent('minstefradrag.lonn.maks'));
}

export function trinnskatt(r        , personinntekt        )         {
  let skatt = 0;
  r.trinnskatt.forEach((trinn, i) => {
    const tak = r.trinnskatt[i + 1]?.grense ?? Infinity;
    if (personinntekt > trinn.grense) skatt += pst(Math.min(personinntekt, tak) - trinn.grense, trinn.sats);
  });
  return kr(skatt);
}

/** Trygdeavgift med opptrapping: aldri mer enn en andel av inntekten over nedre grense (ftrl. § 23-3). */
export function trygdeavgift(r        , lonn        , pensjon        )         {
  const personinntekt = lonn + pensjon;
  const nedre = r.hent('trygdeavgift.nedreGrense');
  if (personinntekt <= nedre) return 0;
  const ordinaer = pst(lonn, r.hent('trygdeavgift.lonn')) + pst(pensjon, r.hent('trygdeavgift.pensjon'));
  const tak = pst(personinntekt - nedre, r.hent('trygdeavgift.opptrapping'));
  return kr(Math.min(ordinaer, tak));
}

/** Skattøre (kommune + fylke), i prosent. */
export function skattore(r        )         {
  return sumPst(r.hent('alminneligInntekt.kommune.maks'), r.hent('alminneligInntekt.fylke.maks'));
}

/** Fellesskatt til staten, i prosent. */
export function fellesskatt(r        , tiltakssonen = false)         {
  return r.hent(tiltakssonen ? 'alminneligInntekt.fellesskatt.tiltakssonen' : 'alminneligInntekt.fellesskatt');
}

export function beregnSkatt(r        , g          )                  {
  const lonn = g.lonn ?? 0;
  const pensjon = g.pensjon ?? 0;
  const personinntekt = lonn + pensjon;
  const mf = minstefradrag(r, lonn, pensjon);
  const alminneligInntekt = personinntekt - mf + (g.kapitalinntekt ?? 0) - (g.fradrag ?? 0);
  const grunnlag = Math.max(0, alminneligInntekt - r.hent('personfradrag'));
  const skattAlminneligInntekt = kr(pst(grunnlag, skattore(r))) + kr(pst(grunnlag, fellesskatt(r, g.tiltakssonen)));
  const ts = trinnskatt(r, personinntekt);
  const ta = trygdeavgift(r, lonn, pensjon);
  const brutto = skattAlminneligInntekt + ts + ta;
  // Skattefradrag kan ikke overstige inntektsskatt og trygdeavgift.
  const sf = Math.min(g.skattefradrag ?? 0, brutto);
  return {
    personinntekt,
    minstefradrag: mf,
    alminneligInntekt,
    grunnlagAlminneligInntekt: grunnlag,
    skattAlminneligInntekt,
    trinnskatt: ts,
    trygdeavgift: ta,
    skattefradrag: sf,
    sum: brutto - sf,
  };
}
