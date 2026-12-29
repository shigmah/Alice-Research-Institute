import { DialogueCatalog } from "./DialogueCatalog.js";

let conversationSequence = 0;

function createConversationId(characterId, dialogueId) {
  conversationSequence += 1;
  return `CONVERSATION_${characterId}_${dialogueId}_${Date.now()}_${conversationSequence}`;
}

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
    const legacyTitle = `${character.name}に話しかけた`;
    const hasPreviousConversation = memories.some(memory =>
      memory.eventCategory === "conversation" && (
        (typeof memory.relatedConversationId === "string" &&
          memory.relatedConversationId.startsWith(`CONVERSATION_${characterId}_`)) ||
        memory.title === legacyTitle
      )
    );
    let dialogue = null;
    let relatedResultId = null;

    // 初回の挨拶を済ませた後、未読の研究イベント会話を通常会話より優先する。
    if (hasPreviousConversation) {
      const themeProgress = this.gameState.researchInstituteData?.themeProgress ?? [];
      const challengeResults = this.gameState.researchInstituteData?.challengeResults ?? [];
      const availableEventDialogues = this.catalog.getDialoguesForCharacter(characterId)
        .filter(item => {
          const scenarioPrefix = `CONVERSATION_${characterId}_${item.dialogueId}_`;
          const alreadySeen = memories.some(memory =>
            memory.eventCategory === "conversation" &&
            typeof memory.relatedConversationId === "string" &&
            memory.relatedConversationId.startsWith(scenarioPrefix)
          );
          if (alreadySeen) return false;

          if (item.trigger === "experiment_result_registered") {
            return challengeResults.some(result => result.themeId === item.themeId);
          }
          if (item.trigger === "statistics_analysis_completed") {
            return memories.some(memory =>
              memory.eventCategory === "observation" &&
              memory.title === "統計分析を実行した" &&
              memory.relatedThemeId === item.themeId
            );
          }

          const progress = themeProgress.find(entry => entry.themeId === item.themeId);
          if (!progress) return false;

          if (item.trigger === "research_theme_discovered") {
            return ["discovered", "researching", "completed"].includes(progress.status);
          }
          if (item.trigger === "research_started") {
            return progress.startedAt !== null && progress.startedAt !== undefined;
          }
          return false;
        });

      dialogue = availableEventDialogues[0] ?? null;
      if (dialogue?.trigger === "experiment_result_registered") {
        const result = challengeResults.find(item => item.themeId === dialogue.themeId);
        relatedResultId = result?.resultId ?? null;
      }
    }

    if (!dialogue) {
      dialogue = this.catalog.getDialogueForCharacter(
        characterId,
        hasPreviousConversation ? "repeat" : "first"
      );
    }
    if (!dialogue) return null;

    this.activeDialogue = {
      characterId,
      dialogueId: dialogue.dialogueId,
      conversationId: createConversationId(characterId, dialogue.dialogueId),
      relatedResultId,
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
      conversationId: this.activeDialogue.conversationId,
      themeId: dialogue.themeId ?? null,
      resultId: this.activeDialogue.relatedResultId ?? null,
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
      relatedThemeId: current.themeId,
      relatedResultId: current.resultId,
      relatedConversationId: current.conversationId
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
