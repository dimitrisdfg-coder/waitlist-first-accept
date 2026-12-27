# waitlist-first-accept

Offer a cancelled appointment to several people and give it to **exactly one**.

![Three simultaneous claims, one winner](docs/screenshot.png)

## Problem
When a slot is offered to a waiting list, two people can accept within the same second.

## Solution
Claim first, then check: every acceptance writes a row, then reads all rows for that time. The lowest id wins. Offers expire, and a double click does not book twice.

## Architecture
```mermaid
sequenceDiagram
  participant A as Person A
  participant B as Person B
  participant S as Store (increasing ids)
  A->>S: insert claim (id 1)
  B->>S: insert claim (id 2)
  A->>S: read claims for the slot
  S-->>A: lowest id is mine: BOOKED
  B->>S: read claims for the slot
  S-->>B: lowest id is not mine: SLOT_TAKEN
```

## Technologies
JavaScript (Node.js), async, `node:test`.

## Install and run
Needs Node.js 20 or later. No packages to install.
```
node demo.mjs
node test.mjs
```

## Usage example
```js
const store = createStore();
const [token] = offerSlot(store, '2027-03-05 17:30', ['Alex'], Date.now());
await accept(store, token, Date.now()); // 'BOOKED'
```

## Test results (19 December 2026, Node 24.20.0)
`node test.mjs`: 4 passed, 0 failed, including 50 rounds of 5 simultaneous claims.

## Limitations
- The store is in memory. The method needs a real store where a row with a lower id is visible before a higher one is read; check this for your database.
- No messaging, ranking of the waiting list or recovery from a failed booking.

## Authors, licence and our contribution
A reduced demonstration of the arbitration idea in a MyWebgenix product; ranking, messages and workflows are not included. Developed with AI assistance (Claude Code). Requirements, review and testing were directed by Dimitris Panagos. No third-party code is included. All data is invented.

All rights reserved. See [LICENSE](LICENSE).

## Contact
Questions about this sample, or a similar small task: mywebgenix@gmail.com
