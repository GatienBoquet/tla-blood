// Two workers take two locks in opposite orders. Run with -checkDeadlock.
let left: "none" | "w1" | "w2" = "none";
let right: "none" | "w1" | "w2" = "none";

export const w1Left = () => { if (left === "none") left = "w1"; };
export const w1Right = () => { if (left === "w1" && right === "none") right = "w1"; };
export const w1Done = () => { if (left === "w1" && right === "w1") { left = "none"; right = "none"; } };
export const w2Right = () => { if (right === "none") right = "w2"; };
export const w2Left = () => { if (right === "w2" && left === "none") left = "w2"; };
export const w2Done = () => { if (left === "w2" && right === "w2") { left = "none"; right = "none"; } };
