import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../../css/products.css';
import '../../css/main.css';
import '../../css/style.css';
import Header from './Header';
import Footer from './Footer';
import { Link } from 'react-router-dom';
import { product } from '../../interfaces/types';
import Pagination from 'react-bootstrap/Pagination';
import Chat from './Chat';

const Products = () => {
  const [products, setProducts] = useState<product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [filteredProducts, setFilteredProducts] = useState<product[]>([]);
  const [sortOption, setSortOption] = useState<string>('0'); // 0: Mới nhất, 1: Giá tăng dần, 2: Giá giảm dần
  const [categoryFilter, setCategoryFilter] = useState<string>(''); // Danh mục hiện tại
  const [priceRange, setPriceRange] = useState<number[]>([0, Infinity]); // [minPrice, maxPrice]
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [productsPerPage] = useState<number>(6); // Số sản phẩm hiển thị trên mỗi trang

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch products and categories
        const productsResponse = await axios.get('http://localhost:5000/products');
        setProducts(productsResponse.data);

        const categoriesResponse = await axios.get('http://localhost:5000/categories');
        setCategories([{ id: '', name: 'Tất cả', description: '' }, ...categoriesResponse.data]);

        // Fetch accounts and set current user
        const accountsResponse = await axios.get('http://localhost:5000/accounts');
        setAccounts(accountsResponse.data);

        const user = accountsResponse.data.find((account: any) => account.status === 1);
        if (user) {
          setCurrentUser(user);
        }
      } catch (error) {
        console.error("Error fetching data", error);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    // Filter and sort products based on selected options
    let updatedProducts = [...products];

    // Filter by category
    if (categoryFilter) {
      if (categoryFilter === '') {
        updatedProducts = [...products]; // Hiển thị tất cả sản phẩm
      } else {
        updatedProducts = updatedProducts.filter(product => product.category === categoryFilter);
      }
    }

    // Filter by price range
    updatedProducts = updatedProducts.filter(product => product.price >= priceRange[0] && product.price <= priceRange[1]);

    // Sort products
    if (sortOption === '1') {
      updatedProducts.sort((a, b) => a.price - b.price); // Giá tăng dần
    } else if (sortOption === '2') {
      updatedProducts.sort((a, b) => b.price - a.price); // Giá giảm dần
    } else if (sortOption === '0') {
      updatedProducts.reverse(); // Đảo ngược sản phẩm để hiển thị từ dưới lên
    }

    setFilteredProducts(updatedProducts);
  }, [products, sortOption, categoryFilter, priceRange]);

  const handleAddToCart = async (product: product) => {
    if (currentUser) {
      const existingCartItem = currentUser.cart.find((item: any) => item.idProduct === product.id);

      let updatedCart;
      if (existingCartItem) {
        updatedCart = currentUser.cart.map((item: any) =>
          item.idProduct === product.id ? { ...item, quantityBuy: item.quantityBuy + 1 } : item
        );
      } else {
        updatedCart = [...currentUser.cart, { idProduct: product.id, quantityBuy: 1 }];
      }

      const updatedUser = { ...currentUser, cart: updatedCart };
      const updatedAccounts = accounts.map((account: any) =>
        account.id === currentUser.id ? updatedUser : account
      );

      try {
        await axios.put(`http://localhost:5000/accounts/${currentUser.id}`, updatedUser);
        setAccounts(updatedAccounts);
        setCurrentUser(updatedUser);

        toast.success('Sản phẩm đã được thêm vào giỏ hàng.');
      } catch (error) {
        console.error("Error updating accounts", error);
        toast.error('Có lỗi xảy ra khi thêm sản phẩm vào giỏ hàng.');
      }
    } else {
      toast.error('Bạn chưa đăng nhập!');
    }
  };

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);

  const handlePagination = (pageNumber: number) => setCurrentPage(pageNumber);

  const renderPagination = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      pages.push(
        <Pagination.Item
          key={i}
          active={i === currentPage}
          onClick={() => handlePagination(i)}
        >
          {i}
        </Pagination.Item>
      );
    }

    return (
      <Pagination>
        <Pagination.First disabled={currentPage === 1} onClick={() => handlePagination(1)} />
        <Pagination.Prev disabled={currentPage === 1} onClick={() => handlePagination(currentPage - 1)} />
        {pages}
        <Pagination.Next disabled={currentPage === totalPages} onClick={() => handlePagination(currentPage + 1)} />
        <Pagination.Last disabled={currentPage === totalPages} onClick={() => handlePagination(totalPages)} />
      </Pagination>
    );
  };

  return (
    <>
      <Header />
      <div className="products">
        <div className="shoe-prd">
          <div className="container">
            <div className="row">
              <div className="prd-filter col-lg-3">
                <div className="prd-filter-container">
                  <div className="prd-filter-title">
                    <p>Danh mục</p>
                  </div>
                  <div className="prd-filter-content">
                    <div className="prd-filter-content-container">
                      <form>
                        {categories.map(category => (
                          <div className="prd-filter-choise" key={category.id}>
                            <label htmlFor={category.id}>{category.name}</label>
                            <input
                              type="radio"
                              name="cate"
                              id={category.id}
                              checked={categoryFilter === category.id}
                              onChange={() => setCategoryFilter(category.id)}
                              value={category.id}
                              className="categoryChoice"
                            />
                          </div>
                        ))}
                      </form>
                    </div>
                  </div>
                </div>

                <div className="prd-filter-container">
                  <div className="prd-filter-title">
                    <p>Sắp xếp theo</p>
                  </div>
                  <div className="prd-filter-content">
                    <div className="prd-filter-content-container">
                      <form>
                        <div className="prd-filter-choise">
                          <label htmlFor="sort-price-asc">Giá tăng dần</label>
                          <input
                            type="radio"
                            name="sort"
                            id="sort-price-asc"
                            checked={sortOption === '1'}
                            onChange={() => setSortOption('1')}
                            className="priceChoice"
                            value="1"
                          />
                        </div>
                        <div className="prd-filter-choise">
                          <label htmlFor="sort-price-desc">Giá giảm dần</label>
                          <input
                            type="radio"
                            name="sort"
                            id="sort-price-desc"
                            checked={sortOption === '2'}
                            onChange={() => setSortOption('2')}
                            className="priceChoice"
                            value="2"
                          />
                        </div>
                      </form>
                    </div>
                  </div>
                </div>

                {/* Price Filter */}
                <div className="prd-filter-container">
                  <div className="prd-filter-title">
                    <p>Khoảng giá</p>
                  </div>
                  <div className="prd-filter-content">
                    <input
                      type="number"
                      placeholder="Giá thấp nhất"
                      onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                    />
                    <input
                      type="number"
                      placeholder="Giá cao nhất"
                      onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                    />
                  </div>
                </div>
              </div>

              <div className="all-shoe col-lg-9 col-12">
                <div className="prd-des">
                  <p>
                    Dép da nam Smartmen sử dụng chất liệu da bò cao cấp nên có độ bền đẹp cao. Đặc biệt, chất da này có khả năng chống nước
                    nên có thể sử dụng ngay cả trong mùa mưa.
                  </p>
                  <p>
                    Đế dép da được làm từ cao su cao cấp mang lại cảm giác êm chân và có độ bền cao. Đặc biệt, đế được thiết kế các đường
                    vân giúp tăng khả năng ma sát, chống trơn trượt hay mài mòn trong quá trình sử dụng.
                  </p>
                  <p>
                    Mẫu dép da Smartmen được thiết đa dạng về kiểu dáng và màu sắc nên bạn có thể dễ dàng lựa chọn và sử dụng trong nhiều
                    hoàn cảnh khác nhau.
                  </p>
                </div>
                <div className="prd-container">
                  <div className="row">
                    {currentProducts.map((product: product) => (
                      <div key={product.id} className="product-shoes col-4">
                        <div className="product-shoes-content">
                          <Link to={`/product/${product.id}`}>
                            <img className="shoes-img" src={product.img} alt={product.nameProduct} />
                          </Link>
                          <Link to={`/product/${product.id}`} className="shoes-name">{product.nameProduct}</Link>
                          <p className="shoes-price">{product.price.toLocaleString()}đ</p>
                          <button
                            className="btn-add-to-cart"
                            onClick={() => handleAddToCart(product)}
                          >
                            Thêm
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pagination */}
                <div className="pagination">
                  {renderPagination()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Chat/>
      <Footer />
      <ToastContainer />
    </>
  );
};

export default Products;
