# Type Alias: BroErrorCode

> **BroErrorCode** = `"render-failed"` \| `"island-details-missing"` \| `"inline-editing-missing"`

Stable codes of the bro-error event: render-failed when a write of the table throws, island-details-missing when
a table with rowDetailsIsland renders without the Island Details module, inline-editing-missing when a table with an
editor of a column or with rowAdd renders without the Inline Editing module of its skin; the table shows the fail state
in these cases. A method of the editing without the module sends inline-editing-missing too, and changes nothing.
