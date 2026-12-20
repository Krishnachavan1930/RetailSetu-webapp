import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Route, Routes } from "react-router-dom";
import AdminDashboard from "./components/Dashboard/Dashboard";
import CreateProductForm from "./components/createProduct/CreateProductForm";
import OrdersTable from "./components/Orders/OrdersTable";
import ProductsTable from "./components/Products/ProductsTable";
import Customers from "./components/Customer/Customer";
import Categories from './components/Category/categories';
import { BiSolidCategoryAlt } from "react-icons/bi";
import * as XLSX from 'xlsx';
import { useDispatch, useSelector } from 'react-redux';
import Navbar from "./tables/navbar";
import Advertisements from "./components/Advertisements/Advertisements";
import Coupons from "./components/Coupons/Coupons";
import { FaTachometerAlt, FaBoxOpen, FaTags, FaShoppingCart, FaUser, FaTimes, FaBars, FaCog, FaComments } from 'react-icons/fa';
import { RiAdvertisementFill, RiCoupon2Fill, RiTimeZoneFill } from "react-icons/ri";
import axiosInstance from "../axiosConfig";
import TimeLocation from "./components/Time_Location/Time_Location";
import Settings from "./components/Settings/Settings";
import AdminChat from "./components/Chat/AdminChat";

export const importExcelData = (file, callback) => {
  const reader = new FileReader();
  reader.onload = (event) => {
    const data = new Uint8Array(event.target.result);
    const workbook = XLSX.read(data, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    const headers = jsonData[0];
    const rows = jsonData.slice(1);
    const formattedData = rows.map((row) => {
      const obj = {};
      row.forEach((cell, index) => { obj[headers[index]] = cell; });
      return obj;
    });
    callback(formattedData);
  };
  reader.readAsArrayBuffer(file);
};

const menu = [
  { name: "Dashboard", path: "/admin", icon: <FaTachometerAlt /> },
  { name: "Products", path: "/admin/products", icon: <FaBoxOpen /> },
  { name: "Add Product", path: "/admin/product/create", icon: <FaTags /> },
  { name: "Categories", path: "/admin/categories", icon: <BiSolidCategoryAlt /> },
  { name: "Customers", path: "/admin/customers", icon: <FaUser /> },
  { name: "Orders", path: "/admin/orders", icon: <FaShoppingCart /> },
  { name: "Time & Location", path: "/admin/timelocation", icon: <RiTimeZoneFill /> },
  { name: "Advertisements", path: "/admin/advertisements", icon: <RiAdvertisementFill /> },
  { name: "Coupons", path: "/admin/coupons", icon: <RiCoupon2Fill /> },
  { name: "Live Chat", path: "/admin/chat", icon: <FaComments /> },
  { name: "Settings", path: "/admin/settings", icon: <FaCog /> },
];

function AdminPanel() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const dispatch = useDispatch();

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (file) {
      importExcelData(file, async (data) => {
        try {
          const response = await axiosInstance.post('/import', { products: data });
          console.log('Data imported successfully:', response.data);
          dispatch(response.data.data);
          if (response.data.skipped.length > 0) {
            console.log('Skipped products:', response.data.skipped);
          }
        } catch (error) {
          console.error('Error importing data:', error);
        }
      });
    }
  };

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const isActive = (path) => {
    if (path === "/admin") return location.pathname === "/admin";
    return location.pathname.startsWith(path);
  };

  return (
    <div className="flex h-screen bg-orange-50 overflow-hidden">

      {/* ── Sidebar ── */}
      <aside
        className={`
          ${isSidebarOpen ? "w-64" : "w-0 lg:w-20"}
          flex-shrink-0
          bg-gradient-to-b from-orange-600 via-orange-500 to-yellow-500
          transition-all duration-300 ease-in-out overflow-hidden
          flex flex-col shadow-2xl z-40
          fixed inset-y-0 left-0 lg:static
        `}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-orange-400/50">
          {isSidebarOpen && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow">
                <span className="text-orange-600 font-black text-sm">RS</span>
              </div>
              <span className="text-white font-bold text-lg tracking-wide">RetailSetu</span>
            </div>
          )}
          {!isSidebarOpen && (
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow mx-auto">
              <span className="text-orange-600 font-black text-sm">RS</span>
            </div>
          )}
        </div>

        {/* Nav Links */}
        <nav className="flex-1 py-4 overflow-y-auto">
          {menu.map((item, index) => (
            <Link
              to={item.path}
              key={index}
              onClick={() => { if (window.innerWidth < 1024) setIsSidebarOpen(false); }}
              className={`
                flex items-center gap-3 mx-3 mb-1 px-3 py-2.5 rounded-xl
                transition-all duration-200 group relative
                ${isActive(item.path)
                  ? "bg-white text-orange-600 shadow-md font-semibold"
                  : "text-white/90 hover:bg-white/20 hover:text-white"
                }
              `}
            >
              <span className={`text-lg flex-shrink-0 ${isActive(item.path) ? "text-orange-500" : "text-white/80 group-hover:text-white"}`}>
                {item.icon}
              </span>
              {isSidebarOpen && (
                <span className="text-sm whitespace-nowrap">{item.name}</span>
              )}
              {/* Tooltip when collapsed */}
              {!isSidebarOpen && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity">
                  {item.name}
                </div>
              )}
            </Link>
          ))}
        </nav>

        {/* Bottom badge */}
        {isSidebarOpen && (
          <div className="px-5 py-4 border-t border-orange-400/50">
            <div className="bg-white/20 rounded-xl p-3 text-center">
              <p className="text-white/80 text-xs">Admin Panel</p>
              <p className="text-white text-xs font-semibold mt-0.5">v1.0.0</p>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* ── Main Content ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar toggleSidebar={toggleSidebar} isSidebarOpen={isSidebarOpen} />
        <main className="flex-1 overflow-y-auto bg-orange-50">
          <Routes>
            <Route path="" element={<AdminDashboard />} />
            <Route path="product/create" element={<CreateProductForm />} />
            <Route path="products" element={<ProductsTable />} />
            <Route path="orders" element={<OrdersTable />} />
            <Route path="customers" element={<Customers />} />
            <Route path="categories" element={<Categories />} />
            <Route path="advertisements" element={<Advertisements />} />
            <Route path="coupons" element={<Coupons />} />
            <Route path="timelocation" element={<TimeLocation />} />
            <Route path="chat" element={<AdminChat />} />
            <Route path="settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default AdminPanel;
