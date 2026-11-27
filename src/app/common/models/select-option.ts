
/**
 * @label : giá trị hiển thị trên select và option
 * @value : giá trị của form value khi chọn Option, có thể là
 *          number, string, object, class...
 */
export interface SelectOption<T = any> {
	label: string;
	value: T;
}