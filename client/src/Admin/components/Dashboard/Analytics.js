import React, { useEffect, useState } from "react";
import axiosInstance from './../../../axiosConfig';
import { ArrowDownIcon, ArrowUpIcon, ChevronDownIcon } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { FaRupeeSign, FaShoppingCart, FaChartLine, FaUsers } from "react-icons/fa";

// ── Custom Tooltip ──────────────────────────────────────────────
const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-orange-100 px-3 py-2 rounded-lg shadow-lg text-sm">
        <p className="font-semibold text-slate-700">{payload[0].payload.name}</p>
        <p className="text-orange-600 font-bold">₹{payload[0].value.toLocaleString()}</p>
      </div>
    );
  }
  return null;
};

// ── KPI Card ────────────────────────────────────────────────────
const KpiCard = ({ label, value, change, icon: Icon, color }) => {
  const isPositive = change >= 0;
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-orange-100 hover:shadow-md transition-shadow duration-300 group">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">{label}</p>
          <p className="text-2xl font-bold text-slate-800">₹{value}</p>
          <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${isPositive ? "text-emerald-600" : "text-red-500"}`}>
            {isPositive ? <ArrowUpIcon className="w-3 h-3" /> : <ArrowDownIcon className="w-3 h-3" />}
            <span>{Math.abs(change)}% vs last period</span>
          </div>
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color} group-hover:scale-110 transition-transform duration-200`}>
          <Icon className="text-white text-lg" />
        </div>
      </div>
    </div>
  );
};

