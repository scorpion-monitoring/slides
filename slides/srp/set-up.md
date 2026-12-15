# Set up the SRP sync

1. **Store** the SRP key: `scorpion set-secret denbi.srp.api-key`
2. **Create** the sync's account: `scorpion srp-account`
3. **Look** without changing anything: `scorpion srp-dry-run`
4. **Map** institutes to providers, centres to consortia and categories to KPI sets
5. **Match** the SRP's records with the existing services
6. **Turn on** "Create new services" when no record is waiting

From then on, the sync runs every day.

<!--
Ask the SRP administrators for a read-only admin key. Without the key the job does nothing.
The sync's account has the role Admin; nobody can sign in with it.
The dry run needs no mappings: its report lists the institutes, centres and categories that the SRP uses. Map them under Administration, SRP matching, Mappings.
Set "Stage of a new service" too, or no service can be created.
Do not turn on "Create new services" before the matching is finished: it would create duplicates.
To run a sync at once: scorpion srp-sync.
Source: https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/modules/denbi-srp/README.md (checked for v0.22.0)
-->
