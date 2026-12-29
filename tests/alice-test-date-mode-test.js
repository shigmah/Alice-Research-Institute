import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../game/institute.html", import.meta.url), "utf8");
const screen = await readFile(new URL("../src/ui/ResearchInstituteScreen.js", import.meta.url), "utf8");

assert.match(html, /get\("aliceTestDate"\)/, "test date is opt-in through an explicit URL parameter");
assert.match(html, /validAliceTestDate/, "only a validated date is injected");
assert.match(html, /dateProvider: validAliceTestDate \? \(\) => new Date\(validAliceTestDate\) : undefined/,
  "without a valid parameter, the real current date provider is used");
assert.ok(html.includes('timeZone: "Asia/Tokyo"'), "test date validation uses Japan time");
assert.match(screen, /開発用テスト日付：/, "the UI clearly warns when test date mode is active");
assert.match(screen, /getDailyAliceStatus\(aliceDate\)/, "Alice's mood follows the test date");
assert.match(screen, /getDailyAliceInvitation\(aliceDate\)/, "Alice's invitation follows the test date");
assert.match(screen, /getNextDailyAliceInvitation\(aliceDate\)/, "the next invitation follows the test date");

console.log("Alice test date mode tests: PASS");

assert.match(html, /savePath: `manekineko-save-alice-test-\$\{aliceTestDateKey\}`/, "test date mode uses a separate save slot for each test date");
assert.match(screen, /通常のセーブデータは変更せず、日付別のテスト用セーブデータを使用します。/, "the test mode warning explains save isolation");
