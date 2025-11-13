import AsyncStorage from '@react-native-async-storage/async-storage';
import { FavoritePlace, GooglePlace } from '../types';

const FAVORITES_KEY = '@travel_app_favorite_places';

export class FavoritePlacesService {
  // Lấy tất cả địa điểm yêu thích
  static async getFavorites(): Promise<FavoritePlace[]> {
    try {
      const favoritesData = await AsyncStorage.getItem(FAVORITES_KEY);
      if (favoritesData) {
        const favorites = JSON.parse(favoritesData);
        return favorites.map((fav: any) => ({
          ...fav,
          savedAt: new Date(fav.savedAt)
        }));
      }
      return [];
    } catch (error) {
      console.error('Error loading favorites:', error);
      return [];
    }
  }

  // Lưu địa điểm yêu thích
  static async addFavorite(place: GooglePlace, tripId?: string): Promise<FavoritePlace> {
    try {
      const favorites = await this.getFavorites();
      
      const newFavorite: FavoritePlace = {
        id: Date.now().toString(),
        placeId: place.place_id,
        name: place.name,
        address: place.formatted_address,
        category: this.determineCategoryFromTypes(place.types),
        rating: place.rating,
        coordinate: {
          latitude: place.geometry.location.lat,
          longitude: place.geometry.location.lng
        },
        savedAt: new Date(),
        tripId
      };

      favorites.push(newFavorite);
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
      
      return newFavorite;
    } catch (error) {
      console.error('Error adding favorite:', error);
      throw error;
    }
  }

  // Xóa địa điểm yêu thích
  static async removeFavorite(favoriteId: string): Promise<void> {
    try {
      const favorites = await this.getFavorites();
      const updatedFavorites = favorites.filter(fav => fav.id !== favoriteId);
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites));
    } catch (error) {
      console.error('Error removing favorite:', error);
      throw error;
    }
  }

  // Kiểm tra địa điểm đã yêu thích chưa
  static async isFavorite(placeId: string): Promise<boolean> {
    try {
      const favorites = await this.getFavorites();
      return favorites.some(fav => fav.placeId === placeId);
    } catch (error) {
      console.error('Error checking favorite status:', error);
      return false;
    }
  }

  // Lấy địa điểm yêu thích theo chuyến đi
  static async getFavoritesByTrip(tripId: string): Promise<FavoritePlace[]> {
    try {
      const favorites = await this.getFavorites();
      return favorites.filter(fav => fav.tripId === tripId);
    } catch (error) {
      console.error('Error loading favorites by trip:', error);
      return [];
    }
  }

  // Lấy địa điểm yêu thích theo danh mục
  static async getFavoritesByCategory(category: string): Promise<FavoritePlace[]> {
    try {
      const favorites = await this.getFavorites();
      return favorites.filter(fav => fav.category === category);
    } catch (error) {
      console.error('Error loading favorites by category:', error);
      return [];
    }
  }

  // Xác định danh mục từ Google Place types
  private static determineCategoryFromTypes(types: string[]): string {
    const categoryMap: { [key: string]: string } = {
      'lodging': 'Khách sạn',
      'hotel': 'Khách sạn',
      'restaurant': 'Nhà hàng',
      'food': 'Nhà hàng',
      'tourist_attraction': 'Điểm du lịch',
      'museum': 'Điểm du lịch',
      'shopping_mall': 'Mua sắm',
      'store': 'Mua sắm',
      'night_club': 'Giải trí',
      'bar': 'Giải trí',
      'hospital': 'Y tế',
      'gas_station': 'Xăng dầu',
      'bank': 'Ngân hàng',
      'atm': 'Ngân hàng'
    };

    for (const type of types) {
      if (categoryMap[type]) {
        return categoryMap[type];
      }
    }

    return 'Khác';
  }

  // Xuất danh sách yêu thích ra JSON
  static async exportFavorites(): Promise<string> {
    try {
      const favorites = await this.getFavorites();
      return JSON.stringify(favorites, null, 2);
    } catch (error) {
      console.error('Error exporting favorites:', error);
      throw error;
    }
  }

  // Nhập danh sách yêu thích từ JSON
  static async importFavorites(jsonData: string): Promise<void> {
    try {
      const importedFavorites = JSON.parse(jsonData) as FavoritePlace[];
      const currentFavorites = await this.getFavorites();
      
      // Merge và loại bỏ trùng lặp
      const mergedFavorites = [...currentFavorites];
      
      importedFavorites.forEach(imported => {
        const exists = currentFavorites.some(current => current.placeId === imported.placeId);
        if (!exists) {
          mergedFavorites.push({
            ...imported,
            id: Date.now().toString() + Math.random().toString(),
            savedAt: new Date(imported.savedAt)
          });
        }
      });
      
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(mergedFavorites));
    } catch (error) {
      console.error('Error importing favorites:', error);
      throw error;
    }
  }
}