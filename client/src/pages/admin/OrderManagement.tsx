import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import $ from 'jquery';
import 'datatables.net';
import axios from 'axios';
import { Link } from 'react-router-dom';

import '../../css/modal.css'; // CSS cho modal
import '../../css/sidebar.css'; // CSS cho sidebar
import './css/style.css'; // General styles
import Logout from './Logout';

interface ProductBuy {
  idProduct: string;
  quantityBuy: number;
}

interface HistoryBuy {
  idUser: string;
  productBuy: ProductBuy[];
  address: string;
  phone: string;
  status: number;
  info: string;
}

interface User {
  id: string;
  nameAccount: string;
  img: string;
  email: string;
  phone: string;
  address: string;
  status: number;
  lock: 'locked' | 'open';
  cart: ProductBuy[];
  historyBuy: HistoryBuy[];
}

const OrderManagement: React.FC = () => {
  const [userList, setUserList] = useState<User[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<HistoryBuy[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<HistoryBuy | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [statusFilter, setStatusFilter] = useState<number | ''>('');

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    filterOrders();
  }, [statusFilter, userList]);

  useEffect(() => {
    if (filteredOrders.length > 0) {
      $('#orderTable').DataTable().destroy(); // Destroy old instance
      $('#orderTable').DataTable({
        paging: true,
        searching: true,
        destroy: true // Ensure the table is reinitialized
      });
    }
  }, [filteredOrders]);

  const fetchUsers = async () => {
    try {
      const response = await axios.get('http://localhost:5000/accounts');
      setUserList(response.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      Swal.fire('Lỗi!', 'Có lỗi xảy ra khi tải dữ liệu người dùng.', 'error');
    }
  };

  const filterOrders = () => {
    let filtered = userList.flatMap(user => user.historyBuy);

    if (statusFilter !== '') {
      filtered = filtered.filter(order => order.status === statusFilter);
    }

    setFilteredOrders(filtered);
  };

  const showSidebar = () => setIsSidebarOpen(true);
  const hideSidebar = () => setIsSidebarOpen(false);

  const openModal = (order: HistoryBuy) => {
    setSelectedOrder(order);
    const modal = document.getElementById('orderModal');
    if (modal) modal.style.display = 'block';
  };

  const closeModal = () => {
    const modal = document.getElementById('orderModal');
    if (modal) modal.style.display = 'none';
    setSelectedOrder(null);
  };

  const updateOrderInList = (userId: string, updatedHistoryBuy: HistoryBuy[]) => {
    setUserList(prevUserList =>
      prevUserList.map(user =>
        user.id === userId ? { ...user, historyBuy: updatedHistoryBuy } : user
      )
    );
  };

  const handleOrderUpdate = async (userId: string, orderIndex: number, status: number, info: string) => {
    try {
      const result = await Swal.fire({
        title: "Xác nhận",
        text: `Bạn có chắc chắn muốn cập nhật trạng thái đơn hàng thành ${status === 2 ? 'Đang giao hàng' : 'Đã hủy'} không?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: status === 2 ? "Xác nhận" : "Hủy",
      });

      if (result.isConfirmed) {
        const updatedUserList = userList.map(user => {
          if (user.id === userId) {
            const updatedHistoryBuy = user.historyBuy.map((order, index) =>
              index === orderIndex ? { ...order, status, info } : order
            );
            return { ...user, historyBuy: updatedHistoryBuy };
          }
          return user;
        });

        await axios.patch(`http://localhost:5000/accounts/${userId}`, {
          historyBuy: updatedUserList.find(user => user.id === userId)?.historyBuy
        }, {
          headers: { 'Content-Type': 'application/json' }
        });

        updateOrderInList(userId, updatedUserList.find(user => user.id === userId)?.historyBuy || []);
        filterOrders();
        Swal.fire('Cập nhật thành công', '', 'success');
      }
    } catch (error) {
      console.error('Error updating order:', error);
      Swal.fire('Lỗi!', `Có lỗi xảy ra khi cập nhật đơn hàng: ${error.message}`, 'error');
    }
  };

  const handleConfirmOrder = (userId: string, orderIndex: number) => {
    handleOrderUpdate(userId, orderIndex, 2, 'Đang giao hàng');
  };

  const updateProductQuantity = async (order: HistoryBuy) => {
    try {
      await Promise.all(
        order.productBuy.map(async (product) => {
          const response = await axios.get(`http://localhost:5000/products/${product.idProduct}`);
          const existingProduct = response.data;
          
          if (existingProduct) {
            const updatedQuantity = existingProduct.quantity + product.quantityBuy;
            await axios.patch(`http://localhost:5000/products/${product.idProduct}`, {
              quantity: updatedQuantity,
            });
          }
        })
      );
    } catch (error) {
      console.error('Error updating product quantities:', error);
      Swal.fire('Lỗi!', 'Có lỗi xảy ra khi cập nhật số lượng sản phẩm.', 'error');
    }
  };
  
  const handleCancelOrder = async (userId: string, orderIndex: number) => {
    const result = await Swal.fire({
      title: "Xác nhận",
      text: "Bạn có chắc chắn muốn hủy đơn hàng không?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Xác nhận",
    });
  
    if (result.isConfirmed) {
      try {
        const user = userList.find(user => user.id === userId);
        if (user) {
          const updatedHistoryBuy = user.historyBuy.map((order, index) =>
            index === orderIndex ? { ...order, status: 0, info: 'Đã hủy' } : order
          );
  
          await axios.patch(`http://localhost:5000/accounts/${userId}`, {
            historyBuy: updatedHistoryBuy
          }, {
            headers: { 'Content-Type': 'application/json' }
          });
  
          // Cập nhật số lượng sản phẩm khi đơn hàng bị hủy
          await updateProductQuantity(user.historyBuy[orderIndex]);
  
          updateOrderInList(userId, updatedHistoryBuy);
          filterOrders();
          Swal.fire('Hủy đơn hàng thành công!', '', 'success');
        }
      } catch (error) {
        console.error('Error cancelling order:', error);
        Swal.fire('Lỗi!', `Có lỗi xảy ra khi hủy đơn hàng: ${error.message}`, 'error');
      }
    }
  };
  
  const handleStatusFilterChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(Number(event.target.value) || ''); // Chuyển đổi giá trị thành số hoặc chuỗi rỗng
  };

  return (
    <>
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
            <Logout/>
          </div>

          <div className="col py-3">
            <h1>Quản lý đơn hàng</h1>
            <button
              id="bars"
              style={{ display: isSidebarOpen ? 'none' : 'block' }}
              onClick={showSidebar}
            >
              <i className="fa-solid fa-bars" />
            </button>
            <button
              id="x"
              style={{ display: isSidebarOpen ? 'block' : 'none' }}
              onClick={hideSidebar}
            >
              <i className="fa-solid fa-xmark" />
            </button>

          
            <table
              id="orderTable"
              className="table table-striped table-hover table-dark"
              style={{ width: '100%' }}
            >
              <thead>
                <tr>
                  <th>STT</th>
                  <th>Tên người dùng</th>
                  <th>Trạng thái</th>
                  <th>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order, index) => {
                  const user = userList.find(user => user.historyBuy.includes(order));
                  if (!user) return null;
                  return (
                    <tr key={`${user.id}-${index}`}>
                      <td>{index + 1}</td>
                      <td>{user.nameAccount}</td>
                      <td>
                        {order.status === 0 ? 'Đã hủy' :
                        order.status === 1 ? 'Chờ xác nhận' :
                        order.status === 2 ? 'Đang giao hàng' : 'Hoàn thành'}
                      </td>
                      <td>
                        {order.status === 1 && (
                          <div style={{display: 'flex',flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
                            <button
                              className="btn btn-success"
                              onClick={() => handleConfirmOrder(user.id, user.historyBuy.indexOf(order))}
                              style={{backgroundColor: 'green'}}
                            >
                              Xác nhận
                            </button>
                            <button
                              className="btn btn-danger ms-2"
                              onClick={() => handleCancelOrder(user.id, user.historyBuy.indexOf(order))}
                              style={{backgroundColor: 'red'}}
                            >
                              Hủy
                            </button>
                          </div>
                        )}
                      
                        <button
                          className="btn btn-info ms-2"
                          onClick={() => openModal(order)}
                        >
                          Xem chi tiết
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selectedOrder && (
        <div id="orderModal" className="modal">
          <div className="modal-content">
            <span className="close" onClick={closeModal}>&times;</span>
            <h2>Chi tiết đơn hàng</h2>
            <p><strong>Địa chỉ:</strong> {selectedOrder.address}</p>
            <p><strong>Điện thoại:</strong> {selectedOrder.phone}</p>
            <p><strong>Trạng thái:</strong> 
              {selectedOrder.status === 0 ? 'Đã hủy' :
              selectedOrder.status === 1 ? 'Chờ xác nhận' :
              selectedOrder.status === 2 ? 'Đang giao hàng' : 'Hoàn thành'}
            </p>
            <p><strong>Thông tin:</strong> {selectedOrder.info}</p>
            <h4>Sản phẩm đã mua:</h4>
            <ul>
              {selectedOrder.productBuy.map(product => (
                <li key={product.idProduct}>
                  Sản phẩm ID: {product.idProduct}, Số lượng: {product.quantityBuy}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
};

export default OrderManagement;
