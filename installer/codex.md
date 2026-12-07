# Installer i OpenAI Codex

Offisiell dokumentasjon: [Agent Skills i Codex](https://developers.openai.com/codex/skills).

Gjelder Codex CLI, Codex i VS Code og Codex-appen. Krever Node 18 eller nyere på maskinen.

```bash
git clone https://github.com/dnomade/skattekort-skill ~/.agents/skills/skattekort
```

For ett prosjekt i stedet for alle: klon til `.agents/skills/skattekort` i prosjektmappen. På Windows er brukermappen `%USERPROFILE%\.agents\skills\`.

## Sjekk at den virker

Start Codex på nytt og skriv `/skills`, eller `$` for å bla i skills. «skattekort» skal stå i lista. I ChatGPT-appen ligger de under Skills i sidepanelet. Codex ber kanskje om lov til å kjøre `node` første gang.

## Oppdater

```bash
git -C ~/.agents/skills/skattekort pull
```
