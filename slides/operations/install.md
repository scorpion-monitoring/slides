---
layout: two-cols-header
---

# Set up an instance

::left::

## You need

- Docker with Compose
- PostgreSQL 16
- A key that encrypts stored secrets
- HTTPS and a mail relay (SMTP)

::right::

## Steps

1. Write `compose.yaml` and `.env`
2. Start the containers
3. Create the first administrator
4. Set up mail and sign-in

<!--
PostgreSQL can run in the same Compose file. The database tables are created at the first start.
Keep the secrets key safe together with the database backup: without it, stored secrets cannot be read.
Until the mail relay is set, no mail is sent.
Source: https://scorpion-monitoring.github.io/knowledgebase/admin/operate/install/ and https://scorpion-monitoring.github.io/knowledgebase/admin/operate/deployment/ (checked for v0.20.0)
-->
