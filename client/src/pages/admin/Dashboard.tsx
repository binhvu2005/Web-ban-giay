import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import axios from 'axios';
import { Link } from 'react-router-dom';
import '../../css/modal.css'; // CSS cho modal
import '../../css/sidebar.css'; // CSS cho sidebar
import './css/style.css'; // General styles
import './css/Dashboard.css'; // Dashboard styles
import Logout from './Logout';

// Import các biểu đồ từ chart.js
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';

// Đăng ký các thành phần của Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

// Định nghĩa các kiểu dữ liệu
interface Product {
  id: string;
  nameProduct: string;
  img: string;
  category: string;
  quantity: number;
  price: number;
  comments: Comment[];
  totalSold?: number; // Optional property for total sold
}

interface Category {
  id: string;
  name: string;
  description: string;
}

interface Account {
  id: string;
  historyBuy: Order[];
}

interface Order {
  idUser: string;
  productBuy: ProductBuy[];
  address: string;
  phone: string;
  status: number;
  info: string;
}

interface ProductBuy {
  idProduct: string;
  quantityBuy: number;
}

interface Comment {
  idUser: string;
  comment: string;
  star: number;
  date: string;
}

const Dashboard: React.FC = () => {
  const [totalRevenue, setTotalRevenue] = useState<number>(0);
  const [totalProducts, setTotalProducts] = useState<number>(0);
  const [bestSellingProducts, setBestSellingProducts] = useState<Product[]>([]);
  const [categoryRatios, setCategoryRatios] = useState<{ [category: string]: number }>({});
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Tính toán sản phẩm bán chạy nhất
  const calculateBestSellingProducts = (accounts: Account[], products: Product[]): Product[] => {
    const salesMap: { [id: string]: number } = {};

    accounts.forEach(account => {
      account.historyBuy
        .filter(order => order.status === 3) // Lọc các đơn hàng có trạng thái 3
        .forEach(order => {
          order.productBuy.forEach(productBuy => {
            salesMap[productBuy.idProduct] = (salesMap[productBuy.idProduct] || 0) + productBuy.quantityBuy;
          });
        });
    });

    // Tạo danh sách sản phẩm bán chạy nhất từ salesMap
    const bestSellingProducts = Object.keys(salesMap).map(id => {
      const product = products.find(p => p.id === id);
      return {
        ...product!,
        totalSold: salesMap[id]
      };
    });

    return bestSellingProducts
      .filter(product => (product.totalSold || 0) > 0) // Chỉ giữ các sản phẩm có số lượng bán ra lớn hơn 0
      .sort((a, b) => (b.totalSold || 0) - (a.totalSold || 0))
      .slice(0, 5); // Lấy 5 sản phẩm bán chạy nhất
  };

  // Fetch dữ liệu và tính toán tổng doanh thu, số lượng sản phẩm bán ra, và các thống kê khác
  const fetchDashboardData = async () => {
    try {
      const [accountsResponse, productsResponse, categoriesResponse] = await Promise.all([
        axios.get('http://localhost:5000/accounts'),
        axios.get('http://localhost:5000/products'),
        axios.get('http://localhost:5000/categories')
      ]);

      const accounts: Account[] = accountsResponse.data;
      const products: Product[] = productsResponse.data;
      const categories: Category[] = categoriesResponse.data;

      // Tính tổng doanh thu
      const revenue = accounts.reduce((total, account) => {
        const accountTotal = account.historyBuy
          .filter(order => order.status === 3) // Lọc các đơn hàng có trạng thái 3
          .reduce((sum, order) => {
            return sum + order.productBuy.reduce((productSum, productBuy) => {
              const productDetails = products.find(p => p.id === productBuy.idProduct);
              return productSum + (productDetails ? productDetails.price * productBuy.quantityBuy : 0);
            }, 0);
          }, 0);
        return total + accountTotal;
      }, 0);
      setTotalRevenue(revenue);

      // Tính tổng số lượng sản phẩm bán ra
      const totalSoldProducts = accounts.reduce((total, account) => {
        return total + account.historyBuy
          .filter(order => order.status === 3) // Lọc các đơn hàng có trạng thái 3
          .reduce((orderTotal, order) => {
            return orderTotal + order.productBuy.reduce((productTotal, productBuy) => {
              return productTotal + productBuy.quantityBuy;
            }, 0);
          }, 0);
      }, 0);
      setTotalProducts(totalSoldProducts);

      // Tính sản phẩm bán chạy nhất
      const bestSellingProducts = calculateBestSellingProducts(accounts, products);
      setBestSellingProducts(bestSellingProducts);

      // Tính tỷ lệ các danh mục
      const categoryCount: { [category: string]: number } = {};
      accounts.forEach(account => {
        account.historyBuy
          .filter(order => order.status === 3) // Lọc các đơn hàng có trạng thái 3
          .forEach(order => {
            order.productBuy.forEach(productBuy => {
              const productDetails = products.find(p => p.id === productBuy.idProduct);
              if (productDetails) {
                categoryCount[productDetails.category] = (categoryCount[productDetails.category] || 0) + productBuy.quantityBuy;
              }
            });
          });
      });

      const totalCategoryCount = Object.values(categoryCount).reduce((sum, count) => sum + count, 0);
      const categoryRatios = Object.fromEntries(
        Object.entries(categoryCount).map(([category, count]) => [
          category,
          (count / totalCategoryCount) * 100
        ])
      );
      setCategoryRatios(categoryRatios);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      Swal.fire('Lỗi!', 'Có lỗi xảy ra khi tải dữ liệu bảng điều khiển.', 'error');
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const toggleSidebar = () => setIsSidebarOpen(prev => !prev);

  // Dữ liệu cho biểu đồ sản phẩm bán chạy nhất
  const bestSellingProductData = {
    labels: bestSellingProducts.map(p => p.nameProduct),
    datasets: [{
      label: 'Số lượng bán ra',
      data: bestSellingProducts.map(p => p.totalSold || 0),
      backgroundColor: [
        'rgba(102, 126, 234, 0.8)',
        'rgba(118, 75, 162, 0.8)',
        'rgba(102, 126, 234, 0.6)',
        'rgba(118, 75, 162, 0.6)',
        'rgba(102, 126, 234, 0.4)'
      ],
      borderColor: [
        'rgba(102, 126, 234, 1)',
        'rgba(118, 75, 162, 1)',
        'rgba(102, 126, 234, 1)',
        'rgba(118, 75, 162, 1)',
        'rgba(102, 126, 234, 1)'
      ],
      borderWidth: 2,
      borderRadius: 8
    }]
  };

  // Dữ liệu cho biểu đồ tỷ lệ các danh mục
  const categoryRatioData = {
    labels: Object.keys(categoryRatios),
    datasets: [{
      data: Object.values(categoryRatios),
      backgroundColor: [
        'rgba(102, 126, 234, 0.8)',
        'rgba(118, 75, 162, 0.8)',
        'rgba(102, 126, 234, 0.6)',
        'rgba(118, 75, 162, 0.6)',
        'rgba(102, 126, 234, 0.4)',
        'rgba(118, 75, 162, 0.4)'
      ],
      borderColor: [
        'rgba(102, 126, 234, 1)',
        'rgba(118, 75, 162, 1)',
        'rgba(102, 126, 234, 1)',
        'rgba(118, 75, 162, 1)',
        'rgba(102, 126, 234, 1)',
        'rgba(118, 75, 162, 1)'
      ],
      borderWidth: 2
    }]
  };

  return (
    <div className="container-fluid">
      <div className="row flex-nowrap">
        <div
          className={`col-auto col-md-3 col-xl-2 px-sm-2 px-0 bg-dark ${isSidebarOpen ? '' : 'd-none'}`}
          id="sidebar"
        >
          <Link to="/admin-dashboard" className='linkk'>Doanh thu</Link><br />
          <Link to="/admin-product" className='linkk'>Sản phẩm</Link><br />
          <Link to="/admin-category" className='linkk'>Danh mục</Link><br />
          <Link to="/admin-user" className='linkk'>Tài khoản</Link><br />
          <Link to="/admin-orders" className='linkk'>Đơn hàng</Link><br />
          <Link to="/admin-chat" className="linkk">Chat</Link><br />
          <br /><br /><br />
          <Logout />
        </div>

        <div className="col py-3">
          <div className="dashboard-container">
            <div className="dashboard-header">
              <button
                id="bars"
                style={{ 
                  display: isSidebarOpen ? 'none' : 'block',
                  position: 'absolute',
                  top: '20px',
                  right: '20px',
                  background: 'rgba(255, 255, 255, 0.2)',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '10px 15px',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: '1.2rem',
                  zIndex: 1000
                }}
                onClick={toggleSidebar}
              >
                <i className="fa-solid fa-bars" />
              </button>
              <button
                id="x"
                style={{ 
                  display: isSidebarOpen ? 'block' : 'none',
                  position: 'absolute',
                  top: '20px',
                  right: '20px',
                  background: 'rgba(255, 255, 255, 0.2)',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '10px 15px',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: '1.2rem',
                  zIndex: 1000
                }}
                onClick={toggleSidebar}
              >
                <i className="fa-solid fa-xmark" />
              </button>
              <h1>📊 Bảng điều khiển</h1>
            </div>

            <div className="stats-cards">
              <div className="stat-card">
                <h3>💰 Tổng doanh thu</h3>
                <p className="stat-value">{totalRevenue.toLocaleString('vi-VN')} ₫</p>
              </div>
              <div className="stat-card">
                <h3>📦 Sản phẩm đã bán</h3>
                <p className="stat-value">{totalProducts.toLocaleString('vi-VN')}</p>
              </div>
              <div className="stat-card">
                <h3>⭐ Sản phẩm bán chạy</h3>
                <p className="stat-value">{bestSellingProducts.length}</p>
              </div>
            </div>

            <div className="charts-section">
              <h4>📈 Sản phẩm bán chạy nhất</h4>
              <div className="chart-container">
                <Bar 
                  data={bestSellingProductData} 
                  options={{ 
                    responsive: true, 
                    plugins: { 
                      legend: { display: false },
                      title: {
                        display: false
                      }
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        ticks: {
                          stepSize: 1
                        }
                      }
                    }
                  }} 
                />
              </div>
            </div>

            <div className="charts-section">
              <h4>🍩 Tỉ lệ các danh mục</h4>
              <div className="chart-container">
                <Doughnut 
                  data={categoryRatioData} 
                  options={{ 
                    responsive: true, 
                    plugins: { 
                      legend: { 
                        position: 'right',
                        labels: {
                          padding: 15,
                          font: {
                            size: 14
                          }
                        }
                      },
                      title: {
                        display: false
                      }
                    }
                  }} 
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
