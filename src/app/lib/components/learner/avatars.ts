import { Pipe, PipeTransform } from '@angular/core';
import { Account, AvatarKey } from '../../../common/models/learning-api.model';
export const AVATARS: readonly { key: AvatarKey; label: string; src: string }[] = [
    { key: 'FOX', label: 'Cáo', src: 'assets/avatars/fox.svg' },
    { key: 'OWL', label: 'Cú mèo', src: 'assets/avatars/owl.svg' },
    { key: 'CAT', label: 'Mèo', src: 'assets/avatars/cat.svg' },
    { key: 'BEAR', label: 'Gấu', src: 'assets/avatars/bear.svg' },
    { key: 'FROG', label: 'Ếch', src: 'assets/avatars/frog.svg' },
    { key: 'RABBIT', label: 'Thỏ', src: 'assets/avatars/rabbit.svg' },
    { key: 'PENGUIN', label: 'Chim cánh cụt', src: 'assets/avatars/penguin.svg' },
    { key: 'WHALE', label: 'Cá voi', src: 'assets/avatars/whale.svg' },
];
/** The chosen avatar, or one derived from the account ID so it stays the same before a choice is made. */
export function avatarFor(account: Pick<Account, 'id' | 'avatar'> | null | undefined) {
    const chosen = AVATARS.find(item => item.key === account?.avatar);
    if (chosen) return chosen;
    const seed = [...(account?.id || '')].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 0);
    return AVATARS[seed % AVATARS.length];
}
@Pipe({ name: 'avatarSrc', standalone: true })
export class AvatarSrcPipe implements PipeTransform {
    transform(account: Pick<Account, 'id' | 'avatar'> | null | undefined): string { return avatarFor(account).src; }
}
