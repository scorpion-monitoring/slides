# A shared vocabulary: RIMO

Scorpion's indicators follow the **Research Infrastructure Metrics Ontology**.

| Scorpion | RIMO |
|---|---|
| Indicator | `rimo:KPI` |
| Mandatory indicator | `rimo:mandatoryFor` |
| Recommended indicator | `rimo:recommendedFor` |

- Indicators mean the same across infrastructures
- Every instance publishes them as RDF (Turtle and JSON-LD)

<!--
RIMO came out of the METRICS team at BioHackathon Europe 2025. Scorpion uses version 0.2.0.
A KPI set can name one of RIMO's 16 service categories.
The public RDF is at /catalog/kpi/rimo.ttl and /catalog/kpi/rimo.jsonld of an instance.
Source: https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/docs/adr/0040-indicators-follow-rimo.md (checked for v0.22.0)
-->
