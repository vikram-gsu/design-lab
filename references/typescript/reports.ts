export type Report = {
  title: string;
  rows: readonly { name: string; cents: number }[];
};
export type Renderer = (report: Report) => string;

export function createRenderer(format: string): Renderer {
  switch (format) {
    case "text":
      return (report) =>
        [report.title, ...report.rows.map((row) => `${row.name}: ${row.cents}`)].join(
          "\n",
        );
    case "json":
      return (report) => JSON.stringify(report);
    default:
      throw new RangeError(`Unsupported report format: ${format}`);
  }
}

export function withFooter(renderer: Renderer, footer: string): Renderer {
  return (report) => `${renderer(report)}\n${footer}`;
}

export function exportReport(
  report: Report,
  renderer: Renderer,
  write: (text: string) => void,
): string {
  const text = renderer(report);
  write(text);
  return text;
}
