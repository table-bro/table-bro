# Type Alias: BroTextGroupName

> **BroTextGroupName** = `"cellEditor"` \| keyof `Pick`\<[`BroSkinComponents`](../interfaces/BroSkinComponents.md), `"checkbox"` \| `"filterDrawer"` \| `"paginator"` \| `"progressBar"` \| `"rowContextMenu"` \| `"state"` \| `"toolbarMain"` \| `"toolbarSearch"` \| `"toolbarSelection"`\>

The names of the groups of the texts of a config: the components of a skin whose texts they hold, by their keys in
BroSkinComponents, as paginator for components.paginator. Pick takes only keys of BroSkinComponents, so a component
renamed there fails to compile here. The group cellEditor belongs to the module Inline Editing, whose components are not in the config.

## Since

1.2.0
