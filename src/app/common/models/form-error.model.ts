/**
 * @key : tên lỗi mà hàm validate trả về
 * @message : text báo lỗi, có thể là key để translate
 */
export interface InputError {
  key: string;
  message: string;
}