# Interface: BroFrame

The last phases of one update of the table (BroController.update), after its state and its writes. The writes queue
here their reads of the layout, the writes that depend on those reads, and their animations. flush() runs every read
first, so the browser lays the table out once, then the dependent writes, then starts the animations.

## Methods

### animate()

> **animate**(`task`): `void`

Phase 5: the start of an animation, after the dependent writes.

#### Parameters

##### task

() => `void`

#### Returns

`void`

***

### flush()

> **flush**(): `void`

Runs the queued reads, then the dependent writes, then starts the animations. A task that queues more tasks, such as
a dependent write that needs a read or an animation that follows another one, starts one more round.

#### Returns

`void`

***

### read()

> **read**(`task`): `void`

Phase 3: a read of the layout after all the writes of phase 2.

#### Parameters

##### task

() => `void`

#### Returns

`void`

***

### write()

> **write**(`task`): `void`

Phase 4: a write that depends on a read of phase 3.

#### Parameters

##### task

() => `void`

#### Returns

`void`

## Properties

### animations

> **animations**: `number` = `0`

How many animations the update started.

***

### reads

> **reads**: `number` = `0`

How many reads the update made.

***

### writes

> **writes**: `number` = `0`

How many dependent writes the update made.
