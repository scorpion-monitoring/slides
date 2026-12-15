# One image for each kind of instance

| Image | Contains |
|---|---|
| `full` | Every released module |
| `denbi` | The same modules, for de.NBI |
| `nfdi` | Registry, KPIs and public API, without publications and de.NBI integrations |
| `core-only` | Accounts, roles, settings and audit log, without registry and KPIs |

The modules are fixed when the image is built. Settings can switch features off, not add them.

<!--
Images are at ghcr.io/scorpion-monitoring/scorpion, with tags such as 0.22.0-nfdi.
The About page of an instance names its image, version and modules.
The knowledge base still describes v0.20.0, where denbi had no publications module.
Source: https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/profiles/ (checked for v0.22.0)
-->
