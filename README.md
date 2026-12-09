# Mao-Mao

A cozy 3D cat café game. The browser game lives in `dist/` and requires no build step.

## Play locally

```sh
python3 -m http.server 5173 --directory dist
```

Open `http://localhost:5173`. Use WASD or the arrow keys to move, F to interact, V to switch camera view, and R to rotate selected furniture between rounds.

In first-person view, click the kitchen to capture the mouse for continuous turning. Mouse look requires browser pointer lock; if capture is unavailable in an embedded preview, open the game in a desktop browser. Escape releases captured mouse control.

Only the initial kitchen setup requires every inventory item to be placed. After the first shift starts, stored furniture, spare machines and new rewards may remain in inventory without blocking later shifts. Reward inventory panels can be closed.

## Saved games

Choose one of three browser-local slots after opening the café. Each slot displays its round and cash, and stores the character look, kitchen layout, purchases, ingredients, and kitchen preparation progress. Slots show completed shifts (days played) and current cash as **X shifts played • $XX**. Older saves made during service return to preparation for that same round, with its starting cash and milk.

Use **Saved games** in the café or pause menu to save into an empty slot, confirm an overwrite, load a slot, or start a new game. Saving and loading are only available during kitchen preparation, never during service. Games are saved only when you explicitly choose Save or Overwrite. Starting or finishing a round, returning to the main menu, and closing the page never save automatically. Starting or loading another game does not silently overwrite the café you are leaving.

Saves belong to this browser and site; they are not cloud accounts or downloadable files. Clearing site data removes them. Saving and loading are available in solo play; leave a co-op room before managing saves.

## Two-player co-op (switched off)

Co-op is currently switched off: `MULTIPLAYER_ENABLED` in `dist/features.js` is `false`, so the Multiplayer buttons are hidden, `?room=` invite links are ignored, and PeerJS is never loaded. The co-op code is kept as-is; set the flag to `true` to bring it back. The notes below describe co-op when it is on.

1. Finish choosing your cat, then use the two-person icon at the top left.
2. Choose a 4–12 character game code and create a room.
3. Share the invite link and code separately with your friend.
4. Either player can rearrange the kitchen and open the shared upgrade shop. Purchases need both players to approve; either can cancel. The host starts rounds.

Both players share customers, earnings, equipment, cups, and the upgrade shop, with independent hands and station close-ups. Start/end chimes play on both devices. New equipment opens in the proposing player’s inventory after approval, ready to drag into the kitchen; existing equipment upgrades in place. Pending votes are cancelled if a player disconnects. Only one player can use a given station at a time. The host tab must remain open; closing it ends the room. Guests can retry joining the same open room after a connection loss. A disconnected guest's carried item is returned through the return counter when space permits.

Networking uses pinned PeerJS 1.5.5 (vendored with its license), its hosted signaling service, and its default STUN/TURN configuration. Gameplay travels over a reliable WebRTC data channel. No API key, camera, or microphone permission is required. This first version depends on the availability of those services; some restricted networks may fail to connect. It has no dedicated authoritative server, host migration, or saved room recovery after the host closes.

The host runs the shared simulation and validates in-range actions. Guests send movement and station-scoped, token-protected updates; completed manual work hands back to the host. Room admission checks the chosen code before sending any game state. The code is a casual invite gate, not an account/password system or anti-cheat boundary.

## Matcha and iced drinks

After making $60 profit in one shift, buy a matcha station for $30. Its $40 automatic upgrade unlocks at $80 shift profit. The upgrade mixes and pours a clean cup in four seconds. Manual stations keep their scoop, water, and whisk steps. Reaching the matcha profit target celebrates the unlock before shopping. Matcha sells for $10 per drink, with a $1 milk bonus.

Milk matcha unlocks with the automatic matcha machine. Take milk from the fridge and press F at the matcha station to add it before or after preparation. If you picked up plain matcha, press F at an empty matcha station to put it back, then bring milk there. The coffee machine cannot add milk to matcha. Milk matcha earns the same $1 milk bonus as milk coffee.

The fridge is delivered directly to inventory after a $25-profit shift; Clover’s call is temporarily disabled. Once placed, the fridge supplies unlimited milk. Carry coffee or matcha to it and press F to add cold milk. The separate ice dispenser arrives in inventory after an $80-profit shift and supplies unlimited ice once placed. There is no freezer purchase, grocery checkout, ingredient balance, or stock display. The first ice lesson still pauses the shift until ice is added; milk preparation and its lesson remain in place. Milk drinks require the fridge; iced drinks additionally require the placed ice dispenser.

