import assert from "node:assert/strict";
import { GameState } from "../src/core/GameState.js";
import { SaveManager } from "../src/save/SaveManager.js";
import { createResearchInstituteServices } from "../src/institute/createResearchInstituteServices.js";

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
  const services = createResearchInstituteServices({
    gameState: state,
    saveManager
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

  const littleAliceSession = dialogueManager.start("little_alice");
  assert.equal(littleAliceSession.dialogueId, "little_alice.first",
    "each character has an independent first-conversation state");
  assert.equal(dialogueManager.cancel(), true);

  const futureAliceSession = dialogueManager.start("future_alice");
  assert.equal(futureAliceSession.dialogueId, "future_alice.first",
    "FUTURE Alice has a separate conversation catalog");
  assert.equal(dialogueManager.cancel(), true);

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
  assert.equal(
    restoredState.researchInstituteData.memories[0].relatedConversationId,
    firstMemory.relatedConversationId,
    "the conversation reference survives save and load"
  );

  console.log("Dialogue system tests: PASS");
} finally {
  if (previousStorage === undefined) delete globalThis.localStorage;
  else globalThis.localStorage = previousStorage;
}
