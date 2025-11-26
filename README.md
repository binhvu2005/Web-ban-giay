# 🛍️ Web Bán Giày - E-Commerce Platform

Dự án website thương mại điện tử chuyên bán giày, dép và phụ kiện thời trang nam. Được xây dựng với React, TypeScript và JSON Server, cung cấp trải nghiệm mua sắm trực tuyến hiện đại và quản lý đơn hàng hiệu quả.

## 📋 Mục lục

- [Giới thiệu](#giới-thiệu)
- [Tính năng](#tính-năng)
- [Công nghệ sử dụng](#công-nghệ-sử-dụng)
- [Cấu trúc dự án](#cấu-trúc-dự-án)
- [Cài đặt và chạy dự án](#cài-đặt-và-chạy-dự-án)
- [Hướng dẫn sử dụng](#hướng-dẫn-sử-dụng)
- [API Endpoints](#api-endpoints)
- [Giao diện](#giao-diện)
- [Tác giả](#tác-giả)

## 🎯 Giới thiệu

**Web Bán Giày** là một nền tảng thương mại điện tử hoàn chỉnh cho phép người dùng:
- Duyệt và tìm kiếm sản phẩm giày, dép, phụ kiện
- Quản lý giỏ hàng và đặt hàng trực tuyến
- Theo dõi lịch sử mua hàng
- Tương tác với admin qua hệ thống chat
- Quản lý thông tin cá nhân

Và cho phép admin:
- Quản lý sản phẩm, danh mục, người dùng
- Xử lý đơn hàng
- Xem thống kê doanh thu và bán hàng
- Chat với khách hàng

## ✨ Tính năng

### 👤 Người dùng (User)

- **Trang chủ**: Banner slider, danh mục sản phẩm, tin tức, đánh giá khách hàng
- **Sản phẩm**: 
  - Xem danh sách sản phẩm với phân trang
  - Lọc sản phẩm theo danh mục
  - Tìm kiếm sản phẩm
  - Xem chi tiết sản phẩm với hình ảnh, mô tả, đánh giá
- **Giỏ hàng**: Thêm/xóa sản phẩm, cập nhật số lượng
- **Đặt hàng**: Thanh toán với nhiều phương thức (Credit Card, Debit Card, PayPal)
- **Lịch sử mua hàng**: Xem các đơn hàng đã đặt và trạng thái
- **Hồ sơ cá nhân**: 
  - Xem và chỉnh sửa thông tin
  - Đổi mật khẩu
  - Upload ảnh đại diện
- **Chat**: Tương tác trực tiếp với admin
- **Liên hệ**: Form liên hệ với cửa hàng

### 👨‍💼 Quản trị viên (Admin)

- **Dashboard**: 
  - Thống kê doanh thu tổng
  - Số lượng sản phẩm đã bán
  - Biểu đồ sản phẩm bán chạy nhất
  - Biểu đồ tỷ lệ các danh mục
- **Quản lý sản phẩm**: 
  - Thêm, sửa, xóa sản phẩm
  - Upload ảnh sản phẩm
  - Quản lý số lượng tồn kho
  - Phân trang và tìm kiếm
- **Quản lý danh mục**: Thêm, sửa, xóa danh mục sản phẩm
- **Quản lý người dùng**: 
  - Xem danh sách người dùng
  - Khóa/mở khóa tài khoản
  - Xem lịch sử mua hàng của người dùng
- **Quản lý đơn hàng**: 
  - Xem danh sách đơn hàng
  - Cập nhật trạng thái đơn hàng
  - Xem chi tiết đơn hàng
- **Chat Admin**: Trò chuyện với khách hàng

## 🛠️ Công nghệ sử dụng

### Frontend
- **React 18.3.1** - Thư viện UI
- **TypeScript** - Ngôn ngữ lập trình
- **Vite 5.3.1** - Build tool và dev server
- **React Router DOM 6.24.1** - Điều hướng
- **Redux Toolkit 2.2.6** - Quản lý state
- **Axios 1.7.2** - HTTP client
- **Chart.js 4.4.3** & **React-Chartjs-2 5.2.0** - Biểu đồ thống kê
- **Bootstrap 5.3.3** - Framework CSS
- **SweetAlert2 11.12.2** - Thông báo đẹp
- **React Toastify 10.0.5** - Toast notifications
- **Firebase 10.12.3** - Storage và Authentication
- **Bcryptjs 2.4.6** - Mã hóa mật khẩu

### Backend
- **JSON Server** - REST API server
- **Node.js** - Runtime environment

### Development Tools
- **ESLint** - Linter
- **Git** - Version control

## 📁 Cấu trúc dự án

```
project-modul3/
├── client/                 # Frontend React App
│   ├── public/            # Static files
│   ├── src/
│   │   ├── assets/        # Images, icons
│   │   ├── compoments/    # Shared components
│   │   │   └── Home.tsx
│   │   ├── config/        # Configuration files
│   │   │   └── firebase.ts
│   │   ├── css/           # Stylesheets
│   │   ├── interfaces/    # TypeScript interfaces
│   │   ├── pages/         # Page components
│   │   │   ├── admin/     # Admin pages
│   │   │   │   ├── Dashboard.tsx
│   │   │   │   ├── ProductManagement.tsx
│   │   │   │   ├── CategoryManagement.tsx
│   │   │   │   ├── ManagementUser.tsx
│   │   │   │   ├── OrderManagement.tsx
│   │   │   │   └── ChatAdmin.tsx
│   │   │   ├── user/      # User pages
│   │   │   │   ├── Home.tsx
│   │   │   │   ├── Products.tsx
│   │   │   │   ├── ProductDetail.tsx
│   │   │   │   ├── Cart.tsx
│   │   │   │   ├── History.tsx
│   │   │   │   ├── Profile.tsx
│   │   │   │   └── Chat.tsx
│   │   │   └── until/     # Auth pages
│   │   │       ├── Login.tsx
│   │   │       └── SignUp.tsx
│   │   ├── store/         # Redux store
│   │   │   ├── reducers/
│   │   │   └── store.ts
│   │   ├── App.tsx        # Main App component
│   │   └── main.jsx       # Entry point
│   ├── package.json
│   └── vite.config.js
│
├── server/                # Backend JSON Server
│   ├── db.json           # Database (JSON)
│   └── package.json
│
└── README.md
```

## 🚀 Cài đặt và chạy dự án

### Yêu cầu hệ thống
- Node.js >= 16.x
- npm hoặc yarn

### Bước 1: Clone dự án
```bash
git clone <repository-url>
cd project-modul3
```

### Bước 2: Cài đặt dependencies cho Client
```bash
cd client
npm install
```

### Bước 3: Cài đặt dependencies cho Server
```bash
cd ../server
npm install
```

### Bước 4: Chạy Server (JSON Server)
```bash
# Trong thư mục server
npm run server
```
Server sẽ chạy tại: `http://localhost:5000`

### Bước 5: Chạy Client
```bash
# Trong thư mục client (terminal mới)
npm run dev
```
Client sẽ chạy tại: `http://localhost:5173` (hoặc port khác nếu 5173 đã được sử dụng)

### Bước 6: Truy cập ứng dụng
- **Client (User)**: Mở trình duyệt và truy cập `http://localhost:5173`
- **Admin Panel**: Truy cập `http://localhost:5173/admin-login`

## 📖 Hướng dẫn sử dụng

### Đối với người dùng

1. **Đăng ký/Đăng nhập**:
   - Truy cập `/sign-up` để tạo tài khoản mới
   - Hoặc `/login` để đăng nhập nếu đã có tài khoản

2. **Mua sắm**:
   - Duyệt sản phẩm tại trang chủ hoặc `/products`
   - Click vào sản phẩm để xem chi tiết
   - Thêm sản phẩm vào giỏ hàng
   - Vào `/cart` để xem giỏ hàng và thanh toán

3. **Quản lý tài khoản**:
   - Vào `/profile` để xem thông tin cá nhân
   - `/edit-profile` để chỉnh sửa thông tin
   - `/change-pass` để đổi mật khẩu
   - `/history` để xem lịch sử mua hàng

4. **Chat với admin**:
   - Click vào icon chat ở góc dưới bên phải
   - Gửi tin nhắn để được hỗ trợ

### Đối với admin

1. **Đăng nhập admin**:
   - Truy cập `/admin-login`
   - Đăng nhập với tài khoản admin

2. **Dashboard**:
   - Xem tổng quan doanh thu, sản phẩm bán chạy
   - Phân tích dữ liệu qua biểu đồ

3. **Quản lý sản phẩm** (`/admin-product`):
   - Thêm sản phẩm mới với hình ảnh
   - Sửa thông tin sản phẩm
   - Xóa sản phẩm
   - Quản lý số lượng tồn kho

4. **Quản lý đơn hàng** (`/admin-orders`):
   - Xem danh sách đơn hàng
   - Cập nhật trạng thái đơn hàng (Đang xử lý, Đang giao hàng, Thành công)

5. **Quản lý người dùng** (`/admin-user`):
   - Xem danh sách người dùng
   - Khóa/mở khóa tài khoản

6. **Chat với khách hàng** (`/admin-chat`):
   - Xem danh sách cuộc trò chuyện
   - Trả lời tin nhắn từ khách hàng

## 🔌 API Endpoints

Server sử dụng JSON Server, các endpoints mặc định:

### Products
- `GET /products` - Lấy danh sách sản phẩm
- `GET /products/:id` - Lấy chi tiết sản phẩm
- `POST /products` - Tạo sản phẩm mới
- `PUT /products/:id` - Cập nhật sản phẩm
- `DELETE /products/:id` - Xóa sản phẩm

### Accounts
- `GET /accounts` - Lấy danh sách tài khoản
- `GET /accounts/:id` - Lấy thông tin tài khoản
- `POST /accounts` - Tạo tài khoản mới
- `PUT /accounts/:id` - Cập nhật tài khoản
- `DELETE /accounts/:id` - Xóa tài khoản

### Categories
- `GET /categories` - Lấy danh sách danh mục
- `POST /categories` - Tạo danh mục mới
- `PUT /categories/:id` - Cập nhật danh mục
- `DELETE /categories/:id` - Xóa danh mục

### Chats
- `GET /chats` - Lấy danh sách cuộc trò chuyện
- `GET /chats/:id` - Lấy tin nhắn của một cuộc trò chuyện
- `POST /chats` - Tạo cuộc trò chuyện mới
- `PUT /chats/:id` - Cập nhật tin nhắn

## 🎨 Giao diện

### Trang chủ
- Banner slider tự động chuyển đổi
- Danh mục sản phẩm (Giày, Dép, Phụ kiện)
- Tin tức và cập nhật
- Đánh giá từ khách hàng

### Trang sản phẩm
- Grid layout hiện đại
- Phân trang
- Lọc theo danh mục
- Tìm kiếm

### Dashboard Admin
- Giao diện gradient đẹp mắt
- Thẻ thống kê với hiệu ứng hover
- Biểu đồ trực quan (Bar chart, Doughnut chart)
- Responsive design

### Tính năng UI/UX
- Responsive design cho mobile và desktop
- Loading states
- Toast notifications
- Modal confirmations
- Smooth animations
- Modern color scheme

## 🔐 Bảo mật

- Mật khẩu được mã hóa bằng bcrypt
- Authentication và authorization
- Protected routes cho admin
- Input validation

## 📝 Ghi chú

- Dự án sử dụng JSON Server cho backend, phù hợp cho development và demo
- Để deploy production, nên thay thế bằng backend thật (Node.js/Express, Django, etc.)
- Hình ảnh sản phẩm sử dụng Unsplash (có thể thay bằng Firebase Storage hoặc Cloudinary)

## 🚧 Cải tiến trong tương lai

- [ ] Tích hợp thanh toán thật (VNPay, MoMo)
- [ ] Tối ưu SEO
- [ ] Thêm tính năng đánh giá và bình luận chi tiết
- [ ] Tích hợp email notifications
- [ ] Thêm tính năng wishlist
- [ ] Tối ưu performance với lazy loading
- [ ] Thêm unit tests và integration tests
- [ ] Docker containerization
- [ ] CI/CD pipeline

## 👥 Tác giả

Dự án được phát triển bởi nhóm sinh viên PTIT.

## 📄 License

ISC

---

**Lưu ý**: Đây là dự án học tập, được phát triển cho mục đích giáo dục và demo.
