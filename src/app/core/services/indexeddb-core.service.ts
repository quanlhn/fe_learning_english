import { Injectable, OnInit } from "@angular/core";
import { NgxIndexedDBService, ObjectStoreMeta } from "ngx-indexed-db";
import { firstValueFrom } from "rxjs";

@Injectable({ providedIn: 'root' })
export class IndexedDbCore {

  constructor(
    private dbService: NgxIndexedDBService
  ) { }

  async initialize() {
    if (localStorage) {
      const deleteTables = localStorage.getItem('wait_to_delete')
      if (deleteTables) {
        const tablesArr = deleteTables?.split(',')
        for (let i = 0; i < tablesArr.length; i++) {
          if (tablesArr[i] !== '') {
            await this.CLEAR_STORE(tablesArr[i])
          }
        }
        localStorage.removeItem('wait_to_delete')
      }
    }
  }

  async CHECK_AND_CREATE_STORE(storeName: string, storeSchema: ObjectStoreMeta) {
    const storeNames = await firstValueFrom(this.dbService.getAllObjectStoreNames())
    if (storeNames.includes(storeName)) {
      return false
    } else {
      await this.CREATE_STORE(storeSchema)
      return true
    }
  }

  async CREATE_STORE(storeSchema: ObjectStoreMeta) {
    await this.dbService.createObjectStore(storeSchema)
  }

  async POST(storeName: string, object: any, id?: any) {
    try {
      // return key
      return await firstValueFrom(this.dbService.add(storeName, object, id))
    } catch (error) {
      console.log(error)
      throw error
    }
  }

  async PUT(storeName: string, object: any) {
    try {
      // return key
      return await firstValueFrom(this.dbService.update(storeName, object))
    } catch (error) {
      console.log(error)
      throw error
    }
  }

  async GET_BY_KEY(storeName: string, key: any) {
    try {
      // return object
      return await firstValueFrom(this.dbService.getByKey(storeName, key))
    } catch (error) {
      console.log(error)
      throw (error)
    }
  }

  async GET_ALL(storeName: string) {
    try {
      return await firstValueFrom(this.dbService.getAll(storeName))
    } catch (error) {
      throw (error)
    }
  }

  async GET_ALL_BY_INDEX(storeName: string, type: string, idType: IDBKeyRange) {
    try {
      return await firstValueFrom(this.dbService.getAllByIndex(storeName, type, idType));
    } catch (error) {
      console.log(error)
      throw (error)
    }
  }

  async DELETE(storeName: string, key: any) {
    try {
      return await firstValueFrom(this.dbService.deleteByKey(storeName, key))
    } catch (error) {
      console.log(error)
      throw (error)
    }
  }

  async CLEAR_STORE(storeName: string) {
    try {
      return await firstValueFrom(this.dbService.clear(storeName))
    } catch (error) {
      console.log(error)
      throw (error)
    }
  }
}
