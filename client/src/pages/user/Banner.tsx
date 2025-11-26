import React, { useState, useEffect } from 'react';
import '@fortawesome/fontawesome-free/css/all.min.css';

const Banner = () => {
  const [position, setPosition] = useState(0);
  const images = [
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1920&h=800&fit=crop",
    "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=1920&h=800&fit=crop",
    "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=1920&h=800&fit=crop"
  ];
  const bannerCount = images.length;

  useEffect(() => {
    const interval = setInterval(() => {
      setPosition((prevPosition) => (prevPosition + 1) % bannerCount);
    }, 1500);

    return () => clearInterval(interval);
  }, [bannerCount]);

  const handleLeftClick = () => {
    setPosition((prevPosition) => (prevPosition - 1 + bannerCount) % bannerCount);
  };

  const handleRightClick = () => {
    setPosition((prevPosition) => (prevPosition + 1) % bannerCount);
  };

  return (
    <div className="banner">
      <div className="banner-container">
        <div className="banner-container-img">
          {images.map((image, index) => (
            <img
              key={index}
              src={image}
              alt={`Banner ${index + 1}`}
              className={`banner-img ${index === position ? 'banner-active' : ''}`}
            />
          ))}
        </div>
        <div className="banner-btn-left banner-btn" onClick={handleLeftClick}>
          <i className="fas fa-angle-left"></i>
        </div>
        <div className="banner-btn-right banner-btn" onClick={handleRightClick}>
          <i className="fas fa-angle-right"></i>
        </div>
      </div>
    </div>
  );
};

export default Banner;