## Checks

```sh
node --test tests/*.mjs
```

Production hosting is configured by `.openai/hosting.json`. The GitHub source repository remains private; the playable site can be shared independently.

## Early-round balance

| Round | Duration | Single-drink patience | Two-drink orders with milk available |
| --- | --- | --- | --- |
| 1 | 90 seconds | 45 seconds | Every fifth customer if fridge available |
| 2 | 90 seconds | 45 seconds | Every fifth customer if fridge available |
| 3 | 90 seconds | 45 seconds | Once, at the first eligible fifth customer |
| 4 | 90 seconds | 45 seconds | Every fourth customer |
| 5 | 90 seconds | 45 seconds | Every third customer |

Normally milk is first available in round 3, so rounds 1–2 have single-drink orders. Round 3 allows at most one double order. From round 4, an installed matcha station makes the second customer request three drinks, exactly once per round; the opening customer stays a single order for onboarding. All orders retain the original 45 seconds of patience. Drinks can be served in any order and pay individually; all delivered cups return, including after a partially served customer times out. Milk requests require the placed fridge; ingredient use does not limit orders. Later rounds currently reuse round 5’s settings. This is an initial balance pass pending playtesting. At 90 seconds, rounds pass if sales earned during that round meet the target: $25, $40, $60, $80, $100, $115, $130, and $150 for rounds 1–8 ($150 thereafter). Starting cash does not count; purchases happen between rounds and do not reduce a completed result. Reaching the target early lets players continue earning until the timer ends. A customer counts immediately on receiving their final drink, once per order, without waiting for cup returns. The HUD shows progress and the upgrade shop shows the result. Passing unlocks the next round; failing retries the same round, retaining earnings, equipment, and upgrades.

Run all checks with `node --test tests/*.test.mjs tests/*.mjs`.

Machines now have four levels: manual with one slot, automatic with one slot, automatic with two slots, and automatic with three slots. Upgrades belong to the selected machine and cost $25, $75, and $100. An additional manual machine costs $30 and needs a free counter; matcha still requires its existing unlock. Older saves retain purchased speed bonuses on their original machines.

Matcha unlocks after a $60-profit shift with a celebration, and pays $10 per drink ($11 with milk). Round 3 allows at most one double order; three-drink orders start in round 4.


## Machine architecture

`dist/machines.js` owns machine creation, migration, slot views, reset, and validation. Production machines are records in `kitchen.stations` with stable `id`, `type`, `level`, placement, and `slots`. Each slot stores its input, recipe-specific production, and wash detail/timer. `machineSlotState(machine, index)` exposes input, progress, and output without duplicating derived state. Coffee's milk jug belongs to its machine; player hands, fridge access, lessons, and customer state remain shared.

`machineView(kitchen, id, slotIndex)` adapts the existing manual coffee, matcha, and sink gesture functions to a specific machine. The root's old production properties are non-enumerable compatibility aliases to the first machine of each type, for existing onboarding consumers. New production code should use machine IDs and slot views, not those aliases. Future recipes can extend a slot's serializable input/production data and its output projection while keeping the same placement and ownership model; no new recipes or cup formats are introduced here.

`machine-shop.js` handles repeat machine purchases and upgrades by ID, including reservation of counter space for stored machines. `machine-render.js` draws all machine contents and creates a timer for each slot. The world advances each machine through the existing recipe functions, skipping only the machine held by a remote lease. Multiplayer patches are scoped to the lease's machine ID. Protocol version 9 requires both players to reload onto the same game version.

Legacy saves migrate on read without changing money, rounds, placement, or existing production. Coffee/sink levels 0–3 become 1–4; manual/automatic/high-speed matcha becomes levels 1/2/3. Paid speed bonuses are retained with `legacySpeed`. Saves still use the existing three storage slots and remain restricted to preparation between rounds. Older in-service checkpoints retain the existing restart-at-preparation policy.

Coverage includes independent same-type machines, three simultaneous slots for every machine type, individual purchasing/upgrades, manual interactions, migration and save round-trips, per-machine leases, and render invalidation. Run `node --test tests/*.test.mjs`. Browser smoke verification covered loading a legacy save, buying and placing a second coffee machine, upgrading only that machine to level 4, showing three timers, and reloading both machines.

