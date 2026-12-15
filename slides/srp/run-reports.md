# Every run reports what needs attention

| **Problem** | **The sync** | **Who fixes it** |
|---|---|---|
| Not matched yet | Does nothing | Administrator |
| Unknown institute | Keeps the provider | Administrator |
| Unknown centre | Keeps the consortium | Administrator |
| No mapped category | Keeps the KPI sets | Administrator or SRP |
| Several licences | Uses the first one | SRP coordinators |
| Logo or field refused | Leaves it out | Service provider, in the SRP |

<!--
The reports are under Administration, SRP matching, Runs and reports. They are kept for 90 days by default.
A new service whose institute is unknown is not created, because a service needs a provider.
One bad record never stops the run: the others are still written.
This table shows the most common problems, not all of them.
Source: https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/docs/srp-sync-spec.md, section 6, and https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/modules/denbi-srp/README.md, "The problems" (checked for v0.22.0)
-->