// ── Section Header ───────────────────────────────────────────────
const SectionHeader = ({ title, subtitle }) => (
  <div className="mb-4">
    <h3 className="text-base font-semibold text-slate-800">{title}</h3>
    {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
  </div>
);

// ── Main Dashboard ───────────────────────────────────────────────
export default function Dashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [timeFrame, setTimeFrame] = useState("weekly");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const revenueResponse = await axiosInstance.get('/profitrevenue/getNullproduct');
        const apiData = revenueResponse.data;

        const formatData = (data) => data.map(item => ({
          name: new Date(item.date).toLocaleDateString(),
          value: item.revenue,
        }));

        const weeklyData = formatData(apiData.weekly);
        const monthlyData = apiData.monthly.map(item => ({ name: item.week, value: item.revenue }));
        const yearlyData = apiData.yearly.map(item => ({ name: item.month, value: item.revenue }));

        const response = await axiosInstance.get('/profitrevenue/Top10ProductselledbyOrder');
        const apiTopSellingData = response.data;

        const topSellingProducts = apiTopSellingData.top10Products.map(product => ({
          name: product.product.title,
          sales: product.totalSold,
          revenue: product.product.discountedPrice * product.totalSold,
        }));

        const productSelling = apiTopSellingData.top10Products.map(product => ({
          name: product.product.title,
          order: product.totalSold,
          price: product.product.discountedPrice,
          amount: product.product.discountedPrice * product.totalSold,
          stock: product.product.quantity,
        })).slice(0, 4);

        const recentOrdersResponse = await axiosInstance.get('/order/getAllOrdersAdmin');
        const recentOrdersData = recentOrdersResponse.data.data;
        const recentOrdersLimited = recentOrdersData.slice(-7).reverse().map(order => ({
          name: order.user.userName || "Unknown User",
          mobile: order.user.mobile,
          email: order.user.email || "No Email Provided",
          time: new Date(order.orderDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }));

        const paymentMethods = apiData.paymentMethods;

        setDashboardData({
          kpis: {
            overallRevenue: { value: apiData.overall.revenue.toLocaleString(), percentageChange: 14 },
            overallEarnings: { value: apiData.overall.profit.toLocaleString(), percentageChange: -8 },
          },
          earningRevenue: { weekly: weeklyData, monthly: monthlyData, yearly: yearlyData },
          orderDistribution: {
            total: paymentMethods.onlinePaymentCount + paymentMethods.codOrderCount,
            online: paymentMethods.onlinePaymentCount,
            cod: paymentMethods.codOrderCount,
          },
          productSelling,
          recentOrders: recentOrdersLimited,
          topSellingProducts,
        });
      } catch (error) {
        console.error("Error fetching data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 text-sm">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-slate-400">No data available yet. Add some products and orders to see analytics.</p>
      </div>
    );
  }

  const kpiConfig = [
    { key: "overallRevenue", label: "Total Revenue", icon: FaRupeeSign, color: "bg-orange-500" },
    { key: "overallEarnings", label: "Net Earnings", icon: FaChartLine, color: "bg-yellow-500" },
  ];

  const onlinePercent = dashboardData.orderDistribution.total > 0
    ? (dashboardData.orderDistribution.online / dashboardData.orderDistribution.total) * 100
    : 0;
  const circumference = 2 * Math.PI * 45;

  return (
    <div className="p-4 lg:p-6 space-y-6 bg-orange-50 min-h-full">

      {/* ── Page Title ── */}
      <div>
        <h1 className="text-xl font-bold text-slate-800">Dashboard Overview</h1>
        <p className="text-sm text-slate-400 mt-0.5">Welcome back! Here's what's happening today.</p>
      </div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiConfig.map(({ key, label, icon, color }) => (
          <KpiCard
            key={key}
            label={label}
            value={dashboardData.kpis[key].value}
            change={dashboardData.kpis[key].percentageChange}
            icon={icon}
            color={color}
          />
        ))}
        {/* Static summary cards */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-orange-100 hover:shadow-md transition-shadow duration-300 group">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Total Orders</p>
              <p className="text-2xl font-bold text-slate-800">{dashboardData.orderDistribution.total}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full font-medium">Online: {dashboardData.orderDistribution.online}</span>
                <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-medium">COD: {dashboardData.orderDistribution.cod}</span>
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-orange-600 group-hover:scale-110 transition-transform duration-200">
              <FaShoppingCart className="text-white text-lg" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow duration-300 group">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Top Products</p>
              <p className="text-2xl font-bold text-slate-800">{dashboardData.topSellingProducts.length}</p>
              <p className="text-xs text-slate-400 mt-2">Active selling items</p>
            </div>
            <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-yellow-500 group-hover:scale-110 transition-transform duration-200">
              <FaUsers className="text-white text-lg" />
            </div>
          </div>
        </div>
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Revenue Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-orange-100">
          <div className="flex items-center justify-between mb-5">
            <SectionHeader title="Earning Revenue" subtitle="Revenue trend over time" />
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-600 bg-orange-50 border border-orange-200 rounded-lg hover:bg-orange-100 transition-colors"
              >
                {timeFrame.charAt(0).toUpperCase() + timeFrame.slice(1)}
                <ChevronDownIcon className={`w-3.5 h-3.5 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              {isDropdownOpen && (
                <div className="absolute right-0 mt-1 w-28 bg-white rounded-xl shadow-lg border border-slate-100 py-1 z-10">
                  {["weekly", "monthly", "yearly"].map((option) => (
                    <button
                      key={option}
                      onClick={() => { setTimeFrame(option); setIsDropdownOpen(false); }}
                      className={`block w-full px-3 py-2 text-xs text-left transition-colors
                        ${timeFrame === option ? 'text-orange-600 bg-orange-50 font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dashboardData.earningRevenue[timeFrame]} barSize={24}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f1f5f9' }} />
                <Bar dataKey="value" fill="#f97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Order Distribution Donut */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <SectionHeader title="Order Distribution" subtitle="Payment method breakdown" />
          <div className="flex flex-col items-center justify-center h-48">
            <div className="relative w-36 h-36">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="transparent" stroke="#e2e8f0" strokeWidth="10" />
                <circle
                  cx="50" cy="50" r="45"
                  fill="transparent"
                  stroke="#f97316"
                  strokeWidth="10"
                  strokeDasharray={`${(onlinePercent / 100) * circumference} ${circumference}`}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-slate-800">{dashboardData.orderDistribution.total}</span>
                <span className="text-xs text-slate-400">Total</span>
              </div>
            </div>
          </div>
          <div className="flex justify-center gap-6 mt-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
              <span className="text-xs text-slate-600">Online <span className="font-semibold">({dashboardData.orderDistribution.online})</span></span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-slate-200 rounded-full"></div>
              <span className="text-xs text-slate-600">COD <span className="font-semibold">({dashboardData.orderDistribution.cod})</span></span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Product Selling Table ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-5 pt-5 pb-3">
          <SectionHeader title="Top Selling Products" subtitle="Best performing products by order volume" />
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="bg-orange-50 border-y border-orange-100">
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Product</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Units Sold</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Price</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Revenue</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {dashboardData.productSelling.map((product, index) => (
                <tr key={index} className={`hover:bg-orange-50/40 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-orange-50/20'}`}>
                  <td className="px-5 py-3.5 text-sm font-medium text-slate-800">{product.name}</td>
                  <td className="px-5 py-3.5 text-sm text-slate-600">
                    <span className="bg-orange-50 text-orange-600 px-2 py-0.5 rounded-full text-xs font-semibold">{product.order}</span>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-slate-600">₹{product.price.toLocaleString()}</td>
                  <td className="px-5 py-3.5 text-sm font-semibold text-orange-600">₹{product.amount.toLocaleString()}</td>
                  <td className="px-5 py-3.5 text-sm">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold
                      ${product.stock > 10 ? 'bg-emerald-50 text-emerald-600' : product.stock > 0 ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-500'}`}>
                      {product.stock > 0 ? product.stock : 'Out of stock'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Bottom Row: Recent Orders + Top Products ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-orange-100">
          <SectionHeader title="Recently Ordered" subtitle="Latest customer orders" />
          <div className="space-y-3">
            {dashboardData.recentOrders.map((order, index) => (
              <div key={index} className="flex items-center gap-3 p-3 rounded-xl hover:bg-orange-50 transition-colors">
                <div className="w-9 h-9 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-orange-600 text-xs font-bold">{order.name.substring(0, 2).toUpperCase()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-700 truncate">{order.name}</p>
                  <p className="text-xs text-slate-400 truncate">{order.email}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs text-slate-500">{order.time}</p>
                  {order.mobile && <p className="text-xs text-slate-400">{order.mobile}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Selling Products */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-orange-100">
          <SectionHeader title="Top Revenue Products" subtitle="Highest revenue generating items" />
          <div className="space-y-3">
            {dashboardData.topSellingProducts.slice(0, 7).map((product, index) => (
              <div key={index} className="flex items-center gap-3 p-3 rounded-xl hover:bg-orange-50 transition-colors">
                <div className="w-9 h-9 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-orange-600 text-xs font-bold">{String(index + 1).padStart(2, '0')}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-700 truncate">{product.name}</p>
                  <p className="text-xs text-slate-400">{product.sales} units sold</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-orange-600">₹{product.revenue.toLocaleString()}</p>
                  <p className="text-xs text-slate-400">Revenue</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
