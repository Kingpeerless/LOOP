# LOOP Plus • Release candidate 1

Scope: local code review and functional tests for BSC testnet. The pre-release review did not include a new signed transaction or independent security certification.

## Changes

- Require a successful status read before offering actions. Recheck network, account and circle status before submitting. Recheck after decryption. A change detected before signing requires another review.
- Clear visible amounts on navigation. Hide amounts removes values from the DOM and revokes the current UI approval step. It does not revoke an existing permit or erase SDK memory.
- Reject invalid contract addresses, filter malformed local activity entries, and validate invite labels. Editing a deployment label invalidates the estimate.
- A broadcast transaction followed by a confirmation error now keeps its receipt link and asks the participant to check the explorer.

## Verification

All six local FHEVM mock tests passed. The rebuilt contract artifact matched the packaged JSON byte for byte. SHA-256 e9867262d5f781fecca61b012e01a46edbfc42be17003144aabfbb2daed07d63.

Browser checks covered six pages at 1366 and 390 pixels, example calculations, form validation, wallet switching with mocked providers, failed initial status read and recovery, invalid invite, hiding decrypted values, and closed-circle display. Run smoke.py, controls.py, source/browser_test.py and source/desk_test.py with the local server running and Playwright Chromium installed.

## Before publishing

Use the public folder only as the site root. Serve through HTTPS. Test from a separate browser profile with fresh BSC test wallets. Check invoice submission, rejected prompts, receipt recovery, decryption and final clearing. Prior live testing used the original circle. The release candidate has not repeated a full signed cycle.

## Constraints

Use synthetic examples only. Addresses, timing and transaction history are public. Invite labels are unverified. This app cannot establish invoice authenticity or prevent reuse across rounds. Participants can infer some amounts. Testnet results do not settle real liabilities. Browser storage holds recent circle labels, addresses and receipt links. Anyone with access to the profile may see them.
