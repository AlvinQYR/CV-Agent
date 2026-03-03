export class Semaphore {
  private permits: number;
  private queue: Array<() => void> = [];

  constructor(permits: number) {
    this.permits = Math.max(1, permits);
  }

  async acquire(): Promise<() => void> {
    if (this.permits > 0) {
      this.permits -= 1;
      return this.release.bind(this);
    }

    await new Promise<void>((resolve) => {
      this.queue.push(resolve);
    });

    this.permits -= 1;
    return this.release.bind(this);
  }

  private release(): void {
    this.permits += 1;
    const next = this.queue.shift();
    if (next) {
      next();
    }
  }
}
