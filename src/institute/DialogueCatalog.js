const DEFAULT_CHARACTERS = [
  {
    characterId: "alice",
    name: "アリス",
    description: "知りたいことがたくさんある、好奇心旺盛な7歳の女の子。",
    icon: "👧"
  },
  {
    characterId: "little_alice",
    name: "LITTLE アリス",
    description: "小さなアリス。やさしい言葉で、ゆっくりお話しします。",
    icon: "👧"
  },
  {
    characterId: "future_alice",
    name: "FUTURE アリス",
    description: "少し先の未来を見つめる、知的で落ち着いたアリス。",
    icon: "👩"
  }
];

const DEFAULT_DIALOGUES = [
  {
    dialogueId: "alice.first",
    characterId: "alice",
    trigger: "first",
    title: "研究所でこんにちは",
    lines: [
      { speaker: "アリス", text: "あっ、来てくれたのね！ わたし、ずっと気になっていたことがあるの。" },
      { speaker: "アリス", text: "この研究所には、まだ知らないことがたくさんありそう。今日は何を見つけられるかな？" },
      { speaker: "アリス", text: "ねえ、今度いっしょに研究室や中庭を探検しましょう！" }
    ]
  },
  {
    dialogueId: "alice.research-theme-discovered",
    characterId: "alice",
    trigger: "research_theme_discovered",
    themeId: "maneki-neko-appearance-probability",
    title: "新しい研究テーマ",
    lines: [
      { speaker: "アリス", text: "ねえ、聞いた？ 招き猫の出現確率を調べる研究テーマが見つかったんだって！" },
      { speaker: "アリス", text: "サイコロの目や、招き猫が現れた回数を記録していくんだよね。" },
      { speaker: "アリス", text: "わたしも観察してみたいな。たくさん記録したら、何か見えてくるかな？" }
    ]
  },
  {
    dialogueId: "alice.daily",
    characterId: "alice",
    trigger: "repeat",
    title: "雲のかたち",
    lines: [
      { speaker: "アリス", text: "ねえ、雲って毎日ちがう形をしているでしょう？" },
      { speaker: "アリス", text: "同じ雲は二度と見られないのかな。そう考えると、空を見るのが楽しくなるね。" }
    ]
  },
  {
    dialogueId: "little_alice.first",
    characterId: "little_alice",
    trigger: "first",
    title: "はじめまして",
    lines: [
      { speaker: "LITTLE アリス", text: "あっ、きてくれたの？" },
      { speaker: "LITTLE アリス", text: "わたし、ここであそんでいたの。" },
      { speaker: "LITTLE アリス", text: "また、おはなししてね。" }
    ]
  },
  {
    dialogueId: "little_alice.daily",
    characterId: "little_alice",
    trigger: "repeat",
    title: "ドーナツのおはなし",
    lines: [
      { speaker: "LITTLE アリス", text: "きょうね、ドーナツをたべたの。" },
      { speaker: "LITTLE アリス", text: "あまくて、おいしかったよ。もうひとつ、たべたいな。" }
    ]
  },
  {
    dialogueId: "future_alice.first",
    characterId: "future_alice",
    trigger: "first",
    title: "観察と記録",
    lines: [
      { speaker: "FUTURE アリス", text: "来てくださったのですね。ちょうど、少し考えていたことがありました。" },
      { speaker: "FUTURE アリス", text: "観察を重ねると、偶然に見える出来事にも、何らかの構造が見えてくることがあります。" },
      { speaker: "FUTURE アリス", text: "もっとも、見えてきた規則性が本物かどうかは、慎重に確かめる必要がありますね。" }
    ]
  },
  {
    dialogueId: "future_alice.research-started",
    characterId: "future_alice",
    trigger: "research_started",
    themeId: "maneki-neko-appearance-probability",
    title: "研究のはじまり",
    lines: [
      { speaker: "FUTURE アリス", text: "研究を始めたのですね。いよいよ、ここから観測と記録が積み重なっていきます。" },
      { speaker: "FUTURE アリス", text: "結果を急ぐ必要はありません。同じ条件で観測を続け、記録を丁寧に残すことが大切です。" },
      { speaker: "FUTURE アリス", text: "データが集まったら、一緒に考察しましょう。どんな傾向が見つかるのか、楽しみですね。" }
    ]
  },
  {
    dialogueId: "future_alice.experiment-result-registered",
    characterId: "future_alice",
    trigger: "experiment_result_registered",
    themeId: "maneki-neko-appearance-probability",
    title: "実験結果を受け取って",
    lines: [
      { speaker: "FUTURE アリス", text: "実験結果が記録されたのですね。成功か失敗かだけでなく、どのような条件で得られた結果なのかも大切です。" },
      { speaker: "FUTURE アリス", text: "一度の結果だけでは、偶然のばらつきと本当の傾向を区別するのは難しいでしょう。" },
      { speaker: "FUTURE アリス", text: "記録を重ね、必要なら分析の方法も確かめながら、慎重に見ていきましょう。" }
    ]
  },
  {
    dialogueId: "future_alice.statistics-analysis-completed",
    characterId: "future_alice",
    trigger: "statistics_analysis_completed",
    themeId: "maneki-neko-appearance-probability",
    title: "分析結果を眺めながら",
    lines: [
      { speaker: "FUTURE アリス", text: "蓄積した実験記録を、統計的に整理したのですね。分析を行うと、記録全体を少し違った角度から眺められます。" },
      { speaker: "FUTURE アリス", text: "ただし、標本数が少ないうちは数値が大きく揺れることがあります。p値など一つの数字だけで、結論を急がないようにしましょう。" },
      { speaker: "FUTURE アリス", text: "分析は答えを自動的に決めるものではなく、次に何を調べるべきか考える手がかりです。記録を増やしながら、一緒に確かめていきましょう。" }
    ]
  },
  {
    dialogueId: "future_alice.daily",
    characterId: "future_alice",
    trigger: "repeat",
    title: "記録を残すこと",
    lines: [
      { speaker: "FUTURE アリス", text: "同じ現象を見ていても、観測する条件が異なれば、得られる記録も変わります。" },
      { speaker: "FUTURE アリス", text: "記録を残しておくことは、後から自分の思い込みを点検する手段にもなります。" }
    ]
  }
];

