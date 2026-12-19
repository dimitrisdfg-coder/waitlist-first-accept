// A freed appointment time is offered to several people; exactly one can get it.
// Each attempt first writes its claim, then reads all claims for the slot: the lowest id wins.
// No lock is needed, only a store that hands out increasing ids.
export function createStore(delay = () => Promise.resolve()) {
  const offers = new Map(); const claims = []; let nextId = 1;
  return {
    offers, claims,
    async addClaim(claim) { await delay(); const row = { id: nextId++, ...claim }; claims.push(row); return row; },
    async claimsFor(slot) { await delay(); return claims.filter((c) => c.slot === slot); }
  };
}

export function offerSlot(store, slot, people, now, minutes = 30) {
  return people.map((person) => {
    const token = crypto.randomUUID();
    store.offers.set(token, { token, slot, person, expiresAt: now + minutes * 60000 });
    return token;
  });
}

export async function accept(store, token, now) {
  const offer = store.offers.get(token);
  if (!offer) return 'UNKNOWN_OFFER';
  if (now >= offer.expiresAt) return 'EXPIRED';
  const mine = await store.addClaim({ slot: offer.slot, token });
  const [winner] = (await store.claimsFor(offer.slot)).sort((a, b) => a.id - b.id);
  if (winner.id === mine.id) return 'BOOKED';
  return winner.token === token ? 'ALREADY_YOURS' : 'SLOT_TAKEN';
}
