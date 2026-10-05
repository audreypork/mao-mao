# Mao-Mao

A cozy 3D cat café game. The browser game lives in `dist/` and requires no build step.

## Play locally

```sh
python3 -m http.server 5173 --directory dist
```

Open `http://localhost:5173`. Use WASD or the arrow keys to move, F to interact, V to switch camera view, and R to rotate selected furniture between rounds.

In first-person view, click the kitchen to capture the mouse for continuous turning. Mouse look requires browser pointer lock; if capture is unavailable in an embedded preview, open the game in a desktop browser. Escape releases captured mouse control.

## Saved games

Choose one of three browser-local slots after opening the café. Each slot displays its round and cash, and stores the character look, kitchen layout, purchases, ingredients, and kitchen preparation progress. Slots show the upcoming round and cash as **Round X • $XX**. Older saves made during service return to preparation for that same round, with its starting cash and milk.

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

After passing round 3, buy a matcha station for $30, then its automatic upgrade for $50. The upgrade mixes and pours a clean cup in four seconds. Manual stations keep their scoop, water, and whisk steps. Passing round 3 celebrates the matcha unlock before shopping. Matcha sells for $10 per drink, with a $1 milk bonus.

Milk matcha unlocks with the automatic matcha machine. Take milk from the fridge and press F at the matcha station to add it before or after preparation. If you picked up plain matcha, press F at an empty matcha station to put it back, then bring milk there. The coffee machine cannot add milk to matcha. Milk matcha earns the same $1 milk bonus as milk coffee.

From round 5, upgrade an existing fridge with a $60 freezer. Carry a finished coffee or matcha, with or without milk, to the fridge and press F to add ice. Ice is unlimited and works from any side of the fridge. The first order after the freezer upgrade is an iced coffee: make the coffee normally, then a one-time prompt explains how to add ice. “Brewster in training” stays active with the timer paused until ice is added. Customers only request iced drinks after the freezer is purchased; orders distinguish hot and iced drinks.

## Checks

```sh
node --test tests/*.mjs
```

Production hosting is configured by `.openai/hosting.json`. The GitHub source repository remains private; the playable site can be shared independently.

## Early-round balance

| Round | Duration | Single-drink patience | Two-drink orders with milk available |
| --- | --- | --- | --- |
| 1 | 90 seconds | 45 seconds | Every fifth customer if stocked early |
| 2 | 90 seconds | 45 seconds | Every fifth customer if stocked early |
| 3 | 90 seconds | 45 seconds | Once, at the first eligible fifth customer |
| 4 | 90 seconds | 45 seconds | Every fourth customer |
| 5 | 90 seconds | 45 seconds | Every third customer |

Normally milk is first available in round 3, so rounds 1–2 have single-drink orders. Round 3 allows at most one double order. From round 4, an installed matcha station makes the second customer request three drinks, exactly once per round; the opening customer stays a single order for onboarding. All orders retain the original 45 seconds of patience. Drinks can be served in any order and pay individually; all delivered cups return, including after a partially served customer times out. Milk requests are limited to available servings. Later rounds currently reuse round 5’s settings. This is an initial balance pass pending playtesting. At 90 seconds, rounds pass if sales earned during that round meet the target: $25, $40, $60, $80, $100, $115, $130, and $150 for rounds 1–8 ($150 thereafter). Starting cash does not count; purchases happen between rounds and do not reduce a completed result. Reaching the target early lets players continue earning until the timer ends. A customer counts immediately on receiving their final drink, once per order, without waiting for cup returns. The HUD shows progress and the upgrade shop shows the result. Passing unlocks the next round; failing retries the same round, retaining earnings, remaining groceries, and upgrades.

Run all checks with `node --test tests/*.test.mjs tests/*.mjs`.

Third-star station upgrades cost $100 each and double processing speed: coffee brews in 1.25 seconds, the sink washes in 1 second, and automatic matcha takes 2 seconds. Coffee and sink retain both slots. Each requires the previous upgrade.

Matcha unlocks after passing round 3 with a celebration, and pays $10 per drink ($11 with milk). Round 3 allows at most one double order; three-drink orders start in round 4. Freezer purchases unlock before round 5 after passing round 4.
