import { MenuItemType } from '../common/models/menu-item.type';
/** Main tasks only; account pages live in the avatar menu. */
export const Menu: MenuItemType[] = [
    { key: 'today', label: 'Hôm nay', url: '/today', canNavigate: true },
    { key: 'learn', label: 'Học', url: '/learn', canNavigate: true },
    { key: 'speaking', label: 'Nghe nói', url: '/speaking', canNavigate: true },
    { key: 'dictionary', label: 'Tra cứu', url: '/dictionary', canNavigate: true },
    { key: 'review', label: 'Ôn tập', url: '/review', canNavigate: true },
    { key: 'play', label: 'Chơi', url: '/play', canNavigate: true },
];
