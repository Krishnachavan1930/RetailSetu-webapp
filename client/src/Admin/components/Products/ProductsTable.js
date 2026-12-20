import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts, deleteProduct, updateProduct } from "../../../Redux/Product/productSlice";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import UpdateProductModal from "./UpdateProductModal"; // Import the modal component
import Papa from 'papaparse'; // Import PapaParse for CSV parsing

const ProductTable = () => {
  const dispatch = useDispatch();
  const productsState = useSelector((state) => state.products);
  const { products, status } = productsState || {};

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [productsPerPage] = useState(10);
  const [csvData, setCsvData] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState(products);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  useEffect(() => {
    // Update filtered products when the products state or csvData changes
    if (csvData.length > 0) {
      const csvTitles = csvData.map(row => row[0]); // Assuming the product names are in the first column of CSV
      const filtered = products.filter(product => csvTitles.includes(product.title));
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts(products);
    }
  }, [csvData, products]);

  const handleDelete = (productId) => {
    dispatch(deleteProduct(productId)).then((response) => {
      if (response.error) {
        toast.error("Failed to delete product");
      } else {
        toast.success("Product deleted successfully");
      }
    });
  };

  const handleUpdate = (product) => {
    setSelectedProduct(product);
    setShowUpdateModal(true);
  };

  const closeUpdateModal = () => {
    setShowUpdateModal(false);
    setSelectedProduct(null);
  };

  const updateProductHandler = async (updatedProductData) => {
    dispatch(updateProduct({ id: selectedProduct._id, productData: updatedProductData }))
      .then((response) => {
        if (response.error) {
          toast.error("Failed to update product");
        } else {
          toast.success("Product updated successfully");
          closeUpdateModal();
        }
      });
    window.location.reload();
  };

  // Function to truncate description
  const truncateDescription = (text, wordLimit) => {
    const words = text.split(" ");
    if (words.length <= wordLimit) return text;
    return words.slice(0, wordLimit).join(" ") + "...";
  };

  // Get current products
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);


  console.log("all products", currentProducts)


  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Handle CSV file upload
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      Papa.parse(file, {
        header: false, // Do not treat the first row as header
        complete: (results) => {
          console.log(results.data); // Data from the CSV
          setCsvData(results.data); // Update the state with CSV data
        }
      });
    }
  };

  const [search, setSearch] = useState()

  const filterDataFn = () => {
    // Get current products with search functionality

    try {
      const filteredProducts = products.filter(product =>
        (product.title && product.title.toLowerCase().includes(search.toLowerCase())) ||
        (product._id && product._id.toLowerCase().includes(search.toLowerCase())) ||
        (product.BarCode && product.BarCode.toLowerCase().includes(search.toLowerCase())) ||
        (product.slug && product.slug.toLowerCase().includes(search.toLowerCase())) ||
        (product.category && product.category.name && product.category.name.toLowerCase().includes(search.toLowerCase()))
      );
      setFilteredProducts(filteredProducts)
    }
    catch (e) {
      console.log("error while searching ", e)
    }

    console.log("filteredProducts", filteredProducts)
  }





  useEffect(() => {
    filterDataFn();
  }, [search]);

  return (
    <div className="p-4 lg:p-6 bg-slate-50 min-h-full">
      <ToastContainer />

      {/* ── Page Header ── */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-800">Products</h1>
        <p className="text-sm text-slate-400 mt-0.5">Manage your product inventory</p>
      </div>

      {/* ── Toolbar ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by title, category, barcode..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-600 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition-all"
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            value={search}
          />
        </div>
        <label className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-600 cursor-pointer hover:bg-slate-100 transition-colors">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          Import CSV
          <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
        </label>
      </div>

      {/* ── CSV Preview ── */}
      {csvData.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 mb-4 overflow-x-auto">
          <h2 className="text-sm font-semibold text-slate-700 mb-3">CSV Preview</h2>
          <table className="min-w-full text-xs">
            <thead>
              <tr className="bg-slate-50">
                {csvData[0].map((_, index) => (
                  <th key={index} className="px-4 py-2 text-left text-slate-500 uppercase tracking-wider font-semibold">Col {index + 1}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {csvData.map((row, rowIndex) => (
                <tr key={rowIndex} className="hover:bg-slate-50">
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="px-4 py-2 text-slate-600 whitespace-nowrap">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Table ── */}
      {status === "loading" ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Image</th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Title</th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Price</th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Disc. Price</th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Disc. %</th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Stock</th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {currentProducts && currentProducts.length > 0 ? (
                    currentProducts.map((product, idx) => (
                      <tr key={product._id} className={`hover:bg-indigo-50/30 transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'}`}>
                        <td className="px-5 py-3">
                          <img
                            src={product.imageUrl[0] || "default-image-url.jpg"}
                            alt={product.title}
                            className="h-12 w-12 object-cover rounded-lg border border-slate-100"
                          />
                        </td>
                        <td className="px-5 py-3 font-medium text-slate-800 whitespace-nowrap max-w-[160px] truncate">{product.title}</td>
                        <td className="px-5 py-3 text-slate-500 max-w-[180px] truncate">
                          {product.description ? truncateDescription(product.description, 10) : <span className="text-slate-300 italic">None</span>}
                        </td>
                        <td className="px-5 py-3">
                          <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-xs font-medium">
                            {product.category?.name || "Uncategorized"}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-slate-600">₹{product.price}</td>
                        <td className="px-5 py-3 font-semibold text-indigo-600">₹{product.discountedPrice}</td>
                        <td className="px-5 py-3">
                          <span className="bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full text-xs font-semibold">{product.discountPercent}%</span>
                        </td>
                        <td className="px-5 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold
                            ${product.quantity > 10 ? 'bg-emerald-50 text-emerald-600' : product.quantity > 0 ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-500'}`}>
                            {product.quantity > 0 ? product.quantity : 'Out'}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleUpdate(product)}
                              className="px-3 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-600 hover:text-white transition-all duration-200"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(product._id)}
                              className="px-3 py-1.5 text-xs font-semibold text-red-500 bg-red-50 rounded-lg hover:bg-red-500 hover:text-white transition-all duration-200"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="9" className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                            <svg className="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                            </svg>
                          </div>
                          <p className="text-slate-500 text-sm font-medium">No products found</p>
                          <p className="text-slate-400 text-xs">Try adjusting your search or add new products</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── Pagination ── */}
          {filteredProducts && filteredProducts.length > productsPerPage && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-xs text-slate-500">
                Showing {Math.min(indexOfFirstProduct + 1, filteredProducts.length)}–{Math.min(indexOfLastProduct, filteredProducts.length)} of {filteredProducts.length} products
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                {[...Array(Math.ceil(filteredProducts.length / productsPerPage)).keys()].map((pageNumber) => (
                  <button
                    key={pageNumber + 1}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-200
                      ${currentPage === pageNumber + 1
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-600 bg-white border border-slate-200 hover:bg-slate-50'
                      }`}
                    onClick={() => paginate(pageNumber + 1)}
                  >
                    {pageNumber + 1}
                  </button>
                ))}
                <button
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === Math.ceil(filteredProducts.length / productsPerPage)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {showUpdateModal && (
        <UpdateProductModal
          product={selectedProduct}
          onClose={closeUpdateModal}
          onUpdate={updateProductHandler}
        />
      )}
    </div>
  );
};

export default ProductTable;
