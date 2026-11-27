/** Preserve both ID and payload across ambiguous network retries. No credentials persisted. */
export class PendingOperation<T> {
    private value?: T;
    obtain(factory: () => T): T { return this.value ??= structuredClone(factory()); }
    clear(): void { this.value = undefined; }
    reject(error: unknown): void {
        // A definitive client error was answered by the server; permit a corrected operation.
        const status = typeof error === 'object' && error && 'status' in error ? Number(error.status) : 0;
        if (status >= 400 && status < 500 && status !== 408 && status !== 429)
            this.clear();
    }
    get pending(): boolean { return this.value !== undefined; }
}
