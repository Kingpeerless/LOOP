# LOOP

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

In source run npm ci, npm test, npm start. The latter compiles Solidity and rebuilds public/sdk.js. If changing the contract, explicitly update public/contract.json from the Hardhat artifact and check deployed bytecode compatibility. The included desk verifies exact runtime code before enabling transactions. Browser checks require Python Playwright with Chromium and a running server. Run smoke.py, source/browser_test.py and source/desk_test.py. The latter two simulate wallets. No automatic signatures or deployment.
