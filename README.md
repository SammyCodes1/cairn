# Cairn

A one-night adventure on the Lofi ridge, built for CLAY Hackathon III.

You are carrying a satchel to the lodge. A crate above the trees holds a lamp, a rope, and a fish. Your hands close around one. Warmth starts at 5. The lodge opens for a lamp, a radio call, or the tin from the mast. Dawn costs two warmth. The same steps are the game in the browser and the `cairn::trail` Move package.

## Play

Open `index.html`. Keys 1, 2, and 3 pick a step. The browser remembers the trail in local storage.

Three ways through:

- Lamp, walk the rim, sneak, keep walking, knock.
- Rope, cross, sneak, call or climb, knock.
- Fish, walk the rim, leave the fish, keep walking, wait for dawn.

## Check the rules

```powershell
Set-Location C:\Users\USER\cairn
node --test test/rules.test.js
Set-Location C:\Users\USER\cairn\packages\cairn
sui move test
```

Published on Sui testnet.

- Package: `0x5b690fc2edeafe8c7de1ff85e45c24f273fed0be188c0e5ab8929a92467e2ebd`
- Publish transaction: `F2ZvBNhPhcRFsdAjqVPzWMh35uiYQWtkdi6XgH5RC9Ar`
- UpgradeCap: `0xb31b59869454d2497437febadc81d857cb772c8819f9e35d4678d669e5e882d1`
- Lamp trail: `0x24c565a7ec5f40d35dd2c69696815452e5ca3bfc01e3e3802129104d6914d4a7` in `H4jqtmYJJzied4yJpNJdfbWgi3jpK8eNAaECkyBH6hwJ`
- Rope trail: `0x98fbd72e4c90d1b62081e1093f4c9fb418290179d586e6895ccc6a40b5469b38` in `DG4yFfxN53j22bQBMAAtPepQdNVFwNzeiGzc5BfFxUnJ`
- Fish trail: `0xb3830852ddb96ddb7ef5c09039aa6ab4e4af395e0ec19fff08017fe3f63be326` in `CAZrL2ouTG5JhnAh2npo2q7ZjLbpCpkmp3Fo1xoe3REY`

Each of those trails ended at the lodge. Explorer: `https://suiscan.xyz/testnet/object/` plus the package id.

## Contest

CLAY III runs through 31 Dec 2026 on Sui. The Lofi mini-game track fits this. A submission wants a public repo, a 3–5 minute demo, a square logo (`logo.svg`), and a description. Website and package id are optional.
