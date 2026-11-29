export type DeliveryReport = { delivered: number; errors: Error[] };

export class EventHub<T> {
  private readonly listeners = new Map<number, (event: T) => void>();
  private nextToken = 0;

  subscribe(listener: (event: T) => void): () => void {
    const token = this.nextToken++;
    this.listeners.set(token, listener);
    return () => {
      this.listeners.delete(token);
    };
  }

  publish(event: T): DeliveryReport {
    const report: DeliveryReport = { delivered: 0, errors: [] };
    for (const listener of [...this.listeners.values()]) {
      try {
        listener(event);
        report.delivered++;
      } catch (error) {
        report.errors.push(error instanceof Error ? error : new Error(String(error)));
      }
    }
    return report;
  }
}
