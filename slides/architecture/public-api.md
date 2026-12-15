# The public API

```bash
curl -H "Authorization: Bearer $TOKEN" \
  https://scorpion.example.org/api/v1/services
```

- **Read** providers, services, indicators and values; **write** values
- **Personal access tokens** with only the permissions you choose
- **Stable**: version 1 only gains routes and fields, it never loses any
- **Documented**: every instance serves its own OpenAPI description

<!--
A token never allows more than its owner may do, and stops when the owner loses the right.
Errors follow RFC 9457 (problem details). Clients should ignore fields they do not know.
The OpenAPI description is at /api/v1/openapi.json.
Source: https://scorpion-monitoring.github.io/knowledgebase/developer/api/how-it-works/ (checked for v0.20.0)
-->
