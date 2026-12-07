# Skattekort: Claude-skill

En skill som hjelper Claude å veilede deg i hva du bør endre på skattekortet når livet endrer seg: ny jobb, barn, boliglån, pendling, utleie, aksjesalg, BSU og mer. Claude stiller spørsmålene ett om gangen, regner med satsene fra Stortingets skattevedtak og Skatteetatens trekkrutine, og forteller hvilke verdier du skal skrive inn under «Endre skattekort» på skatteetaten.no. Hver sats har paragraf og sitat fra lovteksten.

Dette er en veiledning, ikke et vedtak. Skattekortet hos Skatteetaten er det som gjelder.

## Installer

**Claude.ai og Claude-appen**: last ned `skattekort.zip` fra siste [release](../../releases/latest) og last den opp under Innstillinger, Funksjoner (Capabilities), Skills. Kodekjøring må være slått på.

**Claude Code**: kopier mappen til `~/.claude/skills/skattekort/`:

```bash
git clone https://github.com/dnomade/skattekort-skill ~/.claude/skills/skattekort
```

Spør så Claude for eksempel «Jeg har fått ny jobb fra mars, hva bør jeg endre på skattekortet?».

## Hvilke år

`data/status.json` viser hvilke inntektsår som er klare. Et år blir klart når Stortingets skattevedtak og vedtaket om trygdeavgift er publisert på Lovdata og Skatteetaten har publisert trekktabellene, normalt i andre halvdel av desember året før. Til da sier skillen fra om at reglene ikke er klare.

## Personvern

Skillen spør aldri om navn, fødselsnummer eller innlogging, og lagrer ingenting. Tallene du oppgir, går til Claude som en vanlig samtale.

## Kilde

Bygget automatisk fra et privat utviklingsrepo. Lovtekst fra Lovdata (NLOD 2.0). Trekkparametrene er regnet ut med Skatteetatens trekkrutine ([Skatteetaten/trekktabell](https://github.com/Skatteetaten/trekktabell)).
