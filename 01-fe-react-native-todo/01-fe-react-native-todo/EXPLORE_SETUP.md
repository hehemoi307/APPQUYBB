# Hướng dẫn thiết lập Google Places API cho tính năng Khám phá

## 📋 Tổng quan
Tính năng Khám phá đã được tích hợp vào ứng dụng với các chức năng:

### ✨ Tính năng chính:
- 🔍 **Tìm kiếm thông minh**: Tìm kiếm địa điểm theo danh mục với bộ lọc đánh giá cao
- 📍 **Định vị chính xác**: Sử dụng GPS để tìm địa điểm gần bạn  
- ⭐ **Lọc theo đánh giá**: Hiển thị những địa điểm được đánh giá cao (4+ sao)
- 💝 **Lưu yêu thích**: Lưu và quản lý danh sách địa điểm yêu thích
- 📱 **Chi tiết đầy đủ**: Thông tin chi tiết, hình ảnh, giờ mở cửa, đánh giá

### 🏢 Danh mục tìm kiếm:
- 🏨 **Khách sạn & Lưu trú** - Tìm khách sạn, resort có đánh giá cao
- 🍽️ **Nhà hàng & Ẩm thực** - Khám phá quán ăn ngon được yêu thích
- 🎯 **Điểm du lịch** - Các điểm tham quan, bảo tàng nổi tiếng
- 🛍️ **Mua sắm** - Trung tâm thương mại, cửa hàng 
- 🎭 **Giải trí** - Rạp chiếu phim, quán bar, club
- 🏥 **Y tế** - Bệnh viện, nhà thuốc gần bạn
- ⛽ **Xăng dầu** - Cây xăng, cho thuê xe
- 🏦 **Ngân hàng/ATM** - Ngân hàng, máy ATM

## 🔧 Thiết lập Google Places API

### Bước 1: Tạo API Key
1. Truy cập [Google Cloud Console](https://console.cloud.google.com/)
2. Tạo hoặc chọn project
3. Kích hoạt **Places API** và **Maps JavaScript API**
4. Tạo credentials → API key

### Bước 2: Cấu hình API Key
1. Mở file `src/services/googlePlacesService.ts`
2. Thay thế `YOUR_GOOGLE_PLACES_API_KEY` bằng API key thật:

```typescript
// Thay đổi dòng này:
const GOOGLE_PLACES_API_KEY = 'YOUR_GOOGLE_PLACES_API_KEY';

// Thành:
const GOOGLE_PLACES_API_KEY = 'AIzaSyBxxxxxxxxxxxxxxxxxxxxxxx'; // API key thật của bạn
```

### Bước 3: Thiết lập bảo mật (Production)
1. Trong Google Cloud Console, hạn chế API key:
   - **Application restrictions**: Android apps / iOS apps
   - **API restrictions**: Chỉ cho phép Places API
2. Thêm package name của app vào whitelist

### Bước 4: Thiết lập quyền vị trí
Ứng dụng sẽ tự động yêu cầu quyền truy cập vị trí khi người dùng sử dụng tính năng tìm kiếm.

## 🚀 Cách sử dụng

### 1. Tìm kiếm địa điểm
- Mở tab **Khám phá**
- Cho phép quyền truy cập vị trí
- Chọn danh mục hoặc nhập từ khóa tìm kiếm
- Ứng dụng sẽ hiển thị các địa điểm có đánh giá cao gần bạn

### 2. Xem chi tiết địa điểm  
- Nhấn vào địa điểm trong danh sách
- Xem hình ảnh, đánh giá, giờ mở cửa
- Gọi điện, xem website, chỉ đường

### 3. Lưu yêu thích
- Nhấn nút ❤️ để lưu địa điểm yêu thích
- Quản lý danh sách yêu thích trong tài khoản

### 4. Tích hợp với chuyến đi
- Lưu địa điểm cho chuyến đi cụ thể
- Thêm vào lịch trình du lịch
- Lập kế hoạch chi tiêu

## 🔍 Thuật toán tìm kiếm thông minh

### Bộ lọc tự động:
- ⭐ **Rating ≥ 4.0**: Chỉ hiển thị địa điểm có đánh giá cao
- 📍 **Bán kính 5-50km**: Tìm trong khu vực hợp lý
- 🕒 **Đang mở cửa**: Ưu tiên địa điểm đang hoạt động

### Sắp xếp thông minh:
1. **Theo đánh giá**: Rating cao nhất lên đầu
2. **Theo khoảng cách**: Gần nhất lên đầu  
3. **Theo độ phổ biến**: Nhiều review nhất lên đầu

### Tối ưu hiệu suất:
- Cache kết quả tìm kiếm
- Lazy loading hình ảnh
- Pagination cho nhiều kết quả

## 📱 Màn hình & Chức năng

### DanhSachDiemDenScreen.tsx
- Màn hình chính của tính năng khám phá
- Thanh tìm kiếm và bộ lọc danh mục
- Chuyển đổi view: danh sách / bản đồ
- Pull-to-refresh để cập nhật

### ChiTietDiemDenScreen.tsx  
- Hiển thị thông tin chi tiết địa điểm
- Gallery hình ảnh với swipe gesture
- Các nút action: gọi điện, chỉ đường, website
- Thông tin giờ mở cửa, đánh giá, mức giá

### Services đã tích hợp:
- **GooglePlacesService**: Tương tác với Google Places API
- **FavoritePlacesService**: Quản lý địa điểm yêu thích  
- **useLocation**: Hook lấy vị trí người dùng

## 🎯 Tính năng nâng cao

### 1. Tìm kiếm nâng cao
```typescript
const filter: SearchFilter = {
  category: 'restaurant',
  minRating: 4.0,
  radius: 10000, // 10km
  openNow: true,
  sortBy: 'rating'
};
```

### 2. Lưu cho chuyến đi
```typescript
await FavoritePlacesService.addFavorite(place, tripId);
```

### 3. Export/Import yêu thích
```typescript
// Xuất ra JSON
const json = await FavoritePlacesService.exportFavorites();

// Nhập từ JSON
await FavoritePlacesService.importFavorites(jsonData);
```

## 🔮 Kế hoạch phát triển

### Phase 2: Tính năng bổ sung
- [ ] Tích hợp bản đồ Google Maps đầy đủ
- [ ] Chỉ đường turn-by-turn navigation
- [ ] Đánh giá và review địa điểm
- [ ] Chia sẻ địa điểm qua mạng xã hội
- [ ] Gợi ý lịch trình dựa trên AI

### Phase 3: Tích hợp nâng cao  
- [ ] Đặt bàn nhà hàng trực tiếp
- [ ] Đặt phòng khách sạn
- [ ] So sánh giá từ nhiều nguồn
- [ ] Chat với chủ cơ sở
- [ ] AR view cho địa điểm

## 💡 Tips & Best Practices

### Tối ưu trải nghiệm:
- Luôn yêu cầu quyền vị trí trước khi tìm kiếm
- Hiển thị loading state khi gọi API
- Cache hình ảnh để tải nhanh hơn
- Xử lý gracefully khi không có internet

### Bảo mật API:
- Không commit API key vào git
- Sử dụng environment variables
- Hạn chế quyền truy cập API key
- Monitor usage để tránh vượt quota

### Performance:
- Debounce search input (300ms)
- Limit số lượng ảnh tải cùng lúc
- Sử dụng FlatList cho danh sách dài
- Optimize re-renders với React.memo

---

🎉 **Chúc bạn khám phá nhiều địa điểm thú vị!** 🌍