Follow-up verification: run a real two-browser multiplayer playthrough, including disconnect/reconnect during manual work. Cosmetic follow-up: give level-4 machines dedicated three-slot hardware artwork and extend the original sink bubble effect to additional sinks. The third cup and timer already render independently. Recipes, employees, progression, and fridge behavior are outside this refactor.


## Ingredient recipes

`dist/recipes.js` is the source of truth for the nine orderable recipes. Cups carry immutable ingredient sets in a compact string format: established combinations keep their legacy save/network keys, while unfinished combinations use ingredient keys such as `coffee+matcha`. Always use `ingredients`, `containsIngredient`, `addIngredient`, and `recipeForCup` rather than parsing names. Milk cartons remain a separate inventory item. Production slots retain the incoming cup as `inputCup` metadata and the resulting ingredient set as `drink`; moving a cup clears its previous inventory location.

Coffee and matcha machines accept compatible partially filled cups. Dirty matcha can start at either machine; milk and ice are preserved across transfers. To make a matcha latte with manual equipment, prepare the milk in the coffee machine's jug, then bring the matcha cup to that machine. Automatic matcha machines also retain their direct milk addition interaction. There is no mixing counter or merging of filled cups. Milk is unlimited from a placed fridge; ice is unlimited from a placed ice dispenser. Customers order only complete recipes supported by placed equipment; legacy iced-matcha tickets can still be served, but new tickets use the nine-recipe menu.

`missingIngredients(cup, recipe)` and `nextStations(cup, recipe)` expose planning information for future automation without implementing employee behavior. Machine levels and shift duration are unchanged. Save keys remain compatible; multiplayer protocol 14 requires both players to reload. Run `node --test tests/*.mjs` for recipe, cup lifecycle, machine, save, multiplayer patch and existing regression coverage.


## Fridge and hiring phone

Every matcha station includes a milk steamer: adding a carton at the station makes hot matcha milk, including on manual equipment. Taking a matcha cup to the fridge adds cold milk instead. Successful fridge pours play a short milk-pouring sound, and carton pickup has its own cue; both respect mute.

The fridge supplies unlimited milk after placement and arrives as a $25-profit inventory reward, without a call. At $100 completed-shift profit, Clover calls with her portrait, typed dialogue and speech sounds. Start opens a minimal timesheet: named staff portraits, individual station assignments, area-based daily wages, a wage total, ＋ Hire, remove buttons and Done.

Each placed coffee or matcha machine has a numbered assignment (Coffee 1, Coffee 2, Matcha 1). Players can hire one cat per machine while they can afford total wages. Assigning an occupied machine swaps the two staff assignments. Done brings the cats into the kitchen at their assigned machines. Hiring and assignments persist in saves. Wages are deducted at the end of each worked shift; no debt is incurred if funds are insufficient. Removed or stored machines do not silently redirect staff to a different machine.

Staff reserve waiting orders, walk along clear floor to collect real cups, carry them to their assigned machine, and use normal brewing time. For hot lattes they walk to a placed fridge, carry milk back and steam it at their station. Cold orders receive unmilked coffee or matcha bases for players to finish with cold milk and ice. Existing drinks, carried cups and in-progress work count toward demand. Blocked paths, player-occupied machines and missing supplies make staff wait. Players collect and serve the drinks. The host owns staffing and production in co-op; protocol 21 requires both players to refresh.

Automatic matcha costs $40, and its automatic upgrade unlocks at $80 profit in one shift. Existing saved machines without a purchase-shift record remain upgradeable. Ice additions play a short clinking sound and respect mute.

Run all tests with `node --test tests/*.mjs`. Staff appear with a short arrival animation, walk between stations and visibly carry cups or milk.

Player-facing text uses shifts. `round` remains an internal compatibility key for difficulty, saves and multiplayer. `shiftsCompleted` counts every finished shift, including missed targets; abandoned/restarted shifts do not count. Legacy saves infer completed days from their saved number because historical retries were not recorded.

For an iced latte, brew coffee, carry the glass to the fridge to add cold milk, then add ice at the dispenser. Taking a milk carton to the coffee machine always starts steaming automatically; there is no temperature-choice menu.

