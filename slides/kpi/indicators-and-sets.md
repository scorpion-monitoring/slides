# Indicators and KPI sets

- An **indicator** says what is measured: name, type of value, unit
- A **KPI set** says which indicators a kind of service reports, and how necessary each one is
- A service has one **main** KPI set and can have additional ones

| **Necessity** | **Example** |
|---|---|
| Mandatory | Downloads |
| Recommended | Uptime |
| Optional | Notes |

<!--
Administrators define indicators and sets. The managers of a provider choose the set for each of their services and can add extra indicators.
If several sets contain an indicator, the service reports it once, with the strongest necessity. The main set gives the headline KPI. Several sets need Scorpion 0.23.0.
The examples are sample data; every instance defines its own.
Source: https://scorpion-monitoring.github.io/knowledgebase/modules/kpi-framework/ and https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/docs/adr/0040-indicators-follow-rimo.md (checked for v0.22.0); several sets: https://github.com/scorpion-monitoring/scorpion/blob/v0.23.0/docs/adr/0063-several-kpi-sets-per-service-with-a-main-set.md (checked for v0.23.0)
-->
