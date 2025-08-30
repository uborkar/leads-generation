// src/components/Layout.js
import React from "react";
import { Outlet } from "react-router-dom";

const Layout = () => {
  return (
    <div id="wrapper">
      <Outlet /> {/* This will render the child routes */}
    </div>
  );
};

export default Layout;