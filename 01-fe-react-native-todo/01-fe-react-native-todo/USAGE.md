# 🌍 Ứng dụng Quản lý Chi tiêu Du lịch

Một ứng dụng React Native để quản lý chi tiêu du lịch, lên kế hoạch lịch trình và khám phá điểm tham quan.

## ✨ Tính năng đã hoàn thành

### 🎒 Quản lý Chuyến đi
- ✅ Tạo, xem, sửa, xóa chuyến đi
- ✅ Theo dõi trạng thái: Lên kế hoạch, Đang diễn ra, Hoàn thành  
- ✅ Đặt ngân sách và theo dõi chi tiêu
- ✅ Hiển thị thông tin chi tiết

### 🎨 UI/UX Features
- ✅ Tab navigation với 4 modules
- ✅ Loading states và error handling
- ✅ Form validation chi tiết
- ✅ Empty states thân thiện
- ✅ Material Design UI

## 🛠 Công nghệ

- **React Native** với **Expo**
- **TypeScript** cho type safety
- **React Navigation** cho navigation
- **AsyncStorage** cho data storage
- **React Native Gesture Handler**

## 🚀 Cài đặt và Chạy

### Môi trường: Node.js v20.14.0
https://nodejs.org/download/release/v20.14.0/

### Các bước:
1. Clone code
2. Cài đặt dependencies: `npm install --legacy-peer-deps`
3. Chạy project: `npx expo start`
4. Scan QR code bằng Expo Go app

### Lệnh khác:
```bash
# Chạy với cache clear
npx expo start --clear

# Chạy trên Android emulator  
npx expo start --android

# Chạy trên web browser
npx expo start --web
```

## 🔧 Lỗi đã khắc phục

### ✅ React Native Gesture Handler Error
- **Lỗi**: Metro bundler không tìm thấy gesture handler
- **Giải pháp**: 
  - Cài đặt `react-native-gesture-handler`
  - Import ở đầu App.tsx
  - Wrap app trong `GestureHandlerRootView`

### ✅ Dependency Conflicts
- **Lỗi**: Peer dependency conflicts
- **Giải pháp**: Dùng `--legacy-peer-deps`

## 📁 Cấu trúc

```
src/
├── components/    # Shared UI components
├── navigation/    # Navigation setup  
├── screens/      # App screens
├── services/     # Data services
├── types/        # TypeScript definitions
└── utils/        # Helpers & constants
```

## 🚧 Roadmap

- 🔄 Expense tracking module
- 🔄 Schedule management  
- 🔄 Attraction recommendations
- 🔄 Charts và reports

## 👨‍💻 Developer

**Dang Hoang Long Khanh**  
Student ID: 22DTHB104  
Mobile Programming Course

**Template gốc**: Hỏi Dân IT (Eric)  
Website: https://hoidanit.vn/