import { Injectable } from '@angular/core';
import { TelegramApi } from '../services/learner/telegram-api.service';

@Injectable({ providedIn: 'root' })
export class TelegramManagement {
    constructor(private service: TelegramApi) { }
    settings(...args: Parameters<TelegramApi['settings']>): ReturnType<TelegramApi['settings']> { return this.service.settings(...args); }
    link(...args: Parameters<TelegramApi['link']>): ReturnType<TelegramApi['link']> { return this.service.link(...args); }
    disconnect(...args: Parameters<TelegramApi['disconnect']>): ReturnType<TelegramApi['disconnect']> { return this.service.disconnect(...args); }
    save(...args: Parameters<TelegramApi['save']>): ReturnType<TelegramApi['save']> { return this.service.save(...args); }
    pause(...args: Parameters<TelegramApi['pause']>): ReturnType<TelegramApi['pause']> { return this.service.pause(...args); }
    statistics(...args: Parameters<TelegramApi['statistics']>): ReturnType<TelegramApi['statistics']> { return this.service.statistics(...args); }
    history(...args: Parameters<TelegramApi['history']>): ReturnType<TelegramApi['history']> { return this.service.history(...args); }
    delivery(...args: Parameters<TelegramApi['delivery']>): ReturnType<TelegramApi['delivery']> { return this.service.delivery(...args); }
}
