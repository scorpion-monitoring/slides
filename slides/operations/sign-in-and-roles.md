---
layout: two-cols-header
---

# Who gets in, and what they may do

::left::

## Sign-in

- User name and password
- Single sign-on with OpenID Connect
- Both can be offered together

::right::

## Roles

- **User**: read services and KPI values
- **Reviewer**: publish services, see impact
- **Admin**: everything

<!--
Reviewer does not include User, so give a reviewer both roles.
Administrators can change what User and Reviewer may do. They cannot add further roles.
Which services a person may change depends on their memberships, not only on their role.
Nobody can change their own roles, and the last administrator cannot be removed.
Source: https://scorpion-monitoring.github.io/knowledgebase/admin/administer/roles-and-permissions/ and https://scorpion-monitoring.github.io/knowledgebase/admin/administer/sign-in-methods/ (checked for v0.20.0)
-->
