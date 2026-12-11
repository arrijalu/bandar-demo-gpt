# Be a Whale — frontend

Live: https://arrijalu.github.io/bandar-demo-gpt/ · Contracts + tests:
https://github.com/arrijalu/be-a-whale

Sealed-tape multiplayer trading game on Zama FHEVM (Ethereum Sepolia,
mock funds, no prizes). Build a hidden position, buy exit capacity
with tools (capacity, never price), outlast rivals before the sealed
historical tape ends.

## Judge path (5 minutes)

1. Open the live site — live phase/joinability for every room is read
   from Sepolia on the welcome page, before any wallet connection.
2. **Practice** is the default route: 8 rounds × 30s, no ladder at
   stake. Needs a Sepolia wallet + a little free test ETH for gas
   (~15.67M gas per ACT; the 200,000 bankroll is mock).
3. No wallet? The 🎮 demo is fully simulated, and the completed
   Practice 9001 mirror (finalized standing 195,065 / −4,935, pool
   draw index 7 verified) reads live from chain with no wallet.
   In-room: queue moves and sign together (1 approval on
   EIP-5792 batch wallets; the contract has no multicall/relayer
   entrypoint, so other wallets sign per action), a
   what-you-see-vs-crowd confidentiality panel, and a fairness panel
   that recomputes the 8-tape pool root in-browser.
4. Ranked S11 / Liquidation S12 use operator-known tapes committed
   before play. Pool Ranked S13 and Practice draw the tape on-chain
   (encrypted FHE randomness) from 8 committed candidates known to
   the operator, who cannot enter those rooms. Commitment is
   integrity, not secrecy from the operator — see "Trust & tests"
   on the welcome page for the exact limits.

## Layout

- `index.html` — welcome + room markup/styles (single file by design).
- `src/app.js` — room UI, judge quickstart, ACT flow. Light bundle:
  no ethers/Zama until the real room is entered.
- `src/chain.js` — ethers + Zama SDK, lazy chunk on room entry.
- `src/demo.js` — no-wallet simulated game, lazy chunk on tap.
- `src/seasons.js` — season addresses + shared economy constants.
- `src/judge-status.js` — pure joinability labelling (unit-tested).
- `src/room3d.js` — vendored Three.js stage, separate lazy bundle.
- `build.mjs` — esbuild code-split into `dist/` (what Pages serves),
  bundle cache-busted by content hash.

## Develop

```sh
npm install
npm test        # node --test: judge-status + season invariants
npm run build   # writes dist/
```

Deployment is `dist/` pushed to the `bandar-demo-gpt` Pages repo;
verify by comparing live `index.html`/`bundle.js` md5 against `dist/`.
