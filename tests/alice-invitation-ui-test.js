import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(
  new URL("../src/ui/ResearchInstituteScreen.js", import.meta.url),
  "utf8"
);

const completedCheck = source.indexOf(
  "const invitationCompletedToday = invitationState?.dateKey === dailyAlice.dateKey"
);
const completedBranch = source.indexOf(
  'this.panel("アリスからのお誘い", "今日はアリスとのお出かけを楽しみました！")'
);
const invitationBranch = source.indexOf(
  'this.panel("アリスからのお誘い", "今日はアリスが一緒に行きたい場所があるようです。")'
);

assert.ok(completedCheck >= 0, "the screen checks whether today's invitation was accepted");
assert.ok(completedBranch > completedCheck, "the completed state is rendered after the completion check");
assert.ok(invitationBranch > completedBranch, "the invitation offer is rendered only in the alternative branch");

const acceptanceHandler = source.slice(
  source.indexOf('this.button(`アリスと一緒に'),
  source.indexOf('invitePanel.appendChild(inviteItem)')
);
assert.match(acceptanceHandler, /this\.controller\.selectFacility\(invitation\.facilityId\)/,
  "accepting the invitation navigates to its destination");
assert.match(acceptanceHandler, /aliceInvitationState\s*=\s*\{/,
  "accepting the invitation records its completion state");
assert.match(acceptanceHandler, /dateKey:\s*invitation\.dateKey/,
  "the accepted state is tied to the invitation's Japan date");
assert.match(acceptanceHandler, /accepted:\s*true/,
  "the accepted state is marked complete");
assert.match(acceptanceHandler, /this\.controller\.notifyChanged\(\)/,
  "the accepted state is persisted through the controller");
assert.ok(
  acceptanceHandler.indexOf("this.controller.selectFacility") <
    acceptanceHandler.indexOf("aliceInvitationState ="),
  "the invitation is recorded only after facility navigation succeeds"
);

console.log("Alice invitation UI tests: PASS");

const testDateProvider = source.includes("dateProvider = () => new Date()");
assert.ok(testDateProvider, "the screen accepts an injectable date provider");
assert.match(source, /getDailyAliceStatus\\(aliceDate\\)/, "daily mood uses the injected test date");
assert.match(source, /getDailyAliceInvitation\\(aliceDate\\)/, "invitation uses the injected test date");
assert.match(source, /getNextDailyAliceInvitation\\(aliceDate\\)/, "next invitation uses the injected test date");
assert.match(source, /開発用テスト日付：/, "test date mode is visibly marked in the UI");
