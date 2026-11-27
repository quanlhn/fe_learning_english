import { ObjectStoreMeta } from "ngx-indexed-db";
import { INDEXEDDB_STORE_NAMES } from "../../../common/constants/enum/indexed-db-store-name";

export const WriteErrorLoggerScheme: ObjectStoreMeta = {
  store: INDEXEDDB_STORE_NAMES.ERROR_LOGGER,
  storeConfig: {
    keyPath: 'id',
    autoIncrement: false
  },
  storeSchema: [
    { name: 'id', keypath: 'id', options: { unique: true } },
    { name: 'logger', keypath: 'logger', options: { unique: true } },
  ]
}