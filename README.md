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
2. **Practice** is the default route: 8 rounds × 30s, no ranking
   score at stake. **“Main tanpa MetaMask”** creates a temporary
   wallet in the browser (key in localStorage only, never sent to a
   server), requests free Sepolia test ETH from the steward drip
   (`POST {address}` → `{txHash, amount}`; endpoint configured in
   `src/guest-config.js`), and auto-seats you. Your own
   Phantom/MetaMask/Rabby still works via Connect wallet.
3. The **proof receipt** section reads a completed season live:
   pool commitment recomputed in-browser, draw tx, mirror, operator
   exclusion, full-round tx links, trust limits, plus a
   “try to read a rival's book” decrypt attempt that must be refused.
   The 🎮 demo is fully simulated, and the completed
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
- `src/guest-config.js` — drip endpoint + Practice bot addresses
  (steward integration point; bots get a visible 🤖 BOT label).
- `src/guest-wallet.js` / `src/proof.js` — pure guest-funding and
  proof-receipt/leaderboard logic (unit-tested).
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
