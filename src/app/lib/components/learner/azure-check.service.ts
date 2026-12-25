import { inject, Injectable } from '@angular/core';
import { ShadowingTake, SpeechAssessment } from '../../../common/models/shadowing.model';
import { ShadowingManagement } from '../../../data/management/shadowing-management';
import { ApiFailure } from '../../../data/services/learner/api-client.service';
/** Reasons to let this device check instead. Anything else, such as a recording without a voice, is an answer and not a reason. */
export type AzureProblem = 'offline' | 'quota' | 'refused' | 'unavailable' | 'slow';
export class AzureFailure extends Error { constructor(readonly problem: AzureProblem) { super(problem); } }
const LIMITS = ['SHADOWING_QUOTA', 'SHADOWING_STORAGE_FULL', 'SHADOWING_STORAGE_TOTAL'];
const POLL_MS = 1500, WAIT_MS = 25000;
/** Azure answers 403 or 429 when the plan is used up, which the server reports as these two codes. */
const REFUSED = ['PROVIDER_BUSY', 'PROVIDER_CONFIGURATION'];
const FAILED = ['PROVIDER_ERROR', 'PROVIDER_UNAVAILABLE', 'PROVIDER_RESPONSE_INVALID', 'ASSESSMENT_TIMEOUT', 'ASSESSMENT_INTERRUPTED', 'ASSESSMENT_FAILED', 'RETRY_LIMIT'];

/** Saves a recording, asks the server to have Azure score it, and waits for the answer. */
@Injectable({ providedIn: 'root' })
export class AzureCheckService {
    private readonly api = inject(ShadowingManagement);
    /** Stops waiting, not the upload: a late answer is still stored with the recording on the server. */
    async score(store: () => Promise<ShadowingTake>, wanted: () => boolean): Promise<SpeechAssessment | null> {
        let timer: ReturnType<typeof setTimeout> | undefined, late = false;
        const deadline = new Promise<never>((_, reject) => { timer = setTimeout(() => { late = true; reject(new AzureFailure('slow')); }, WAIT_MS); });
        try { return await Promise.race([this.run(store, () => !late && wanted()), deadline]); }
        catch (error) { throw azureFailure(error); }
        finally { clearTimeout(timer); }
    }
    private async run(store: () => Promise<ShadowingTake>, wanted: () => boolean): Promise<SpeechAssessment | null> {
        const take = await store();
        if (!wanted()) return null;
        let job = await this.api.assess(take.id);
        for (;;) {
            const code = job.errorCode || '';
            // A queued job with an error waits for another try on the server; the learner does not have to.
            if (REFUSED.includes(code)) throw new AzureFailure('refused');
            if (FAILED.includes(code)) throw new AzureFailure('unavailable');
            if (job.status !== 'QUEUED' && job.status !== 'PROCESSING') return job;
            await new Promise(resolve => setTimeout(resolve, POLL_MS));
            if (!wanted()) return null;
            job = await this.api.assessment(job.id);
        }
    }
}
/** Turns a lost connection, a used up limit or a server fault into a reason to change over; keeps every other error. */
export function azureFailure(error: unknown): unknown {
    if (!(error instanceof ApiFailure)) return error;
    if (error.status === 0) return new AzureFailure('offline');
    if (LIMITS.includes(error.problem.code || '')) return new AzureFailure('quota');
    return error.status >= 500 || error.status === 429 ? new AzureFailure('unavailable') : error;
}
