import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import axios from "axios";
import "./css/style.css";
import { Link } from "react-router-dom";
import ReactPaginate from "react-paginate";
import Logout from "./Logout";

const CategoryManagement: React.FC = () => {
  const [categoryList, setCategoryList] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<any | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await axios.get("http://localhost:5000/categories");
      setCategoryList(response.data);
    } catch (error) {
      console.error("Error fetching categories:", error);
      Swal.fire("Error!", "Có lỗi xảy ra khi tải danh mục.", "error");
    }
  };

  const deleteCategory = async (index: number) => {
    const categoryId = categoryList[index].id;
    try {
      const result = await Swal.fire({
        title: "Bạn có chắc muốn xóa danh mục này?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes",
      });
      
      if (result.isConfirmed) {
        await axios.delete(`http://localhost:5000/categories/${categoryId}`);
        fetchCategories();
        Swal.fire("Deleted!", "Danh mục và các sản phẩm liên quan đã được xóa.", "success");
      }
    } catch (error) {
      console.error("Error deleting category:", error);
      Swal.fire("Error!", "Có lỗi xảy ra khi xóa danh mục.", "error");
    }
  };

  const openModal = () => {
    const modal = document.getElementById("myModal") as HTMLDivElement;
    if (modal) {
      modal.style.display = "block";
    }
  };

  const closeModal = () => {
    const modal = document.getElementById("myModal") as HTMLDivElement;
    if (modal) {
      modal.style.display = "none";
    }
    setIsEditing(false);
    setSelectedCategory(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSelectedCategory((prevCategory: any) => ({
      ...prevCategory,
      [name]: value,
    }));
  };

  const saveCategory = async () => {
    if (!selectedCategory || !selectedCategory.name || !selectedCategory.description) {
      Swal.fire("Warning!", "Vui lòng điền đầy đủ thông tin danh mục.", "warning");
      return;
    }

    try {
      if (isEditing) {
        await axios.put(`http://localhost:5000/categories/${selectedCategory.id}`, selectedCategory);
        Swal.fire("Updated!", "Danh mục đã được cập nhật.", "success");
      } else {
        await axios.post("http://localhost:5000/categories", selectedCategory);
        Swal.fire("Added!", "Danh mục đã được thêm.", "success");
      }
      fetchCategories();
      closeModal();
    } catch (error) {
      console.error("Error saving category:", error);
      Swal.fire("Error!", "Có lỗi xảy ra khi lưu danh mục.", "error");
    }
  };

  const editCategory = (index: number) => {
    setSelectedCategory(categoryList[index]);
    setIsEditing(true);
    openModal();
  };

  const addCategory = () => {
    setSelectedCategory({
      id: "",
      name: "",
      description: "",
    });
    setIsEditing(false);
    openModal();
  };

  const handlePageChange = ({ selected }: { selected: number }) => {
    setCurrentPage(selected);
  };

  const filteredCategories = categoryList.filter(
    (category) =>
      category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      category.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const startIndex = currentPage * itemsPerPage;
  const paginatedCategories = filteredCategories.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  return (
    <>
      <div className="container-fluid">
        <div className="row flex-nowrap">
          <div className="col-auto col-md-3 col-xl-2 px-sm-2 px-0 bg-dark" id="sidebar">
          <Link to="/admin-dashboard" className='linkk'>Doanh thu</Link><br />
            <Link to="/admin-product" className="linkk">Sản phẩm</Link><br />
            <Link to="/admin-category" className="linkk">Danh mục</Link><br />
            <Link to="/admin-user" className="linkk">Tài khoản</Link><br />
            <Link to="/admin-orders" className="linkk">Đơn hàng</Link><br />
            <Link to="/admin-chat" className="linkk">Chat</Link><br />
            <br /><br /><br />
          <Logout/>
          </div>
          <div className="col py-3">
            <h1>Quản lí danh mục</h1>
            <input
              type="text"
              placeholder="Tìm kiếm danh mục..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-control mb-3"
            />
            <button onClick={addCategory} className="btn btn-primary mb-3">
              Thêm danh mục
            </button>
            <table
              id="categoryTable"
              className="table table-striped table-hover table-dark"
              style={{ width: "100%" }}
            >
              <thead>
                <tr>
                  <th>STT</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedCategories.map((category, index) => (
                  <tr key={category.id}>
                    <td>{startIndex + index + 1}</td>
                    <td>{category.name}</td>
                    <td>{category.description}</td>
                    <td>
                      <button
                        className="btn btn-warning btn-sm"
                        onClick={() => editCategory(startIndex + index)}
                      >
                        <i className="fa-solid fa-pen"></i>
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => deleteCategory(startIndex + index)}
                      >
                        <i className="fa-solid fa-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ReactPaginate
              previousLabel={"Previous"}
              nextLabel={"Next"}
              breakLabel={"..."}
              pageCount={Math.ceil(filteredCategories.length / itemsPerPage)}
              marginPagesDisplayed={2}
              pageRangeDisplayed={3}
              onPageChange={handlePageChange}
              containerClassName={"pagination"}
              pageClassName={"page-item"}
              pageLinkClassName={"page-link"}
              previousClassName={"page-item"}
              previousLinkClassName={"page-link"}
              nextClassName={"page-item"}
              nextLinkClassName={"page-link"}
              breakClassName={"page-item"}
              breakLinkClassName={"page-link"}
              activeClassName={"active"}
            />
          </div>
        </div>

        {selectedCategory && (
          <div id="myModal" className="modal">
            <div className="modal-content">
              <div className="modal-header">
                <h2>
                  {isEditing ? "Chỉnh sửa danh mục" : "Thêm danh mục"}{" "}
                  <i className="fa-solid fa-tags"></i>
                </h2>
                <span className="close" onClick={closeModal}>
                  <i className="fa-solid fa-x"></i>
                </span>
              </div>
              <div className="modal-body">
                <div className="form-group">
                  <label htmlFor="categoryId">ID:</label>
                  <input
                    id="categoryId"
                    name="id"
                    value={selectedCategory.id}
                    onChange={handleInputChange}
                    className="form-control"
                    disabled={isEditing}
                  />

                  <label htmlFor="categoryName">Name:</label>
                  <input
                    id="categoryName"
                    name="name"
                    value={selectedCategory.name}
                    onChange={handleInputChange}
                    className="form-control"
                  />

                  <label htmlFor="categoryDescription">Description:</label>
                  <input
                    id="categoryDescription"
                    name="description"
                    value={selectedCategory.description}
                    onChange={handleInputChange}
                    className="form-control"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={closeModal}>
                  Đóng
                </button>
                <button className="btn btn-primary" onClick={saveCategory}>
                  {isEditing ? "Cập nhật" : "Thêm"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default CategoryManagement;
