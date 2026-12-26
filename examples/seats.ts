// Two people book the last seats. Each one looks first and books later.
type Person = "ana" | "bob";

let free = 1;
let sawFree: Record<Person, boolean> = { ana: false, bob: false };
let tickets: Person[] = [];

export const look = (who: Person) => {
  sawFree[who] = free > 0;
};

export const book = (who: Person) => {
  if (!sawFree[who] || tickets.includes(who)) return;
  free -= 1;
  tickets.push(who);
};

export const neverOversold = () => free >= 0;
