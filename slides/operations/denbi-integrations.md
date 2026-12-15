# Connected to other de.NBI systems

```mermaid {scale: 0.9}
flowchart LR
  R[Service Registration Platform] -->|service data, daily| S[(Scorpion)]
  O[OSIRIS] -->|publications, weekly| S
```

- Providers maintain service data and publications in one place
- Both imports are off until an administrator stores their keys

<!--
The Service Registration Platform (SRP) owns the data of a service, Scorpion its KPIs.
Before the first sync, an administrator matches the SRP's records with the services in Scorpion.
OSIRIS adds publications that have a DOI. It never removes a publication that a person added.
Only the full and denbi images have these modules.
Source: https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/CHANGELOG.md, 0.21.0 and 0.22.0
-->
