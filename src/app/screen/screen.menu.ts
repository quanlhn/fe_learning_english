import { MenuItemType } from '../common/models/menu-item.type';
export const Menu: MenuItemType[] = [
    { key: 'today', label: 'Hôm nay', url: '/today', canNavigate: true },
    { key: 'learn', label: 'Học', url: '/learn', canNavigate: true },
    { key: 'review', label: 'Ôn tập', url: '/review', canNavigate: true },
    { key: 'play', label: 'Chơi cùng bạn', url: '/play', canNavigate: true },
    { key: 'profile', label: 'Hồ sơ & cấp độ', url: '/profile', canNavigate: true },
    { key: 'history', label: 'Lịch sử', url: '/profile/history', canNavigate: true },
    { key: 'telegram', label: 'Telegram', url: '/profile/telegram', canNavigate: true },
];
