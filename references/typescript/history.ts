export type Edit =
  | { type: "append"; text: string }
  | { type: "replace"; find: string; replacement: string };

export class TextHistory {
  private current: string;
  private readonly past: string[] = [];
  private readonly future: string[] = [];

  constructor(initial = "") {
    this.current = initial;
  }

  get text(): string {
    return this.current;
  }

  execute(edit: Edit): string {
    let result: string;
    switch (edit.type) {
      case "append":
        result = this.current + edit.text;
        break;
      case "replace":
        if (!edit.find || !this.current.includes(edit.find)) {
          throw new RangeError("Replace needs nonempty text that exists");
        }
        result = this.current.replace(edit.find, () => edit.replacement);
        break;
      default:
        throw new TypeError("Unsupported edit");
    }
    if (result !== this.current) {
      this.past.push(this.current);
      this.current = result;
      this.future.length = 0;
    }
    return this.current;
  }

  undo(): string {
    const previous = this.past.pop();
    if (previous === undefined) throw new RangeError("Nothing to undo");
    this.future.push(this.current);
    this.current = previous;
    return this.current;
  }

  redo(): string {
    const next = this.future.pop();
    if (next === undefined) throw new RangeError("Nothing to redo");
    this.past.push(this.current);
    this.current = next;
    return this.current;
  }
}
