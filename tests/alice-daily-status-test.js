import { getDailyAliceStatus, getJapanDateKey } from "../src/institute/AliceDailyStatus.js";

const beforeJapanMidnight = new Date("2026-12-29T14:59:59.000Z");
const atJapanMidnight = new Date("2026-12-29T15:00:00.000Z");

console.assert(
  getJapanDateKey(beforeJapanMidnight) === "2026-12-29",
  "date key uses Japan time before midnight"
);
console.assert(
  getJapanDateKey(atJapanMidnight) === "2026-12-30",
  "date key changes at Japan midnight"
);

const first = getDailyAliceStatus(beforeJapanMidnight);
const repeated = getDailyAliceStatus(beforeJapanMidnight);
console.assert(first.dateKey === "2026-12-29", "daily status includes Japan date");
console.assert(first.moodId === repeated.moodId, "same date always produces same mood");
console.assert(first.image && first.label && first.message, "daily mood has display content");
console.assert(
  ["alice_happy.png", "alice_angry.png", "alice_normal1.png"].includes(first.image),
  "daily mood uses an existing Alice expression asset"
);

let invalidDateRejected = false;
try {
  getJapanDateKey(new Date("invalid"));
} catch {
  invalidDateRejected = true;
}
console.assert(invalidDateRejected, "invalid dates are rejected");

console.log("Alice daily status tests: PASS");
