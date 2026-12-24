import { errorMessage, isMissing } from '../../../data/services/learner/api-client.service';
/** Common async UI lifecycle; domain state remains in each page. */
export class PageController {
    loading = false;
    busy = false;
    error = '';
    notice = '';
    /** The requested record does not exist, so retrying cannot help. */
    missing = false;
    protected async loadTask(task: () => Promise<void>): Promise<void> {
        this.loading = true;
        this.error = '';
        this.missing = false;
        try {
            await task();
        }
        catch (error) {
            this.missing = isMissing(error);
            this.error = errorMessage(error);
        }
        finally {
            this.loading = false;
        }
    }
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
