import { createStore, offerSlot, accept } from './waitlist.mjs';

const people = ['Alex (invented)', 'Maria (invented)', 'Nikos (invented)'];
const store = createStore(() => new Promise((r) => setTimeout(r, Math.random() * 20))); // random network delay
const tokens = offerSlot(store, '2027-03-05 17:30', people, Date.now());
console.log('Freed time 2027-03-05 17:30 offered to 3 people. All accept at once:');
const results = await Promise.all(tokens.map((t) => accept(store, t, Date.now())));
results.forEach((r, i) => console.log(`  ${people[i].padEnd(18)} ${r}`));
console.log('Winner clicks again:  ', await accept(store, tokens[results.indexOf('BOOKED')], Date.now()));
console.log('An hour later:        ', await accept(store, tokens[0], Date.now() + 3600000));
