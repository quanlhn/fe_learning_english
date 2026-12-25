import { errorMessage, isMissing } from '../../../data/services/learner/api-client.service';
/** Common async UI lifecycle; domain state remains in each page. */
export class PageController {
    loading = false;
    busy = false;
    error = '';
    notice = '';
    /** The requested record does not exist, so retrying cannot help. */
    missing = false;
    private run = 0;
    /** Only the newest run reports: an older request that ends late must not cover its result. */
    protected async loadTask(task: () => Promise<void>): Promise<void> {
        const run = ++this.run;
        this.loading = true;
        this.error = '';
        this.missing = false;
        try {
            await task();
        }
        catch (error) {
            if (run !== this.run) return;
            this.missing = isMissing(error);
            this.error = errorMessage(error);
        }
        finally {
            if (run === this.run) this.loading = false;
        }
    }
    /** The page no longer shows what is being loaded. */
    protected dropLoad() { ++this.run; this.loading = false; this.error = ''; }
    protected async action(task: () => Promise<void>, onFailure?: (error: unknown) => void): Promise<void> {
        if (this.busy)
            return;
        this.busy = true;
        this.error = '';
        this.notice = '';
        try {
            await task();
        }
        catch (error) {
            onFailure?.(error);
            this.error = errorMessage(error);
        }
        finally {
            this.busy = false;
        }
    }
}
