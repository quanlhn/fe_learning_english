import { Injectable } from '@angular/core';
import { Page, TelegramDelivery, TelegramLink, TelegramSchedule, TelegramSettings, TelegramStatistics } from '../../../common/models/learning-api.model';
import { ApiClient } from './api-client.service';
@Injectable({ providedIn: 'root' })
export class TelegramApi {
    constructor(private api: ApiClient) { }
    settings() { return this.api.request<TelegramSettings>('GET', '/api/telegram/settings'); }
    link() { return this.api.request<TelegramLink>('POST', '/api/telegram/link-token'); }
    disconnect() { return this.api.request<void>('DELETE', '/api/telegram/link'); }
    save(value: TelegramSchedule) { return this.api.request<TelegramSettings>('PUT', '/api/telegram/schedule', value); }
    pause() { return this.api.request<TelegramSettings>('POST', '/api/telegram/schedule/pause'); }
    statistics() { return this.api.request<TelegramStatistics>('GET', '/api/telegram/statistics'); }
    history(page = 0) { return this.api.request<Page<TelegramDelivery>>('GET', '/api/telegram/deliveries', undefined, { page, size: 12 }); }
    delivery(id: string) { return this.api.request<TelegramDelivery>('GET', `/api/telegram/deliveries/${id}`); }
}
