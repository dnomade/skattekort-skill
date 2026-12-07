# Installer i Gemini CLI

Offisiell dokumentasjon: [Managing Agent Skills](https://geminicli.com/docs/cli/using-agent-skills/).

Krever Node 18 eller nyere på maskinen (Gemini CLI krever det uansett).

```bash
gemini skills install https://github.com/dnomade/skattekort-skill
```

Legg til `--scope workspace` for å installere bare i prosjektet du står i. Du kan også klone repoet til `~/.gemini/skills/skattekort` selv. Gemini CLI leser også `~/.agents/skills/`.

## Sjekk at den virker

Skriv `/skills list` i Gemini CLI. «skattekort» skal stå i lista.

## Oppdater

Kjør installasjonskommandoen på nytt, eller `git pull` i mappen hvis du klonet selv.
