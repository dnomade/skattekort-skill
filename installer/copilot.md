# Installer i GitHub Copilot

Offisiell dokumentasjon: [Add skills i Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills) og [Agent Skills i VS Code](https://code.visualstudio.com/docs/agent-customization/agent-skills).

Gjelder Copilot i VS Code (agentmodus) og Copilot CLI. Krever Node 18 eller nyere på maskinen.

```bash
git clone https://github.com/dnomade/skattekort-skill ~/.copilot/skills/skattekort
```

Copilot leser også `~/.agents/skills/`, så har du alt lagt skillen der for et annet verktøy, trenger du ikke en kopi til. For ett prosjekt: klon til `.github/skills/skattekort` i prosjektmappen.

## Sjekk at den virker

I VS Code: kjør «Chat: Open Customizations» og velg Skills. «skattekort» skal stå under User. I Copilot CLI: `/skills list` i en økt, eller `copilot skill list` i terminalen. Spør så i agentmodus, og Copilot ber om lov til å kjøre `node scripts/skattekort.mjs status`.

## Oppdater

```bash
git -C ~/.copilot/skills/skattekort pull
```
