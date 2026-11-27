import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
@Injectable({ providedIn: 'root' })
export class AppConfig {
    private domain = '';
    private cdn = '';
    constructor(private http: HttpClient) { }
    async loadConfig(): Promise<void> {
        const config = await firstValueFrom(this.http.get<{
            apis?: string;
            cdn?: string;
        }>('assets/config.json'));
        this.domain = (config.apis || '').replace(/\/$/, '');
        this.cdn = config.cdn || '';
    }
    setDomain(value: string) { this.domain = value.replace(/\/$/, ''); }
    getDomain() { return this.domain; }
    getDomainNoSlash() { return this.domain; }
    getCDN() { return this.cdn; }
    // Legacy sample pages are not routed by the learner application.
    async getRoleUser(): Promise<void> { }
}
