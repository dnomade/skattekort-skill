// Leser regler for et inntektsår. Motoren kjenner bare id-ene i regler/ÅÅÅÅ.json,
// aldri tall, så et nytt år er bare en ny JSON-fil.

                          
                
                                            
                      
                                                                             
  

                        
              
                 
                                     
                                                                            
                                                                
                                      
  

/** sats i prosent (1,7 pst. er 1.7), slik den står i vedtaket. */
                                                     

                      
              
                                                                                          
                           
                      
                                         
  

/** Verdiene motoren trenger. Mangler en av dem i regelfilen, feiler lesingen med en gang. */
export const PAAKREVDE = [
  'personfradrag',
  'alminneligInntekt.kommune.maks',
  'alminneligInntekt.fylke.maks',
  'alminneligInntekt.fellesskatt',
  'alminneligInntekt.fellesskatt.tiltakssonen',
  'trygdeavgift.lonn',
  'trygdeavgift.pensjon',
  'trygdeavgift.naering',
  'trygdeavgift.nedreGrense',
  'trygdeavgift.opptrapping',
  'minstefradrag.lonn.sats',
  'minstefradrag.lonn.maks',
  'minstefradrag.pensjon.sats',
  'minstefradrag.pensjon.maks',
]         ;

export function lagRegler(fil          )         {
  const mangler = PAAKREVDE.filter((id) => !(id in fil.verdier));
  if (mangler.length) throw new Error(`Regler for ${fil.aar} mangler: ${mangler.join(', ')}`);

  const hent = (id        )         => {
    const v = fil.verdier[id];
    if (!v) throw new Error(`Regelen ${id} finnes ikke for ${fil.aar}`);
    return v.verdi;
  };

  // Trinnskatten kan ha et vilkårlig antall trinn: trinnskatt.trinn1, trinn2, ...
  const trinnskatt          = [];
  for (let n = 1; `trinnskatt.trinn${n}.grense` in fil.verdier; n++) {
    trinnskatt.push({ grense: hent(`trinnskatt.trinn${n}.grense`), sats: hent(`trinnskatt.trinn${n}.sats`) });
  }
  if (!trinnskatt.length) throw new Error(`Regler for ${fil.aar} har ingen trinnskatt`);
  for (let i = 1; i < trinnskatt.length; i++) {
    if (trinnskatt[i].grense <= trinnskatt[i - 1].grense) throw new Error(`Trinnskatt for ${fil.aar}: grensene må øke`);
  }

  return {
    aar: fil.aar,
    hent,
    trinnskatt,
    kilde: (id) => {
      const v = fil.verdier[id];
      if (!v) throw new Error(`Regelen ${id} finnes ikke for ${fil.aar}`);
      return v.kilde;
    },
  };
}

/** Finnes verdien for året? Brukes for regler som ikke gjelder alle år (f.eks. BSU). */
export function harRegel(fil          , id        )          {
  return id in fil.verdier;
}
