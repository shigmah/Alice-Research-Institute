import { DialogueCatalog } from "./DialogueCatalog.js";

export class DialogueManager {
  constructor({
    gameState,
    catalog = new DialogueCatalog(),
    onComplete = () => {}
  } = {}) {
    if (!gameState) throw new Error("gameState is required");
    if (typeof onComplete !== "function") {
      throw new TypeError("onComplete must be a function");
    }

    this.gameState = gameState;
    this.catalog = catalog;
    this.onComplete = onComplete;
    this.activeDialogue = null;
  }

  start(characterId) {
    if (this.activeDialogue) return null;

    const character = this.catalog.getCharacter(characterId);
    if (!character) return null;

    const memories = this.gameState.researchInstituteData?.memories ?? [];
    const hasPreviousConversation = memories.some(memory =>
      memory.eventCategory === "conversation" &&
      this.catalog.belongsToCharacter(memory.relatedConversationId, characterId)
    );
    const trigger = hasPreviousConversation ? "repeat" : "first";
    const dialogue = this.catalog.getDialogueForCharacter(characterId, trigger);
    if (!dialogue) return null;

    this.activeDialogue = {
      characterId,
      dialogueId: dialogue.dialogueId,
      lineIndex: 0
    };
    return this.getCurrentDialogue();
  }

  getCurrentDialogue() {
    if (!this.activeDialogue) return null;

    const character = this.catalog.getCharacter(this.activeDialogue.characterId);
    const dialogue = this.catalog.getDialoguesForCharacter(this.activeDialogue.characterId)
      .find(item => item.dialogueId === this.activeDialogue.dialogueId);
    if (!character || !dialogue) return null;

    const lineIndex = this.activeDialogue.lineIndex;
    return {
      character,
      dialogueId: dialogue.dialogueId,
      title: dialogue.title,
      lines: dialogue.lines,
      lineIndex,
      line: { ...dialogue.lines[lineIndex] },
      isLastLine: lineIndex === dialogue.lines.length - 1
    };
  }

  advance() {
    if (!this.activeDialogue) return null;

    const current = this.getCurrentDialogue();
    if (current && !current.isLastLine) this.activeDialogue.lineIndex += 1;
    return this.getCurrentDialogue();
  }

  finish() {
    const current = this.getCurrentDialogue();
    if (!current || !current.isLastLine) return null;

    const memory = {
      eventCategory: "conversation",
      title: `${current.character.name}と会話した`,
      description: `${current.character.name}と「${current.title}」について会話した。`,
      relatedConversationId: current.dialogueId
    };

    this.activeDialogue = null;
    this.onComplete(memory);
    return memory;
  }

  cancel() {
    if (!this.activeDialogue) return false;
    this.activeDialogue = null;
    return true;
  }
}
