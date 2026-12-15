# Extend Scorpion with a module

```mermaid {scale: 0.8}
flowchart LR
  U[Pages and widgets] --> R[Routes] --> S[Services] --> D[(Own tables)]
  J[Jobs and events] --> S
```

- All rules live in the services, the only way to change data
- Registries add features to other modules, such as a file format or a widget
- Start with the tutorial [Build your first module](https://scorpion-monitoring.github.io/knowledgebase/developer/module-authoring/build-a-module/)

<!--
The form, a file and the API all store values through the same service method, so the same rules apply to all three.
The tutorial takes about an hour and covers a table, routes, an event, a job and tests.
Source: https://scorpion-monitoring.github.io/knowledgebase/developer/architecture/module-layers/ (checked for v0.20.0)
-->
