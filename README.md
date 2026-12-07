# Skattekort: skill for KI-assistenter

En skill som hjelper KI-assistenter som Claude, Codex, Copilot, Cursor og Gemini å veilede deg i hva du bør endre på skattekortet når livet endrer seg: ny jobb, barn, boliglån, pendling, utleie, aksjesalg, BSU og mer. Assistenten stiller spørsmålene ett om gangen, regner med satsene fra Stortingets skattevedtak og Skatteetatens trekkrutine, og forteller hvilke verdier du skal skrive inn under «Endre skattekort» på skatteetaten.no. Hver sats har paragraf og sitat fra lovteksten.

Dette er en veiledning, ikke et vedtak. Skattekortet hos Skatteetaten er det som gjelder.

## Installer

Skillen følger den åpne standarden [Agent Skills](https://agentskills.io) og virker i alle verktøy som leser SKILL.md og kan kjøre Node 18 eller nyere. Alle tall kommer fra `scripts/skattekort.mjs`, så verktøyet må kunne kjøre det. Uten kodekjøring sier skillen fra og gir bare forklaringer og lenker.

| Verktøy | Mappe for alle prosjekter | Veiledning | Verktøyets dokumentasjon |
|---|---|---|---|
| Claude.ai og Claude-appen | Last opp zip fra [release](../../releases/latest) | [installer/claude.md](installer/claude.md) | [support.claude.com](https://support.claude.com/en/articles/12512180-use-skills-in-claude) |
| Claude Code | `~/.claude/skills/skattekort` | [installer/claude.md](installer/claude.md) | [code.claude.com](https://code.claude.com/docs/en/skills) |
| OpenAI Codex | `~/.agents/skills/skattekort` | [installer/codex.md](installer/codex.md) | [developers.openai.com](https://developers.openai.com/codex/skills) |
| GitHub Copilot | `~/.copilot/skills/skattekort` | [installer/copilot.md](installer/copilot.md) | [docs.github.com](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills), [VS Code](https://code.visualstudio.com/docs/agent-customization/agent-skills) |
| Cursor | `~/.cursor/skills/skattekort` | [installer/cursor.md](installer/cursor.md) | [cursor.com](https://cursor.com/docs/skills) |
| Gemini CLI | `gemini skills install` | [installer/gemini.md](installer/gemini.md) | [geminicli.com](https://geminicli.com/docs/cli/using-agent-skills/) |

Kortversjonen for alle unntatt Claude.ai er å klone repoet til mappen i tabellen:

```bash
git clone https://github.com/dnomade/skattekort-skill ~/.agents/skills/skattekort
```

Codex, Copilot, Cursor og Gemini CLI leser alle `~/.agents/skills/`, så en kopi der holder for dem. Stiene er sjekket mot dokumentasjonen i desember 2026. Verktøyene endrer dem innimellom: virker det ikke, se lenken i siste kolonne. Spør så for eksempel «Jeg har fått ny jobb fra mars, hva bør jeg endre på skattekortet?».

## Hvilke år

`data/status.json` viser hvilke inntektsår som er klare. Et år blir klart når Stortingets skattevedtak og vedtaket om trygdeavgift er publisert på Lovdata og Skatteetaten har publisert trekktabellene, normalt i andre halvdel av desember året før. Til da sier skillen fra om at reglene ikke er klare.

## Personvern

Skillen spør aldri om navn, fødselsnummer eller innlogging, og lagrer ingenting. Tallene du oppgir, går til KI-tjenesten du bruker, som i en vanlig samtale.

## Kilde

Bygget automatisk fra et privat utviklingsrepo. Lovtekst fra Lovdata (NLOD 2.0). Trekkparametrene er regnet ut med Skatteetatens trekkrutine ([Skatteetaten/trekktabell](https://github.com/Skatteetaten/trekktabell)).
