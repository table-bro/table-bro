# Interface: BroUpdate

One change of the table for update(): its state, then its writes, then its events. Each method of the controller
names its part in update() with the tag @phase:
- input: an entry of the controller. The element, an action of a view, an observer or a timer calls it outside
  update(), and it runs the updates;
- state: phase 1. It changes ctx.state only, without the views, the models of ctx.model and the DOM;
- render: phase 2. It writes the regions through the views and changes the models; its reads of the layout, the
  writes that depend on them and its animations go into the frame;
- events: phase 6, the events to the application.

## Methods

### events()?

> `optional` **events**(): `void`

Phase 6: the events to the application, in their order.

#### Returns

`void`

***

### render()?

> `optional` **render**(`frame`): `void`

Phase 2: the writes of the regions. A region queues its reads, the writes that depend on them and its animations in the frame.

#### Parameters

##### frame

[`BroFrame`](BroFrame.md)

#### Returns

`void`

***

### state()?

> `optional` **state**(): `void`

Phase 1: computes the new state and only then sets it. Nothing changes before the last step that may throw,
so an exception leaves the table as it was and reaches the caller.

#### Returns

`void`

## Properties

### keepsMotion?

> `optional` **keepsMotion?**: `boolean`

The writes leave the shown rows in their places, as rows after them: a row that still opens or closes goes on.