export class DialogueCatalog {
  constructor({
    characters = DEFAULT_CHARACTERS,
    dialogues = DEFAULT_DIALOGUES
  } = {}) {
    if (!Array.isArray(characters) || !Array.isArray(dialogues)) {
      throw new TypeError("characters and dialogues must be arrays");
    }

    this.characters = characters.map(character => ({ ...character }));
    this.dialogues = dialogues.map(dialogue => ({
      ...dialogue,
      lines: Array.isArray(dialogue.lines)
        ? dialogue.lines.map(line => ({ ...line }))
        : []
    }));

    const characterIds = this.characters.map(item => item.characterId);
    const dialogueIds = this.dialogues.map(item => item.dialogueId);
    if (characterIds.some(id => typeof id !== "string" || !id.trim()) ||
        new Set(characterIds).size !== characterIds.length) {
      throw new Error("Every character requires a unique characterId");
    }
    if (dialogueIds.some(id => typeof id !== "string" || !id.trim()) ||
        new Set(dialogueIds).size !== dialogueIds.length) {
      throw new Error("Every dialogue requires a unique dialogueId");
    }

    for (const dialogue of this.dialogues) {
      if (!this.getCharacter(dialogue.characterId)) {
        throw new Error(`Unknown characterId: ${dialogue.characterId}`);
      }
      if (!["first", "repeat", "research_theme_discovered", "research_started", "experiment_result_registered", "statistics_analysis_completed"].includes(dialogue.trigger) || dialogue.lines.length === 0) {
        throw new Error(`Invalid dialogue definition: ${dialogue.dialogueId}`);
      }
      if (dialogue.trigger === "research_theme_discovered" &&
          (typeof dialogue.themeId !== "string" || !dialogue.themeId.trim())) {
        throw new Error(`Research discovery dialogue requires themeId: ${dialogue.dialogueId}`);
      }
      if (["research_started", "experiment_result_registered", "statistics_analysis_completed"].includes(dialogue.trigger) &&
          (typeof dialogue.themeId !== "string" || !dialogue.themeId.trim())) {
        throw new Error(`Research event dialogue requires themeId: ${dialogue.dialogueId}`);
      }
    }
  }

  getCharacters() {
    return this.characters.map(character => ({ ...character }));
  }

  getCharacter(characterId) {
    const character = this.characters.find(item => item.characterId === characterId);
    return character ? { ...character } : null;
  }

  getDialoguesForCharacter(characterId) {
    return this.dialogues
      .filter(dialogue => dialogue.characterId === characterId)
      .map(dialogue => ({
        ...dialogue,
        lines: dialogue.lines.map(line => ({ ...line }))
      }));
  }

  getDialogueForCharacter(characterId, trigger) {
    const dialogue = this.dialogues.find(item =>
      item.characterId === characterId && item.trigger === trigger
    );
    return dialogue ? {
      ...dialogue,
      lines: dialogue.lines.map(line => ({ ...line }))
    } : null;
  }

  belongsToCharacter(dialogueId, characterId) {
    return this.dialogues.some(item =>
      item.dialogueId === dialogueId && item.characterId === characterId
    );
  }
}

export { DEFAULT_CHARACTERS, DEFAULT_DIALOGUES };
