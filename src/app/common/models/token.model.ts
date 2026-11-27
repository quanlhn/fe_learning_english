export class TokenModel {
  sub: string;
  nbf: number;
  kid: string;
  ownerId: string;
  exp: number;
  token: string;

  phone_number: string;
  key: string;
  constructor(){
    this.sub = '';
    this.nbf = 0;
    this.ownerId = '';
    this.exp = 0;
    this.kid = '';
    this.token = '';
    this.phone_number = ''
    this.key = ''
  }
  
  convertFromJson(key: string, data: any) {
    this.key = key
    this.kid = data.kid ?? '';
    this.exp = data.exp ?? 0;
    this.nbf = data.nbf ?? 0;
    this.ownerId = data.ownerId ?? '';
    this.sub = data.sub ?? '';
    this.token = data.token ?? '';
    
    return this;
  }
}
