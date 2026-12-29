export class DialogueScreen {
  constructor({ documentRef = document } = {}) {
    this.document = documentRef;
  }

  element(tag, className = "", text = null) {
    const node = this.document.createElement(tag);
    if (className) node.className = className;
    if (text !== null) node.textContent = String(text);
    return node;
  }

  button(text, onClick) {
    const button = this.element("button", "institute-button", text);
    button.type = "button";
    button.addEventListener("click", onClick);
    return button;
  }

  render({ session, onNext, onFinish, onCancel } = {}) {
    if (!session) return this.element("div", "institute-placeholder", "会話はありません。");

    const wrapper = this.element("div", "institute-content-stack");
    const panel = this.element("section", "institute-panel");
    panel.appendChild(this.element("h3", "", `${session.character.name}との会話`));
    panel.appendChild(this.element("p", "muted", session.title));

    const line = this.element("article", "institute-list-item");
    line.appendChild(this.element("strong", "", session.line.speaker));
    line.appendChild(this.element("p", "", session.line.text));
    line.appendChild(this.element(
      "small",
      "muted",
      `${session.lineIndex + 1} / ${session.lines.length}`
    ));
    panel.appendChild(line);

    const actions = this.element("div", "institute-chip-list");
    if (session.isLastLine) {
      actions.appendChild(this.button("会話を終える", onFinish));
    } else {
      actions.appendChild(this.button("次へ", onNext));
    }
    actions.appendChild(this.button("会話を中断", onCancel));
    panel.appendChild(actions);
    wrapper.appendChild(panel);
    return wrapper;
  }
}
