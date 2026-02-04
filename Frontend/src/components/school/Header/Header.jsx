// header.js
import React from 'react';
import './header.css';
import { IoMdMail } from "react-icons/io";
import { IoNotificationsSharp } from "react-icons/io5";
import { IoPersonCircleSharp } from "react-icons/io5";



const Header = () => {
  const schoolName = localStorage.getItem('schoolName') || 'Demo School';
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
  const userName = currentUser.name || currentUser.username || 'Admin';

  return (
    <header className="header">
      <div className="header-left">
        <div className="welcome">
          <span className="welcome-text">Welcome Back </span>
          <span className="welcome-icon">💫</span>
          <span className="welcome-text">{schoolName}</span>
        </div>
      </div>
      <div className="header-right">
        <div className="notification">
          <button className="notification-btn mail">
            <span className="icon"><IoMdMail /></span>
            <span className="badge">4</span>
          </button>
        </div>
        <div className="notification">
          <button className="notification-btn bell">
            <span className="icon"><IoNotificationsSharp /></span>
            <span className="badge">8</span>
          </button>
        </div>
        <div className="user-profile">
          <span className="icon2"><IoPersonCircleSharp /></span>
          <div className="user-info">
            <span className="user-name">{userName}</span>
            <span className="user-role">School Admin</span>
          </div>
        </div>
      </div>
    </header>
  );
};


export default Header;