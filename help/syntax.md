# GigaRoute Script (GRS) Help

Current reference entries: **196**. Product source reviewed 2026-11-29. Examples are from product Help and have not been newly compiler-checked for this website update. Callable signatures may contain placeholders.

Beginner guide: https://gigaroute.ai/help/gigasim-guide.html

## GRS Language

### Time duration

**Purpose:** Time represents an elapsed simulation duration, stored as signed integer microseconds.

**Syntax:**

~~~grs
<number> sec | <number> min | <number> hour
~~~

**Example:**

~~~grs
begin model.init event
    set pickupTime = 10 sec
    set cycleTime = 2 hour + 30 min
    set halfTime = cycleTime / 2
    print cycleTime to log
end
~~~

**Notes:** Time is different from Integer/Real. Time + Time and Time - Time yield Time; Time multiplied or divided by a number yields Time; Time / Time yields a ratio. Comparisons require two Time values. Logs render durations in seconds. Unit aliases sec/secs/second(s), min/mins/minute(s), hr/hrs/hour(s), day(s) are accepted. Plain numbers remain Integer/Real. Numeric wait for a Time is supported in model.run and humanoid.run; other Humanoid motion-completion waits are supported where the frontend allows them. Numeric wait in AMR.init or ordinary Vehicle events is rejected.

**Related:** Variable, set, print to log

### Integer / Real / String

**Purpose:** Numeric literals without a decimal are Integer; decimal literals are Real. Quoted text is String.

**Syntax:**

~~~grs
set count = 3
set ratio = 1.5
set name = "OHT_01"
~~~

**Example:**

~~~grs
begin model.init event
    set count = 3
    set ratio = 1.5
    set label = "OHT_01"
    print count, ratio, label to log
end
~~~

**Notes:** Numeric type is inferred from the literal and arithmetic operation; integer division yields Real. Straight or typographic double quotes are accepted for strings. Do not compare a Time duration directly against a plain Number (GRS_SEMA_TIME_NUMBER_COMPARE).

**Related:** Time duration, operators, set

### arrays

**Purpose:** Declares and assigns indexed arrays; 1D/2D arrays can have fixed extents or be dynamic.

**Syntax:**

~~~grs
x()
x(,)
x(5)
x(3,4)
name(index) = value
~~~

**Example:**

~~~grs
begin model.init event
    values(5)
    values(1) = 42
    print values(1) to log
end
~~~

**Notes:** Indices are 1-based; zero/negative indices reject at runtime. An indexed array can be read if it has been declared or written in the same source. Invalid declarations produce GRS_SURFACE_ARRAY_DECL_SYNTAX.

**Related:** set, open for reading

## Getting Started

### GRS file

**Purpose:** Simulation Studio Model Logic source file.

**Syntax:**

~~~grs
*.grs
~~~

**Example:**

~~~grs
begin model.init event
    print "ready" to log
end
~~~

**Notes:** GRS is UTF-8 source compiled against the current frontend allowlist. Implemented: model.init/snap/run, vehicle.init, AMR.init, Humanoid.init, ASRS.init, 12 Vehicle events plus five battery events, 11 ASRS events, Humanoid events, if / else if / else, while / for each, set/inc/dec, attributes, time/numeric/string expressions, print ... to log, create job, send to die, move from buffer, event-count settings, create()/clone(), ASRS_* and supported AMR/Path/Humanoid functions, sim_time(), read-only open/read/eof, and arrays. Other actions are rejected at Compile (GRS_REMOVED_SYNTAX). Unimplemented reserved AutoMod-compatible Vehicle/Load attributes return null on read and reject set/inc/dec with false (one diagnostic per name). An explicit Studio Attribute Owner declaration permits the name on OHT; AMR currently has no declared-owner override.

**Related:** Init events, Vehicle event syntax, if / else, while, print to log

### Init events

**Purpose:** Runs once at simulation time zero to initialize model values.

**Syntax:**

~~~grs
begin model.init event
    ...
end
begin vehicle.init event
    ...
end
begin AMR.init event
    ...
end
begin Humanoid.init event
    ...
end
begin ASRS.init event
    ...
end
~~~

**Example:**

~~~grs
begin model.init event
    set count = 0
    print "model ready" to log
end
~~~

**Notes:** model.init runs once per model. Global Init vehicle.init runs once per OHT Level (vi_Level is available; wait is forbidden); native OHT/AMR vehicle.init remains per vehicle. AMR.init and Humanoid.init keep their existing behavior. ASRS.init is the optional synchronous ASRS/OHT initialization callback (no wait); it runs before normal model.init work.

**Related:** Global Init, ASRS init, set, print to log

### Global Init / default OHT AMR Humanoid

**Purpose:** Create the default OHT, AMR and Humanoid counts directly from one global initialization event.

**Syntax:**

~~~grs
begin model.init event
    vi_OHT = 10
    vi_Humanoid = 3
    vi_AMR = 3
end
~~~

**Example:**

~~~grs
begin model.init event
    vi_OHT = 10
    vi_Humanoid = 3
    vi_AMR = 3
end
begin vehicle.init event
    set i = 0
    while i < vi_OHT
    begin
        inc i by 1
        print "OHT", i, " is initialized" to log
    end
end
begin Humanoid.init event
    set i = 0
    while i < vi_Humanoid
    begin
        inc i by 1
        print "Humanoid", i, " is initialized" to log
    end
end
begin AMR.init event
    set i = 0
    while i < vi_AMR
    begin
        inc i by 1
        print "AMR", i, " is initialized" to log
    end
end
~~~

**Notes:** Mixed OHT/AMR/Humanoid Global Init uses one model.init with three positive integer vi_* counts and typed init events. OHT-only Global Init instead permits vi_OHT > 0 with vi_AMR = 0 and vi_Humanoid = 0, and has exactly one vehicle.init across sources. At Compile the already-placed drawing supplies one OHT rail Level and one AMR floor Level (each with two distinct Stations); scripted Job Source is used with no synthetic traffic. Existing C++ Core creates vi_OHT/vi_AMR vehicles. Three-dimensional default humanoids are created at a floor Station. The typed init events run once at simulation time zero and print to the Studio message log. Other legacy and previously declared auto-bound scripts retain their existing behavior. All five previous helper initializers are NOT required for this opt-in.

**Related:** model.init, vehicle.init, AMR.init, Humanoid.init, print to log

## Events

### Model snap

**Purpose:** Runs after a completed Model session snapshot boundary. The event observes the model at the exact committed simulation time, without creating a UI render timer.

**Syntax:**

~~~grs
begin model.snap event
    ...
end
~~~

**Example:**

~~~grs
begin model.init event
    set snapCount = 0
end
begin model.snap event
    inc snapCount by 1
    print "model snap", snapCount to log
end
~~~

**Notes:** The first event runs at simulation time 0 after Init. When Run Setting enables Snap Length, model.snap runs at each exact Snap Length multiple after all modules advance, including the final Snap. Without a Snap schedule, the legacy behavior remains one event per successful forward model time advancement call. Re-reading the immutable snapshot, pausing, or advancing to the same time does not fire it again. Each module executes its own defined model.snap handler, if present. This is not triggered by Qt paint/repaint and it is not a request to save the project file. 'begin model snap event' is accepted as an alias. Normal GRS restrictions on wait and functions still apply.

**Related:** model.init, Time duration, print to log

### Vehicle event syntax

**Purpose:** Public Vehicle event syntax shared by OHT, AGV and AMR: vehicle. followed by the event name with underscores (pickup, setdown, speed_change, resume_to_drive, start_to_move, arrived_at_station, job_finished, job_selection, job_assigned, decelerate_to_destination, passing_station, destination_change). The old space form (begin Vehicle pickup event) was removed.

**Syntax:**

~~~grs
begin vehicle.<event_name> event
    ...
end
~~~

**Example:**

~~~grs
begin vehicle.job_assigned event
    print "job assigned" to log
end
~~~

**Notes:** The GRS compiler lowers these event declarations to the engine's existing internal callbacks. Existing project event keys still load for compatibility. The event actor Vehicle is available as this Vehicle. The same header works in OHT, AGV and AMR modules; steer change and for each ... in Vehicle are OHT only.

**Related:** Vehicle, Vehicle, OHT, AGV, AMR, GRS Events

### Vehicle pickup

**Purpose:** Arrives at the physical pickup boundary.

**Syntax:**

~~~grs
begin vehicle.pickup event
    ...
end
~~~

**Example:**

~~~grs
begin vehicle.pickup event
    print "Vehicle pickup" to log
end
~~~

**Notes:** The Load is loaded at the existing physical pickup boundary. The engine uses an internal callback key; write the Vehicle event header in new GRS models.

**Related:** Vehicle, print to log

### Vehicle setdown

**Purpose:** Arrives at the physical setdown boundary.

**Syntax:**

~~~grs
begin vehicle.setdown event
    ...
end
~~~

**Example:**

~~~grs
begin vehicle.setdown event
    print "Vehicle setdown" to log
end
~~~

**Notes:** The unloading completion occurs after the configured setdown dwell. The engine uses an internal callback key; write the Vehicle event header in new GRS models.

**Related:** Vehicle, print to log

### Vehicle speed change

**Purpose:** Physical Vehicle speed changes.

**Syntax:**

~~~grs
begin vehicle.speed_change event
    ...
end
~~~

**Example:**

~~~grs
begin vehicle.speed_change event
    print "Vehicle speed change" to log
end
~~~

**Notes:** Uses existing engine speed transitions, not polling. The engine uses an internal callback key; write the Vehicle event header in new GRS models.

**Related:** Vehicle, print to log

### Vehicle resume to drive

**Purpose:** A stopped Vehicle starts driving again.

**Syntax:**

~~~grs
begin vehicle.resume_to_drive event
    ...
end
~~~

**Example:**

~~~grs
begin vehicle.resume_to_drive event
    print "Vehicle resume to drive" to log
end
~~~

**Notes:** Uses a real resume transition. The engine uses an internal callback key; write the Vehicle event header in new GRS models.

**Related:** Vehicle, print to log

### Vehicle start to move

**Purpose:** The Vehicle starts actual travel.

**Syntax:**

~~~grs
begin vehicle.start_to_move event
    ...
end
~~~

**Example:**

~~~grs
begin vehicle.start_to_move event
    print "Vehicle start to move" to log
end
~~~

**Notes:** Ignores the internal near-zero wake probe. The engine uses an internal callback key; write the Vehicle event header in new GRS models.

**Related:** Vehicle, print to log

### Vehicle job finished

**Purpose:** A physical ScheduleJob reaches its completed handoff.

**Syntax:**

~~~grs
begin vehicle.job_finished event
    ...
end
~~~

**Example:**

~~~grs
begin vehicle.job_finished event
    print "Vehicle job finished" to log
end
~~~

**Notes:** Fires after setdown dwell. OHT: actor is the completed ScheduleJob (this Vehicle is its Vehicle). AMR / AGV: actor is the carrying Vehicle. The engine uses an internal callback key; write the Vehicle event header in new GRS models.

**Related:** Vehicle, print to log

### Vehicle job selection

**Purpose:** A live ScheduleJob becomes selected.

**Syntax:**

~~~grs
begin vehicle.job_selection event
    ...
end
~~~

**Example:**

~~~grs
begin vehicle.job_selection event
    print "Vehicle job selection" to log
end
~~~

**Notes:** OHT: actor is the selected ScheduleJob; unchanged selection does not re-fire. AMR / AGV: actor is the Vehicle the Job was assigned to. The engine uses an internal callback key; write the Vehicle event header in new GRS models.

**Related:** Vehicle, print to log

### Vehicle decelerate to destination

**Purpose:** The Vehicle reaches the final prepared travel span.

**Syntax:**

~~~grs
begin vehicle.decelerate_to_destination event
    ...
end
~~~

**Example:**

~~~grs
begin vehicle.decelerate_to_destination event
    print "Vehicle decelerate to destination" to log
end
~~~

**Notes:** Fires on actual movement in the final span. The engine uses an internal callback key; write the Vehicle event header in new GRS models.

**Related:** Vehicle, print to log

