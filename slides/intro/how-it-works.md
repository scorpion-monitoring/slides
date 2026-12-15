# From figures to reports

```mermaid {scale: 0.9}
flowchart LR
  P[Service providers] -->|register services| S[(Scorpion)]
  P -->|submit KPI values monthly| S
  S --> D[Dashboards]
  S --> C[Public catalogue]
  S --> I[Impact assessment]
  S --> A[REST API]
```

<!--
Providers put data in on the left. Consortia and the public use the results on the right.
-->
