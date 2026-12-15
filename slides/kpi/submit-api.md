# Submit from a script

```bash
curl -X POST "https://scorpion.example.org/api/v1/measurements?service=my-service" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '[{ "kpi": "Page views", "value": 12450, "date": "2026-11" }]'
```

- Create the token in your profile, with the permission `kpi.ingestion.v1.write`
- One call sends up to 500 values for one service
- All or nothing: one wrong value, and nothing is stored

<!--
Best for figures that a system already counts. Run it from a monthly job.
Repeating a call is safe: the same month is updated, never duplicated.
You must be an approved member of the service's provider; the token cannot do more than you.
Source: https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/modules/kpi-ingestion/routes-v1.ts (checked for v0.22.0)
-->
