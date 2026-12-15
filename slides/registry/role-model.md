# Who may do what

| **Role** | **Applies to** | **May** |
|---|---|---|
| *User* | Whole instance | Read services and KPI values; ask to join a provider |
| *Reviewer* | Whole instance | Publish services; see the impact of consortia |
| *Administrator* | Whole instance | Everything, including accounts, organisations and KPI sets |
| *Member* | One provider | Create and edit its services; submit KPI values |
| *Manager* | One provider | Also approve members and change a service's KPI set |

<!--
Administrators give the first three; the last two come with membership in a provider.
A person can combine these: a typical service owner is a User and a Member of their provider.
Reviewer does not include User, so a reviewer needs both roles. A reviewer cannot edit services or submit values for a provider.
A manager can do everything a member can. Managers can also edit the details of their organisation and delete the values of a month.
Nobody can change their own role or approve their own membership.
An access token never allows more than its owner may do.
These are the defaults: administrators can change the permissions of User and Reviewer.
Source: https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/docs/security/authorization.md (checked for v0.22.0) and https://scorpion-monitoring.github.io/knowledgebase/admin/administer/roles-and-permissions/ (checked for v0.20.0)
-->
