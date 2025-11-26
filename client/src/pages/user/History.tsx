import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Header from './Header';
import Footer from './Footer';
import Swal from 'sweetalert2';
import "../../css/history.css";

interface Product {
  id: number;
  nameProduct: string;
  price: number;
  img: string;
  quantity: number;
  category: string;
  comments: Comment[];
}

interface CartItem {
  idProduct: number;
  quantityBuy: number;
}

interface Order {
  idUser: number;
  productBuy: CartItem[];
  status: number;
  info: string;
  address: string;
  phone: string;
}

interface Account {
  id: number;
  status: number;
  cart: CartItem[];
  historyBuy: Order[];
}

interface Comment {
  idUser: number;
  comment: string;
  star: number;
  date: string;
}

const History: React.FC = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [currentUser, setCurrentUser] = useState<Account | null>(null);
  const [editingOrderIndex, setEditingOrderIndex] = useState<number | null>(null);
  const [newAddress, setNewAddress] = useState<string>('');
  const [newPhone, setNewPhone] = useState<string>('');
  const [viewOrderIndex, setViewOrderIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchAccountsAndProducts = async () => {
      try {
        const accountsResponse = await axios.get('http://localhost:5000/accounts');
        const productsResponse = await axios.get('http://localhost:5000/products');
        setAccounts(accountsResponse.data);
        setProducts(productsResponse.data);

        const user = accountsResponse.data.find((account: Account) => account.status === 1);
        if (user) {
          setCurrentUser(user);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchAccountsAndProducts();
  }, []);

  const findProduct = (id: number) => {
    return products.find(product => product.id === id);
  };

  const handleOrderReceived = async (orderIndex: number) => {
    if (!currentUser) return;

    try {
      const confirmed = await Swal.fire({
        title: 'Xác nhận',
        text: 'Bạn đã nhận được hàng chưa?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Có',
        cancelButtonText: 'Hủy'
      });

      if (confirmed.isConfirmed) {
        const updatedHistoryBuy = [...currentUser.historyBuy];
        updatedHistoryBuy[orderIndex].status = 3;
        updatedHistoryBuy[orderIndex].info = 'Thành công';

        await axios.patch(`http://localhost:5000/accounts/${currentUser.id}`, {
          historyBuy: updatedHistoryBuy
        }, {
          headers: { 'Content-Type': 'application/json' }
        });

        setCurrentUser({ ...currentUser, historyBuy: updatedHistoryBuy });
      }
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  const handleCancelOrder = async (orderIndex: number) => {
    if (!currentUser) return;
  
    try {
      const confirmed = await Swal.fire({
        title: 'Xác nhận',
        text: 'Bạn có chắc chắn muốn hủy đơn hàng này không?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Có',
        cancelButtonText: 'Hủy'
      });
  
      if (confirmed.isConfirmed) {
        const updatedHistoryBuy = [...currentUser.historyBuy];
        const canceledOrder = updatedHistoryBuy[orderIndex];
  
        // Update order status and info
        canceledOrder.status = 0;
        canceledOrder.info = 'Đã hủy';
  
        // Restore product quantities to stock
        canceledOrder.productBuy.forEach(item => {
          const product = products.find(p => p.id === item.idProduct);
          if (product) {
            product.quantity += item.quantityBuy; // Increase product quantity
          }
        });
  
        // Update account with updated historyBuy
        await axios.patch(`http://localhost:5000/accounts/${currentUser.id}`, {
          historyBuy: updatedHistoryBuy
        }, {
          headers: { 'Content-Type': 'application/json' }
        });
  
        // Update local state with updated account data
        setCurrentUser({ ...currentUser, historyBuy: updatedHistoryBuy });
      }
    } catch (error) {
      console.error('Error canceling order:', error);
    }
  };
  
  const handleEditShippingInfoClick = (orderIndex: number) => {
    const order = currentUser?.historyBuy[orderIndex];
    if (!order) return;
  
    Swal.fire({
      title: 'Chỉnh sửa thông tin nhận hàng',
      html: `
        <label for="newAddress">Địa chỉ mới:</label>
        <input id="newAddress" class="swal2-input" value="${order.address}" />
        <label for="newPhone">Số điện thoại mới:</label>
        <input id="newPhone" class="swal2-input" value="${order.phone}" />
      `,
      preConfirm: () => {
        const newAddress = (document.getElementById('newAddress') as HTMLInputElement).value;
        const newPhone = (document.getElementById('newPhone') as HTMLInputElement).value;
        if (!newAddress || !newPhone) {
          Swal.showValidationMessage('Vui lòng điền đầy đủ thông tin.');
          return false;
        }
        return { newAddress, newPhone };
      }
    }).then(async (result) => {
      if (result.isConfirmed) {
        const { newAddress, newPhone } = result.value as { newAddress: string; newPhone: string };
        await handleUpdateShippingInfo(orderIndex, newAddress, newPhone);
      }
    });
  };
  const handleUpdateShippingInfo = async (orderIndex: number, newAddress: string, newPhone: string) => {
    if (!currentUser) return;

    try {
      const confirmed = await Swal.fire({
        title: 'Xác nhận',
        text: 'Bạn có chắc chắn muốn cập nhật thông tin nhận hàng không?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Có',
        cancelButtonText: 'Hủy'
      });

      if (confirmed.isConfirmed) {
        const updatedHistoryBuy = [...currentUser.historyBuy];
        updatedHistoryBuy[orderIndex].address = newAddress;
        updatedHistoryBuy[orderIndex].phone = newPhone;

        await axios.patch(`http://localhost:5000/accounts/${currentUser.id}`, {
          historyBuy: updatedHistoryBuy
        }, {
          headers: { 'Content-Type': 'application/json' }
        });

        setCurrentUser({ ...currentUser, historyBuy: updatedHistoryBuy });
        setEditingOrderIndex(null);
        setNewAddress('');
        setNewPhone('');
      }
    } catch (error) {
      console.error('Error updating shipping information:', error);
    }
  };
  const handleViewOrderDetails = (orderIndex: number) => {
    setViewOrderIndex(orderIndex);
    Swal.fire({
      title: 'Chi tiết đơn hàng',
      html: generateOrderDetailsHtml(orderIndex),
      width: '600px',
      showCloseButton: true
    });
  };

  const generateOrderDetailsHtml = (orderIndex: number) => {
    const order = currentUser?.historyBuy[orderIndex];
    if (!order) return '';

    const productDetails = order.productBuy.map(item => {
      const product = findProduct(item.idProduct);
      return product ? `
        <div>
          <strong>${product.nameProduct}</strong><br />
          Số lượng: ${item.quantityBuy}<br />
          Giá: ${product.price.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}
        </div>
      ` : '';
    }).join('<br />');

    return `
      <div>
        ${productDetails}
        <br /><br />
        <strong>Địa chỉ:</strong> ${order.address}<br />
        <strong>Số điện thoại:</strong> ${order.phone}<br />
        <strong>Tình trạng:</strong> ${order.info}
      </div>
    `;
  };

 
  const handleReviewClick = (orderIndex: number) => {
    const order = currentUser?.historyBuy[orderIndex];
    if (!order) return;

    const productOptions = order.productBuy.map(item => {
      const product = findProduct(item.idProduct);
      return product ? `<option value="${product.id}">${product.nameProduct}</option>` : '';
    }).join('');

    Swal.fire({
      title: 'Đánh giá sản phẩm',
      html: `
        <label for="productSelect">Sản phẩm:</label>
        <select id="productSelect" class="swal2-input">
          <option value="all">Tất cả sản phẩm</option>
          ${productOptions}
        </select>
        <label for="starRating">Số sao:</label>
        <select id="starRating" class="swal2-input">
          <option value="1">1 sao</option>
          <option value="2">2 sao</option>
          <option value="3">3 sao</option>
          <option value="4">4 sao</option>
          <option value="5">5 sao</option>
        </select>
        <label for="comment">Bình luận:</label>
        <textarea id="comment" class="swal2-textarea"></textarea>
      `,
      showCancelButton: true,
      confirmButtonText: 'Gửi',
      cancelButtonText: 'Hủy',
      preConfirm: () => {
        const productSelect = (document.getElementById('productSelect') as HTMLSelectElement).value;
        const starRating = (document.getElementById('starRating') as HTMLSelectElement).value;
        const comment = (document.getElementById('comment') as HTMLTextAreaElement).value;

        if (!starRating || !comment) {
          Swal.showValidationMessage('Vui lòng nhập đầy đủ thông tin đánh giá.');
          return false;
        }
        
        return {
          productId: productSelect === 'all' ? 'all' : parseInt(productSelect),
          starRating: parseInt(starRating),
          comment: comment
        };
      }
    }).then((result) => {
      if (result.isConfirmed) {
        const { productId, starRating, comment } = result.value;
        handleReviewSubmission(orderIndex, productId, starRating, comment);
      }
    });
  };

  const handleReviewSubmission = async (orderIndex: number, productId: number | 'all', starRating: number, comment: string) => {
    if (!currentUser) return;

    const order = currentUser.historyBuy[orderIndex];

    const newComment: Comment = {
      idUser: currentUser.id,
      comment: comment,
      star: starRating,
      date: new Date().toLocaleDateString('vi-VN')
    };

    try {
      if (productId === 'all') {
        for (const item of order.productBuy) {
          const product = findProduct(item.idProduct);
          if (product) {
            product.comments.push(newComment);
            await axios.patch(`http://localhost:5000/products/${product.id}`, {
              comments: product.comments
            }, {
              headers: { 'Content-Type': 'application/json' }
            });
          }
        }
      } else {
        const product = findProduct(productId);
        if (product) {
          product.comments.push(newComment);
          await axios.patch(`http://localhost:5000/products/${product.id}`, {
            comments: product.comments
          }, {
            headers: { 'Content-Type': 'application/json' }
          });
        }
      }

      Swal.fire('Thành công', 'Đánh giá của bạn đã được gửi.', 'success');
    } catch (error) {
      console.error('Error submitting review:', error);
      Swal.fire('Lỗi', 'Có lỗi xảy ra khi gửi đánh giá.', 'error');
    }
  };


  return (
    <>
      <Header />
      <div className="content-container">
        <div className="private-list">
          <a href="./profile"><div className="person choose-private">Thông tin cá nhân</div></a>
          <a href="./history"> <div className="history-info choose-private">Lịch sử mua hàng</div></a>
        </div>
        <div className="private-info profileContent" id="profileContent">
        <div className="mb-3">
            
            </div>
          <table className="historyList">
            
            <thead>
              <tr>
                <th>Tên sản phẩm</th>
                <th>Số lượng</th>
                <th>Giá</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
                <th>Địa chỉ</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody id="historyList">
           
              {currentUser && currentUser.historyBuy.reverse().map((order, orderIndex) => {
                const totalAmount = order.productBuy.reduce((total, item) => {
                  const product = findProduct(item.idProduct);
                  return product ? total + product.price * item.quantityBuy : total;
                }, 0);

                return (
                  <tr key={orderIndex}>
                    <td>
                      {order.productBuy.map(item => {
                        const product = findProduct(item.idProduct);
                        return product ? (
                          <div key={item.idProduct}>{product.nameProduct}</div>
                        ) : null;
                      })}
                    </td>
                    <td>
                      {order.productBuy.map(item => (
                        <div key={item.idProduct}>{item.quantityBuy}</div>
                      ))}
                    </td>
                    <td>
                      {order.productBuy.map(item => {
                        const product = findProduct(item.idProduct);
                        return product ? (
                          <div key={item.idProduct}>{product.price.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}</div>
                        ) : null;
                      })}
                    </td>
                    <td>{totalAmount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}</td>
                    <td className='status1'>{order.info}</td>
                    <td>
                        <div>{order.address}</div>
                    </td> 
                    <td>
                        <>
                        <button onClick={() => handleViewOrderDetails(orderIndex)}>Xem chi tiết</button>
                          {order.status === 1 && (
                            <>
                              <button onClick={() => handleCancelOrder(orderIndex) } style={{backgroundColor: 'red'}}>Hủy đơn hàng</button>
                              <button onClick={() => handleEditShippingInfoClick(orderIndex)} style={{backgroundColor: 'yellow'}}>Thay đổi thông tin</button>
                            </>
                          )}
                          {order.status === 2 && (
                            <button onClick={() => handleOrderReceived(orderIndex)  } style={{backgroundColor: 'green'}}>Đã nhận hàng</button>
                          )}
                          {order.status === 3 && (
                            <>
                             
                             
                                <button  onClick={() => handleReviewClick(orderIndex)} style={{backgroundColor: 'yellow'}}>Đánh giá</button>
                            
                            </>
                          )}
                        </>
                      
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default History;
