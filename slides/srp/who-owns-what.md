# The SRP owns the service, Scorpion its KPIs

| **Change it in the SRP** | **Change it in Scorpion** |
|---|---|
| Name, description, logo | Monthly KPI values |
| Website, links, contact address | Extra indicators |
| Licence | Which KPI set is the main one |
| Host institute and service centre | Members of your provider |
| Categories, which give the KPI sets | |

Do not edit SRP data in Scorpion: the sync overwrites it.

<!--
The fields are not locked in Scorpion, so people can still edit them by mistake. Such an edit stays until the record changes in the SRP; then the SRP's data replaces it.
The host institute becomes the provider in Scorpion, the service centre becomes the consortium.
Scorpion stores one licence. If the SRP has several, it takes the first and reports the service.
Do not add a KPI set in Scorpion by hand: the sync removes it. Add a single indicator, or change the categories in the SRP.
Personal data of submitters and principal investigators is not imported.
Source: https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/docs/srp-sync-spec.md, section 5, and https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/modules/denbi-srp/README.md, "The sync" (checked for v0.22.0); the KPI sets: https://github.com/scorpion-monitoring/scorpion/blob/v0.23.0/CHANGELOG.md, 0.23.0
-->
