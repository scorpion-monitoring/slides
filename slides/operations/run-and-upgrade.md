---
layout: two-cols-header
---

# Run and upgrade

::left::

## Monitor

- `/healthz`: the process runs
- `/readyz`: it can serve requests
- `/metrics`: for Prometheus, internal port only

::right::

## Upgrade

1. Read the changelog
2. Back up the database and `.env`
3. Change the image tag
4. Pull and start

The database is migrated at the start.

<!--
Read the changelog of every release you skip. Entries for operators say what to do before or after the upgrade.
Migrations only go forward: the way back is the backup.
Source: https://scorpion-monitoring.github.io/knowledgebase/admin/operate/upgrade/ and https://scorpion-monitoring.github.io/knowledgebase/admin/operate/health-and-metrics/ (checked for v0.20.0)
-->
