# Installer i Claude

Offisiell dokumentasjon: [Use skills in Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude) (claude.ai og appen) og [Skills i Claude Code](https://code.claude.com/docs/en/skills).

## Claude.ai, Claude-appen og Claude Desktop

1. Last ned `skattekort.zip` fra siste [release](https://github.com/dnomade/skattekort-skill/releases/latest).
2. Slå på kodekjøring under Settings, Capabilities. Skillen trenger det for å regne.
3. Gå til Customize, Skills, trykk «+», så «Create skill» og «Upload a skill», og velg zip-filen.
4. Slå skillen på i lista.

## Claude Code

```bash
git clone https://github.com/dnomade/skattekort-skill ~/.claude/skills/skattekort
```

For ett prosjekt i stedet for alle: klon til `.claude/skills/skattekort` i prosjektmappen.

## Sjekk at den virker

Skriv `/skills` i Claude Code, eller spør «Hva bør jeg endre på skattekortet når jeg får ny jobb?». Claude skal kjøre `scripts/skattekort.mjs status` før den sier noe om tall.

## Oppdater

Claude Code: `git -C ~/.claude/skills/skattekort pull`. Claude.ai: last opp den nye zip-filen og erstatt den gamle.
