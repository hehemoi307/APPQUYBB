import Toast from 'react-native-toast-message';

export class ToastService {
  static success(message: string, title?: string) {
    Toast.show({
      type: 'success',
      text1: title || 'Thành công',
      text2: message,
      visibilityTime: 3000,
      autoHide: true,
      topOffset: 60,
    });
  }

  static error(message: string, title?: string) {
    Toast.show({
      type: 'error',
      text1: title || 'Lỗi',
      text2: message,
      visibilityTime: 4000,
      autoHide: true,
      topOffset: 60,
    });
  }

  static info(message: string, title?: string) {
    Toast.show({
      type: 'info',
      text1: title || 'Thông báo',
      text2: message,
      visibilityTime: 3000,
      autoHide: true,
      topOffset: 60,
    });
  }

  static warning(message: string, title?: string) {
    Toast.show({
      type: 'error', // Using error type with custom styling
      text1: title || 'Cảnh báo',
      text2: message,
      visibilityTime: 4000,
      autoHide: true,
      topOffset: 60,
    });
  }

  static hide() {
    Toast.hide();
  }
}

export default ToastService;