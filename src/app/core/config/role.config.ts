import { Injectable } from '@angular/core';
import { ROLE } from '../../common/constants/enum/system-role';
import { RoleModel } from '../../common/models/role.model';

@Injectable({
  providedIn: 'root',
})
export class RoleConfig {
  mapRoles: Map<string, string> = new Map();
  arrayRoles: RoleModel[] = [];

  constructor() {}

  setRole(result: any) {
    result?.keys?.map((key: any) => {
      this.mapRoles.set(result?.roles[key].system, this.toUppercase(result?.roles[key].role));
      this.arrayRoles.push(new RoleModel().fromJson(result?.roles[key]));
    });
  }

  getRoleBySystem(system: any) {
    return this.mapRoles.get(system) ?? ROLE.NONE;
  }

  getAllRole(){
    return this.arrayRoles ?? []
  }

  clear() {
    this.mapRoles = new Map();
    this.arrayRoles = [];
  }

  private toUppercase(text: string | undefined) {
    if (!text || !text.length) {
      return ROLE.NONE;
    }

    return text?.toUpperCase() ?? ROLE.NONE;
  }
}
