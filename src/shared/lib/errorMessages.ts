/**
 * Map error code (backend) → message tiếng Việt.
 * Thêm vào đây khi backend trả code mới.
 */

const ERROR_MESSAGES: Record<string, string> = {
  // Auth
  INVALID_CREDENTIALS: 'Email hoặc mật khẩu không đúng.',
  USER_NOT_FOUND: 'Tài khoản không tồn tại.',
  ACCOUNT_DISABLED: 'Tài khoản đã bị vô hiệu hóa.',
  TOKEN_EXPIRED: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.',
  TOKEN_INVALID: 'Phiên đăng nhập không hợp lệ.',
  UNAUTHORIZED: 'Bạn không có quyền thực hiện thao tác này.',

  // Plot
  PLOT_NOT_FOUND: 'Không tìm thấy lô chè.',
  PLOT_CODE_DUPLICATE: 'Mã lô chè đã tồn tại.',
  INVALID_POLYGON: 'Ranh giới lô chè không hợp lệ.',

  // Activity
  ACTIVITY_NOT_FOUND: 'Không tìm thấy hoạt động canh tác.',
  INVALID_ACTIVITY_STATUS: 'Trạng thái hoạt động không hợp lệ.',

  // Alert
  ALERT_NOT_FOUND: 'Không tìm thấy cảnh báo.',

  // Generic
  VALIDATION_ERROR: 'Dữ liệu nhập vào không hợp lệ.',
  INTERNAL_SERVER_ERROR: 'Lỗi hệ thống, vui lòng thử lại.',
  NETWORK_ERROR: 'Không thể kết nối đến máy chủ.',
};

export function getErrorMessage(code: string): string {
  return ERROR_MESSAGES[code] ?? `Lỗi không xác định (${code})`;
}

export default ERROR_MESSAGES;
