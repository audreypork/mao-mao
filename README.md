# Mao-Mao

A cozy 3D cat café game. The browser game lives in `dist/` and requires no build step.

## Play locally

```sh
python3 -m http.server 5173 --directory dist
```

Open `http://localhost:5173`. Use WASD or the arrow keys to move, F to interact, V to switch camera view, and R to rotate selected furniture between rounds.

In first-person view, click the kitchen to capture the mouse for continuous turning. Mouse look requires browser pointer lock; if capture is unavailable in an embedded preview, open the game in a desktop browser. Escape releases captured mouse control.

## Two-player co-op (first version)

1. Finish choosing your cat, then use the two-person icon at the top left.
2. Choose a 4–12 character game code and create a room.
3. Share the invite link and code separately with your friend.
4. Either player can rearrange the kitchen and open the shared upgrade shop. Purchases need both players to approve; either can cancel. The host starts rounds.

Both players share customers, earnings, equipment, cups, and the upgrade shop, with independent hands and station close-ups. Start/end chimes play on both devices. New equipment follows the proposing player’s cursor after approval; existing equipment upgrades in place. Pending votes are cancelled if a player disconnects. Only one player can use a given station at a time. The host tab must remain open; closing it ends the room. Guests can retry joining the same open room after a connection loss. A disconnected guest's carried item is returned through the return counter when space permits.

Networking uses pinned PeerJS 1.5.5 (vendored with its license), its hosted signaling service, and its default STUN/TURN configuration. Gameplay travels over a reliable WebRTC data channel. No API key, camera, or microphone permission is required. This first version depends on the availability of those services; some restricted networks may fail to connect. It has no dedicated authoritative server, host migration, or saved room recovery after the host closes.

The host runs the shared simulation and validates in-range actions. Guests send movement and station-scoped, token-protected updates; completed manual work hands back to the host. Room admission checks the chosen code before sending any game state. The code is a casual invite gate, not an account/password system or anti-cheat boundary.

## Checks

```sh
node --test tests/milk.test.mjs tests/matcha.mjs tests/multiplayer.test.mjs
```

Production hosting is configured by `.openai/hosting.json`. The GitHub source repository remains private; the playable site can be shared independently.

## Early-round balance

| Round | Duration | Single-drink patience | Two-drink orders with milk available |
| --- | --- | --- | --- |
| 1 | 90 seconds | 45 seconds | Every fifth customer if stocked early |
| 2 | 90 seconds | 45 seconds | Every fifth customer if stocked early |
| 3 | 90 seconds | 45 seconds | Every fifth customer |
| 4 | 90 seconds | 45 seconds | Every fourth customer |
| 5 | 90 seconds | 45 seconds | Every third customer |

Normally milk is first available in round 3, so rounds 1–2 have single-drink orders. An installed matcha station makes the second customer request three drinks, exactly once per round; the opening customer stays a single order for onboarding. All orders retain the original 45 seconds of patience. Drinks can be served in any order and pay individually; all delivered cups return, including after a partially served customer times out. Milk requests are limited to available servings. Later rounds currently reuse round 5’s settings. This is an initial balance pass pending playtesting. At 90 seconds, rounds pass if fully served customers meet the target: 3, 4, 4, 5, and 6 for rounds 1–5 (6 thereafter). A customer counts immediately on receiving their final drink, once per order, without waiting for cup returns. The HUD shows progress and the upgrade shop shows the result. Passing unlocks the next round; failing retries the same round, retaining earnings, remaining groceries, and upgrades.

Run all checks with `node --test tests/*.test.mjs tests/*.mjs`.