### Vehicle arrived at station

**Purpose:** The Vehicle reaches its pickup or setdown Station.

**Syntax:**

~~~grs
begin vehicle.arrived_at_station event
    ...
end
~~~

**Example:**

~~~grs
begin vehicle.arrived_at_station event
    print "Vehicle arrived at station" to log
end
~~~

**Notes:** Fires once at the arrival boundary before the pickup/setdown event. The engine uses an internal callback key; write the Vehicle event header in new GRS models.

**Related:** Vehicle, print to log

### Vehicle job assigned

**Purpose:** An idle OHT begins its next Job or explicit travel.

**Syntax:**

~~~grs
begin vehicle.job_assigned event
    ...
end
~~~

**Example:**

~~~grs
begin vehicle.job_assigned event
    print "Vehicle job assigned" to log
end
~~~

**Notes:** 2026-10-17: fires on Idle-to-travel/Pickup transition; actor is the assigned Vehicle. The engine uses an internal callback key; write the Vehicle event header in new GRS models.

**Related:** Vehicle, print to log

### Vehicle passing station

**Purpose:** The OHT passes a Station on its route.

**Syntax:**

~~~grs
begin vehicle.passing_station event
    ...
end
~~~

**Example:**

~~~grs
begin vehicle.passing_station event
    print "Vehicle passing station" to log
end
~~~

**Notes:** 2026-10-17: fires for each physically crossed Station, excluding departure; no fleet-wide polling. The engine uses an internal callback key; write the Vehicle event header in new GRS models. wait is not allowed inside a passing station event (the vehicle is moving through the Station): compile error GRS_SEMA_WAIT_IN_PASSING_STATION_EVENT.

**Related:** Vehicle, print to log

### Vehicle destination change

**Purpose:** The OHT starts a new travel leg toward its destination.

**Syntax:**

~~~grs
begin vehicle.destination_change event
    ...
end
~~~

**Example:**

~~~grs
begin vehicle.destination_change event
    print "Vehicle destination change" to log
end
~~~

**Notes:** 2026-10-17: fires at travel-leg start (initial travel or post-pickup delivery), up to twice per Job. The engine uses an internal callback key; write the Vehicle event header in new GRS models.

**Related:** Vehicle, print to log

### Vehicle OHT / AGV / AMR differences

**Purpose:** The vehicle.<event_name> header is the only spelling: there are no separate Def_OHT / Def_AGV / Def_AMR headers. It works in OHT, AGV (AMR Core Fixed Path) and AMR modules with the same 12 event names.

**Syntax:**

~~~grs
begin vehicle.<event_name> event
    ...
end
~~~

**Example:**

~~~grs
begin vehicle.passing_station event
    print "passing ", vehicle.passing_station_name to log
end
~~~

**Notes:** Observation is enabled only for events you implement and never changes physics. This Vehicle is the actor Vehicle. passing station radius for AMR / AGV is max(250 mm, body radius); vehicle.passing_station_name reads the station just passed. wait is not allowed inside a passing station event (the vehicle is moving through the Station): compile error GRS_SEMA_WAIT_IN_PASSING_STATION_EVENT. for each ... in Vehicle is OHT only: an AMR / AGV module that uses it is rejected before the run.

**Related:** Vehicle, AMR, AGV, OHT, GRS Events

### AMR / AGV battery low

**Purpose:** Fires at the downward crossing of the low battery threshold.

**Syntax:**

~~~grs
begin vehicle.battery_low event
    ...
end
~~~

**Example:**

~~~grs
begin vehicle.battery_low event
    print "low", vehicle.battery to log
    call amr_charge()
end
~~~

**Notes:** AMR / AGV only. Optional GRS observer; physical charging is controlled by the Core. Charger Stations require AMR_CHARGER or AGV_CHARGER text layers.

**Related:** amr_battery, amr_charge, vehicle.battery

### AMR / AGV battery critical

**Purpose:** Fires at the downward crossing of the critical battery threshold.

**Syntax:**

~~~grs
begin vehicle.battery_critical event
    ...
end
~~~

**Example:**

~~~grs
begin vehicle.battery_critical event
    print "critical" to log
end
~~~

**Notes:** AMR / AGV only. Time is interpolated inside the control step.

**Related:** amr_battery, vehicle.battery

### AMR / AGV battery depleted

**Purpose:** Fires at zero percent when the Vehicle becomes Disabled.

**Syntax:**

~~~grs
begin vehicle.battery_depleted event
    ...
end
~~~

**Example:**

~~~grs
begin vehicle.battery_depleted event
    print "depleted" to log
end
~~~

**Notes:** A Disabled Vehicle cannot be revived with amr_set_battery.

**Related:** amr_set_battery, vehicle.battery

### AMR / AGV charge start

**Purpose:** Fires upon arrival and entry into Charging at a Charger Station.

**Syntax:**

~~~grs
begin vehicle.charge_start event
    ...
end
~~~

**Example:**

~~~grs
begin vehicle.charge_start event
    print "charging started" to log
end
~~~

**Notes:** The DXF Station text layer must be AMR_CHARGER or AGV_CHARGER; name alone does not create a charger.

**Related:** amr_charger_power, amr_charge

### AMR / AGV charge complete

**Purpose:** Fires at the configured charged percentage threshold.

**Syntax:**

~~~grs
begin vehicle.charge_complete event
    ...
end
~~~

**Example:**

~~~grs
begin vehicle.charge_complete event
    print "charged", vehicle.battery to log
end
~~~

**Notes:** AMR / AGV only. The Vehicle returns to the normal dispatch flow.

**Related:** amr_battery, amr_charge

### model.run

**Purpose:** model.run runs once per OHT module at t=0 after all Init and ASRS.init handlers finish. wait for is allowed for simulation-time Job creation; no per-vehicle polling is introduced.

**Syntax:**

~~~grs
begin model.run event
    ...
end
~~~

**Example:**

~~~grs
begin model.init event
    set vi_OHT = 10
    set vi_AMR = 0
    set vi_Humanoid = 0
end
begin vehicle.init event
    vs_From(1) = "OHT_ST_01"
    vs_To(1) = "OHT_ST_02"
    vi_Flows = 1
end
begin model.run event
    vi_Made = 0
    while vi_Made < 6 do begin
        create job from vs_From(1) to vs_To(1)
        inc vi_Made by 1
        wait for 5 sec
    end
    print "made ", vi_Made to log
end
~~~

**Notes:** Setting both vi_AMR = 0 and vi_Humanoid = 0 in model.init makes an OHT-only Global Init: one OHT module is created per OHT rail Level, vi_OHT is the vehicle count of each Level and vi_Level (1, 2, ...) tells the Level to each module. Global Init vehicle.init is once per Level (vi_Level available) and cannot wait; Native OHT/AMR vehicle.init is per vehicle. In OHT-only Global Init, separate per-vehicle vehicle.init declarations are unsupported: exactly one vehicle.init is required across all sources. model.run runs once per OHT module and allows wait; the scheduler wakes it without polling. Declaring model.run in a non-OHT module is rejected with GRS_MODEL_RUN_OWNER. For external From-To use open "C:/GigaRoute/fromto/fromto_L1.txt" for reading save as vf_FromTo (L2 on the second Level).

**Related:** create job, Global Init / default OHT AMR Humanoid, Init events

### Humanoid event syntax

**Purpose:** Humanoid uses the same 12 event names (begin humanoid.pickup event, ...). Job means humanoid_transfer; pickup/setdown fire when humanoid_pick/humanoid_place start.

**Syntax:**

~~~grs
begin humanoid.<event_name> event
    ...
end
~~~

**Example:**

~~~grs
begin humanoid.job_finished event
    print "done ", this Humanoid to log
end
~~~

**Notes:** this Humanoid is humanoid_self(); humanoid_event_place() reads the place just passed (within 400 mm) inside passing station. resume to drive occurs only in live walking. wait is not allowed inside a passing station event (the vehicle is moving through the Station): compile error GRS_SEMA_WAIT_IN_PASSING_STATION_EVENT.

**Related:** Humanoid, GRS Events

### ASRS init

**Purpose:** Initializes the physical ASRS stocker before normal model.init work.

**Syntax:**

~~~grs
begin ASRS.init event
    ...
end
~~~

**Example:**

~~~grs
begin ASRS.init event
    ASRS_Stocker_Initialize()
    print "ASRS ready" to log
end
~~~

**Notes:** Optional callback invoked once per ASRS-enabled OHT module at t=0; do not wait or block in this synchronous event. Configure Shelf and Port Lane state here before requesting outbound.

**Related:** Init events, ASRS Stocker setup

### ASRS crane events

**Purpose:** Observes ten physical Crane phase and lifecycle boundaries.

**Syntax:**

~~~grs
begin asrs.job_assigned event
begin asrs.start_to_move event
begin asrs.arrived_at_position event
begin asrs.pickup event
begin asrs.pickup_complete event
begin asrs.setdown event
begin asrs.setdown_complete event
begin asrs.job_finished event
begin asrs.destination_change event
begin asrs.speed_change event
~~~

**Example:**

~~~grs
begin asrs.job_assigned event
    print "crane assigned" to log
end
~~~

**Notes:** Each listed name is a separate event declaration with its own begin ... event / end block. Idle and waiting are not available as ASRS events. Events reflect actual Core transitions; they do not introduce polling.

**Related:** ASRS init, ASRS/OHT handoff

### ASRS/OHT handoff

**Purpose:** Observes acceptance of OHT Setdown by ASRS.

**Syntax:**

~~~grs
begin asrs.oht_setdown_accepted event
    ...
end
~~~

**Example:**

~~~grs
begin asrs.oht_setdown_accepted event
    print "ASRS accepted" to log
end
~~~

**Notes:** Emitted on physical inbound Lane acceptance, external handoff or successful out-buffer cell storage after OHT Setdown. This is the eleventh supported ASRS event.

**Related:** ASRS crane events, ASRS Port Lanes

## Core Actions

### create job

**Purpose:** Creates one transport Job from a From Station to a To Station. It does not wait for the Job to finish.

**Syntax:**

~~~grs
create job from <From> to <To>
~~~

**Example:**

~~~grs
begin model.run event
    create job from "OHT_ST_01" to "OHT_ST_02"
    create job from vs_From(j) to vs_To(j)
end
~~~

**Notes:** From / To are Station names: quote a literal name ("STK_01"); an unquoted name is read as a variable (for example vs_From(j)). After the Job is created, dispatch is the same as Auto Simulation From-To (route assembly, idle Vehicle assignment, otherwise the pending queue); GRS only decides when Jobs are created. A pair whose route cannot be assembled is skipped and the run continues. A malformed statement is rejected at Compile with GRS_CREATE_JOB_SYNTAX. OHT only.

**Related:** model.run, set, print to log

### send to die

**Purpose:** Removes a Load from the simulation (like AutoMod send to die) and frees its memory.

**Syntax:**

~~~grs
send to die
send <Load> to die
~~~

**Example:**

~~~grs
begin vehicle.job_finished event
    send to die
end
~~~

