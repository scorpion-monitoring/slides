# SRP categories give the KPI sets

```mermaid {scale: 0.8}
flowchart LR
  A[First category] -->|main KPI set| S[Your service]
  B[Other categories] -->|additional KPI sets| S
```

- You report the indicators of **all** your categories, each one once
- If the sets differ, the **strongest** necessity counts
- The **main** KPI set gives the headline KPI for the impact assessment
- Scorpion only proposes the main set: a manager of the provider **confirms** or changes it

<!--
Example: a service is a Database and a Web Application. Unique Users is recommended for a Database and mandatory for a Web Application, so it is mandatory for this service.
Needs Scorpion 0.23.0. Before, only one category gave its KPI set and the indicators of the others were optional. After the upgrade, some indicators can therefore become recommended or mandatory; the members of the provider get a notification.
"First" means the first category that the SRP lists and that has a KPI set in Scorpion. The SRP does not say which category is the main one. The sync keeps the main set as long as one of the service's categories gives it.
Administrators can confirm the main set too. Confirming it does not change what the service reports.
Extra indicators that a provider added in Scorpion by hand stay. A KPI set added by hand does not: the sync removes it.
An administrator maps each category to a KPI set. A category without a mapping, for example Toolbox if it is left out, gives none. A service without any mapped category keeps the KPI sets it has.
Source: https://github.com/scorpion-monitoring/scorpion/blob/v0.23.0/modules/denbi-srp/README.md and https://github.com/scorpion-monitoring/scorpion/blob/v0.23.0/docs/adr/0063-several-kpi-sets-per-service-with-a-main-set.md (checked for v0.23.0)
-->
