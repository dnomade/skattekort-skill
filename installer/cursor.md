# Installer i Cursor

Offisiell dokumentasjon: [Agent Skills i Cursor](https://cursor.com/docs/skills).

Krever Node 18 eller nyere på maskinen.

```bash
git clone https://github.com/dnomade/skattekort-skill ~/.cursor/skills/skattekort
```

Cursor leser også `~/.agents/skills/`. For ett prosjekt: klon til `.cursor/skills/skattekort` i prosjektmappen.

## Sjekk at den virker

Start Cursor på nytt, åpne Customize i sidepanelet og velg Skills. Du kan også skrive `/` i Agent-chatten og søke etter «skattekort». Bruk agentmodus når du spør, så Cursor kan kjøre `node`.

## Oppdater

```bash
git -C ~/.cursor/skills/skattekort pull
```
