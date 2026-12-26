# LOOP
**Less debt. No new money.**

[Live demo](https://loop-clearing.pages.dev/) · [Simulator](https://loop-clearing.pages.dev/demo) · [Testnet receipts](https://loop-clearing.pages.dev/history) · [Verify a receipt](https://loop-clearing.pages.dev/dashboard#verify)

When businesses owe one another in a circle, the smallest bill is an amount each can offset against both its payables and receivables. LOOP computes that minimum on encrypted amounts using Zama FHE. The last approval subtracts it from each invoice. No funds move. A zero invoice prevents any offset.

## BNB Privacy Hackathon — Zama track

In our four-wallet test, the restaurant rejected a ₦450,000 invoice. The market replaced it with ₦350,000. All four wallets approved the revised round. The businesses shared these synthetic results.

| Debtor → creditor | Corrected invoice | Remaining |
|---|---:|---:|
| Restaurant → Farmer | ₦500,000 | ₦200,000 |
| Farmer → Logistics | ₦400,000 | ₦100,000 |
| Logistics → Market | ₦300,000 | ₦0 |
| Market → Restaurant | ₦350,000 | ₦50,000 |
| Total | ₦1,550,000 | ₦350,000 |

[Contract](https://testnet.bscscan.com/address/0xF23c5dA19E2BBCcc27e9A70942d1434df7D356c8) · [Dispute](https://testnet.bscscan.com/tx/0xb089478f36a556d0ddb3bb8211a9ca19037c543897de541c05ceb2527df3c197) · [Final approval](https://testnet.bscscan.com/tx/0xc2657b6df412385baaa4d8e4eb140a50f002e977048fefe5a56bb25a645ec218) · [Receipt JSON](public/clearing.json)

Use Activity to download the receipt and Dashboard to verify it. Verification checks public state and encrypted references through a trusted RPC. Plaintext amounts rely on participant disclosure. Addresses, timing, approvals and disputes are public. Participants can infer information from their own balances. Use synthetic test data only.

## Current build and local setup
Start with Node 22 or 24. Run `node server.js` here, then open http://127.0.0.1:8791/demo.html in Chrome. Stop the previous server first. Use the same browser profile, host and port for your saved history.

* Simulator and Dashboard practice let you change the unit without applying any exchange rate. The homepage and original Activity example remain in naira.
* Choose a single public unit before estimating a new circle. The new LoopCurrency contract fixes it at deployment. NGN, USD, EUR, GBP, GHS, KES, INR and BRL use up to two decimal places. USDT and USDC use six as an invoice convention. No token contract, funds, price feed or conversion is involved. Gas uses test BNB.
* Encrypted values represent whole minor units in unsigned 64-bit integers. Use a decimal point without separators. Excess precision is rejected. The public commitment includes the unit and precision. The saved dashboard groups totals by code. Original Loop contracts remain readable in the desk. Plus contracts retain whole naira and their old proof format.
* To revisit the four-party Plus case, open http://127.0.0.1:8791/desk.html#circle=0xF23c5dA19E2BBCcc27e9A70942d1434df7D356c8 or use the saved invite to retain participant labels. That contract cannot change currency.
* New currency contracts have only local mock FHE validation. Use synthetic invoice amounts on BSC testnet. In source run npm ci, npx hardhat compile, node currency-build.js and npm test. Keep previous artifacts for legacy runtime matching. Run currency_ui.py and mixed_ui.py with Playwright and the local server for simulator and mocked mixed-wallet coverage.
* The instructions below are historical documentation for earlier builds. The four-party Plus deployment completed on BSC testnet in block 150788655. The latest currency variant has been tested locally only.

# LOOP Plus · local test build

Start with `node server.js` from the extracted folder. Open http://127.0.0.1:8791/dashboard.html for the multi-business simulator. The links below point to the original published version. The new contract has been tested locally with Hardhat mock FHE. The four-wallet BSC testnet run above used this version. No production use.

## Plus features

* Create 3–6 member rings using distinct test wallets. The last owes the first. This is a single cycle, not an arbitrary invoice network. More participants increase final approval cost. Check testnet gas before signing.
* After all submissions, review both bills. Reject incoming invoice reopens only that bill and invalidates all prior approvals. Its sender submits a correction. Everyone reviews and approves the new revision. Disputes are public. Previously granted access to earlier encrypted bills is not revoked. Parties can cancel before closing. Resolve disagreements off-chain.
* Once closed, use Download clearing receipt from the desk. Open Dashboard and choose the JSON to verify without signing. Verification relies on the bundled contract runtime and a trusted BSC testnet RPC. It checks the chain event against a digest over chain, address, revision, ordered members and the before/after encrypted handles. It is not a standalone offline proof, payment confirmation or attestation of plaintext amounts. Verify addresses separately. The legacy contract has no Plus receipt.
* Saved circles shows the last seen history in this browser. Connect and reveal totals reads a block snapshot of your submitted outgoing invoices across remembered Plus circles and decrypts locally. Open bills are provisional. Cancelled, unsubmitted, other wallets and legacy circles are excluded. Earlier revisions are excluded. An offset estimates cash no longer required, not actual cash received. Hide totals before sharing your screen. Clearing site data deletes the index. Keep invite links separately.
* For a rebuild, run `npm ci`, `npx hardhat compile`, `node plus-build.js` and `npm test` in source. Leave legacy contract.json intact. From the root, with the server running and Playwright installed, run `python plus_ui.py`. Its wallet and decryption responses are simulated. The test suite uses mock FHE for contract behavior. Only the original three-party contract has a disclosed live test run.

## Original three-party example

**Less debt. No new money.**

[Try the simulator](https://loop-clearing.pages.dev/demo) · [Review the receipts](https://loop-clearing.pages.dev/history) · [View the contract](https://testnet.bscscan.com/address/0x975b71e065E87EBd4faFB06571023569b781B743)

A restaurant owes a farmer ₦500,000. The farmer owes a logistics company ₦400,000. The logistics company owes the restaurant ₦300,000. Each business can offset ₦300,000 of its payables against the same amount of receivables. Gross outstanding invoices fall from ₦1.2 million to ₦300,000. Each business keeps the same net position.

On BSC testnet, Zama FHE lets the contract find the smallest encrypted amount and subtract it from all three invoices after unanimous approval. The public can check the actions and clearing event. The numbers above are disclosed test data.

## Local setup


Run `node server.js` in this directory and open http://127.0.0.1:8791 in Chrome. Node 22 or 24 is recommended. No installation is needed for the bundled app. No keys or account are required to simulate clearing. Use an injected Rabby test wallet for contract actions. Only use test invoices and tBNB.

## Judge walkthrough

1. Open Simulator. The three invoices are ₦500,000, ₦400,000 and ₦300,000. Change the smallest to zero to see why no offset remains possible. Reset to reproduce the 75% example.
2. Open Activity for public links to the test deployment, three submissions and final approval at block 150747936 on BSC testnet. The reported values were disclosed by the participants. Receipts do not prove the plaintext amounts. Download the JSON to keep the links.
3. Open app → Original circle. Only the registered accounts can use the desk. The original round is complete and cannot be reused. Wallet owners can reread their remaining amounts.
4. To run a different round, select Create circle. Enter A, B and C with three distinct public addresses and check the order. A owes B, B owes C, C owes A. Connect, review the gas estimate and confirm contract creation. This costs test gas. Follow Open new circle. Save its address.
5. Copy the invite for the other two test wallets. Localhost links require LOOP running on the same port on each machine. Alternatively paste the contract address into Join. Labels are optional untrusted invite metadata. Verify addresses with the parties independently. All three wallets need test gas.
6. Submit a positive integer in whole test naira from each account. The first key download and proof can take several minutes. Check the receipt before retrying. Wallet changes reload the desk. After all submissions, each participant decrypts both adjacent invoices and approves only if correct. The third approval clears automatically. Cancellation before closing is permanent. Refresh and reveal balances individually.

## Design and limits

The contract subtracts the same encrypted minimum from each obligation. Every participant's incoming minus outgoing position stays constant. No cash moves. No legal debt is discharged by this prototype. The contract does not check invoice authenticity or duplicate invoices across rounds. Cancellation does not erase prior access. Amounts are encrypted with Zama, while addresses, timing, membership and approvals are public. Participants can infer the common offset and sometimes other amounts. The encrypted workflow needs a working RPC and Zama relayer. The front end uses memory-only SDK credentials and requests a one-day decryption permit.

Activity stores up to 50 recently connected circle addresses, labels, last seen status and local transaction links in this browser, without invoice amounts. Refresh the desk for the latest state. While connected, the desk checks active rounds about every 30 seconds except during action or decrypted review. Exported public status is an unsigned snapshot. Check BscScan independently.

## Development

The public directory is the static web root. Serve it at the root of an HTTPS origin with unmodified file names. No hosted environment is required for localhost. The Node server binds only to loopback. Keep source and development files outside the web root.

In source run npm ci, npm test, npm start. The latter compiles Solidity and rebuilds public/sdk.js. Use plus-build.js for the new artifact. The included desk verifies exact runtime code before enabling transactions. Browser checks require Python Playwright with Chromium and a running server. Run smoke.py, source/browser_test.py and source/desk_test.py. The latter two simulate wallets. No automatic signatures or deployment.

## AnomaPay onboarding preview

Run `node server.js`, open http://127.0.0.1:8791/demo.html and choose **Explore private settlement**. Choose either outstanding bill and practice three decisions about units, recipients and public visibility. Try Equal debts to see why a fully offset circle needs no payment. The guide is also available from Activity and after a participant reveals a positive outgoing balance in a closed circle.

This is an educational walkthrough. It does not use the AnomaPay SDK, transfer tokens, convert naira, confirm settlement or switch networks. The external links are fixed and omit the referrer. Never pay a test invoice. The documented app supports BNB Smart Chain but BSC testnet support has not been verified.

References: [AnomaPay](https://docs.anoma.net/anoma-pay-introduction), [app](https://anomapay.app/).

Run `python settlement_test.py` with Python Playwright and Chromium while the server runs. Optionally set CHROME_PATH to the browser executable. The desk test injects a synthetic decrypted balance to check the guide UI only.
