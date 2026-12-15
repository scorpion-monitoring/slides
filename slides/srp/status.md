# Only approved data reaches Scorpion

| **Status in the SRP** | **What the sync does** |
|---|---|
| Draft, submitted, under review | Nothing; Scorpion keeps what it has |
| Approved | Creates or updates the service |
| Rejected | Keeps the service and reports it |
| Deprecated | Marks the service as terminated; its KPI values stay |

Editing an approved service sends it back to review. The change appears in Scorpion **after the next approval**.

<!--
The sync never deletes a service.
While a change is under review, the service stays in Scorpion with its old data, and you can go on submitting KPI values.
A new service is created only if its host institute is mapped to a provider, and if administrators have turned on "Create new services" or decided that the record is new.
The SRP has a list of fields that can change without a new review.
These are the defaults; administrators can change what each status does.
Source: https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/docs/srp-sync-spec.md, sections 2 and 3 (checked for v0.22.0)
-->
