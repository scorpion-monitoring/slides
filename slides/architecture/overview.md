# One server, one database

```mermaid {scale: 0.8}
flowchart LR
  B[Browser] --> S[Scorpion server]
  P[Scripts and tools] -->|public API| S
  S --> D[(PostgreSQL)]
  S -.-> M[Mail relay]
  S -.-> I[Sign-in provider]
```

- PostgreSQL is the only service an instance must have
- Mail and single sign-on are configured in the settings

<!--
Background jobs run inside the server, or in a separate worker container for larger instances.
The container holds two processes: the web server, which people use, and the API behind it.
Source: https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/docs/architecture.md and https://scorpion-monitoring.github.io/knowledgebase/admin/operate/deployment/ (checked for v0.22.0)
-->
