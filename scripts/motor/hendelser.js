// Hendelser i livet som endrer skattekortet. Hver hendelse har noen få spørsmål og en
// funksjon som endrer feltene. Ingen tall for et bestemt år: grensene hentes fra reglene.
                                          
import { belop, kr } from './skatt.js';
import { reisefradrag,                           } from './poster.js';

                        
             
                
                                                                
                 
                    
  

                                          

                        
             
               
                      
                       
                                                                  
                                                                                                            
  

const MAANED           = { id: 'fraMaaned', tekst: 'Fra hvilken måned?', type: 'maaned', hjelp: '1 er januar, 12 er desember', standard: 1 };
/** Andel av året fra og med måned m (1–12). */
const restAvAaret = (m        ) => (13 - Math.min(12, Math.max(1, m))) / 12;

export const HENDELSER             = [
  {
    id: 'lonnsendring',
    navn: 'Ny jobb eller endret lønn',
    beskrivelse: 'Lønnsøkning, ny jobb, eller at du går ned i lønn.',
    sporsmal: [
      { id: 'nyAarslonn', tekst: 'Ny årslønn', type: 'kr', hjelp: 'Månedslønn ganger 12, før skatt' },
      MAANED,
    ],
    anvend(p, s) {
      const andel = restAvAaret(s.fraMaaned ?? 1);
      const lonn = kr(p.lonn * (1 - andel) + s.nyAarslonn * andel);
      return { poster: { ...p, lonn }, maanedslonn: kr(s.nyAarslonn / 12) };
    },
  },
  {
    id: 'permisjon',
    navn: 'Permisjon uten lønn eller redusert stilling',
    beskrivelse: 'Perioder der du får mindre lønn enn vanlig. Foreldrepenger og sykepenger regnes som lønn og endrer lite.',
    sporsmal: [
      { id: 'maaneder', tekst: 'Hvor mange måneder?', type: 'antall' },
      { id: 'prosentLonn', tekst: 'Hvor mange prosent av vanlig lønn får du i perioden?', type: 'prosent', standard: 0 },
    ],
    anvend(p, s) {
      const tap = (p.lonn / 12) * Math.min(12, s.maaneder) * (1 - (s.prosentLonn ?? 0) / 100);
      return { poster: { ...p, lonn: kr(p.lonn - tap) } };
    },
  },
  {
    id: 'sidejobb',
    navn: 'Sidejobb eller ekstra oppdrag',
    beskrivelse: 'Lønn fra en arbeidsgiver nummer to, honorarer og lignende.',
    sporsmal: [{ id: 'belop', tekst: 'Hvor mye regner du med å tjene ekstra i år?', type: 'kr' }],
    anvend(p, s) {
      return {
        poster: { ...p, lonn: p.lonn + s.belop },
        merknader: [{ tekst: 'Arbeidsgiver nummer to trekker med prosentsatsen på skattekortet, ikke etter tabellen.' }],
      };
    },
  },
  {
    id: 'barn',
    navn: 'Fikk barn eller endrede utgifter til barnepass',
    beskrivelse: 'Barnehage, SFO og dagmamma for barn under 12 år gir foreldrefradrag.',
    sporsmal: [
      { id: 'antallBarn', tekst: 'Hvor mange barn under 12 år har dere?', type: 'antall' },
      { id: 'utgifter', tekst: 'Hva betaler du for barnepass i år?', type: 'kr', hjelp: 'Din del, uten kostpenger' },
    ],
    anvend(p, s) {
      return { poster: { ...p, antallBarnUnder12: s.antallBarn, barnepassUtgifter: s.utgifter } };
    },
  },
  {
    id: 'boliglan',
    navn: 'Nytt boliglån, refinansiering eller endret rente',
    beskrivelse: 'Renteutgifter gir fradrag.',
    sporsmal: [
      { id: 'laan', tekst: 'Hvor stort er lånet i snitt gjennom året?', type: 'kr' },
      { id: 'rente', tekst: 'Effektiv rente', type: 'prosent' },
      MAANED,
    ],
    anvend(p, s, _r) {
      const andel = restAvAaret(s.fraMaaned ?? 1);
      const nyeRenter = (s.laan * s.rente) / 100;
      return { poster: { ...p, renteutgifter: kr(p.renteutgifter * (1 - andel) + nyeRenter * andel) } };
    },
  },
  {
    id: 'pendling',
    navn: 'Lengre arbeidsvei eller pendling',
    beskrivelse: 'Reisefradrag gis for arbeidsreiser over et visst beløp i året.',
    sporsmal: [
      { id: 'kmEnVei', tekst: 'Hvor langt er det til jobben, én vei?', type: 'km' },
      { id: 'dager', tekst: 'Hvor mange dager reiser du dit i år?', type: 'antall', standard: 230 },
    ],
    anvend(p, s, r) {
      const fradrag = reisefradrag(r, s.kmEnVei * 2, s.dager);
      return {
        poster: { ...p, reisefradrag: fradrag },
        merknader: fradrag === 0 ? [{ tekst: `Reisen gir ikke fradrag før den er verdt mer enn ${belop(r.hent('reisefradrag.bunnbelop'))} kr i året.`, regel: 'reisefradrag.bunnbelop' }] : [],
      };
    },
  },
  {
    id: 'utleie',
    navn: 'Leier ut bolig, hytte eller rom',
    beskrivelse: 'Leier du ut mindre enn halvparten av egen bolig, er leien skattefri.',
    sporsmal: [{ id: 'overskudd', tekst: 'Hva sitter du igjen med etter kostnader i år?', type: 'kr' }],
    anvend(p, s) {
      return { poster: { ...p, utleie: s.overskudd } };
    },
  },
  {
    id: 'aksjer',
    navn: 'Solgte aksjer eller fond',
    beskrivelse: 'Gevinst gir skatt og tap gir fradrag. Gjelder ikke salg innenfor aksjesparekonto.',
    sporsmal: [{ id: 'gevinst', tekst: 'Gevinst i kroner (tap som minus)', type: 'kr' }],
    anvend(p, s) {
      return { poster: { ...p, aksjegevinst: s.gevinst } };
    },
  },
  {
    id: 'bsu',
    navn: 'Sparer i BSU',
    beskrivelse: 'Boligsparing for ungdom gir skattefradrag.',
    sporsmal: [
      { id: 'innskudd', tekst: 'Hvor mye setter du inn i år?', type: 'kr' },
      { id: 'alder', tekst: 'Hvor gammel blir du i år?', type: 'alder' },
    ],
    anvend(p, s) {
      return { poster: { ...p, bsuInnskudd: s.innskudd, alder: s.alder } };
    },
  },
  {
    id: 'fagforening',
    navn: 'Meldte deg inn i en fagforening',
    beskrivelse: 'Kontingenten gir fradrag.',
    sporsmal: [{ id: 'kontingent', tekst: 'Hva betaler du i kontingent i år?', type: 'kr' }],
    anvend(p, s) {
      return { poster: { ...p, fagforening: s.kontingent } };
    },
  },
  {
    id: 'gaver',
    navn: 'Gir penger til frivillige organisasjoner',
    beskrivelse: 'Gaver til godkjente organisasjoner gir fradrag.',
    sporsmal: [{ id: 'belop', tekst: 'Hvor mye gir du i år?', type: 'kr' }],
    anvend(p, s) {
      return { poster: { ...p, gaver: s.belop } };
    },
  },
  {
    id: 'sparing',
    navn: 'Mer penger i banken',
    beskrivelse: 'Renteinntekter skattlegges.',
    sporsmal: [{ id: 'renter', tekst: 'Hvor mye regner du med å få i renter i år?', type: 'kr' }],
    anvend(p, s) {
      return { poster: { ...p, renteinntekter: s.renter } };
    },
  },
];

export function finnHendelse(id        )           {
  const h = HENDELSER.find((x) => x.id === id);
  if (!h) throw new Error(`Ukjent hendelse: ${id}`);
  return h;
}
