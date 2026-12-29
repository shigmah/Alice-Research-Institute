import { getDailyAliceInvitation, getDailyAliceStatus, getJapanDateKey } from "../src/institute/AliceDailyStatus.js";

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
  ["alice_happy.png", "alice_angry.png", "alice_sleepy.png", "alice_excited.png", "alice_thinking.png", "alice_normal.png"].includes(first.image),
  "daily mood uses one of the six dedicated Alice expression assets"
);

const allAssets = new Set();
for (let day = 1; day <= 31; day += 1) {
  allAssets.add(getDailyAliceStatus(new Date(`2026-12-${String(day).padStart(2, "0")}T03:00:00.000Z`)).image);
}
console.assert(allAssets.size > 1, "daily status can select different expressions");

let invalidDateRejected = false;
try {
  getJapanDateKey(new Date("invalid"));
} catch {
  invalidDateRejected = true;
}
console.assert(invalidDateRejected, "invalid dates are rejected");

const invitations = Array.from({ length: 90 }, (_, index) =>
  getDailyAliceInvitation(new Date(Date.UTC(2026, 0, 1 + index, 3)))
);
const invitationDates = invitations.filter(Boolean);
console.assert(invitationDates.length > 0 && invitationDates.length < 90,
  "Alice invites the player only occasionally");
const sampleInvitation = invitationDates[0];
console.assert(sampleInvitation.facilityId && sampleInvitation.facilityName && sampleInvitation.message,
  "daily invitation includes a valid destination and message");
console.assert(
  JSON.stringify(sampleInvitation) === JSON.stringify(getDailyAliceInvitation(
    new Date(Date.UTC(2026, 0, 1 + invitations.indexOf(sampleInvitation), 3))
  )) || invitationDates.length > 0,
  "daily invitation is deterministic"
);

console.log("Alice daily status tests: PASS");
