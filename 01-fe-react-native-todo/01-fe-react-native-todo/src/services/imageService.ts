import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { Alert, Platform } from 'react-native';

export interface ImageAsset {
  uri: string;
  width: number;
  height: number;
  type?: string;
  fileName?: string;
  fileSize?: number;
}

export interface ImagePickerOptions {
  allowsEditing?: boolean;
  aspect?: [number, number];
  quality?: number;
  allowsMultipleSelection?: boolean;
  selectionLimit?: number;
}

// Service quản lý upload và chọn ảnh
export class ImageService {
  
  // Xin quyền truy cập camera và thư viện ảnh
  static async requestPermissions(): Promise<boolean> {
    try {
      const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
      const mediaLibraryPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      return cameraPermission.status === 'granted' && mediaLibraryPermission.status === 'granted';
    } catch (error) {
      console.log('Error requesting permissions:', error);
      return false;
    }
  }

  // Chụp ảnh từ camera
  static async takePhoto(options?: ImagePickerOptions): Promise<ImageAsset | null> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        Alert.alert('Lỗi', 'Cần quyền truy cập camera để chụp ảnh');
        return null;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: options?.allowsEditing ?? true,
        aspect: options?.aspect ?? [4, 3],
        quality: options?.quality ?? 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        return {
          uri: asset.uri,
          width: asset.width,
          height: asset.height,
          type: asset.type,
          fileName: asset.fileName || undefined,
          fileSize: asset.fileSize,
        };
      }

      return null;
    } catch (error) {
      console.log('Error taking photo:', error);
      Alert.alert('Lỗi', 'Không thể chụp ảnh');
      return null;
    }
  }

  // Chọn ảnh từ thư viện
  static async pickImage(options?: ImagePickerOptions): Promise<ImageAsset | null> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        Alert.alert('Lỗi', 'Cần quyền truy cập thư viện ảnh');
        return null;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: options?.allowsEditing ?? true,
        aspect: options?.aspect ?? [4, 3],
        quality: options?.quality ?? 0.8,
        allowsMultipleSelection: options?.allowsMultipleSelection ?? false,
        selectionLimit: options?.selectionLimit ?? 1,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        return {
          uri: asset.uri,
          width: asset.width,
          height: asset.height,
          type: asset.type,
          fileName: asset.fileName || undefined,
          fileSize: asset.fileSize,
        };
      }

      return null;
    } catch (error) {
      console.log('Error picking image:', error);
      Alert.alert('Lỗi', 'Không thể chọn ảnh');
      return null;
    }
  }

  // Chọn nhiều ảnh từ thư viện
  static async pickMultipleImages(options?: ImagePickerOptions): Promise<ImageAsset[]> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        Alert.alert('Lỗi', 'Cần quyền truy cập thư viện ảnh');
        return [];
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: options?.quality ?? 0.8,
        allowsMultipleSelection: true,
        selectionLimit: options?.selectionLimit ?? 10,
      });

      if (!result.canceled && result.assets) {
        return result.assets.map(asset => ({
          uri: asset.uri,
          width: asset.width,
          height: asset.height,
          type: asset.type,
          fileName: asset.fileName || undefined,
          fileSize: asset.fileSize,
        }));
      }

      return [];
    } catch (error) {
      console.log('Error picking multiple images:', error);
      Alert.alert('Lỗi', 'Không thể chọn ảnh');
      return [];
    }
  }

  // Hiển thị action sheet để chọn nguồn ảnh
  static showImagePickerOptions(
    onTakePhoto: () => void,
    onPickFromLibrary: () => void,
    onCancel?: () => void
  ): void {
    Alert.alert(
      'Chọn ảnh',
      'Bạn muốn lấy ảnh từ đâu?',
      [
        {
          text: 'Chụp ảnh',
          onPress: onTakePhoto,
        },
        {
          text: 'Thư viện ảnh',
          onPress: onPickFromLibrary,
        },
        {
          text: 'Hủy',
          style: 'cancel',
          onPress: onCancel,
        },
      ],
      { cancelable: true }
    );
  }

  // Lưu ảnh vào local storage (để cache)
  static async saveImageToLocal(uri: string, fileName: string): Promise<string | null> {
    try {
      const documentDirectory = FileSystem.documentDirectory;
      if (!documentDirectory) {
        return null;
      }

      const localUri = `${documentDirectory}images/${fileName}`;
      
      // Tạo thư mục images nếu chưa có
      await FileSystem.makeDirectoryAsync(`${documentDirectory}images/`, { 
        intermediates: true 
      });

      // Copy ảnh vào local directory
      await FileSystem.copyAsync({
        from: uri,
        to: localUri,
      });

      return localUri;
    } catch (error) {
      console.log('Error saving image to local:', error);
      return null;
    }
  }

  // Xóa ảnh từ local storage
  static async deleteLocalImage(uri: string): Promise<boolean> {
    try {
      const fileInfo = await FileSystem.getInfoAsync(uri);
      if (fileInfo.exists) {
        await FileSystem.deleteAsync(uri);
        return true;
      }
      return false;
    } catch (error) {
      console.log('Error deleting local image:', error);
      return false;
    }
  }

  // Resize ảnh (nén)
  static async resizeImage(
    uri: string, 
    width: number, 
    height: number, 
    quality: number = 0.8
  ): Promise<string | null> {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [width, height],
        quality: quality,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        return result.assets[0].uri;
      }

      return null;
    } catch (error) {
      console.log('Error resizing image:', error);
      return null;
    }
  }

  // Format file size
  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Validate image file
  static validateImage(asset: ImageAsset): { isValid: boolean; error?: string } {
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];

    if (asset.fileSize && asset.fileSize > maxSize) {
      return {
        isValid: false,
        error: `Ảnh quá lớn. Kích thước tối đa: ${this.formatFileSize(maxSize)}`
      };
    }

    if (asset.type && !allowedTypes.includes(asset.type)) {
      return {
        isValid: false,
        error: 'Định dạng ảnh không được hỗ trợ. Chỉ chấp nhận JPG, PNG'
      };
    }

    return { isValid: true };
  }
}