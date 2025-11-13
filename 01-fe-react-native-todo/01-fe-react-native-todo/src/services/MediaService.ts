// Advanced Media Service for photo/video management with AI features

import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';

// Mock types for missing packages
interface ImageResult {
  uri: string;
  width: number;
  height: number;
}

enum SaveFormat {
  JPEG = 'jpeg',
  PNG = 'png'
}

// Mock functions for missing packages
const manipulateAsync = async (uri: string, actions: any[], options: any): Promise<ImageResult> => {
  // Mock implementation - in real app would use expo-image-manipulator
  return {
    uri,
    width: options.resize?.width || 800,
    height: options.resize?.height || 600
  };
};

const MediaLibrary = {
  requestPermissionsAsync: async () => ({ status: 'granted' }),
  createAlbumAsync: async (name: string, uri: string, copyAsset: boolean) => ({ id: 'mock-album' }),
  addAssetsToAlbumAsync: async (uris: string[], album: any, copyAssets: boolean) => true,
};

export interface MediaItem {
  id: string;
  uri: string;
  type: 'photo' | 'video';
  thumbnail?: string;
  duration?: number; // for videos, in seconds
  size: number; // file size in bytes
  dimensions: {
    width: number;
    height: number;
  };
  location?: {
    latitude: number;
    longitude: number;
  };
  timestamp: Date;
  tripId?: string;
  category?: MediaCategory;
  tags: string[];
  description?: string;
  isCompressed: boolean;
  originalUri?: string; // before compression
}

export type MediaCategory = 
  | 'landscape'
  | 'food'
  | 'people'
  | 'architecture'
  | 'transportation'
  | 'activities'
  | 'accommodation'
  | 'shopping'
  | 'other';

export interface MediaGallery {
  tripId: string;
  items: MediaItem[];
  categories: { [key in MediaCategory]: MediaItem[] };
  totalSize: number;
  photoCount: number;
  videoCount: number;
}

export interface CompressionSettings {
  quality: number; // 0.1 to 1.0
  maxWidth: number;
  maxHeight: number;
  format: SaveFormat;
}

export interface AIAnalysis {
  category: MediaCategory;
  confidence: number;
  tags: string[];
  description: string;
  landmarks?: string[];
  people?: number;
  colors: string[];
}

export class MediaService {
  private static mediaItems: MediaItem[] = [];
  
  // Compression presets
  private static compressionPresets = {
    thumbnail: { quality: 0.3, maxWidth: 200, maxHeight: 200, format: SaveFormat.JPEG as SaveFormat },
    low: { quality: 0.5, maxWidth: 800, maxHeight: 600, format: SaveFormat.JPEG as SaveFormat },
    medium: { quality: 0.7, maxWidth: 1200, maxHeight: 900, format: SaveFormat.JPEG as SaveFormat },
    high: { quality: 0.8, maxWidth: 1920, maxHeight: 1080, format: SaveFormat.JPEG as SaveFormat },
    original: { quality: 1.0, maxWidth: 4000, maxHeight: 3000, format: SaveFormat.JPEG as SaveFormat }
  };

  // Permission Management
  static async requestPermissions(): Promise<boolean> {
    try {
      const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
      const mediaLibraryPermission = await MediaLibrary.requestPermissionsAsync();
      
      return cameraPermission.status === 'granted' && mediaLibraryPermission.status === 'granted';
    } catch (error) {
      console.error('Error requesting permissions:', error);
      return false;
    }
  }