The primary iced-latte flow is coffee → fridge (cold milk) → ice dispenser. Profit is sales minus that shift’s wages; wallet balance and day number do not unlock equipment. Thresholds: fridge $25, matcha $60, ice dispenser and matcha automation $80, hiring $100. Existing equipment is preserved. Older saves without verified profit history keep their owned equipment, but unverified historical earnings do not grant new unlocks. Future completed shifts record net profit.

Steamed-milk drinks cannot receive ice. Cold milk added at the fridge is stored as a `cold:` cup until ice is added; it cannot satisfy a hot-latte order. Temperature state survives cup transfers, saves and multiplayer patches. Existing untagged milk drinks are treated as hot, while existing iced drinks remain iced.

Milk added at a matcha station now steams for three seconds (faster with machine upgrades), with temperature and progress before the drink is ready. Staff use the same station milk process. Hot drinks have animated steam; fridge milk and ice make cold drinks without steam. Co-op protocol 22 requires both players to reload.

Clover offers three saved candidates per completed-shift cycle, with distinct movement speeds and saved square movement areas. Reopening the phone or restoring a save keeps the shortlist. One new cat may be hired each shift; removing them does not reset that allowance. Hires persist; choose a specific machine. Each worker’s fixed square movement area follows that machine’s operating tile. All walking routes, including cup and milk pickup detours, stay inside that area. On-duty specialists assigned to their matching machine add one $1 specialty tip per matching served drink, without stacking. The $25-profit fridge gift is unchanged. Co-op protocol 28 requires both players to reload.

Recruitment has two pages: choose one cat (or skip), then assign machines. Selection is locked for the shift after hiring or skipping; closing and reopening cannot return to candidates. Work radii are fixed personal capabilities, never editable.

Each waiting drink has a stable ticket ID and one staff owner, claimed before travel or preparation. Tickets bind to real cups across machine handoffs, including dirty matcha. Staff can prepare different tickets in parallel and be reassigned through Clover during a shift without resetting an existing cup. Speech bubbles explain blocked paths, missing clean cups, busy stations and full machines, and clear when work resumes. Hiring remains between shifts only. Co-op protocol 26 requires both players to reload.


### Animal customer and employee art

Customers now use four business-mouse models with round pink ears, whiskers, thin tails, suits and ties. Hired employees use dog models with floppy ears, muzzles and short tails; their phone portraits use the same models. The playable and co-op cats retain their customization. These are native procedural 3D assets using the existing rounded geometry and materials, not external sprite sheets; no replacement art files are outstanding.

Mice share the baristas’ rounded bodies, short legs and limb pivots, with suit colors and ties replacing aprons. Cup rendering uses the shorter rig’s hand height. Dogs share the barista clothing, recoloring and animation rig, including trouser deformation and blinking. Customer phases, staffing tasks, paths, collision, saves and multiplayer state are unchanged by this art update. Preview idle/walk and rotation at `characters.html`. Rig compatibility is covered by `tests/animal-character-rigs.test.mjs`.

## Worker areas and counter clearance

Hover a worker to see its assigned square movement area. Baristas normally have a 3×3 area (9 tiles, 95% of candidates), with rare 4×4 (4.5%) and very rare 5×5 (0.5%) hires. Their daily wages are $15, $20, and $25 respectively, paid once at the end of the shift. The shortlist and movement ability stay fixed across save/reload and station reassignment. Existing hires default to 3×3.

Areas follow the operating tile in front of the assigned machine and shift inward at kitchen edges. Furniture remains blocked; workers cannot detour outside their area. Players and workers cannot walk through each other. All gameplay counters, including serving and returns, share a 0.96-unit top (midway between the former service and preparation heights). Equipment and cups follow that height; character clearance and customer approach lanes keep bodies outside counters. Co-op peers must refresh to use the updated movement rules.

Serving tray: buy once for $200 in Stations to carry two cups, empty, full or dirty. Picking up another cup fills the second slot; Q or the Swap cups button chooses the active cup. Serving or placing it moves the remaining cup into your hand. Both slots are synchronized in co-op and recovered on disconnect.

Dirty matcha handoffs support either base first. A coffee-first barista adds hot milk before releasing the latte for matcha; matcha-first cups receive espresso and milk at coffee. A single ticket owner holds each cup through their step, and pending base handoffs take priority over starting another multi-base cup to avoid single-slot machine deadlocks. Iced recipes never use steamed milk.
