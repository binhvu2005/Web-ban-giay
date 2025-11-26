import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import '../../css/productDetail.css';
import Header from './Header';
import Footer from './Footer';
import Swal from 'sweetalert2';
import { Account, CartItem, Product, Comment } from '../../interfaces/types';

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [currentUser, setCurrentUser] = useState<Account | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [showAllComments, setShowAllComments] = useState<boolean>(false);
  const [users, setUsers] = useState<Account[]>([]);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/products/${id}`);
        setProduct(response.data);
        setComments(response.data.comments || []);
      } catch (err) {
        setError("Failed to load product details");
      } finally {
        setLoading(false);
      }
    };

    const fetchSimilarProducts = async (category: string) => {
      try {
        const response = await axios.get(`http://localhost:5000/products?category=${category}`);
        setSimilarProducts(response.data.filter((p: Product) => p.id !== product?.id));
      } catch (err) {
        setError("Failed to load similar products");
      }
    };

    const fetchCurrentUser = async () => {
      try {
        const accountsResponse = await axios.get('http://localhost:5000/accounts');
        const usersData = accountsResponse.data;
        const user = usersData.find((account: Account) => account.status === 1);
        if (user) {
          setCurrentUser(user);
        }
        setUsers(usersData);
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    };

    if (id) {
      fetchProduct();
    }

    if (product) {
      fetchSimilarProducts(product.category);
    }

    fetchCurrentUser();
  }, [id, product?.category]);

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity < 1) {
      setQuantity(1);
    } else if (product && newQuantity > product.quantity) {
      setQuantity(product.quantity);
      Swal.fire('Số lượng yêu cầu vượt quá số lượng có sẵn trong kho');
    } else {
      setQuantity(newQuantity);
    }
  };

  const handleAddToCart = async () => {
    if (!product || !currentUser) return;

    if (quantity > product.quantity) {
      Swal.fire('Số lượng yêu cầu vượt quá số lượng có sẵn trong kho');
      return;
    }

    const updatedCart: CartItem[] = [...currentUser.cart];
    const productIndex = updatedCart.findIndex(item => item.idProduct === product.id);
    
    if (productIndex >= 0) {
      updatedCart[productIndex].quantityBuy = Math.min(
        updatedCart[productIndex].quantityBuy + quantity,
        product.quantity
      );
    } else {
      updatedCart.push({ idProduct: product.id, quantityBuy: quantity });
    }

    const updatedUser = { ...currentUser, cart: updatedCart };

    try {
      await axios.put(`http://localhost:5000/accounts/${currentUser.id}`, updatedUser);
      setCurrentUser(updatedUser);
      Swal.fire('Thành công!', 'Sản phẩm đã được thêm vào giỏ hàng.', 'success');
    } catch (error) {
      console.error('Error updating cart:', error);
      Swal.fire('Lỗi!', 'Có lỗi xảy ra khi thêm sản phẩm vào giỏ hàng.', 'error');
    }
  };

  const handleShowAllComments = () => {
    setShowAllComments(prevShowAllComments => !prevShowAllComments);
  };


  const calculateAverageRating = (comments: Comment[]) => {
    if (comments.length === 0) return 0;
    const total = comments.reduce((acc, comment) => acc + comment.star, 0);
    return total / comments.length;
  };

  const renderStarRating = (rating: number) => {
    const fullStars = Math.floor(rating);
    const halfStars = rating % 1 >= 0.5 ? 1 : 0;
    const emptyStars = 5 - fullStars - halfStars;

    return (
      <>
        {[...Array(fullStars)].map((_, index) => (
          <span key={`full-${index}`} className="star">&#9733;</span>
        ))}
        {[...Array(halfStars)].map((_, index) => (
          <span key={`half-${index}`} className="star">&#9733;</span>
        ))}
        {[...Array(emptyStars)].map((_, index) => (
          <span key={`empty-${index}`} className="star">&#9734;</span>
        ))}
      </>
    );
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  if (!product) {
    return <div>No product found</div>;
  }

  return (
    <>
      <Header />
      <Link to="/products">
        <button className="btn-continue-shopping">Tiếp tục mua sắm</button>
      </Link>
      <div className='product-detail-main'>
        <div className="product-detail">
          <h1>{product.nameProduct}</h1>
          <img src={product.img} alt={product.nameProduct} className="product-img" />
        </div>
        <div className='product-detail1'>
          <h1>Thông tin sản phẩm</h1>
          <p>Chào mừng bạn đến với trang chi tiết sản phẩm! Tại đây, bạn sẽ tìm thấy thông tin đầy đủ và chi tiết về sản phẩm của chúng tôi. Từ hình ảnh, mô tả, đến giá cả và các đặc tính nổi bật, tất cả đều được cung cấp để bạn có cái nhìn toàn diện nhất. Hãy khám phá và lựa chọn sản phẩm phù hợp với nhu cầu của bạn.</p>
          <p className="shoes-price">{product.price.toLocaleString()}đ</p>
          <div className="product-rating">
            {renderStarRating(calculateAverageRating(comments))}
          </div>
          <p>Hàng còn lại: {product.quantity}</p>
          <h4>
            Số lượng:
            <input
              type="number"
              style={{ width: "100px", marginLeft: "10px" }}
              min={1}
              value={quantity}
              onChange={(e) => handleQuantityChange(Number(e.target.value))}
            />
          </h4>
          <button className='btn-add' onClick={handleAddToCart}>Thêm vào giỏ hàng</button>
        </div>
      </div>
  <h2>Đánh giá sản phẩm từ người đã mua</h2>
  <button className='btn-show-comments' onClick={handleShowAllComments}>
    {showAllComments ? 'Ẩn bình luận' : 'Xem tất cả bình luận'}
  </button>
      <div className='comments-section'>
  {!showAllComments ? (
    <p></p>
  ) : (
    comments.slice(0, showAllComments ? comments.length : 3).map((comment, index) => {
      const user = users.find(u => u.id === comment.idUser);
      return (
        
       <>
       
        <div key={index} className='comment'>
          <img src={user?.img} alt={`User ${comment.idUser}`} className='comment-user-img' />
          <div className='comment-details'>
            <div className='comment-header'>
              <h5>{user?.nameAccount}</h5>

              <div className='comment-rating-date'>
                <div className='rating' style={{color: 'yellow'}}>
                  {renderStarRating(comment.star)}
                </div>
                <span className='comment-date'>{new Date(comment.date).toLocaleDateString()}</span>
              </div>
            </div>
            <h4>{comment.comment}</h4>
          </div>
        </div>
        </>
      );
    }))
  }
</div>
      <div className='similar-products'>
        <h2>Sản phẩm tương tự</h2>
        <div className='similar-products-list'>
          {similarProducts.length > 0 ? (
            similarProducts.map((p) => (
              <div key={p.id} className='similar-product'>
                <Link to={`/product/${p.id}`}>
                  <img src={p.img} alt={p.nameProduct} className='similar-product-img' />
                  <h4>{p.nameProduct}</h4>
                  <div className="product-rating">
            {renderStarRating(calculateAverageRating(comments))}
          </div>
                  <p>{p.price.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}</p>
                </Link>
              </div>
            ))
          ) : (
            <p>Không có sản phẩm tương tự.</p>
          )}
        </div>
      </div>
      <br />
      <Footer />
    </>
  );
};

export default ProductDetail;
