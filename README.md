# Mao-Mao

A cozy 3D cat café game. The browser game lives in `dist/` and requires no build step.

## Play locally

```sh
python3 -m http.server 5173 --directory dist
```

Open `http://localhost:5173`. Use WASD or the arrow keys to move, F to interact, V to switch camera view, and R to rotate selected furniture between rounds.

In first-person view, click the kitchen to capture the mouse for continuous turning. Mouse look requires browser pointer lock; if capture is unavailable in an embedded preview, open the game in a desktop browser. Escape releases captured mouse control.

## Saved games

Choose one of three browser-local slots after opening the café. Each slot displays its round and cash, and stores the character look, kitchen layout, purchases, ingredients, and kitchen preparation progress. Slots show completed shifts (days played) and current cash as **X shifts played • $XX**. Older saves made during service return to preparation for that same round, with its starting cash and milk.

Use **Saved games** in the café or pause menu to save into an empty slot, confirm an overwrite, load a slot, or start a new game. Saving and loading are only available during kitchen preparation, never during service. Games are saved only when you explicitly choose Save or Overwrite. Starting or finishing a round, returning to the main menu, and closing the page never save automatically. Starting or loading another game does not silently overwrite the café you are leaving.

Saves belong to this browser and site; they are not cloud accounts or downloadable files. Clearing site data removes them. Saving and loading are available in solo play; leave a co-op room before managing saves.

## Two-player co-op (first version)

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

The fridge supplies unlimited milk after placement. It is delivered automatically after a $25-profit shift while Clover’s phone storyline is disabled. The old story module remains dormant for a later return; saved story progress and existing fridges are retained.

The fridge arrives as an inventory reward with an unlock celebration and no call. Clover calls when hiring unlocks to introduce hiring and shift management through the phone. The phone hires one cat barista. Hiring unlocks after a completed shift makes at least $100 profit, independently of wallet balance. Best shift earnings persist in saves and multiplayer snapshots. The barista costs $20 at the beginning of each worked shift, with no upfront fee. Between shifts, the phone can schedule the barista to work or give them time off without wages. If there is insufficient cash, she sits that shift out without debt. Her wage is deducted before the shift’s revenue baseline is set.

The phone provides hiring and coffee/matcha job selection. Each shift begins with an assignment confirmation; matcha requires a placed station. The hired cat stays in the kitchen between shifts and works beside the assigned station during service. The barista starts coffee or matcha only when a waiting order needs that ingredient, using an available clean cup and normal production time. Existing coffee in machines, on counters, or held by either player counts toward demand. Finished coffee stays at the machine for players to finish or serve; the barista does not serve or wash cups. Staff work pauses with gameplay and onboarding. The host owns hiring, payroll, and brewing in multiplayer. Existing staff hires become baristas.

Automatic matcha costs $40, and its automatic upgrade unlocks at $80 profit in one shift. Existing saved machines without a purchase-shift record remain upgradeable. Ice additions play a short clinking sound and respect mute.

Run all tests with `node --test tests/*.mjs`. Future staff polish includes walking, carrying animations, and additional employees; this first version intentionally uses timed assistance.

Player-facing text uses shifts. `round` remains an internal compatibility key for difficulty, saves and multiplayer. `shiftsCompleted` counts every finished shift, including missed targets; abandoned/restarted shifts do not count. Legacy saves infer completed days from their saved number because historical retries were not recorded.

For an iced latte, brew coffee, carry the glass to the fridge to add cold milk, then add ice at the dispenser. Taking a milk carton to the coffee machine always starts steaming automatically; there is no temperature-choice menu.

The primary iced-latte flow is coffee → fridge (cold milk) → ice dispenser. Profit is sales minus that shift’s wages; wallet balance and day number do not unlock equipment. Thresholds: fridge $25, matcha $60, ice dispenser and matcha automation $80, hiring $100. Existing equipment is preserved. Older saves without verified profit history keep their owned equipment, but unverified historical earnings do not grant new unlocks. Future completed shifts record net profit.

Steamed-milk drinks cannot receive ice. Cold milk added at the fridge is stored as a `cold:` cup until ice is added; it cannot satisfy a hot-latte order. Temperature state survives cup transfers, saves and multiplayer patches. Existing untagged milk drinks are treated as hot, while existing iced drinks remain iced.
