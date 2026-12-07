#!/usr/bin/env node
// Beregningsmotoren for skattekortet på kommandolinjen. Krever Node 18 eller nyere, ingen avhengigheter.
//
//   node scripts/skattekort.mjs status              hvilke år som er klare, og hva som mangler for de andre
//   node scripts/skattekort.mjs hendelser           hendelser, spørsmål og feltene på skattekortet
//   node scripts/skattekort.mjs regler [år]         alle satser og grenser med paragraf og sitat
//   node scripts/skattekort.mjs beregn [inn.json]   råd (JSON på stdin hvis fil ikke er oppgitt)
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lagRegler } from './motor/regler.js';
import { HENDELSER } from './motor/hendelser.js';
import { FELTNAVN, TOMME_POSTER } from './motor/poster.js';
import { lagRaad } from './motor/raad.js';

const DATA = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');
const les = (f) => JSON.parse(readFileSync(join(DATA, f), 'utf8'));
const status = les('status.json');
const klare = status.aar.filter((a) => a.klar).map((a) => a.aar);

const ut = (o) => process.stdout.write(JSON.stringify(o, null, 2) + '\n');
const stopp = (o) => {
  ut(o);
  process.exit(2);
};
const aarData = (aar) => {
  if (!klare.includes(aar)) {
    stopp({ feil: `Reglene for ${aar} er ikke klare i denne versjonen av skillen.`, ...status.aar.find((a) => a.aar === aar), klare, bygget: status.bygget, oppdateringer: status.oppdateringer });
  }
  return les(`${aar}.json`);
};

const [kommando, arg] = process.argv.slice(2);

if (kommando === 'status') {
  ut(status);
} else if (kommando === 'hendelser') {
  ut({ felt: FELTNAVN, standard: TOMME_POSTER, hendelser: HENDELSER.map(({ id, navn, beskrivelse, sporsmal }) => ({ id, navn, beskrivelse, sporsmal })) });
} else if (kommando === 'regler') {
  const aar = Number(arg ?? klare.at(-1));
  const { regler } = aarData(aar);
  ut({
    aar,
    status: regler.status,
    forelopig: regler.forelopig,
    dokumenter: regler.dokumenter,
    anslag: regler.anslag,
    verdier: Object.entries(regler.verdier).map(([id, v]) => ({ id, ...v })),
  });
} else if (kommando === 'beregn') {
  const inn = JSON.parse(readFileSync(arg ?? 0, 'utf8'));
  const aar = Number(inn.aar ?? klare.at(-1));
  const { regler, trekk } = aarData(aar);
  const r = lagRegler(regler);
  const poster = { ...TOMME_POSTER, ...inn.poster };
  const maanedslonn = inn.maanedslonn ?? Math.round(poster.lonn / 12);
  const raad = lagRaad(r, trekk.parametre, trekk.tabeller, { poster, maanedslonn, tabell: inn.tabell }, inn.hendelser ?? []);
  ut({
    aar,
    status: regler.status,
    ...(regler.forelopig ? { forbehold: regler.forelopig.begrunnelse } : {}),
    anslag: regler.anslag,
    ...raad,
    merknader: raad.merknader.map((m) => (m.regel ? { ...m, kilde: r.kilde(m.regel) } : m)),
  });
} else {
  stopp({ feil: 'Bruk: node scripts/skattekort.mjs status | hendelser | regler [år] | beregn [inn.json]' });
}
