# Match each record once

| **Decision** | **When** | **Then** |
|---|---|---|
| Same as… | A suggested service is the same | The sync updates it |
| Other service… | It exists under another name | The sync updates it |
| New service | Scorpion does not have it | The sync creates it |
| Ignore | It should not be imported | Nothing happens |

A second list shows the services **without** an SRP record: register them there, or terminate them in Scorpion.

<!--
The page is Administration, SRP matching; only administrators see it.
Scorpion suggests the three services with the most similar names. A person who knows the de.NBI services should decide: a similar name is no proof.
A decision can be changed or undone. A service can be linked to one record only.
The page shows the records of the last run, so run scorpion srp-dry-run first.
Source: https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/modules/denbi-srp/README.md, "The matching" (checked for v0.22.0)
-->
