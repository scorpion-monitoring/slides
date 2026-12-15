# From monthly values to one yearly figure

```mermaid {scale: 0.8}
flowchart LR
  S[Service] --> K[Main KPI set] --> H[Headline KPI] --> Y[Yearly figure]
  V[Monthly values] --> Y
```

- Each KPI set names one **headline KPI** and how to combine its months: sum, average, minimum or maximum
- Services with the same main KPI set are measured in the same way
- Figures are calculated when the page is opened, so they are always current

<!--
Administrators set the headline for each KPI set. Agree on it with them before the first reporting year.
A service can have additional KPI sets; they do not change its headline. If nobody has confirmed the main set yet, the impact table says so.
Every year is read with today's headline: changing it changes the figures of past years too.
Source: https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/modules/kpi-impact/README.md and https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/modules/kpi-framework/README.md (checked for v0.22.0); the main KPI set: https://github.com/scorpion-monitoring/scorpion/blob/v0.23.0/docs/adr/0063-several-kpi-sets-per-service-with-a-main-set.md (checked for v0.23.0)
-->
