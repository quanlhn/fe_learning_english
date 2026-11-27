export class AccountModel {
  created_time?: number;
  updated_time?: number;
  account_id?: string;
  user_name?: string;
  status?: number;

  constructor(
    created_time?: number,
    updated_time?: number,
    account_id?: string,
    user_name?: string,
    status?: number,
  ) {
    this.created_time = created_time;
    this.updated_time = updated_time;
    this.account_id = account_id;
    this.user_name = user_name;
    this.status = status;
  }

  convertFromJson(data: any) {
    this.created_time = data.created_time ?? 0;
    this.updated_time = data.updated_time ?? 0;
    this.account_id = data.account_id ?? '';
    this.user_name = data.user_name ?? '';
    this.status = data.status;
    return this;
  }
}