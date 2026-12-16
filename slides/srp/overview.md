# Register once, report monthly

```mermaid {scale: 0.85}
flowchart LR
  P[Service providers] -->|service data| R[Service Registration Platform]
  R -->|daily sync| S[(Scorpion)]
  P -->|KPI values, monthly| S
  S --> D[Dashboards]
  S --> C[Public catalogue]
  S --> I[Impact assessment]
```

- The [Service Registration Platform](https://service-registry.bi.denbi.de) (SRP) is where de.NBI services are registered
- Scorpion copies them from there; nothing goes back to the SRP

<!--
Registering a service in the SRP is mandatory in de.NBI. Before the sync, the same services were kept a second time in Scorpion by hand, and the two drifted apart.
The sync runs every day at 03:00 UTC.
Source: https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/docs/srp-sync-spec.md and https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/docs/adr/0060-denbi-srp-sync.md (checked for v0.22.0)
-->