**Notes:** Without a target, the Load of the current event is used (a Job event uses that Job's Load, a Vehicle event uses the Load it carries). A Load that a Vehicle carries or that is in a physical transfer is rejected with [GRS_SEND_TO_DIE_REJECTED]; not-yet-started Jobs, transport requests, queues and Buffer cells of that Load are cleaned up. Memory is freed at the next Vehicle Idle boundary. Loads made by create() / clone() are freed only by send to die. A malformed statement is rejected at Compile with GRS_SEND_TO_DIE_SYNTAX. OHT only.

**Related:** create job, clone, set

### print to log

**Purpose:** Writes text to the Studio message log.

**Syntax:**

~~~grs
print <value>, <value>, ... to log
~~~

**Example:**

~~~grs
print "vehicle ", vehicle.id, " arrived" to log
~~~

**Notes:** Arguments are rendered in order. print ... to message was removed; use to log.

**Related:** Model Logic log

### set

**Purpose:** Assigns a variable or a writable attribute.

**Syntax:**

~~~grs
set <name> = <value>
<name> = <value>
~~~

**Example:**

~~~grs
set count = 0
set Vehicle.my_counter = 3
~~~

**Notes:** Custom attributes on Vehicle are script-side values and never overwrite physical Vehicle state.

**Related:** inc, dec, attributes

### inc

**Purpose:** Increments a numeric variable or attribute.

**Syntax:**

~~~grs
inc <name> by <amount>
~~~

**Example:**

~~~grs
inc count by 1
~~~

**Notes:** Unwritten numeric values begin at 0.

**Related:** set, dec

### dec

**Purpose:** Decrements a numeric variable or attribute.

**Syntax:**

~~~grs
dec <name> by <amount>
~~~

**Example:**

~~~grs
dec count by 1
~~~

**Notes:** Unwritten numeric values begin at 0.

**Related:** set, inc

### wait for

**Purpose:** Suspends a permitted script process for simulation duration, without wall-clock polling.

**Syntax:**

~~~grs
wait for <Time>
~~~

**Example:**

~~~grs
begin model.run event
    print "before" to log
    wait for 5 sec
    print "after" to log
end
~~~

**Notes:** Numeric Time waits are allowed in model.run and humanoid.run. Specific Humanoid action-completion waits are also supported in the allowed scopes. A numeric wait in AMR.init or regular vehicle.* events is not generally allowed (GRS_REMOVED_SYNTAX); vehicle.passing_station also prohibits waits (GRS_SEMA_WAIT_IN_PASSING_STATION_EVENT).

**Related:** Time duration, model.run

### move from buffer

**Purpose:** Moves a real Load out of a Buffer cell to a Station or another Buffer cell.

**Syntax:**

~~~grs
move from buffer <Buffer> to <Station> [using vehicle <Vehicle>]
move from buffer <A> to buffer <B>
~~~

**Example:**

~~~grs
begin model.run event
    move from buffer BUFFER_A to STK_IN_1
    move from buffer BUFFER_A to buffer BUFFER_B
end
~~~

**Notes:** OHT-only; transfer completion suspends the calling process without polling. An empty/reserved Load is rejected at runtime. Bad spelling is GRS_EASY_MOVE_SYNTAX. The optional using vehicle clause applies to Station transport.

**Related:** model.run, ASRS Port Lanes

### create / clone

**Purpose:** Creates a physical script Load or clones an existing Load as a value expression.

**Syntax:**

~~~grs
set <load> = create("FOUP")
set <copy> = clone(<load>)
~~~

**Example:**

~~~grs
begin ASRS.init event
    ASRS_Stocker_Initialize()
    set foup_1 = create("FOUP")
    set foup_2 = clone(foup_1)
    ASRS_Seed_Shelf_FOUP(foup_1)
end
~~~

**Notes:** These are expression-position calls, not process-fork statements. Created loads require explicit lifecycle handling (e.g. ASRS seeding and send to die when appropriate). OHT/ASRS host support applies.

**Related:** ASRS Shelf inventory, send to die

### Equipment event count

**Purpose:** Limits the number of vehicles whose authored GRS events are dispatched without changing physics.

**Syntax:**

~~~grs
set OHT event count to <N>
set AGV event count to <N>
set AMR event count to <N>
set Humanoid event count to <N>
~~~

**Example:**

~~~grs
begin model.init event
    set OHT event count to 10
    set AMR event count to 2
end
~~~

**Notes:** Declare a nonnegative decimal integer in model.init. Zero disables authored events for the equipment type; omitted means all vehicles. Physical vehicle counts, Jobs and movement remain unchanged. Invalid values produce GRS_EVENT_COUNT_SYNTAX.

**Related:** Init events, Vehicle event syntax

### postfix increment / decrement

**Purpose:** Increments or decrements an existing numeric variable by one.

**Syntax:**

~~~grs
i++
i--
~~~

**Example:**

~~~grs
begin model.init event
    set i = 0
    i++
    i--
    print i to log
end
~~~

**Notes:** Equivalent to set i = i + 1 / set i = i - 1. This is a GRS shorthand.

**Related:** inc, dec, arrays

## Humanoid

### Humanoid walk events (two-file global init)

**Purpose:** Run starts OHT 10, AMR 3 and Humanoid 3 and drives Humanoid 1 and 2 back and forth through physical floor Stations.

**Syntax:**

~~~grs
model_init.grs + humanoid_logic.grs
~~~

**Example:**

~~~grs
begin Humanoid walk resume event
    wait for 0.5 sec
end
begin Humanoid walk start event
    print this humanoid, " walk start now" to log
end
begin Humanoid arrived at station event
    if (current station = humanoid_1)
        dispatch this humanoid to humanoid_2
    else if (current station = humanoid_2)
        dispatch this humanoid to humanoid_1
end
~~~

**Notes:** Opt-in requires two GRS files: model_init.grs with vi_OHT, vi_AMR, vi_Humanoid and vehicle.init, AMR.init, Humanoid.init; and humanoid_logic.grs with walk resume/start/arrived at station events. All three Init callbacks must complete across all modules before any regular t=0 event or initial humanoid walk begins. A waiting/failed Init rejects Run before simulation time advances. In model_init.grs the authored spwan Humanoid(1 or 2) to humanoid_1 or humanoid_2 is accepted as compatibility syntax. These compile to native humanoid_create, humanoid_walk_to, humanoid.arrived and a suspended 0.5-second wait. Each physical arrival triggers the next leg, without every-event polling. Humanoid 3 remains idle until explicitly dispatched; Job flows removed from this project are not auto restored. Existing auto-bound and explicitly declared module behavior is unchanged.

**Related:** Humanoid.init, humanoid.arrived, humanoid_create, humanoid_walk_to, print to log

## Control Flow

### if / else if / else

**Purpose:** Executes conditional branches.

**Syntax:**

~~~grs
if <condition> then begin
    ...
end
else if <condition> then begin
    ...
end
else begin
    ...
end

Two-line: if/else if ... then or else, followed by a standalone begin on the next line.
~~~

**Example:**

~~~grs
begin model.run event
    if vi_Level = 1 then
    begin
        print "first level" to log
    end
    else if vi_Level = 2 then begin
        print "second level" to log
    end
    else
    begin
        print "other level" to log
    end
end
~~~

**Notes:** Both one-line and two-line openers are valid for if ... then, else if ... then and else. The older if (condition) followed by begin is also accepted. A standalone begin belongs to the preceding control statement: the number of closing end statements is unchanged. = is comparison in conditions.

**Related:** comparison operators, and, or, not

### while

**Purpose:** Repeats a block while the condition remains true.

**Syntax:**

~~~grs
while <condition> do begin
    ...
end

Two-line: while <condition> do
begin
    ...
end
~~~

**Example:**

~~~grs
begin model.run event
    set i = 0
    while i < 5 do
    begin
        inc i by 1
        print i to log
    end
end
~~~

**Notes:** Both while condition do begin and while condition do followed by a standalone begin are supported. The do-omitted two-line while condition / begin form is also supported. Both forms use one closing end for the loop.

**Related:** break, continue, inc

### for each

**Purpose:** Iterates a list snapshot.

**Syntax:**

~~~grs
for each <item> in <list> do begin
    ...
end

Two-line: for each <item> in <list> do
begin
    ...
end
~~~

**Example:**

~~~grs
begin model.run event
    for each v in Vehicle do
    begin
        print v to log
    end
end
~~~

**Notes:** for each v in Vehicle iterates OHT vehicles (OHT only). Both do begin and do followed by a standalone begin are valid; the do-omitted two-line form is also supported. The list is evaluated once at the start; both forms use one closing end.

**Related:** while, break, continue

### break

**Purpose:** Leaves the innermost while / for each loop.

**Syntax:**

~~~grs
break
~~~

**Example:**

~~~grs
while i < 10
begin
    inc i by 1
    if i = 5 then begin
        break
    end
end
~~~

**Notes:** Only valid inside a loop.

**Related:** while, for each, continue

### continue

**Purpose:** Skips to the next iteration of the innermost loop.

**Syntax:**

~~~grs
continue
~~~

**Example:**

~~~grs
while i < 10
begin
    inc i by 1
    if i % 2 = 0 then begin
        continue
    end
    print i to log
end
~~~

**Notes:** Only valid inside a loop.

**Related:** while, for each, break

## Vehicle Attributes

### vehicle.id

**Purpose:** Dense Vehicle identifier for the current Vehicle actor.

**Syntax:**

~~~grs
vehicle.id
~~~

**Example:**

~~~grs
begin vehicle.job_assigned event
    print vehicle.id to log
end
~~~

**Notes:** Read-only physical identity.

**Related:** vehicle.station, vehicle.phase

### vehicle.station / from / destination

**Purpose:** Reads the current Station, job source and job destination from the SimulationEngine snapshot.

**Syntax:**

~~~grs
vehicle.station
vehicle.from
vehicle.destination
~~~

**Example:**

~~~grs
begin vehicle.job_assigned event
    print vehicle.station, vehicle.destination to log
end
~~~

**Notes:** Returns null when the corresponding Station is invalid/unset.

**Related:** vehicle.phase

### vehicle.phase / status

**Purpose:** Returns the current physical phase as a string: idle, retrieving, pickup, moving or setdown.

**Syntax:**

~~~grs
vehicle.phase
vehicle.status
~~~

**Example:**

~~~grs
if vehicle.phase = "idle" then begin
    print "idle vehicle ", vehicle.id to log
end
~~~

**Notes:** SimulationEngine remains the physical truth owner.

**Related:** vehicle.station

## Expressions

### operators

**Purpose:** Arithmetic, remainder, comparison and boolean operators.

**Syntax:**

~~~grs
+ - * / %
= <> != < <= > >=
and or not
~~~

**Example:**

~~~grs
set r = 7 % 3
if r = 1 and vehicle.id > 0 then begin
    print "remainder ", r to log
end
~~~

**Notes:** % is the remainder (modulo). Division or remainder by zero stops the current event with an error. In conditions = is comparison.

**Related:** if, while, set

### vehicle / self

**Purpose:** Provides the current Vehicle actor surface and current actor custom-attribute surface.

**Syntax:**

~~~grs
vehicle.id
vehicle.station
vehicle.phase
self.<custom_attribute>
~~~

**Example:**

~~~grs
begin vehicle.job_assigned event
    set self.priority = 3
    print self.priority to log
end
~~~

**Notes:** Custom modeling state is script-side and does not overwrite physical Vehicle state.

**Related:** set, Vehicle Attributes

## ASRS Functions

### ASRS Stocker setup

**Purpose:** Initializes an ASRS-enabled OHT module and gives its Shelf IDs a stocker prefix.

**Syntax:**

~~~grs
ASRS_Stocker_Initialize()
ASRS_Set_Stocker_ID("STK_01")
ASRS_Set_Rack(...)
~~~

**Example:**

~~~grs
begin ASRS.init event
    ASRS_Stocker_Initialize()
    ASRS_Set_Stocker_ID("STK_01")
end
~~~

**Notes:** All three actions are in the frontend ASRS allowlist. Use ASRS_Set_Stocker_ID before seeding Shelf inventory. ASRS_Set_Rack parameters depend on your configured rack; do not call it with placeholders.

**Related:** ASRS init, ASRS Shelf inventory

### ASRS Shelf inventory

**Purpose:** Creates and queries the stocker's existing shelf inventory.

**Syntax:**

~~~grs
ASRS_Seed_Shelf_FOUP(load [, shelf_id])
ASRS_Shelf_ID(aisle, x, y)
ASRS_Shelf_Load(shelf_id)
~~~

**Example:**

~~~grs
begin ASRS.init event
    ASRS_Stocker_Initialize()
    set load_1 = create("FOUP")
    ASRS_Seed_Shelf_FOUP(load_1)
end
~~~

**Notes:** The Shelf ID uses the configured stocker prefix and 1-based coordinates. A created Load is reused across OHT handoff; duplicate stocking and invalid handles are rejected. ASRS_Shelf_ID and ASRS_Shelf_Load are expression-position query callables.

**Related:** create / clone, ASRS Stocker setup

### ASRS Port Lanes

**Purpose:** Defines the stocker port connections and N-slot in/out transfer lanes.

**Syntax:**

~~~grs
ASRS_Add_In_Port(...)
ASRS_Add_Out_Port(...)
ASRS_Add_In_Lane(station, slots)
ASRS_Add_Out_Lane(station, slots)
ASRS_Add_Bidirectional_Lane(station, slots, direction)
ASRS_Set_Lane_Direction(lane, direction)
ASRS_Set_Lane_Slot_Move_Seconds(lane, seconds)
~~~

**Example:**

~~~grs
begin ASRS.init event
    ASRS_Stocker_Initialize()
    ASRS_Add_Out_Lane("STK_OUT_1", 2)
end
~~~

**Notes:** Port Lane stations must exist in the physical model. Lane slot capacity is 1..64; bidirectional direction is "in" or "out". Define Lanes after Stocker initialization and before outbound requests.

**Related:** ASRS Stocker setup, ASRS lane queries

### ASRS lane queries

**Purpose:** Reads physical Port Lane count or the Load at a specific lane slot, and configures output buffering.

**Syntax:**

~~~grs
ASRS_Lane_Count()
ASRS_Lane_Slot_Load(lane, slot)
ASRS_Set_Out_Buffer(...)
~~~

**Example:**

~~~grs
begin ASRS.init event
    ASRS_Stocker_Initialize()
    set lanes = ASRS_Lane_Count()
    print lanes to log
end
~~~

**Notes:** ASRS_Lane_Count and ASRS_Lane_Slot_Load are queries. ASRS_Set_Out_Buffer is a setup action. Valid Lane/slot indexing is based on the configured ASRS Port Lane model.

**Related:** ASRS Port Lanes, ASRS capacity

### ASRS capacity

**Purpose:** Returns the current Stocker capacity, occupied shelf count, and free shelf count.

**Syntax:**

~~~grs
ASRS_Capacity()
ASRS_Occupied_Count()
ASRS_Free_Count()
~~~

**Example:**

~~~grs
begin ASRS.init event
    ASRS_Stocker_Initialize()
    set free = ASRS_Free_Count()
    print free to log
end
~~~

**Notes:** Use these as expressions, not as call statements that discard the values. Values reflect the currently initialized stocker.

**Related:** ASRS Shelf inventory, ASRS init

### ASRS outbound request

**Purpose:** Requests the next seeded Shelf FOUP to enter the outbound Crane/Port transfer flow.

**Syntax:**

~~~grs
ASRS_Request_First_Outbound()
~~~

**Example:**

~~~grs
begin ASRS.init event
    ASRS_Stocker_Initialize()
    ASRS_Seed_Shelf_FOUP(101)
    ASRS_Request_First_Outbound()
end
~~~

**Notes:** Seed inventory and configure any Lanes before requesting outbound. This action queues physical transport and does not create a second clock.

**Related:** ASRS Shelf inventory, ASRS Port Lanes

## File I/O

### open for reading

**Purpose:** Opens an external read-only text file and stores its handle.

**Syntax:**

~~~grs
open "<path>" for reading save as <file_variable>
~~~

**Example:**

~~~grs
begin model.run event
    open "fromto.txt" for reading save as vf
    print vf to log
end
~~~

**Notes:** Absolute paths can point outside the project; relative paths are resolved under Model Root (parent traversal rejected). Missing or >64 MB files are rejected at runtime. GRS_SURFACE_FILE_OPEN_SYNTAX reports unsupported modes; write/close are not part of the user surface.

**Related:** read by, eof

### read by / eof

**Purpose:** Reads delimited fields from the last opened file; tests whether a File has more records.

**Syntax:**

~~~grs
read <a>, <b> by '\t'
<file_variable> <> eof
<file_variable> = eof
~~~

**Example:**

~~~grs
begin model.run event
    open "fromto.txt" for reading save as vf
    while vf <> eof do
    begin
        read from_station, to_station by '\t'
        print from_station, to_station to log
    end
end
~~~

**Notes:** read by accepts a field separator and writes named variables; EOF comparison uses <> (not at EOF) or = (at EOF). Read-only file opening must occur before read in the same event. Incorrect surface forms produce GRS_SURFACE_FILE_READ_SYNTAX.

**Related:** open for reading, while

## Material Rotation Functions

### Rotate_Load_By(load, angle_deg, duration)

**Purpose:** Rotates an onboard material by a signed relative yaw angle in degrees.

**Syntax:**

~~~grs
call Rotate_Load_By(load, angle_deg, duration)
~~~

**Example:**

~~~grs
call Rotate_Load_By(load, angle_deg, duration)
~~~

**Notes:** Duration accepts GRS Time or seconds. The OHT must be stationary in Pickup/Setdown; overlapping rotation is rejected. Implementation spelling: rotate_load_by().

**Related:** Material Rotation

### Rotate_Load_To(load, heading_deg, duration)

**Purpose:** Rotates an onboard material to an absolute world yaw heading in degrees using the shortest direction.

**Syntax:**

~~~grs
call Rotate_Load_To(load, heading_deg, duration)
~~~

**Example:**

~~~grs
call Rotate_Load_To(load, heading_deg, duration)
~~~

**Notes:** Duration accepts GRS Time or seconds. Vehicle heading remains unchanged. Implementation spelling: rotate_load_to().

**Related:** Material Rotation

## Simulation Time

### Sim_Time()

**Purpose:** Returns the current simulation clock in seconds as a Number.

**Syntax:**

~~~grs
set result = Sim_Time()
~~~

**Example:**

~~~grs
set result = Sim_Time()
~~~

**Notes:** Read-only, zero arguments. Available in OHT, AMR/AGV, Humanoid, Conveyor, Equipment and Robot script Hosts. Does not schedule work. Implementation spelling: sim_time().

**Related:** Simulation Time

## AMR / AGV Functions

### AMR_Battery(capacity_wh, drive_wh_per_m, idle_w, low_percent, critical_percent, charged_percent [, start_percent])

**Purpose:** Configures AMR/AGV battery consumption and thresholds from Wh, Wh/m, W and percentages.

**Syntax:**

~~~grs
call AMR_Battery(capacity_wh, drive_wh_per_m, idle_w, low_percent, critical_percent, charged_percent [, start_percent])
~~~

**Example:**

~~~grs
call AMR_Battery(capacity_wh, drive_wh_per_m, idle_w, low_percent, critical_percent, charged_percent [, start_percent])
~~~

**Notes:** Call in model.init before the first time step. critical <= low < charged; start defaults to 100 percent. Requires a prepared AMR/AGV fleet. Implementation spelling: amr_battery().

**Related:** AMR / AGV

### AMR_Charger_Power(charger_station, power_kw)

**Purpose:** Sets the charging power of an AMR_CHARGER or AGV_CHARGER layer Station in kW.

**Syntax:**

~~~grs
call AMR_Charger_Power(charger_station, power_kw)
~~~

**Example:**

~~~grs
call AMR_Charger_Power(charger_station, power_kw)
~~~

**Notes:** Call after amr_battery. Charger classification uses the DXF Station text layer, not the Station name. Implementation spelling: amr_charger_power().

**Related:** AMR / AGV

### AMR_Set_Battery([amr_number,] percent)

**Purpose:** Sets one AMR/AGV Vehicle battery level in percent.

**Syntax:**

~~~grs
call AMR_Set_Battery([amr_number,] percent)
~~~

**Example:**

~~~grs
call AMR_Set_Battery([amr_number,] percent)
~~~

**Notes:** Vehicle events may omit amr_number. IDs start at 1. A depleted/disabled Vehicle cannot be reactivated with this function. Implementation spelling: amr_set_battery().

**Related:** AMR / AGV

### AMR_Charge([amr_number])

**Purpose:** Requests travel to a charging Station for the specified AMR/AGV Vehicle.

**Syntax:**

~~~grs
call AMR_Charge([amr_number])
~~~

**Example:**

~~~grs
call AMR_Charge([amr_number])
~~~

**Notes:** Vehicle events may omit amr_number. An active transport Job finishes before the Vehicle heads to a charger. Implementation spelling: amr_charge().

**Related:** AMR / AGV

### AMR_Spawn(amr_number, station)

**Purpose:** Places the numbered AMR at a prepared Station before the first Job.

**Syntax:**

~~~grs
call AMR_Spawn(amr_number, station)
~~~

**Example:**

~~~grs
call AMR_Spawn(amr_number, station)
~~~

**Notes:** Call during AMR.init. AMR numbers start at 1; returns true on success. Implementation spelling: amr_spawn().

**Related:** AMR / AGV

### AMR_Patrol(amr_number, station_a, station_b)

**Purpose:** Starts alternating empty AMR trips between two distinct prepared Stations.

**Syntax:**

~~~grs
call AMR_Patrol(amr_number, station_a, station_b)
~~~

**Example:**

~~~grs
call AMR_Patrol(amr_number, station_a, station_b)
~~~

**Notes:** Continues after each completed patrol Job without polling; returns true on success. Implementation spelling: amr_patrol().

**Related:** AMR / AGV

### AMR_Request(amr_number, from_station, to_station)

**Purpose:** Enqueues a transport Job restricted to the numbered AMR.

**Syntax:**

~~~grs
call AMR_Request(amr_number, from_station, to_station)
~~~

**Example:**

~~~grs
call AMR_Request(amr_number, from_station, to_station)
~~~

**Notes:** Endpoints must exist in the prepared AMR scenario; returns true on success. Implementation spelling: amr_request().

**Related:** AMR / AGV

### AMR_Send_To_Conveyor(conveyor_entry, conveyor_exit)

**Purpose:** Hands the AMR-carried FOUP to the specified Conveyor entry/exit pair.

**Syntax:**

~~~grs
call AMR_Send_To_Conveyor(conveyor_entry, conveyor_exit)
~~~

**Example:**

~~~grs
call AMR_Send_To_Conveyor(conveyor_entry, conveyor_exit)
~~~

**Notes:** Use in AMR vehicle.setdown; requires an AMR+Humanoid handoff module and prepared transfer endpoints. Implementation spelling: amr_send_to_conveyor().

**Related:** AMR / AGV

## Humanoid Functions

### humanoid.color_fixed()

**Purpose:** Turns off the pose color change so every Humanoid keeps its original model color.

**Syntax:**

~~~grs
call humanoid.color_fixed()
~~~

**Example:**

~~~grs
call humanoid.color_fixed()
~~~

**Notes:** Call from model.init. Only the display color changes; motion, timing and results are unchanged. Implementation spelling: humanoid.color_fixed().

**Related:** Humanoid

### Humanoid_Create(name, place | name, x_m, y_m)

**Purpose:** Creates a Humanoid at a Station/defined place or x/y (m).

**Syntax:**

~~~grs
call Humanoid_Create(name, place | name, x_m, y_m)
~~~

**Example:**

~~~grs
call Humanoid_Create(name, place | name, x_m, y_m)
~~~

**Notes:** Battery starts full. Spec: (175 cm adult male). Implementation spelling: humanoid_create().

**Related:** Humanoid

### Humanoid_Define_Place(name, work_height_mm | name, x_m, y_m [, work_height_mm])

**Purpose:** Defines a named work place for humanoid_walk_to/pick/place. Station form (name, work_height_mm) takes position/level from the Station of that name, so no coordinates are written in GRS.

**Syntax:**

~~~grs
call Humanoid_Define_Place(name, work_height_mm | name, x_m, y_m [, work_height_mm])
~~~

**Example:**

~~~grs
call Humanoid_Define_Place(name, work_height_mm | name, x_m, y_m [, work_height_mm])
~~~

**Notes:** Defined places win over Station names. Default work height is 900 mm. Implementation spelling: humanoid_define_place().

**Related:** Humanoid

### Humanoid_Define_Obstacle(name, x1_m, y1_m, x2_m, y2_m [, level_id [, z_min_m [, z_max_m]]])

**Purpose:** Defines a rectangular obstacle Humanoids walk around (optionally limited to a height range).

**Syntax:**

~~~grs
call Humanoid_Define_Obstacle(name, x1_m, y1_m, x2_m, y2_m [, level_id [, z_min_m [, z_max_m]]])
~~~

**Example:**

~~~grs
call Humanoid_Define_Obstacle(name, x1_m, y1_m, x2_m, y2_m [, level_id [, z_min_m [, z_max_m]]])
~~~

**Notes:** On a level with at least one obstacle, humanoid_walk_to/walk/transfer plan a detour (AMR grid A*, body half-width + 50 mm clearance) and use its length x route_factor. Levels without obstacles keep straight-line x route_factor. A walk with no route is rejected. Already planned walks are not re-planned. Height range (default floor to ceiling): an obstacle blocks a Humanoid only if z_max > 0.1 m and z_min < its height, so a low curb is stepped over and an overhead beam is walked under. AMR positions at request time are treated as temporary obstacles on the walk. Implementation spelling: humanoid_define_obstacle().

**Related:** Humanoid

### Humanoid_Remove_Obstacle(name)

**Purpose:** Removes an obstacle (true if it existed).

**Syntax:**

~~~grs
call Humanoid_Remove_Obstacle(name)
~~~

**Example:**

~~~grs
call Humanoid_Remove_Obstacle(name)
~~~

**Notes:** Affects walks requested afterwards. Implementation spelling: humanoid_remove_obstacle().

**Related:** Humanoid

### Humanoid_Define_Zone(name, x1_m, y1_m, x2_m, y2_m [, capacity [, level_id]])

**Purpose:** Defines a corridor/area that at most `capacity` (default 1) Humanoids may be walking through at once.

**Syntax:**

~~~grs
call Humanoid_Define_Zone(name, x1_m, y1_m, x2_m, y2_m [, capacity [, level_id]])
~~~

**Example:**

~~~grs
call Humanoid_Define_Zone(name, x1_m, y1_m, x2_m, y2_m [, capacity [, level_id]])
~~~

**Notes:** A Humanoid entering from outside waits at the entrance until the zone has room (first-requested first-served). Only walking time inside the zone is counted; standing Humanoids and other vehicle types do not occupy it. Zones on one level must not overlap. Implementation spelling: humanoid_define_zone().

**Related:** Humanoid

### Humanoid_Define_Cart(name, x_m, y_m [, heading_deg [, level_id]] | name, station [, heading_deg])

**Purpose:** Registers a pushable cart (rigid body) parked at the given pose. Size, handle, FOUP slots and attach tolerances come from the cart spec (override with humanoid_set_cart).

**Syntax:**

~~~grs
call Humanoid_Define_Cart(name, x_m, y_m [, heading_deg [, level_id]] | name, station [, heading_deg])
~~~

**Example:**

~~~grs
call Humanoid_Define_Cart(name, x_m, y_m [, heading_deg [, level_id]] | name, station [, heading_deg])
~~~

**Notes:** While attached (humanoid_attach_cart) the cart pose is derived from the humanoid pose. Unregistered cart names keep the old label-only behaviour. Implementation spelling: humanoid_define_cart().

**Related:** Humanoid

### Humanoid_Set_Cart(cart, parameter, value)

**Purpose:** Overrides one cart spec value (width, depth, height, mass_kg, handle_height, handle_width, handle_gap in m; slot_count, slot_columns, slot_pitch_x, slot_pitch_y, slot_z, attach_tolerance, attach_heading_tolerance_deg, push_lateral_limit). Returns false if rejected.

**Syntax:**

~~~grs
call Humanoid_Set_Cart(cart, parameter, value)
~~~

**Example:**

~~~grs
call Humanoid_Set_Cart(cart, parameter, value)
~~~

**Notes:** Rejected while the cart is attached. Implementation spelling: humanoid_set_cart().

**Related:** Humanoid

### Humanoid_Cart_State(cart, key)

**Purpose:** Cart value at the current time: x, y, z (m), heading (deg), level, holder (humanoid name or empty), or any cart spec parameter. null if unknown.

**Syntax:**

~~~grs
call Humanoid_Cart_State(cart, key)
~~~

**Example:**

~~~grs
call Humanoid_Cart_State(cart, key)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_cart_state().

**Related:** Humanoid

### Humanoid_Cart_Slot(cart, index, axis)

**Purpose:** World x/y/z (m) of the cart's FOUP slot `index` (0-based) at the current time. axis is "x", "y" or "z".

**Syntax:**

~~~grs
call Humanoid_Cart_Slot(cart, index, axis)
~~~

**Example:**

~~~grs
call Humanoid_Cart_Slot(cart, index, axis)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_cart_slot().

**Related:** Humanoid

### Humanoid_Route_Distance(robot, place)

**Purpose:** Planned walking distance in m (obstacle detour x route_factor) without moving; -1 if unknown or unroutable.

**Syntax:**

~~~grs
set result = Humanoid_Route_Distance(robot, place)
~~~

**Example:**

~~~grs
set result = Humanoid_Route_Distance(robot, place)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_route_distance().

**Related:** Humanoid

### Humanoid_Zone_Wait(robot)

**Purpose:** Total seconds the Humanoid has waited at zone entrances.

**Syntax:**

~~~grs
set result = Humanoid_Zone_Wait(robot)
~~~

**Example:**

~~~grs
set result = Humanoid_Zone_Wait(robot)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_zone_wait().

**Related:** Humanoid

### Humanoid_Set(robot, parameter, value)

**Purpose:** Overrides one spec value for one Humanoid.

**Syntax:**

~~~grs
call Humanoid_Set(robot, parameter, value)
~~~

**Example:**

~~~grs
call Humanoid_Set(robot, parameter, value)
~~~

**Notes:** walk_speed/carry_speed/cart_speed/accel/decel are m/s(^2); turn_speed deg/s; payload_one_arm/payload_two_arm/item_mass kg; *_seconds, robot_time_factor, route_factor, battery_capacity_wh, battery_percent, *_power_w, low_battery_percent, mass_kg. Implementation spelling: humanoid_set().

**Related:** Humanoid

### Humanoid_Spec([robot,] parameter)

**Purpose:** Returns a spec/body value (height_mm, shoulder_height_mm, max_reach_height_mm, forward_reach_mm, walk_speed, ...).

**Syntax:**

~~~grs
set result = Humanoid_Spec([robot,] parameter)
~~~

**Example:**

~~~grs
set result = Humanoid_Spec([robot,] parameter)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_spec().

**Related:** Humanoid

### Humanoid_Walk_To(robot, place)

**Purpose:** Turns and walks to a Station/defined place. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Walk_To(robot, place)
~~~

**Example:**

~~~grs
call Humanoid_Walk_To(robot, place)
~~~

**Notes:** Straight-line distance x route_factor with trapezoidal speed; carry/cart speeds apply automatically. Fires humanoid.arrived. Implementation spelling: humanoid_walk_to().

**Related:** Humanoid

### Humanoid_Walk(robot, meters)

**Purpose:** Walks straight ahead. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Walk(robot, meters)
~~~

**Example:**

~~~grs
call Humanoid_Walk(robot, meters)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_walk().

**Related:** Humanoid

### Humanoid_Dispatch_Async(robot, place)

**Purpose:** Starts a walk to a Station/defined place without suspending the caller. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Dispatch_Async(robot, place)
~~~

**Example:**

~~~grs
call Humanoid_Dispatch_Async(robot, place)
~~~

**Notes:** Same physical walk as humanoid_walk_to, but the calling GRS process continues; the next leg is driven by humanoid.arrived. Implementation spelling: humanoid_dispatch_async().

**Related:** Humanoid

### Humanoid_Queue_Initial_Dispatch(robot, place)

**Purpose:** Registers an initial walk during Humanoid.init. Returns true.

**Syntax:**

~~~grs
call Humanoid_Queue_Initial_Dispatch(robot, place)
~~~

**Example:**

~~~grs
call Humanoid_Queue_Initial_Dispatch(robot, place)
~~~

**Notes:** Started at t=0 only after Global Init Level vehicle.init, AMR.init and Humanoid.init have all completed (global Init barrier). Implementation spelling: humanoid_queue_initial_dispatch().

**Related:** Humanoid

### Humanoid_Turn(robot, degrees)

**Purpose:** Turns in place (+ counter-clockwise). Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Turn(robot, degrees)
~~~

**Example:**

~~~grs
call Humanoid_Turn(robot, degrees)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_turn().

**Related:** Humanoid

### Humanoid_Face(robot, place)

**Purpose:** Turns in place to face a place or Station (absolute heading, shortest turn). Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Face(robot, place)
~~~

**Example:**

~~~grs
call Humanoid_Face(robot, place)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_face().

**Related:** Humanoid

### Humanoid_Stairs(robot, steps)

**Purpose:** Climbs (+) or descends (-) stair steps. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Stairs(robot, steps)
~~~

**Example:**

~~~grs
call Humanoid_Stairs(robot, steps)
~~~

**Notes:** Rejected while a cart is attached. Implementation spelling: humanoid_stairs().

**Related:** Humanoid

### Humanoid_Pose(robot, pose)

**Purpose:** Changes posture: stand, carry, reach_high, reach_mid, bend, crouch, kneel, sit. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Pose(robot, pose)
~~~

**Example:**

~~~grs
call Humanoid_Pose(robot, pose)
~~~

**Notes:** Joint-space synchronized move; the slowest joint (trapezoidal profile) sets the time. Implementation spelling: humanoid_pose().

**Related:** Humanoid

### Humanoid_Pick(robot, item [, height_mm [, mass_kg]])

**Purpose:** Aligns, takes the posture for the height, reaches, grasps and lifts an item. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Pick(robot, item [, height_mm [, mass_kg]])
~~~

**Example:**

~~~grs
call Humanoid_Pick(robot, item [, height_mm [, mass_kg]])
~~~

**Notes:** Items above payload_one_arm use both hands. Height outside the reach envelope is rejected. Fires humanoid.pick_complete. Implementation spelling: humanoid_pick().

**Related:** Humanoid

### Humanoid_Place(robot [, item] [, height_mm])

**Purpose:** Puts down the held item (right hand first). Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Place(robot [, item] [, height_mm])
~~~

**Example:**

~~~grs
call Humanoid_Place(robot [, item] [, height_mm])
~~~

**Notes:** Fires humanoid.place_complete. Implementation spelling: humanoid_place().

**Related:** Humanoid

### Humanoid_Transfer(robot, item, from_place, to_place [, from_height_mm, to_height_mm])

**Purpose:** Walk + pick + walk + place in one call. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Transfer(robot, item, from_place, to_place [, from_height_mm, to_height_mm])
~~~

**Example:**

~~~grs
call Humanoid_Transfer(robot, item, from_place, to_place [, from_height_mm, to_height_mm])
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_transfer().

**Related:** Humanoid

### Humanoid_Handover(giver, receiver [, item])

**Purpose:** Hands an item to another Humanoid within arm reach. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Handover(giver, receiver [, item])
~~~

**Example:**

~~~grs
call Humanoid_Handover(giver, receiver [, item])
~~~

**Notes:** Both robots are busy until completion. Fires humanoid.handover_complete. Implementation spelling: humanoid_handover().

**Related:** Humanoid

### Humanoid_Give_AMR(robot)

**Purpose:** Hands the FOUP in its hand to the AMR that is in its Pickup phase. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Give_AMR(robot)
~~~

**Example:**

~~~grs
call Humanoid_Give_AMR(robot)
~~~

**Notes:** Call it inside an AMR `begin vehicle.pickup event` (AMR/Humanoid module). The AMR waits at the pickup Station for the returned seconds, then carries the FOUP (hand item must be named FOUP_<n>). Fires no event; the hand becomes empty. Implementation spelling: humanoid_give_amr().

**Related:** Humanoid

### Humanoid_Attach_Cart(robot, cart)

**Purpose:** Grips a cart handle; later walks use cart speed. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Attach_Cart(robot, cart)
~~~

**Example:**

~~~grs
call Humanoid_Attach_Cart(robot, cart)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_attach_cart().

**Related:** Humanoid

### Humanoid_Detach_Cart(robot)

**Purpose:** Releases the cart. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Detach_Cart(robot)
~~~

**Example:**

~~~grs
call Humanoid_Detach_Cart(robot)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_detach_cart().

**Related:** Humanoid

### Humanoid_Open_Door(robot [, door])

**Purpose:** Opens a door/cover. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Open_Door(robot [, door])
~~~

**Example:**

~~~grs
call Humanoid_Open_Door(robot [, door])
~~~

**Notes:** Standard time x robot_time_factor. Implementation spelling: humanoid_open_door().

**Related:** Humanoid

### Humanoid_Close_Door(robot [, door])

**Purpose:** Closes a door/cover. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Close_Door(robot [, door])
~~~

**Example:**

~~~grs
call Humanoid_Close_Door(robot [, door])
~~~

**Notes:** Standard time x robot_time_factor. Implementation spelling: humanoid_close_door().

**Related:** Humanoid

### Humanoid_Press_Button(robot [, count])

**Purpose:** Presses a button/switch count times. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Press_Button(robot [, count])
~~~

**Example:**

~~~grs
call Humanoid_Press_Button(robot [, count])
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_press_button().

**Related:** Humanoid

### Humanoid_Turn_Valve(robot, turns)

**Purpose:** Turns a valve/knob. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Turn_Valve(robot, turns)
~~~

**Example:**

~~~grs
call Humanoid_Turn_Valve(robot, turns)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_turn_valve().

**Related:** Humanoid

### Humanoid_Type(robot, text | character_count)

**Purpose:** Types on an HMI/keyboard. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Type(robot, text | character_count)
~~~

**Example:**

~~~grs
call Humanoid_Type(robot, text | character_count)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_type().

**Related:** Humanoid

### Humanoid_Scan(robot [, target])

**Purpose:** Reads a barcode/RFID. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Scan(robot [, target])
~~~

**Example:**

~~~grs
call Humanoid_Scan(robot [, target])
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_scan().

**Related:** Humanoid

### Humanoid_Inspect(robot [, seconds [, target]])

**Purpose:** Visual inspection. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Inspect(robot [, seconds [, target]])
~~~

**Example:**

~~~grs
call Humanoid_Inspect(robot [, seconds [, target]])
~~~

**Notes:** Without seconds uses inspect_seconds x robot_time_factor. Implementation spelling: humanoid_inspect().

**Related:** Humanoid

### Humanoid_Fasten(robot [, count])

**Purpose:** Fastens bolts/screws. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Fasten(robot [, count])
~~~

**Example:**

~~~grs
call Humanoid_Fasten(robot [, count])
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_fasten().

**Related:** Humanoid

### Humanoid_Tool_Change(robot [, tool])

**Purpose:** Changes a hand tool. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Tool_Change(robot [, tool])
~~~

**Example:**

~~~grs
call Humanoid_Tool_Change(robot [, tool])
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_tool_change().

**Related:** Humanoid

### Humanoid_Work(robot, seconds [, label])

**Purpose:** Any other job for a fixed time (manual assembly, cleaning, ...). Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Work(robot, seconds [, label])
~~~

**Example:**

~~~grs
call Humanoid_Work(robot, seconds [, label])
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_work().

**Related:** Humanoid

### Humanoid_Wait(robot, seconds)

**Purpose:** Idles for a fixed time. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Wait(robot, seconds)
~~~

**Example:**

~~~grs
call Humanoid_Wait(robot, seconds)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_wait().

**Related:** Humanoid

### Humanoid_Charge(robot [, target_percent])

**Purpose:** Charges the battery to target (default 100%). Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Charge(robot [, target_percent])
~~~

**Example:**

~~~grs
call Humanoid_Charge(robot [, target_percent])
~~~

**Notes:** Fires humanoid.charged. Implementation spelling: humanoid_charge().

**Related:** Humanoid

### Humanoid_Joint(robot, joint_name, degrees)

**Purpose:** Moves one joint to an absolute angle. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Joint(robot, joint_name, degrees)
~~~

**Example:**

~~~grs
call Humanoid_Joint(robot, joint_name, degrees)
~~~

**Notes:** Joint limits and motion speed follow humanoid_spec.hpp. Implementation spelling: humanoid_joint().

**Related:** Humanoid

### Humanoid_Joints(robot, joint_name, degrees [, joint_name, degrees ...])

**Purpose:** Moves multiple joints simultaneously. Returns seconds.

**Syntax:**

~~~grs
call Humanoid_Joints(robot, joint_name, degrees [, joint_name, degrees ...])
~~~

**Example:**

~~~grs
call Humanoid_Joints(robot, joint_name, degrees [, joint_name, degrees ...])
~~~

**Notes:** The slowest joint determines the synchronized duration. Implementation spelling: humanoid_joints().

**Related:** Humanoid

### Humanoid_Location(robot)

**Purpose:** Returns the current place name or null.

**Syntax:**

~~~grs
set result = Humanoid_Location(robot)
~~~

**Example:**

~~~grs
set result = Humanoid_Location(robot)
~~~

**Notes:** Committed place (the destination while walking). Implementation spelling: humanoid_location().

**Related:** Humanoid

### Humanoid_X(robot)

**Purpose:** Returns x (m).

**Syntax:**

~~~grs
set result = Humanoid_X(robot)
~~~

**Example:**

~~~grs
set result = Humanoid_X(robot)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_x().

**Related:** Humanoid

### Humanoid_Y(robot)

**Purpose:** Returns y (m).

**Syntax:**

~~~grs
set result = Humanoid_Y(robot)
~~~

**Example:**

~~~grs
set result = Humanoid_Y(robot)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_y().

**Related:** Humanoid

### Humanoid_Z(robot)

**Purpose:** Returns z (m) at the Humanoid position.

**Syntax:**

~~~grs
set result = Humanoid_Z(robot)
~~~

**Example:**

~~~grs
set result = Humanoid_Z(robot)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_z().

**Related:** Humanoid

### Humanoid_Level(robot)

**Purpose:** Returns the Level ID the Humanoid stands on.

**Syntax:**

~~~grs
set result = Humanoid_Level(robot)
~~~

**Example:**

~~~grs
set result = Humanoid_Level(robot)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_level().

**Related:** Humanoid

### Humanoid_Holding(robot [, hand])

**Purpose:** Returns the held item (left/right/any) or null.

**Syntax:**

~~~grs
set result = Humanoid_Holding(robot [, hand])
~~~

**Example:**

~~~grs
set result = Humanoid_Holding(robot [, hand])
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_holding().

**Related:** Humanoid

### Humanoid_Free_Hands(robot)

**Purpose:** Returns the number of free hands (0..2).

**Syntax:**

~~~grs
set result = Humanoid_Free_Hands(robot)
~~~

**Example:**

~~~grs
set result = Humanoid_Free_Hands(robot)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_free_hands().

**Related:** Humanoid

### Humanoid_Battery(robot)

**Purpose:** Returns battery percent.

**Syntax:**

~~~grs
set result = Humanoid_Battery(robot)
~~~

**Example:**

~~~grs
set result = Humanoid_Battery(robot)
~~~

**Notes:** Fires humanoid.battery_low when crossing low_battery_percent. Implementation spelling: humanoid_battery().

**Related:** Humanoid

### Humanoid_Busy(robot)

**Purpose:** Returns true until the current action ends.

**Syntax:**

~~~grs
set result = Humanoid_Busy(robot)
~~~

**Example:**

~~~grs
set result = Humanoid_Busy(robot)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_busy().

**Related:** Humanoid

### Humanoid_State(robot)

**Purpose:** Returns the current action name or idle.

**Syntax:**

~~~grs
set result = Humanoid_State(robot)
~~~

**Example:**

~~~grs
set result = Humanoid_State(robot)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_state().

**Related:** Humanoid

### Humanoid_Posture(robot)

**Purpose:** Returns the current posture name.

**Syntax:**

~~~grs
set result = Humanoid_Posture(robot)
~~~

**Example:**

~~~grs
set result = Humanoid_Posture(robot)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_posture().

**Related:** Humanoid

### Humanoid_Distance(robot)

**Purpose:** Returns walked distance (m).

**Syntax:**

~~~grs
set result = Humanoid_Distance(robot)
~~~

**Example:**

~~~grs
set result = Humanoid_Distance(robot)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_distance().

**Related:** Humanoid

### Humanoid_Utilization(robot)

**Purpose:** Returns busy time / elapsed time since creation (0..1).

**Syntax:**

~~~grs
set result = Humanoid_Utilization(robot)
~~~

**Example:**

~~~grs
set result = Humanoid_Utilization(robot)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_utilization().

**Related:** Humanoid

### Humanoid_Actions(robot)

**Purpose:** Returns completed action count.

**Syntax:**

~~~grs
set result = Humanoid_Actions(robot)
~~~

**Example:**

~~~grs
set result = Humanoid_Actions(robot)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_actions().

**Related:** Humanoid

### Humanoid_Last_Error(robot)

**Purpose:** Returns the last rejection reason or null.

**Syntax:**

~~~grs
set result = Humanoid_Last_Error(robot)
~~~

**Example:**

~~~grs
set result = Humanoid_Last_Error(robot)
~~~

**Notes:** Rejected actions return 0 seconds and fire humanoid.rejected. Implementation spelling: humanoid_last_error().

**Related:** Humanoid

### Humanoid_Self()

**Purpose:** Inside a humanoid.* event returns the Humanoid name.

**Syntax:**

~~~grs
set result = Humanoid_Self()
~~~

**Example:**

~~~grs
set result = Humanoid_Self()
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_self().

**Related:** Humanoid

### Humanoid_Event_Action()

**Purpose:** Inside a humanoid.* event returns the action name.

**Syntax:**

~~~grs
set result = Humanoid_Event_Action()
~~~

**Example:**

~~~grs
set result = Humanoid_Event_Action()
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_event_action().

**Related:** Humanoid

### Humanoid_Event_Place()

**Purpose:** Inside a Humanoid passing station event returns the place name that was just passed (lower case).

**Syntax:**

~~~grs
set result = Humanoid_Event_Place()
~~~

**Example:**

~~~grs
set result = Humanoid_Event_Place()
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_event_place().

**Related:** Humanoid

### Humanoid_Count()

**Purpose:** Returns the number of Humanoids in this module.

**Syntax:**

~~~grs
set result = Humanoid_Count()
~~~

**Example:**

~~~grs
set result = Humanoid_Count()
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_count().

**Related:** Humanoid

### Humanoid_Joint_Deg(robot, joint_name)

**Purpose:** Returns the committed target angle of one Humanoid joint.

**Syntax:**

~~~grs
set result = Humanoid_Joint_Deg(robot, joint_name)
~~~

**Example:**

~~~grs
set result = Humanoid_Joint_Deg(robot, joint_name)
~~~

**Notes:** Implemented runtime callable. Implementation spelling: humanoid_joint_deg().

**Related:** Humanoid

## Path Functions

### Search_Path(from_station, to_station)

**Purpose:** Returns the current minimum-cost directed Path id list.

**Syntax:**

~~~grs
set result = Search_Path(from_station, to_station)
~~~

**Example (source-derived, not newly compiled):**

~~~grs
begin path.cost event
    set cost = distance
end

begin model.run event
    set result = Search_Path("OHT_ST_01", "OHT_ST_02")
    print result to log
end
~~~

**Notes:** OHT only. Requires a path.cost declaration; topology query only, no assignment or dispatch. Returns a list of numeric directed Path IDs, or null when unavailable. The declaration contains exactly one set cost expression, a nonnegative linear combination of distance, path_weight and traffic, with no standalone constant and a positive coefficient for distance or path_weight. The path cost declaration is compile-time metadata, not an ordinary runtime event. Replace Station names with actual reachable Stations. Invalid cost expressions: GRS_PATH_COST_EXPRESSION. Implementation spelling: search_path().

**Related:** Path, path.cost, model.run

### Path_Count()

**Purpose:** Returns the number of guide Paths in the running OHT model.

**Syntax:**

~~~grs
set result = Path_Count()
~~~

**Example:**

~~~grs
set result = Path_Count()
~~~

**Notes:** OHT only. Valid path ids are 0 .. path_count() - 1. Implementation spelling: path_count().

**Related:** Path

### Path_Length(path_id)

**Purpose:** Returns the physical Path length in mm.

**Syntax:**

~~~grs
set result = Path_Length(path_id)
~~~

**Example:**

~~~grs
set result = Path_Length(path_id)
~~~

**Notes:** Read-only. Independent of weight factor. Invalid id returns null. Implementation spelling: path_length().

**Related:** Path

### Path_Radius(path_id)

**Purpose:** Returns the ARC Path radius in mm.

**Syntax:**

~~~grs
set result = Path_Radius(path_id)
~~~

**Example:**

~~~grs
set result = Path_Radius(path_id)
~~~

**Notes:** Read-only. LINE Paths and invalid ids return null. Implementation spelling: path_radius().

**Related:** Path

### Path_Weight_Factor(path_id)

**Purpose:** Returns the effective route search weight (weight factor) of a Path.

**Syntax:**

~~~grs
set result = Path_Weight_Factor(path_id)
~~~

**Example:**

~~~grs
set result = Path_Weight_Factor(path_id)
~~~

**Notes:** 1.0 means no bias. A runtime write changes this Run only and is cleared at Run restart. Implementation spelling: path_weight_factor().

**Related:** Path

### Set_Path_Weight_Factor(path_id, factor)

**Purpose:** Changes one Path's route search weight for future route selection.

**Syntax:**

~~~grs
call Set_Path_Weight_Factor(path_id, factor)
~~~

**Example:**

~~~grs
call Set_Path_Weight_Factor(path_id, factor)
~~~

**Notes:** Requires a valid Path id and finite positive Number factor. Returns false without changing the current catalog on invalid input or a replacement-catalog preparation failure. Existing Vehicle routes are preserved; physical length/radius/speed do not change. Implementation spelling: set_path_weight_factor().

**Related:** Path

### Path_Vehicle_Count(path_id)

**Purpose:** Returns how many Vehicles currently occupy a Path.

**Syntax:**

~~~grs
set result = Path_Vehicle_Count(path_id)
~~~

**Example:**

~~~grs
set result = Path_Vehicle_Count(path_id)
~~~

**Notes:** Read-only. Invalid id returns 0. Implementation spelling: path_vehicle_count().

**Related:** Path

### Path_Vehicle_List(path_id)

**Purpose:** Returns the Vehicles currently on a Path, sorted by Vehicle id.

**Syntax:**

~~~grs
set result = Path_Vehicle_List(path_id)
~~~

**Example:**

~~~grs
set result = Path_Vehicle_List(path_id)
~~~

**Notes:** Read-only snapshot list; usable with for each. Invalid id returns an empty list. Implementation spelling: path_vehicle_list().

**Related:** Path

### Path_Color(path_id)

**Purpose:** Returns the runtime color set by set_path_color, or null.

**Syntax:**

~~~grs
set result = Path_Color(path_id)
~~~

**Example:**

~~~grs
set result = Path_Color(path_id)
~~~

**Notes:** Presentation value only; reset at Run restart. Implementation spelling: path_color().

**Related:** Path

### Set_Path_Color(path_id, color)

**Purpose:** Sets a runtime display color (text or number) on a Path; null clears it.

**Syntax:**

~~~grs
call Set_Path_Color(path_id, color)
~~~

**Example:**

~~~grs
call Set_Path_Color(path_id, color)
~~~

**Notes:** Does not change routing, physics or results. Studio 3D draws only "#RRGGBB"/"#RRGGBBAA" text or a 0..16777215 integer; other text (e.g. a color name) is stored for path_color but not drawn. Implementation spelling: set_path_color().

**Related:** Path

## Attribute Reference

### vehicle.id [OHT, AMR]

**Purpose:** Returns the dense runtime Vehicle/Robot ID.

**Syntax:**

~~~grs
vehicle.id
~~~

**Example:**

~~~grs
print vehicle.id to log
~~~

**Notes:** Type: Number. Access: read-only. Modules: OHT, AMR. Physical runtime identity; not a user-defined attribute.

**Related:** OHT, AMR

### vehicle.station [OHT, AMR]

**Purpose:** Returns the current/last Station index.

**Syntax:**

~~~grs
vehicle.station
~~~

**Example:**

~~~grs
print vehicle.station to log
~~~

**Notes:** Type: Number or null. Access: read-only. Modules: OHT, AMR. Alias vehicle.location resolves to the same value.

**Related:** vehicle.location, OHT, AMR

### vehicle.from [OHT, AMR]

**Purpose:** Returns the current Job source Station index.

**Syntax:**

~~~grs
vehicle.from
~~~

**Example:**

~~~grs
print vehicle.from to log
~~~

**Notes:** Type: Number or null. Access: read-only. Modules: OHT, AMR. 

**Related:** vehicle.fromstation, OHT, AMR

### vehicle.destination [OHT, AMR]

**Purpose:** Returns the current destination Station index.

**Syntax:**

~~~grs
vehicle.destination
~~~

**Example:**

~~~grs
print vehicle.destination to log
~~~

**Notes:** Type: Number or null. Access: read-only. Modules: OHT, AMR. 

**Related:** vehicle.destinationstation, OHT, AMR

### vehicle.phase [OHT, AMR]

**Purpose:** Returns the authoritative runtime phase/status text.

**Syntax:**

~~~grs
vehicle.phase
~~~

**Example:**

~~~grs
print vehicle.phase to log
~~~

**Notes:** Type: String. Access: read-only. Modules: OHT, AMR. Alias vehicle.status resolves to the same value.

**Related:** vehicle.status, OHT, AMR

### vehicle.current_speed [OHT, AMR]

**Purpose:** Returns authoritative current linear speed.

**Syntax:**

~~~grs
vehicle.current_speed
~~~

**Example:**

~~~grs
print vehicle.current_speed to log
~~~

**Notes:** Type: Number (mm/s). Access: read-only. Modules: OHT, AMR. OHT reads the Rail Vehicle motion speed; AMR reads the robot linear speed.

**Related:** vehicle.speed / vehicle.velocity, OHT, AMR

### vehicle.remaining_distance [OHT, AMR]

**Purpose:** Returns remaining distance on the current route.

**Syntax:**

~~~grs
vehicle.remaining_distance
~~~

**Example:**

~~~grs
print vehicle.remaining_distance to log
~~~

**Notes:** Type: Number (mm). Access: read-only. Modules: OHT, AMR. Zero is valid at a destination or when no route is active.

**Related:** vehicle.route_remaining / vehicle.route_remaining_distance, OHT, AMR

### vehicle.x [OHT, AMR]

**Purpose:** Returns current world X position.

**Syntax:**

~~~grs
vehicle.x
~~~

**Example:**

~~~grs
print vehicle.x to log
~~~

**Notes:** Type: Number (mm). Access: read-only. Modules: OHT, AMR. 

**Related:** vehicle.x_mm, OHT, AMR

### vehicle.y [OHT, AMR]

**Purpose:** Returns current world Y position.

**Syntax:**

~~~grs
vehicle.y
~~~

**Example:**

~~~grs
print vehicle.y to log
~~~

**Notes:** Type: Number (mm). Access: read-only. Modules: OHT, AMR. 

**Related:** vehicle.y_mm, OHT, AMR

### vehicle.heading [OHT, AMR]

**Purpose:** Returns current heading in radians.

**Syntax:**

~~~grs
vehicle.heading
~~~

**Example:**

~~~grs
print vehicle.heading to log
~~~

**Notes:** Type: Number (rad) or null. Access: read-only. Modules: OHT, AMR. OHT can return null only when a legacy snapshot has no authoritative heading.

**Related:** vehicle.heading_rad, OHT, AMR

### vehicle.rotating_in_place [OHT, AMR]

**Purpose:** Returns true while the runtime is rotating in place.

**Syntax:**

~~~grs
vehicle.rotating_in_place
~~~

**Example:**

~~~grs
print vehicle.rotating_in_place to log
~~~

**Notes:** Type: Bool. Access: read-only. Modules: OHT, AMR. 

**Related:** OHT, AMR

### vehicle.current_path [OHT]

**Purpose:** Returns the directed Rail Path ID currently occupied by the OHT.

**Syntax:**

~~~grs
vehicle.current_path
~~~

**Example:**

~~~grs
print vehicle.current_path to log
~~~

**Notes:** Type: Number or null. Access: read-only. Modules: OHT. AMR free-floor motion has no equivalent Rail Path ID.

**Related:** vehicle.path, OHT

### vehicle.has_assigned_job [OHT]

**Purpose:** Returns whether the physical OHT owns a real transport Job.

**Syntax:**

~~~grs
vehicle.has_assigned_job
~~~

**Example:**

~~~grs
print vehicle.has_assigned_job to log
~~~

**Notes:** Type: Bool. Access: read-only. Modules: OHT. This is physical Job ownership, not merely a script custom attribute.

**Related:** OHT

### vehicle.service_remaining_seconds [OHT]

**Purpose:** Returns remaining Pickup/Setdown service time.

**Syntax:**

~~~grs
vehicle.service_remaining_seconds
~~~

**Example:**

~~~grs
print vehicle.service_remaining_seconds to log
~~~

**Notes:** Type: Number (s). Access: read-only. Modules: OHT. Returns zero outside Pickup/Setdown.

**Related:** OHT

### vehicle.service_duration_seconds [OHT]

**Purpose:** Returns configured duration of the active Pickup/Setdown service phase.

**Syntax:**

~~~grs
vehicle.service_duration_seconds
~~~

**Example:**

~~~grs
print vehicle.service_duration_seconds to log
~~~

**Notes:** Type: Number (s). Access: read-only. Modules: OHT. Returns zero outside Pickup/Setdown.

**Related:** OHT

### vehicle.color [OHT]

**Purpose:** Sets or reads the Vehicle display color shown in Studio 3D; set null to clear it.

**Syntax:**

~~~grs
vehicle.color
~~~

**Example:**

~~~grs
set vehicle.color = "#ff8000"
~~~

**Notes:** Type: String, Number or null. Access: read/write. Modules: OHT. Accepts "#RRGGBB", "#RRGGBBAA" or a number 0..0xFFFFFF; named colors (red) are rejected. Reading returns the value you set, or null. Alpha is accepted but not drawn. Overrides the Phase color and still shows after oht.color_fixed. Display only: routing, physics and results do not change. AMR is not supported yet.

**Related:** OHT

### vehicle.type [OHT]

**Purpose:** Returns the Vehicle type name assigned when the Run placed the Vehicle, or null when none was assigned.

**Syntax:**

~~~grs
vehicle.type
~~~

**Example:**

~~~grs
print vehicle.type to log
~~~

**Notes:** Type: String or null. Access: read-only. Modules: OHT. Writes are rejected. vehicle.length/width/height remain unavailable until a per-Vehicle size owner exists.

**Related:** OHT

### vehicle.defined_velocity [OHT]

**Purpose:** Sets or reads the maximum speed limit of this one Vehicle.

**Syntax:**

~~~grs
vehicle.defined_velocity
~~~

**Example:**

~~~grs
set vehicle.defined_velocity = 1500
~~~

**Notes:** Type: Number (mm/s). Access: read/write. Modules: OHT. Accepts a finite positive number only (set; ++/--, null, text and bool are rejected). A value at or above the Run speed is limited to the Run speed. Reading returns the limit now in effect (the Run speed when you never set one). Only lowers this Vehicle's top speed; braking and following distances are unchanged. Applied from the next speed decision and cleared at Run restart. AMR is not supported yet.

**Related:** OHT

### vehicle.acceleration [OHT]

**Purpose:** Sets or reads this Vehicle's acceleration used by the OHT motion integrator.

**Syntax:**

~~~grs
vehicle.acceleration
~~~

**Example:**

~~~grs
set vehicle.acceleration = 1200
~~~

**Notes:** Type: Number (mm/s^2). Access: read/write. Modules: OHT. Accepts a finite positive Number with set only; ++/--, null, text and bool are rejected. Unset Vehicles use the Run acceleration. The value applies from the next integration and is cleared at Run restart. AMR is not supported.

**Related:** OHT

### vehicle.deceleration [OHT]

**Purpose:** Sets or reads this Vehicle's deceleration used by the OHT motion integrator.

**Syntax:**

~~~grs
vehicle.deceleration
~~~

**Example:**

~~~grs
set vehicle.deceleration = 1500
~~~

**Notes:** Type: Number (mm/s^2). Access: read/write. Modules: OHT. Accepts a finite positive Number at or above the Run deceleration with set only. Lower values, ++/--, null, text and bool are rejected without changing the current value. Safety-distance planning keeps the conservative Run assumptions. Cleared at Run restart. AMR is not supported.

**Related:** OHT

### vehicle.target_velocity [OHT]

**Purpose:** Requests this Vehicle's target speed and reads the effective target used by the engine.

**Syntax:**

~~~grs
vehicle.target_velocity
~~~

**Example:**

~~~grs
set vehicle.target_velocity = 900
~~~

**Notes:** Type: Number (mm/s). Access: read/write. Modules: OHT. Accepts a finite non-negative Number with set only. Zero requests a normal integrated stop. The effective target cannot exceed defined_velocity, Run, path/curve, Sensor or safety limits; reading returns that effective engine target rather than the raw request. Cleared at Run restart. AMR is not supported.

**Related:** OHT

### vehicle.angular_speed [AMR]

**Purpose:** Returns current AMR angular speed.

**Syntax:**

~~~grs
vehicle.angular_speed
~~~

**Example:**

~~~grs
print vehicle.angular_speed to log
~~~

**Notes:** Type: Number (rad/s). Access: read-only. Modules: AMR. 

**Related:** vehicle.angular_speed_rad_s, AMR

### vehicle.z [AMR]

**Purpose:** Returns current AMR 2.5D elevation.

**Syntax:**

~~~grs
vehicle.z
~~~

**Example:**

~~~grs
print vehicle.z to log
~~~

**Notes:** Type: Number (mm). Access: read-only. Modules: AMR. 

**Related:** vehicle.z_mm, AMR

### vehicle.traffic_state [AMR]

**Purpose:** Returns AMR traffic state text (Cruise/Slow/Stop).

**Syntax:**

~~~grs
vehicle.traffic_state
~~~

**Example:**

~~~grs
print vehicle.traffic_state to log
~~~

**Notes:** Type: String. Access: read-only. Modules: AMR. 

**Related:** vehicle.traffic, AMR

### vehicle.schedjobs [OHT]

**Purpose:** Returns the alive ScheduleJobs associated with the OHT Vehicle.

**Syntax:**

~~~grs
vehicle.schedjobs
~~~

**Example:**

~~~grs
print vehicle.schedjobs.size to log
~~~

**Notes:** Type: List<ScheduleJob>. Access: read-only. Modules: OHT. AMR automatic dispatch does not expose this OHT ScheduleJob list.

**Related:** vehicle.schedulejobs, OHT

### vehicle.current_schedjob [OHT]

**Purpose:** Gets or selects the current OHT ScheduleJob.

**Syntax:**

~~~grs
vehicle.current_schedjob
~~~

**Example:**

~~~grs
set vehicle.current_schedjob = job
~~~

**Notes:** Type: ScheduleJob or null. Access: read/write. Modules: OHT. Only a live job owned by the same Vehicle can be selected.

**Related:** vehicle.currentschedjob, OHT

### vehicle.battery [AMR]

**Purpose:** Returns AMR battery percentage.

**Syntax:**

~~~grs
vehicle.battery
~~~

**Example:**

~~~grs
print vehicle.battery to log
~~~

**Notes:** Type: Number. Access: read-only. Modules: AMR. OHT does not expose a battery attribute through this Host.

**Related:** vehicle.batterypercent, AMR

### vehicle.blocked_by [OHT, AMR]

**Purpose:** Returns the directly recorded leader/blocker Vehicle, or null when not currently blocked.

**Syntax:**

~~~grs
vehicle.blocked_by
~~~

**Example:**

~~~grs
print vehicle.blocked_by to log
~~~

**Notes:** Type: Vehicle or null. Access: read-only. Modules: OHT, AMR. Only the Core-recorded direct blocker is returned. Dependency chains and root cause are not inferred.

**Related:** OHT, AMR

### vehicle.blocked_since_seconds [OHT, AMR]

**Purpose:** Returns the simulation time this Vehicle began waiting on its current blocked_by, or null when not blocked.

**Syntax:**

~~~grs
vehicle.blocked_since_seconds
~~~

**Example:**

~~~grs
print vehicle.blocked_since_seconds to log
~~~

**Notes:** Type: Number (s) or null. Access: read-only. Modules: OHT, AMR. 

**Related:** OHT, AMR

### vehicle.blocked_elapsed_seconds [OHT, AMR]

**Purpose:** Returns current simulation time minus blocked_since_seconds, or null when not blocked.

**Syntax:**

~~~grs
vehicle.blocked_elapsed_seconds
~~~

**Example:**

~~~grs
print vehicle.blocked_elapsed_seconds to log
~~~

**Notes:** Type: Number (s) or null. Access: read-only. Modules: OHT, AMR. Computed on read from the existing blocked_since timestamp; no extra polling state is created.

**Related:** OHT, AMR

### vehicle.waiting_for_station [AMR]

**Purpose:** Returns true while the AMR finished loading/unloading but is waiting for its destination Station slot to free.

**Syntax:**

~~~grs
vehicle.waiting_for_station
~~~

**Example:**

~~~grs
print vehicle.waiting_for_station to log
~~~

**Notes:** Type: Bool. Access: read-only. Modules: AMR. Event-driven: re-evaluated only when the Station frees, not polled.

**Related:** AMR

### load.id [OHT]

**Purpose:** Returns the script Load ID.

**Syntax:**

~~~grs
load.id
~~~

**Example:**

~~~grs
print load.id to log
~~~

**Notes:** Type: Number. Access: read-only. Modules: OHT. 

**Related:** OHT

### load.name [OHT]

**Purpose:** Returns the script Load name.

**Syntax:**

~~~grs
load.name
~~~

**Example:**

~~~grs
print load.name to log
~~~

**Notes:** Type: String. Access: read-only. Modules: OHT. 

**Related:** OHT

### load.vehicle [OHT]

**Purpose:** Returns the claimed/onboard Vehicle handle.

**Syntax:**

~~~grs
load.vehicle
~~~

**Example:**

~~~grs
print load.vehicle to log
~~~

**Notes:** Type: Vehicle or null. Access: read-only. Modules: OHT. 

**Related:** OHT

### load.location [OHT]

**Purpose:** Returns or supplies the off-Vehicle source/location Station.

**Syntax:**

~~~grs
load.location
~~~

**Example:**

~~~grs
print load.location to log
~~~

**Notes:** Type: Number or null. Access: read/write. Modules: OHT. Writes participate in pending scripted transport endpoint binding.

**Related:** load.from / load.source aliases are accepted by transport binding, OHT

### load.destination [OHT]

**Purpose:** Returns or supplies the active delivery destination Station.

**Syntax:**

~~~grs
load.destination
~~~

**Example:**

~~~grs
print load.destination to log
~~~

**Notes:** Type: Number or null. Access: read/write. Modules: OHT. Writes participate in pending scripted transport endpoint binding.

**Related:** load.to / load.target aliases are accepted by transport binding, OHT

### load.onboard [OHT]

**Purpose:** Returns true while the Load is physically onboard its carrier.

**Syntax:**

~~~grs
load.onboard
~~~

**Example:**

~~~grs
print load.onboard to log
~~~

**Notes:** Type: Bool. Access: read-only. Modules: OHT. 

**Related:** OHT

### load.heading [OHT]

**Purpose:** Returns material world yaw in degrees when direction is known.

**Syntax:**

~~~grs
load.heading
~~~

**Example:**

~~~grs
print load.heading to log
~~~

**Notes:** Type: Number (deg) or null. Access: read-only. Modules: OHT. Unlike vehicle.heading, this value is degrees.

**Related:** OHT

### load.is_rotating [OHT]

**Purpose:** Returns true while the material Gripper rotation is active.

**Syntax:**

~~~grs
load.is_rotating
~~~

**Example:**

~~~grs
print load.is_rotating to log
~~~

**Notes:** Type: Bool. Access: read-only. Modules: OHT. 

**Related:** OHT

### load.rotation_remaining [OHT]

**Purpose:** Returns remaining material rotation time in seconds.

**Syntax:**

~~~grs
load.rotation_remaining
~~~

**Example:**

~~~grs
print load.rotation_remaining to log
~~~

**Notes:** Type: Number (s). Access: read-only. Modules: OHT. Returns zero when inactive.

**Related:** OHT

### load.alive [OHT]

**Purpose:** Returns whether the script Load is live.

**Syntax:**

~~~grs
load.alive
~~~

**Example:**

~~~grs
print load.alive to log
~~~

**Notes:** Type: Bool. Access: read-only. Modules: OHT. 

**Related:** OHT

### load.state [OHT]

**Purpose:** Returns created, claimed, onboard, or stored.

**Syntax:**

~~~grs
load.state
~~~

**Example:**

~~~grs
print load.state to log
~~~

**Notes:** Type: String. Access: read-only. Modules: OHT. Derived from current script material ownership/location.

**Related:** OHT

### job.id [OHT]

**Purpose:** Returns the stable ScheduleJob ID.

**Syntax:**

~~~grs
job.id
~~~

**Example:**

~~~grs
print job.id to log
~~~

**Notes:** Type: Number. Access: read-only. Modules: OHT. 

**Related:** OHT

### job.type [OHT]

**Purpose:** Returns current move/retrieve/deliver job type.

**Syntax:**

~~~grs
job.type
~~~

**Example:**

~~~grs
print job.type to log
~~~

**Notes:** Type: String. Access: read-only. Modules: OHT. 

**Related:** OHT

### job.vehicle [OHT]

**Purpose:** Returns the owning Vehicle.

**Syntax:**

~~~grs
job.vehicle
~~~

**Example:**

~~~grs
print job.vehicle to log
~~~

**Notes:** Type: Vehicle or null. Access: read-only. Modules: OHT. 

**Related:** OHT

### job.load [OHT]

**Purpose:** Returns the associated Load for material jobs.

**Syntax:**

~~~grs
job.load
~~~

**Example:**

~~~grs
print job.load to log
~~~

**Notes:** Type: Load or null. Access: read-only. Modules: OHT. 

**Related:** OHT

### job.location [OHT]

**Purpose:** Returns or changes the target Station of an uncommitted job.

**Syntax:**

~~~grs
job.location
~~~

**Example:**

~~~grs
print job.location to log
~~~

**Notes:** Type: Number or null. Access: read/write before commit. Modules: OHT. Committed physical jobs reject location rewrites.

**Related:** OHT

### job.released_us [OHT]

**Purpose:** Returns the script release time in microseconds.

**Syntax:**

~~~grs
job.released_us
~~~

**Example:**

~~~grs
print job.released_us to log
~~~

**Notes:** Type: Number. Access: read-only. Modules: OHT. 

**Related:** OHT

### job.alive [OHT]

**Purpose:** Returns whether the ScheduleJob is live.

**Syntax:**

~~~grs
job.alive
~~~

**Example:**

~~~grs
print job.alive to log
~~~

**Notes:** Type: Bool. Access: read-only. Modules: OHT. 

**Related:** OHT

### job.current [OHT]

**Purpose:** Returns whether the ScheduleJob is selected as current work.

**Syntax:**

~~~grs
job.current
~~~

**Example:**

~~~grs
print job.current to log
~~~

**Notes:** Type: Bool. Access: read-only. Modules: OHT. 

**Related:** OHT

### job.physical_committed [OHT]

**Purpose:** Returns true once SimulationEngine already owns the physical route for this ScheduleJob.

**Syntax:**

~~~grs
job.physical_committed
~~~

**Example:**

~~~grs
print job.physical_committed to log
~~~

**Notes:** Type: Bool. Access: read-only. Modules: OHT. #30 P4: source/destination Station, assigned/pickup/setdown/completed timestamps, and cancel state/reason are Not Implemented as ScheduleJob Attributes -- the current ScheduleJob struct does not own that state, and this Issue does not fabricate a sidecar owner for it.

**Related:** OHT
