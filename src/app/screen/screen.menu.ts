import { WebRoutes } from "../common/constants/enum/web-routes";
import { ImageResource } from "../common/constants/image_resource";
import { MenuItemType } from "../common/models/menu-item.type";

	export const Menu: MenuItemType[] = [
		{
			key: 'dashboard',
			label: 'tabs.dashboard',
			iconConfig: {
				type: 'svg-inline',
				content: ImageResource.menu_icon_dashboard
			},
			collapsed: false,
			children: [
				{
					key: 'dashboard-crm',
					label: 'CRM',
					url: '/' + WebRoutes.Dashboard,
					parentKey: 'dashboard',
					canNavigate: true,
				},
				{
					key: 'dashboard-analytics',
					label: 'Analytics',
					url: '/analytics',
					parentKey: 'dashboard',
					canNavigate: false,
				},
				{
					key: 'dashboard-ecommerce',
					label: 'eCommerce',
					url: '/ecommerce',
					parentKey: 'dashboard',
					canNavigate: false,
				},
			],
		},
		{
			key: 'device_manage',
			label: 'tabs.device_manage',
			iconConfig: {
				type: 'svg-inline',
				content: ImageResource.menu_icon_device
			},
			collapsed: false,
			url: '/' + 'devices',
		},
		{
			key: 'orders',
			label: 'tabs.orders',
			iconConfig: {
				type: 'svg-inline',
				content: ImageResource.menu_icon_orders
			},
			collapsed: false,
			url: '/' + 'orders'
		},
		{
			key: 'products',
			label: 'tabs.products',
			iconConfig: {
				type: 'svg-inline',
				content: ImageResource.menu_icon_products
			},
			collapsed: false,
			url: '/' + 'products'
		},
		{
			key: 'sub_agents',
			label: 'tabs.sub_agents',
			iconConfig: {
				type: 'svg-inline',
				content: ImageResource.menu_icon_sub_agent
			},
			collapsed: false,
			url: '/' + 'sub-agents'
		},
    {
			key: 'configuration',
			label: 'tabs.configuration',
			isTitle: true,
		},
		{
			key: 'account_management',
			label: 'tabs.account_management',
			iconConfig: {
				type: 'svg-inline',
				content: ImageResource.menu_icon_account_management
			},
			collapsed: false,
			url: '/' + 'account-manage'
		},
		{
			key: 'settings',
			label: 'tabs.settings',
			iconConfig: {
				type: 'svg-inline',
				content: ImageResource.menu_icon_settings
			},
			collapsed: false,
			url: '/' + 'settings'
		},
	];