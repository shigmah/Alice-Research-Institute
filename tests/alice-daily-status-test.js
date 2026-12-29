import { getDailyAliceInvitation, getDailyAliceStatus, getJapanDateKey, getNextDailyAliceInvitation } from "../src/institute/AliceDailyStatus.js";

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

const start = new Date("2026-01-01T03:00:00.000Z");
const invitations = Array.from({ length: 90 }, (_, index) => {
  const date = new Date(start.getTime() + index * 86400000);
  return getDailyAliceInvitation(date);
});
const invitationDates = invitations.filter(Boolean);
console.assert(invitationDates.length === 30, "invitations occur exactly every third day");
console.assert(
  invitationDates.every((item, index) => item.facilityId ===
    getDailyAliceInvitation(new Date(start.getTime() +
      invitations.findIndex(value => value === item) * 86400000))?.facilityId),
  "invitation destinations are deterministic"
);
const destinations = invitationDates.map(item => item.facilityId);
console.assert(new Set(destinations).size === 5, "all five destinations are included");
console.assert(
  destinations.every((facilityId, index) => index === 0 || facilityId !== destinations[index - 1]),
  "consecutive invitation days use different destinations"
);
const counts = destinations.reduce((result, facilityId) => {
  result[facilityId] = (result[facilityId] || 0) + 1;
  return result;
}, {});
console.assert(
  Object.values(counts).every(count => count === 6),
  "destinations rotate evenly across the invitation cycle"
);
const invitationDay = new Date("2026-01-01T03:00:00.000Z");
const stableInvitation = getDailyAliceInvitation(invitationDay);
console.assert(
  JSON.stringify(stableInvitation) === JSON.stringify(getDailyAliceInvitation(invitationDay)),
  "same date always produces the same invitation"
);

const noInvitationDate = new Date("2026-12-29T03:00:00.000Z");
const upcoming = getNextDailyAliceInvitation(noInvitationDate);
console.assert(upcoming !== null, "the next invitation can be found within the rotation cycle");
console.assert(upcoming.dateKey > getJapanDateKey(noInvitationDate),
  "the next invitation is later than the current Japan date");
console.assert(
  JSON.stringify(upcoming) === JSON.stringify(getNextDailyAliceInvitation(noInvitationDate)),
  "the next invitation is deterministic"
);

const moodBlockedDays = Array.from({ length: 180 }, (_, index) => new Date(start.getTime() + index * 86400000))
  .filter(date => ["angry", "sleepy"].includes(getDailyAliceStatus(date).moodId));
console.assert(moodBlockedDays.length > 0, "test range includes moods that should suppress invitations");
for (const date of moodBlockedDays) {
  console.assert(getDailyAliceInvitation(date) === null, "angry or sleepy Alice does not issue an invitation");
}

console.log("Alice daily status tests: PASS");
