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
