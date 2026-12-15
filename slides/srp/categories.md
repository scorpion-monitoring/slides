# SRP categories give the KPI set

```mermaid {scale: 0.85}
flowchart LR
  A[First category] -->|KPI set| S[Your service]
  B[Other categories] -->|extra indicators, optional| S
```

- The **first** category decides what is mandatory
- Indicators of **further** categories are added as optional extras
- If the categories change, the provider's members get a notification
- Past months keep the KPI set they had

<!--
"First" means the category with the lowest id in the SRP, not the one that was ticked first.
Extras that a provider added in Scorpion by hand stay.
The category Toolbox normally gives no KPI set: de.NBI has no consistent model for toolboxes yet. Ask an administrator how this instance handles it.
A service without a mapped category keeps the KPI set it has.
A later release will treat several categories differently (ADR-0063, in development). Check this slide then.
Source: https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/docs/srp-sync-spec.md, section 5.1, and https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/modules/denbi-srp/README.md (checked for v0.22.0)
-->
