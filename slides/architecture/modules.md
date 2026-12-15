# Built from modules

```mermaid {scale: 0.85}
flowchart LR
  K[KPIs] --> R[Registry]
  R --> C[Core]
  X[Public API] --> C
  P[Publications] --> R
```

- One application, not microservices
- A profile lists the modules; the build includes only those
- A module uses another one only through its public interface

<!--
An arrow means "builds on". Core: accounts, roles, settings, mail, audit log, web shell. Registry: organisations and services. KPIs: framework, submission, analytics, impact.
The diagram groups modules; the exact dependencies are in each module's package.json.
The price of fixing modules at build time is a rebuild to add one. In return, an image contains only what it runs, and nobody can load code into a running instance.
Source: https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/docs/adr/0001-modular-monolith-build-time-composition.md (checked for v0.22.0)
-->
