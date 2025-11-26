import React, { useState, useEffect } from 'react';
import Modal from 'react-modal';

Modal.setAppElement('#root'); // Make sure to set the app element for accessibility

export default function Logout() {
  const [modalIsOpen, setModalIsOpen] = useState(false);
  let satusAdmin = localStorage.getItem('admin');

  useEffect(() => {
    if (satusAdmin !== '1') {
      setModalIsOpen(true);
    }
  }, [satusAdmin]);

  const handleLogout = () => {
    localStorage.setItem('admin', JSON.stringify(0));
    window.location.href = '/admin-login';
  };

  const closeModal = () => {
    setModalIsOpen(false);
    window.location.href = '/admin-login';
  };

  return (
    <div>
      {satusAdmin === '1' ? (
        <button onClick={handleLogout}>
          logout <span className="material-symbols-outlined">logout</span>
        </button>
      ) : (
        <Modal
          isOpen={modalIsOpen}
          onRequestClose={closeModal}
          contentLabel="Admin Login Required"
        >
          <h2>Admin Login Required</h2>
          <p>You need to log in as an admin to access this page.</p>
          <button onClick={closeModal}>Go to Admin Login</button>
        </Modal>
      )}
    </div>
  );
}
