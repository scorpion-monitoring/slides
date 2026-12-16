# Shared slides plan

Status: 2026-12-15. The slides below are first drafts, to be adapted and fine-tuned. This plan covers the shared slides in `slides/`. The deck `consortium-onboarding` uses some of them.

Facts were checked against Scorpion `v0.22.0`, or against the knowledge base (`v0.20.0`) where the speaker notes say so. Each slide's notes name its source. What the slides say about several KPI sets per service needs `v0.23.0`.

## Slides

"Shot" means a screenshot, in a light and a dark version in `slides/screenshots/`.

| Topic | File in `slides/` | Message |
|---|---|---|
| Service registry | `registry/membership.md` | How to join a provider (shot) |
| | `registry/register-service.md` | A wizard guides you through registering a service (shot) |
| | `registry/provider-checklist.md` | What a provider does once and every month |
| | `registry/role-model.md` | Roles and what they may do |
| | `registry/catalogue.md` | Find services by search and filters (shot) |
| KPI submission | `kpi/indicators-and-sets.md` | A KPI set says what a service reports |
| | `kpi/rimo.md` | Indicators follow a shared vocabulary |
| | `kpi/submit-form.md` | Submit with the form (shot) |
| | `kpi/submit-file.md` | Submit a CSV or XLSX file (shot) |
| | `kpi/submit-api.md` | Submit from a script |
| | `kpi/reminder.md` | Missing values trigger a reminder |
| Analytics and reporting | `analytics/dashboard.md` | See how a service develops (shot) |
| | `analytics/reading-the-numbers.md` | What change, average and volatility mean |
| | `analytics/export.md` | Take the numbers with you |
| | `analytics/impact.md` | The figures of one consortium (shot) |
| | `analytics/impact-table.md` | The yearly table (shot); alternative to `impact-example.md` |
| | `analytics/impact-headline.md` | From monthly values to one yearly figure |
| | `analytics/impact-example.md` | An example table with invented figures |
| | `analytics/impact-gaps.md` | What makes a service count |
| Operations | `operations/profiles.md` | Choose an image |
| | `operations/install.md` | What an instance needs, and the steps |
| | `operations/sign-in-and-roles.md` | Sign-in methods and roles |
| | `operations/run-and-upgrade.md` | Monitoring and upgrades |
| | `operations/denbi-integrations.md` | SRP sync and OSIRIS import |
| SRP sync (de.NBI) | `srp/overview.md` | Register in the SRP, report in Scorpion |
| | `srp/provider-checklist.md` | What a de.NBI provider does; replaces `registry/provider-checklist.md` |
| | `srp/who-owns-what.md` | Which data to change where |
| | `srp/status.md` | Only approved data reaches Scorpion |
| | `srp/categories.md` | SRP categories give the KPI sets |
| | `srp/set-up.md` | Set up the sync (administrators) |
| | `srp/matching.md` | Match records and services (administrators) |
| | `srp/run-reports.md` | What a run reports, and who fixes it (administrators) |
| Architecture and API | `architecture/overview.md` | One server, one database |
| | `architecture/modules.md` | Built from modules |
| | `architecture/public-api.md` | The public API |
| | `architecture/write-a-module.md` | Extend Scorpion with a module |

## Left to do

- Fine-tune wording and emphasis.

The screenshots show Scorpion `v0.22.0` with its demo data (`scorpion seed --demo`), extended by a second KPI set, headline KPIs, more months and two accounts.

## Check again when

- The SRP says which category of a service is the main one (planned in ADR-0063): `srp/categories.md`, `srp/who-owns-what.md`, `srp/provider-checklist.md`.
- The knowledge base publishes journeys J09 to J13: the notes can then link to them.
- The final theme arrives: all slides with a screenshot or diagram.
