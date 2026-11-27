import { Injectable } from "@angular/core";
import { INDEXEDDB_STORE_NAMES } from "../../../common/constants/enum/indexed-db-store-name";
import { Router } from "@angular/router";
import { AppConfig } from "../../config/app.config";
import { IndexedDbCore } from "../indexeddb-core.service";
import { HttpCode } from "../../../common/constants/enum/http-code";
import { ErrorModel } from "../../../common/models/error.model";

interface Logger{
    id: number;
    timestamp: string; /*** Dùng để xóa log trong ngày ***/
    initTime: string;
    url: string,
    dataMsg: string;
    errorStack: string;
    errorCode: number;
    type: string;
}
@Injectable({
    providedIn: 'root'
})
export class WriteErrorLoggerService{
    private LOG_STORE =  INDEXEDDB_STORE_NAMES.ERROR_LOGGER;
    private FILE_NAME = "error_logs.txt";

    constructor(
        private appConfig: AppConfig,
        private indexedDbCore: IndexedDbCore
    ){}

    private formatTime(date: Date): string {
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const seconds = date.getSeconds().toString().padStart(2, '0');
        return `${hours}:${minutes}:${seconds}`;
    }

    async writeErrorLogger(error: any){
        const date = new Date();
        const initTime = this.formatTime(date);
        const errorCode = error?.status || error?.code || error?.error?.code || 'Unknown error code';
        const errorStackMessage = error?.stack ?? 'Not found stack';

        let dataMsg = '{}';
        if(error instanceof ErrorModel){
            dataMsg = JSON.stringify(error);
        }

        if(error?.error){
            switch(typeof error.error){
                case "string": 
                    dataMsg = error.error;
                    break;
                case "object":
                    dataMsg = JSON.stringify(error.error);
                    break;
                default: 
                    dataMsg = '{}';
            }
        }

        const logEl: Logger = {
            id: date.getTime(),
            timestamp: date.toISOString(),
            initTime: initTime,
            url: this.hideSensitiveEndpoint(window.location.href),
            dataMsg: dataMsg,
            errorStack: errorStackMessage,
            errorCode: errorCode,
            type: "ERROR",
        };

        try {
            await this.indexedDbCore.POST(this.LOG_STORE, logEl);
            return true;
        } catch (error) {
            console.error(`Failed to write error logger: ${error}`);
            return false;
        }
    }

    async cleanStore(){
        try {
           await this.indexedDbCore.CLEAR_STORE(this.LOG_STORE);
        } catch (error) {
            console.log(`Failed to clean up logs: ${error}`);
        }        
    }

    async cleanStoreAfterDay(){
        try {
            const listLogger: Logger[] = await this.indexedDbCore.GET_ALL(this.LOG_STORE) as Logger[];
            const today = new Date().toDateString();

            const logsToDelete: Logger[] = listLogger.filter((logger: any) => {
                const logDate = new Date(logger.timestamp).toDateString();

                return logDate !== today;
            });

            for(const log of logsToDelete){
                await this.indexedDbCore.DELETE(this.LOG_STORE, log.id);
            }

            return true;
        } catch (error) {
            console.log(`Failed to clean up logs: ${error}`);
            return false;
        }
    }

    async downloadErrorLogger(){
        try {
            const listLogger = await this.indexedDbCore.GET_ALL(this.LOG_STORE);
            const logContent = this.formatErrorLogger(listLogger as Logger[]);
            this.createDownloadableFile(logContent);
        } catch (error) {
            console.error(`Failed to download error logger: ${error}`);
        }
    }

    private formatErrorLogger(list: Logger[]): string {
        const now = new Date();
        const formattedDate =
            now.getFullYear() +
            '-' +
            String(now.getMonth() + 1).padStart(2, '0') +
            '-' +
            String(now.getDate()).padStart(2, '0') +
            ' ' +
            String(now.getHours()).padStart(2, '0') +
            ':' +
            String(now.getMinutes()).padStart(2, '0') +
            ':' +
            String(now.getSeconds()).padStart(2, '0');

        const header = 
            `===================== ERROR LOG RESULT =========================\n` +
            `Generated at: ${formattedDate}\n` +
            `Total errors: ${list.length}\n`;
            
        let result = list.map(
            (logger) => 
            '================================================================\n'
            + `[${logger.initTime}]\n`
            + `Status code: ${logger.errorCode} ${this.getNameStatusCode(logger.errorCode)}\n`
            + `Occurred in: ${logger.url}\n`
            + `Data message: ${logger.dataMsg}\n`
            + `# ${logger.errorStack}`
        ).join('\n');

        return header + result;
    }

    private createDownloadableFile(content: string) {
        const blob = new Blob([content], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = this.FILE_NAME;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }

    private getNameStatusCode(status: number): string {
        switch (status) {
            case HttpCode.EXPIRED:
                return '(Expired)';
            case HttpCode.UNKNOWN:
                return '(Unknown Error)';
            case HttpCode.ERR_NET:
                return '(Network Error)';
            case HttpCode.OK:
                return '(OK)';
            case HttpCode.BAD_REQUEST:
                return '(Bad Request)';
            case HttpCode.UNAUTHORIZED:
                return '(Unauthorized)';
            case HttpCode.FORBIDDEN:
                return '(Forbidden)';
            case HttpCode.NOT_FOUND:
                return '(Not Found)';
            case HttpCode.METHOD_NOT_ALLOWED:
                return '(Method Not Allowed)';
            case HttpCode.CONFLICT:
                return '(Conflict)';
            case HttpCode.TOO_MANY_REQUESTS:
                return '(Too Many Requests)';
            case HttpCode.INTERNAL_SERVER_ERROR:
                return '(Internal Server Error)';
            case HttpCode.BAD_GATEWAY:
                return '(Bad Gateway)';
            default:
                return '';
        }
    }

    private hideSensitiveEndpoint(endpoint: string): string {
        if(endpoint){
            const url = new URL(endpoint);
            url.pathname = url.pathname.replace(
                /\d+/g, 
                (m) => '*'.repeat(m.length - 3) + m.slice(-3)
            );
            return url.toString();
        }

        return endpoint;
    }

    private hideSensitiveErrorStack(stack: string): string {
        if(!stack){
            return stack;
        }

        const domain = this.appConfig.getDomain();
        const regex = new RegExp(`${domain.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^\\s]*`, 'g');
        return stack.replace(
            regex,
            (endpoint) => this.hideSensitiveEndpoint(endpoint)
        )
    }
}