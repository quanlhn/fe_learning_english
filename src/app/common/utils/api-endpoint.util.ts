import { HttpCode } from '../constants/enum/http-code';
import { ErrorModel } from '../models/error.model';

export function getEndpoint(
	endpoint: string,
	params: { [key: string]: string } = {},
	queryParams?: { [key: string]: string | number | boolean },
): string {
	let result = endpoint;
	for (const param in params) {
		result = result.replace(`\${${param}}`, params[param]);
	}

	if (result.includes('${')) {
		throw new ErrorModel(
			HttpCode.BAD_REQUEST,
			`Thiếu tham số cho endpoint: ${result}`,
			{},
		);
	}

	if (queryParams && Object.keys(queryParams).length > 0) {
		const queryString = Object.entries(queryParams)
			.map(
				([key, value]) =>
					`${encodeURIComponent(key)}=${encodeURIComponent(value)}`,
			)
			.join('&');
		result += `?${queryString}`;
	}

	return result;
}
