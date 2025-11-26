import React, { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import axios from 'axios';
import ReactPaginate from 'react-paginate';
import "../../css/sidebar.css";
import { Link } from 'react-router-dom';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../../config/firebase'; // Update with the correct path to your Firebase configuration
import Logout from './Logout';

const ProductManagement: React.FC = () => {
    const [productList, setProductList] = useState<any[]>([]);
    const [categoryList, setCategoryList] = useState<any[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [currentPage, setCurrentPage] = useState(0);
    const itemsPerPage = 5; 
    const generateRandomId = (): string => {
        return Math.floor(10000 + Math.random() * 90000).toString();
    };
    
    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await axios.get('http://localhost:5000/products');
            setProductList(response.data);
        } catch (error) {
            console.error("Error fetching products:", error);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await axios.get('http://localhost:5000/categories');
            setCategoryList(response.data);
        } catch (error) {
            console.error("Error fetching categories:", error);
        }
    };

    const deleteProduct = (index: number) => {
        const productId = productList[index].id;
        Swal.fire({
            title: "Bạn có chắc muốn xóa sản phẩm này?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes"
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await axios.delete(`http://localhost:5000/products/${productId}`);
                    fetchProducts();
                    Swal.fire("Deleted!", "Sản phẩm đã được xóa.", "success");
                } catch (error) {
                    console.error("Error deleting product:", error);
                    Swal.fire("Error!", "Có lỗi xảy ra khi xóa sản phẩm.", "error");
                }
            }
        });
    };

    const openModal = () => {
        const modal = document.getElementById("myModal") as HTMLDivElement;
        modal.style.display = "block";
    };

    const closeModal = () => {
        const modal = document.getElementById("myModal") as HTMLDivElement;
        modal.style.display = "none";
        setIsEditing(false);
        setSelectedProduct(null);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setSelectedProduct((prevProduct: any) => ({
            ...prevProduct,
            [name]: value
        }));
    };

    const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedProduct((prevProduct: any) => ({
            ...prevProduct,
            category: e.target.value
        }));
    };

    const saveProduct = async () => {
        if (isEditing) {
            try {
                await axios.put(`http://localhost:5000/products/${selectedProduct.id}`, selectedProduct);
                fetchProducts();
                closeModal();
                Swal.fire("Updated!", "Sản phẩm đã được cập nhật.", "success");
            } catch (error) {
                console.error("Error updating product:", error);
                Swal.fire("Error!", "Có lỗi xảy ra khi cập nhật sản phẩm.", "error");
            }
        } else {
            const newProduct = {
                ...selectedProduct,
                id: generateRandomId()
            };
            try {
                await axios.post('http://localhost:5000/products', newProduct);
                fetchProducts();
                closeModal();
                Swal.fire("Added!", "Sản phẩm đã được thêm.", "success");
            } catch (error) {
                console.error("Error adding product:", error);
                Swal.fire("Error!", "Có lỗi xảy ra khi thêm sản phẩm.", "error");
            }
        }
    };

    const editProduct = (index: number) => {
        setSelectedProduct(productList[index]);
        setIsEditing(true);
        openModal();
    };

    const addProduct = () => {
        setSelectedProduct({
            id: generateRandomId(), // Assign a random ID here
            nameProduct: '',
            category: '',
            quantity: 0,
            price: 0,
            img: '',
            star: 0,
            comments: []
        });
        setIsEditing(false);
        openModal();
    };

    const filteredProducts = productList.filter(product =>
        product.nameProduct.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const startIndex = currentPage * itemsPerPage;
    const paginatedProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage);

    const handlePageChange = ({ selected }: { selected: number }) => {
        setCurrentPage(selected);
    };

    const uploadImage = () => {
        Swal.fire({
            title: "Chọn ảnh",
            input: "file",
            inputAttributes: {
                accept: "image/*",
                "aria-label": "Upload your profile picture",
            },
        }).then(async (result) => {
            if (result.isConfirmed && result.value) {
                const file = result.value as File;
                const storageRef = ref(storage, `product-images/${file.name}`);
                try {
                    const snapshot = await uploadBytes(storageRef, file);
                    const downloadURL = await getDownloadURL(snapshot.ref);
                    setSelectedProduct((prevProduct: any) => ({
                        ...prevProduct,
                        img: downloadURL
                    }));
                    Swal.fire({
                        title: "Ảnh của bạn",
                        imageUrl: downloadURL,
                        imageAlt: "Ảnh đã tải lên",
                    });
                } catch (error) {
                    console.error("Error uploading image:", error);
                    Swal.fire("Error!", "Có lỗi xảy ra khi tải lên ảnh.", "error");
                }
            }
        });
    };

    return (
        <>
            <div className="container-fluid">
                <div className="row flex-nowrap">
                    <div className="col-auto col-md-3 col-xl-2 px-sm-2 px-0 bg-dark" id="sidebar">
                        <Link to="/admin-dashboard" className='linkk'>Doanh thu</Link><br />
                        <Link to="/admin-product" className='linkk'>Sản phẩm</Link><br />
                        <Link to="/admin-category" className='linkk'>Danh mục</Link><br />
                        <Link to="/admin-user" className='linkk'>Tài khoản</Link><br />
                        <Link to="/admin-orders" >Đơn hàng</Link><br />
                        <Link to="/admin-chat" className="linkk">Chat</Link><br />
                        <br /><br /><br />
                        <Logout/>
                    </div>
                    <div className="col py-3">
                        <h1>Quản lí sản phẩm</h1>
                        <input
                            type="text"
                            placeholder="Tìm kiếm sản phẩm..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="form-control mb-3"
                        />
                        <button onClick={addProduct} className="btn btn-primary mb-3">Thêm sản phẩm</button>
                        <table id="productTable" className="table table-striped table-hover table-dark" style={{ width: '100%' }}>
                            <thead>
                                <tr>
                                    <th>STT</th>
                                    <th>Name</th>
                                    <th>Image</th>
                                    <th>Quantity</th>
                                    <th>Price</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedProducts.map((product, index) => (
                                    <tr key={index}>
                                        <td>{startIndex + index + 1}</td>
                                        <td>{product.nameProduct}</td>
                                        <td>
                                            <img src={product.img} alt="Product" style={{ width: '100px', height: '100px', borderRadius: '8px' }} />
                                        </td>
                                        <td>{product.quantity}</td>
                                        <td>{product.price}</td>
                                        <td>
                                            <a href="javascript:void(0)" onClick={() => editProduct(startIndex + index)}><i className="fa-solid fa-pen"></i></a>
                                            <br />
                                            <a href="javascript:void(0)" onClick={() => deleteProduct(startIndex + index)}><i className="fa-solid fa-trash"></i></a>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <ReactPaginate
                            pageCount={Math.ceil(filteredProducts.length / itemsPerPage)}
                            marginPagesDisplayed={2}
                            pageRangeDisplayed={5}
                            onPageChange={handlePageChange}
                            containerClassName="pagination"
                            pageClassName="page-item"
                            pageLinkClassName="page-link"
                            previousClassName="page-item"
                            previousLinkClassName="page-link"
                            nextClassName="page-item"
                            nextLinkClassName="page-link"
                            breakClassName="page-item"
                            breakLinkClassName="page-link"
                            activeClassName="active"
                        />
                    </div>
                </div>

                {selectedProduct && (
                    <div id="myModal" className="modal">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h2>{isEditing ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm"} <i className="fa-solid fa-box"></i></h2>
                                <span className="close" onClick={closeModal}><i className="fa-solid fa-x"></i></span>
                            </div>
                            <div className="modal-body">
                                <div className="wrapper">
                                    <div>
                                     
                                        <label htmlFor="productName">Name:</label>
                                        <input id="productName" name="nameProduct" value={selectedProduct.nameProduct} onChange={handleInputChange} />

                                        <label htmlFor="productCategory">Category:</label>
                                        <select id="productCategory" name="category" value={selectedProduct.category} onChange={handleCategoryChange}>
                                            {categoryList.map((category) => (
                                                <option key={category.id} value={category.id}>{category.name}</option>
                                            ))}
                                        </select>

                                        <label htmlFor="productQuantity">Quantity:</label>
                                        <input id="productQuantity" name="quantity" type="number" value={selectedProduct.quantity} onChange={handleInputChange} />

                                        <label htmlFor="productPrice">Price:</label>
                                        <input id="productPrice" name="price" type="number" value={selectedProduct.price} onChange={handleInputChange} />

                                        <label htmlFor="productImg">Image URL:</label>
                                        <input id="productImg" name="img" value={selectedProduct.img} onChange={handleInputChange} />
                                        <button onClick={uploadImage} className="btn btn-info mt-2">Upload Image</button>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button onClick={saveProduct} className="btn btn-success">{isEditing ? "Save" : "Add"}</button>
                                <button onClick={closeModal} className="btn btn-secondary">Close</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default ProductManagement;
