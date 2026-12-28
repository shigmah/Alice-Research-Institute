import assert from "node:assert/strict";
import { GameState } from "../src/core/GameState.js";
import { SaveManager } from "../src/save/SaveManager.js";
import { createResearchInstituteServices } from "../src/institute/createResearchInstituteServices.js";
import { RESEARCH_THEME_DEFINITIONS } from "../src/institute/ResearchThemeDefinitions.js";

const storage = new Map();
const previousStorage = globalThis.localStorage;
globalThis.localStorage = {
  getItem(key) { return storage.has(key) ? storage.get(key) : null; },
  setItem(key, value) { storage.set(key, String(value)); },
  removeItem(key) { storage.delete(key); }
};

try {
  const state = new GameState();
  const saveManager = new SaveManager(state, { savePath: "dialogue-system-test" });
  const targetThemeId = "maneki-neko-appearance-probability";
  const services = createResearchInstituteServices({
    gameState: state,
    saveManager,
    themeDefinitions: RESEARCH_THEME_DEFINITIONS,
    discoveryConditionEvaluator: (theme, event) =>
      theme.themeId === targetThemeId && event?.type === "test-discovery"
  });
  const { dialogueCatalog, dialogueManager } = services;

  assert.equal(dialogueCatalog.getCharacters().length, 3,
    "the first implementation includes the three Alices");
  assert.equal(dialogueManager.start("unknown-character"), null,
    "unknown characters cannot start a conversation");

  let session = dialogueManager.start("alice");
  assert.equal(session.dialogueId, "alice.first",
    "the first conversation selects the first-time scenario");
  assert.equal(state.researchInstituteData.memories.length, 0,
    "starting a conversation does not create a Memory");
  assert.equal(dialogueManager.finish(), null,
    "a conversation cannot finish before its final line");

  while (!session.isLastLine) {
    session = dialogueManager.advance();
  }
  const firstMemory = dialogueManager.finish();
  assert.match(firstMemory.relatedConversationId, /^CONVERSATION_alice_/,
    "a unique conversation event ID is stored in relatedConversationId");
  assert.equal(state.researchInstituteData.memories.length, 1,
    "one Memory is recorded after completing the conversation");
  assert.equal(state.researchInstituteData.memories[0].eventCategory, "conversation");
  assert.equal(dialogueManager.finish(), null,
    "the same conversation cannot be recorded twice");

  const repeatSession = dialogueManager.start("alice");
  assert.equal(repeatSession.dialogueId, "alice.daily",
    "later conversations select the repeat scenario");
  assert.equal(dialogueManager.cancel(), true,
    "an active conversation can be cancelled");
  assert.equal(state.researchInstituteData.memories.length, 1,
    "cancelling does not create a Memory");

  // 未発見の間は通常会話を優先し、研究テーマ発見後に専用会話を一度だけ表示する。
  assert.deepEqual(
    services.instituteController.handleInstituteEvent({
      type: "test-discovery",
      source: "dialogue-system-test"
    }),
    [targetThemeId],
    "the research theme is discovered through the existing institute event flow"
  );
  assert.equal(
    state.researchInstituteData.themeProgress.find(item => item.themeId === targetThemeId).status,
    "discovered",
    "the discovered status is held in existing research progress"
  );

  const discoverySession = dialogueManager.start("alice");
  assert.equal(discoverySession.dialogueId, "alice.research-theme-discovered",
    "a discovered research theme selects Alice's special conversation");
  assert.equal(discoverySession.title, "新しい研究テーマ");
  let discoveryLine = discoverySession;
  while (!discoveryLine.isLastLine) {
    discoveryLine = dialogueManager.advance();
  }
  const discoveryMemory = dialogueManager.finish();
  assert.match(
    discoveryMemory.relatedConversationId,
    /^CONVERSATION_alice_alice\.research-theme-discovered_/,
    "the completed special conversation is identified in the existing Memory reference"
  );

  const afterDiscoverySession = dialogueManager.start("alice");
  assert.equal(afterDiscoverySession.dialogueId, "alice.daily",
    "the completed special conversation is not repeated");
  assert.equal(dialogueManager.cancel(), true);

  const littleAliceSession = dialogueManager.start("little_alice");
  assert.equal(littleAliceSession.dialogueId, "little_alice.first",
    "each character has an independent first-conversation state");
  assert.equal(dialogueManager.cancel(), true);

  let futureAliceSession = dialogueManager.start("future_alice");
  assert.equal(futureAliceSession.dialogueId, "future_alice.first",
    "FUTURE Alice has a separate conversation catalog");
  while (!futureAliceSession.isLastLine) {
    futureAliceSession = dialogueManager.advance();
  }
  dialogueManager.finish();

  const futureRepeat = dialogueManager.start("future_alice");
  assert.equal(futureRepeat.dialogueId, "future_alice.daily",
    "FUTURE Alice uses ordinary repeat dialogue before research starts");
  dialogueManager.cancel();

  assert.equal(services.instituteController.startResearch(targetThemeId), true,
    "research can be started through the existing institute controller");
  assert.equal(
    state.researchInstituteData.themeProgress.find(item => item.themeId === targetThemeId).status,
    "researching",
    "starting research updates the existing theme progress"
  );

  const researchStartedSession = dialogueManager.start("future_alice");
  assert.equal(researchStartedSession.dialogueId, "future_alice.research-started",
    "starting research selects FUTURE Alice's special dialogue");
  assert.equal(researchStartedSession.title, "研究のはじまり");
  let researchStartedLine = researchStartedSession;
  while (!researchStartedLine.isLastLine) {
    researchStartedLine = dialogueManager.advance();
  }
  const researchStartedMemory = dialogueManager.finish();
  assert.equal(researchStartedMemory.relatedThemeId, targetThemeId,
    "the research-start Memory is linked to its research theme");
  assert.ok(
    researchStartedMemory.relatedConversationId.startsWith(
      "CONVERSATION_future_alice_future_alice.research-started_"
    ),
    "the completed research-start conversation is stored with a unique reference"
  );

  const afterResearchStarted = dialogueManager.start("future_alice");
  assert.equal(afterResearchStarted.dialogueId, "future_alice.daily",
    "the research-start special dialogue is not repeated");
  dialogueManager.cancel();

  const saved = JSON.parse(storage.get("dialogue-system-test"));
  assert.equal(
    saved.gameState.researchInstituteData.memories[0].relatedConversationId,
    firstMemory.relatedConversationId,
    "the unique conversation link is included in the existing save data"
  );

  const restoredState = new GameState();
  const restoredManager = new SaveManager(restoredState, {
    savePath: "dialogue-system-test"
  });
  assert.equal(restoredManager.load(), true,
    "the existing SaveManager restores conversation Memory");
  assert.ok(
    restoredState.researchInstituteData.memories.some(memory =>
      memory.relatedConversationId === firstMemory.relatedConversationId
    ),
    "the first conversation reference survives save and load"
  );
  assert.ok(
    restoredState.researchInstituteData.memories.some(memory =>
      memory.relatedConversationId === discoveryMemory.relatedConversationId
    ),
    "the research discovery conversation reference survives save and load"
  );
  assert.ok(
    restoredState.researchInstituteData.memories.some(memory =>
      memory.relatedConversationId === researchStartedMemory.relatedConversationId
    ),
    "the research-start conversation reference survives save and load"
  );
  assert.equal(
    restoredState.researchInstituteData.themeProgress.find(item => item.themeId === targetThemeId).status,
    "researching",
    "the researching state survives save and load"
  );

  const restoredServices = createResearchInstituteServices({
    gameState: restoredState,
    saveManager: restoredManager,
    themeDefinitions: RESEARCH_THEME_DEFINITIONS
  });
  const afterReload = restoredServices.dialogueManager.start("alice");
  assert.equal(afterReload.dialogueId, "alice.daily",
    "a completed research discovery conversation is not repeated after reload");
  restoredServices.dialogueManager.cancel();
  const futureAfterReload = restoredServices.dialogueManager.start("future_alice");
  assert.equal(futureAfterReload.dialogueId, "future_alice.daily",
    "a completed research-start conversation is not repeated after reload"); 

  console.log("Dialogue system tests: PASS");
} finally {
  if (previousStorage === undefined) delete globalThis.localStorage;
  else globalThis.localStorage = previousStorage;
}
