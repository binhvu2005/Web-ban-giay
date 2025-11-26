// src/pages/Home.tsx
import React from 'react';

import '../css/main.css'
import '../css/style.css'
import Header from '../pages/user/Header';
import Banner from '../pages/user/Banner';
import New from '../pages/user/New';
import CustomerSection from '../pages/user/CustomerSection';
import Footer from '../pages/user/Footer';
import Chat from '../pages/user/Chat';

const Home: React.FC = () => {
  return (
    <div>
      <Header />
      <Banner/>
      <br /><br />
      <div className="container">
  <div className="section">
    <ul className="section-ul row">
      <li className="section-list col-4">
        <a href="" className="section-list-link">
          <p>Giày</p>
          <img
            src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&h=600&fit=crop"
            alt="Giày"
            className="section-list-link-img"
          />
        </a>
      </li>
      <li className="section-list col-4">
        <a href="" className="section-list-link">
          <p>Dép</p>
          <img
            src="https://images.unsplash.com/photo-1529810313688-44ea1c2d81d3?w=800&h=600&fit=crop"
            alt="Dép"
            className="section-list-link-img"
          />
        </a>
      </li>
      <li className="section-list col-4">
        <a href="" className="section-list-link">
          <p>Phụ kiện</p>
          <img src="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&h=600&fit=crop" alt="Phụ kiện" className="section-list-link-img" />
        </a>
      </li>
    </ul>
  </div>
</div>

    <New/>
    <Chat/>
    <CustomerSection/>
      <br />
      <Footer/>
    </div>
  );
};

export default Home;