  // Media Capture
  static async takePhoto(tripId?: string): Promise<MediaItem | null> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        throw new Error('Camera permission denied');
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
        exif: true,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const mediaItem = await this.processMediaAsset(asset, 'photo', tripId);
        return mediaItem;
      }

      return null;
    } catch (error) {
      console.error('Error taking photo:', error);
      throw error;
    }
  }

  static async recordVideo(tripId?: string): Promise<MediaItem | null> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        throw new Error('Camera permission denied');
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: true,
        quality: ImagePicker.UIImagePickerControllerQualityType.High,
        videoMaxDuration: 60, // 60 seconds max
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const mediaItem = await this.processMediaAsset(asset, 'video', tripId);
        return mediaItem;
      }

      return null;
    } catch (error) {
      console.error('Error recording video:', error);
      throw error;
    }
  }

  static async selectFromGallery(tripId?: string, allowsMultiple: boolean = false): Promise<MediaItem[]> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        throw new Error('Media library permission denied');
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        allowsEditing: !allowsMultiple,
        quality: 1,
        allowsMultipleSelection: allowsMultiple,
        exif: true,
      });

      if (!result.canceled) {
        const mediaItems: MediaItem[] = [];
        
        for (const asset of result.assets) {
          const type = asset.type === 'video' ? 'video' : 'photo';
          const mediaItem = await this.processMediaAsset(asset, type, tripId);
          if (mediaItem) {
            mediaItems.push(mediaItem);
          }
        }

        return mediaItems;
      }

      return [];
    } catch (error) {
      console.error('Error selecting from gallery:', error);
      throw error;
    }
  }

  // Media Processing
  private static async processMediaAsset(
    asset: ImagePicker.ImagePickerAsset,
    type: 'photo' | 'video',
    tripId?: string
  ): Promise<MediaItem | null> {
    try {
      const mediaItem: MediaItem = {
        id: `media_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        uri: asset.uri,
        type,
        size: await this.getFileSize(asset.uri),
        dimensions: {
          width: asset.width || 0,
          height: asset.height || 0,
        },
        timestamp: new Date(),
        tripId,
        tags: [],
        isCompressed: false,
        duration: asset.duration || undefined,
      };

      // Extract location if available
      if (asset.exif?.GPSLatitude && asset.exif?.GPSLongitude) {
        mediaItem.location = {
          latitude: asset.exif.GPSLatitude,
          longitude: asset.exif.GPSLongitude,
        };
      }

      // Generate thumbnail for videos
      if (type === 'video') {
        mediaItem.thumbnail = await this.generateVideoThumbnail(asset.uri);
      }

      // Compress the media
      const compressedItem = await this.compressMedia(mediaItem, 'medium');
      
      // AI Analysis
      const aiAnalysis = await this.analyzeMediaWithAI(compressedItem);
      compressedItem.category = aiAnalysis.category;
      compressedItem.tags = aiAnalysis.tags;
      compressedItem.description = aiAnalysis.description;

      this.mediaItems.push(compressedItem);
      return compressedItem;
    } catch (error) {
      console.error('Error processing media asset:', error);
      return null;
    }
  }

  // Media Compression
  static async compressMedia(
    mediaItem: MediaItem, 
    preset: keyof typeof MediaService.compressionPresets
  ): Promise<MediaItem> {
    if (mediaItem.type === 'video') {
      // Video compression would require different handling
      return mediaItem;
    }

    try {
      const settings = this.compressionPresets[preset];
      const result: ImageResult = await manipulateAsync(
        mediaItem.uri,
        [{ resize: { width: settings.maxWidth, height: settings.maxHeight } }],
        {
          compress: settings.quality,
          format: settings.format,
        }
      );

      const compressedSize = await this.getFileSize(result.uri);

      return {
        ...mediaItem,
        originalUri: mediaItem.uri,
        uri: result.uri,
        size: compressedSize,
        dimensions: {
          width: result.width,
          height: result.height,
        },
        isCompressed: true,
      };
    } catch (error) {
      console.error('Error compressing media:', error);
      return mediaItem;
    }
  }

  static async batchCompress(
    mediaItems: MediaItem[], 
    preset: keyof typeof MediaService.compressionPresets,
    onProgress?: (current: number, total: number) => void
  ): Promise<MediaItem[]> {
    const compressedItems: MediaItem[] = [];

    for (let i = 0; i < mediaItems.length; i++) {
      const item = mediaItems[i];
      onProgress?.(i + 1, mediaItems.length);
      
      const compressedItem = await this.compressMedia(item, preset);
      compressedItems.push(compressedItem);
    }

    return compressedItems;
  }

  // AI Analysis (Mock implementation - in real app would use ML/AI services)
  private static async analyzeMediaWithAI(mediaItem: MediaItem): Promise<AIAnalysis> {
    // Mock AI analysis - in real implementation would use services like:
    // - Google Vision API
    // - AWS Rekognition
    // - Azure Computer Vision
    // - TensorFlow.js model
    
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call

    // Simple rule-based categorization for demo
    const fileName = mediaItem.uri.toLowerCase();
    let category: MediaCategory = 'other';
    let tags: string[] = [];
    let description = 'Ảnh du lịch';

    // Basic pattern matching
    if (fileName.includes('food') || mediaItem.timestamp.getHours() >= 11 && mediaItem.timestamp.getHours() <= 14) {
      category = 'food';
      tags = ['food', 'meal', 'dining'];
      description = 'Món ăn ngon trong chuyến đi';
    } else if (mediaItem.dimensions.width > mediaItem.dimensions.height * 1.5) {
      category = 'landscape';
      tags = ['landscape', 'nature', 'scenery'];
      description = 'Phong cảnh đẹp';
    } else if (mediaItem.timestamp.getHours() >= 18 || mediaItem.timestamp.getHours() <= 6) {
      category = 'architecture';
      tags = ['architecture', 'building', 'night'];
      description = 'Kiến trúc và cảnh đêm';
    } else {
      category = 'activities';
      tags = ['travel', 'activity', 'memory'];
      description = 'Hoạt động trong chuyến đi';
    }

    return {
      category,
      confidence: Math.random() * 0.3 + 0.7, // 70-100% confidence
      tags,
      description,
      colors: ['#FF6B6B', '#4ECDC4', '#45B7D1'], // Mock dominant colors
      people: Math.floor(Math.random() * 3), // 0-3 people detected
    };
  }

  // Gallery Management
  static getMediaGallery(tripId: string): MediaGallery {
    const tripMedia = this.mediaItems.filter(item => item.tripId === tripId);
    
    const categories = {} as { [key in MediaCategory]: MediaItem[] };
    Object.values(['landscape', 'food', 'people', 'architecture', 'transportation', 'activities', 'accommodation', 'shopping', 'other'] as MediaCategory[]).forEach(cat => {
      categories[cat] = tripMedia.filter(item => item.category === cat);
    });

    return {
      tripId,
      items: tripMedia,
      categories,
      totalSize: tripMedia.reduce((sum, item) => sum + item.size, 0),
      photoCount: tripMedia.filter(item => item.type === 'photo').length,
      videoCount: tripMedia.filter(item => item.type === 'video').length,
    };
  }

  static getAllMedia(): MediaItem[] {
    return this.mediaItems;
  }

  static deleteMedia(mediaId: string): boolean {
    const index = this.mediaItems.findIndex(item => item.id === mediaId);
    if (index === -1) return false;

    this.mediaItems.splice(index, 1);
    return true;
  }

  static updateMediaTags(mediaId: string, tags: string[]): boolean {
    const item = this.mediaItems.find(item => item.id === mediaId);
    if (!item) return false;

    item.tags = tags;
    return true;
  }

  // Utility Functions
  private static async getFileSize(uri: string): Promise<number> {
    try {
      const info = await FileSystem.getInfoAsync(uri);
      return info.exists && 'size' in info ? info.size : 0;
    } catch (error) {
      console.error('Error getting file size:', error);
      return 0;
    }
  }

  private static async generateVideoThumbnail(videoUri: string): Promise<string> {
    // In a real implementation, you would use a library like:
    // - react-native-video-processing
    // - expo-av with VideoThumbnails
    // For now, return a placeholder
    return videoUri; // Placeholder
  }

  // Export and Sharing
  static async exportMediaToAlbum(mediaItems: MediaItem[], albumName: string): Promise<boolean> {
    try {
      const hasPermission = await MediaLibrary.requestPermissionsAsync();
      if (hasPermission.status !== 'granted') {
        throw new Error('Media library permission denied');
      }

      // Create album
      const album = await MediaLibrary.createAlbumAsync(albumName, mediaItems[0].uri, false);

      // Add other media to album
      for (let i = 1; i < mediaItems.length; i++) {
        await MediaLibrary.addAssetsToAlbumAsync([mediaItems[i].uri], album, false);
      }

      return true;
    } catch (error) {
      console.error('Error exporting media to album:', error);
      return false;
    }
  }

  static generateShareableLink(mediaItem: MediaItem): string {
    // In a real app, this would upload to cloud storage and return shareable link
    return `https://app.example.com/media/${mediaItem.id}`;
  }

  // Search and Filter
  static searchMedia(query: string, tripId?: string): MediaItem[] {
    const items = tripId ? this.mediaItems.filter(item => item.tripId === tripId) : this.mediaItems;
    
    const searchTerms = query.toLowerCase().split(' ');
    
    return items.filter(item => {
      const searchContent = [
        item.description,
        ...item.tags,
        item.category,
        item.type
      ].join(' ').toLowerCase();
      
      return searchTerms.some(term => searchContent.includes(term));
    });
  }

  static getMediaByCategory(category: MediaCategory, tripId?: string): MediaItem[] {
    const items = tripId ? this.mediaItems.filter(item => item.tripId === tripId) : this.mediaItems;
    return items.filter(item => item.category === category);
  }

  static getMediaByDateRange(startDate: Date, endDate: Date, tripId?: string): MediaItem[] {
    const items = tripId ? this.mediaItems.filter(item => item.tripId === tripId) : this.mediaItems;
    return items.filter(item => 
      item.timestamp >= startDate && item.timestamp <= endDate
    );
  }

  // Storage Management
  static getTotalStorageUsed(): number {
    return this.mediaItems.reduce((sum, item) => sum + item.size, 0);
  }

  static getStorageByTrip(): { [tripId: string]: number } {
    const storage: { [tripId: string]: number } = {};
    
    this.mediaItems.forEach(item => {
      if (item.tripId) {
        storage[item.tripId] = (storage[item.tripId] || 0) + item.size;
      }
    });
    
    return storage;
  }

  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}

export default MediaService;