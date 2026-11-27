import { Injectable } from '@angular/core';
import CryptoJS from 'crypto-js';

export interface EncryptedPayload {
	s: string;
	iv: string;
	ct: string;
	tg: string;
	it: number;
}

@Injectable({ providedIn: 'root' })
export class EncryptionService {
	private readonly iterations = 100_000;
	private readonly keySize = 256 / 32;

	private deriveKey(password: string, salt: CryptoJS.lib.WordArray) {
		return CryptoJS.PBKDF2(password, salt, {
			keySize: this.keySize,
			iterations: this.iterations,
			hasher: CryptoJS.algo.SHA256,
		});
	}

	encryptToken(password: string, token: string) {
		const salt = CryptoJS.lib.WordArray.random(16);
		const iv = CryptoJS.lib.WordArray.random(16);
		const key = this.deriveKey(password, salt);

		const encrypted = CryptoJS.AES.encrypt(token, key, {
			iv,
			mode: CryptoJS.mode.CBC,
			padding: CryptoJS.pad.Pkcs7,
		});

		const ciphertext = encrypted.ciphertext;
		const macData = salt.clone().concat(iv).concat(ciphertext);
		const tag = CryptoJS.HmacSHA256(macData, key);

		return {
			s: CryptoJS.enc.Base64.stringify(salt),
			iv: CryptoJS.enc.Base64.stringify(iv),
			ct: CryptoJS.enc.Base64.stringify(ciphertext),
			tg: CryptoJS.enc.Base64.stringify(tag),
		};
	}

	decryptToken(password: string, payload: EncryptedPayload): string {
		const salt = CryptoJS.enc.Base64.parse(payload.s);
		const iv = CryptoJS.enc.Base64.parse(payload.iv);
		const ct = CryptoJS.enc.Base64.parse(payload.ct);
		const tg = CryptoJS.enc.Base64.parse(payload.tg);
		const it = this.iterations;

		const key = CryptoJS.PBKDF2(password, salt, {
			keySize: this.keySize,
			iterations: it,
			hasher: CryptoJS.algo.SHA256,
		});

		const macData = salt.clone().concat(iv).concat(ct);
		const recomputed = CryptoJS.HmacSHA256(macData, key);
		if (
			!CryptoJS.enc.Base64.stringify(recomputed).equals(
				CryptoJS.enc.Base64.stringify(tg),
			)
		) {
			throw new Error('HMAC verification failed');
		}

		const cipherParams = CryptoJS.lib.CipherParams.create({ ciphertext: ct });
		const decrypted = CryptoJS.AES.decrypt(cipherParams, key, {
			iv,
			mode: CryptoJS.mode.CBC,
			padding: CryptoJS.pad.Pkcs7,
		});

		return decrypted.toString(CryptoJS.enc.Utf8);
	}

	md5Hash(data: string): string {
		return CryptoJS.MD5(data).toString(CryptoJS.enc.Hex);
	}
}

declare global {
	interface String {
		equals(other: string): boolean;
	}
}

String.prototype.equals = function (other: string) {
	if (this.length !== other.length) return false;
	let out = 0;
	for (let i = 0; i < this.length; i++)
		out |= this.charCodeAt(i) ^ other.charCodeAt(i);
	return out === 0;
};
