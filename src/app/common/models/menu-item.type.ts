export type IconType =
	| { type: 'feather'; name: string }
	| { type: 'svg'; src: string }
	| { type: 'svg-inline'; content: string }
	| { type: 'img'; src: string };

export type MenuItemType = {
	key: string;
	label: string;
	isTitle?: boolean;
	iconConfig?: IconType;
	url?: string;
	parentKey?: string;
	isDisabled?: boolean;
	collapsed?: boolean;
	children?: MenuItemType[];
	canNavigate?: boolean;
};
