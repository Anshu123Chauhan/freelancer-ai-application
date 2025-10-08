import React, { useEffect, useState } from "react";
import axios from "axios";
import { apiurl } from "../config/config";

export default function OrderList() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const ordersPerPage = 5; // can be adjusted
    const [sortBy, setSortBy] = useState("date"); // default sort
    const [order, setOrder] = useState("desc"); // asc or desc

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const user = JSON.parse(localStorage.getItem("user"));
            if (!user?.token) return;

            const response = await axios.get(
                `${apiurl}/ecommerce/order/list`,
                {
                    headers: {
                        Authorization: `Bearer ${user.token}`
                    },
                    params: {
                        page: currentPage,
                        limit: ordersPerPage,
                        search: search || "",
                        sortBy,
                        order,
                    },
                }
            );

            // Assuming the API returns data.orders & data.totalPages
            setOrders(response.data.orders || []);
            setTotalPages(response.data.totalPages || 1);
        } catch (err) {
            console.error("Failed to fetch orders:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, [currentPage, search, sortBy, order]);

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <h1 className="text-2xl font-bold mb-6 text-gray-800">Order List</h1>

            {/* Search & Sort */}
            <div className="mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <input
                    type="text"
                    placeholder="Search by Order ID or Customer"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="border p-2 rounded w-full md:w-1/3 focus:ring-2 focus:ring-[#37312F] outline-none"
                />

                <div className="flex gap-2">
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="border p-2 rounded focus:ring-2 focus:ring-[#37312F] outline-none"
                    >
                        <option value="date">Date</option>
                        <option value="total">Total</option>
                        <option value="status">Status</option>
                    </select>

                    <select
                        value={order}
                        onChange={(e) => setOrder(e.target.value)}
                        className="border p-2 rounded focus:ring-2 focus:ring-[#37312F] outline-none"
                    >
                        <option value="desc">Descending</option>
                        <option value="asc">Ascending</option>
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto bg-white shadow rounded-lg">
                <table className="min-w-full text-left">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="py-3 px-4 text-sm font-medium text-gray-600">Order ID</th>
                            <th className="py-3 px-4 text-sm font-medium text-gray-600">Customer</th>
                            <th className="py-3 px-4 text-sm font-medium text-gray-600">Date</th>
                            <th className="py-3 px-4 text-sm font-medium text-gray-600">Total</th>
                            <th className="py-3 px-4 text-sm font-medium text-gray-600">Status</th>
                            <th className="py-3 px-4 text-sm font-medium text-gray-600">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {loading ? (
                            <tr>
                                <td colSpan="6" className="text-center py-4">
                                    Loading...
                                </td>
                            </tr>
                        ) : orders.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="text-center py-4">
                                    No orders found.
                                </td>
                            </tr>
                        ) : (
                            orders.map((order) => (
                                <tr key={order._id} className="hover:bg-gray-50 transition">
                                    <td className="py-3 px-4 text-sm text-gray-700 font-medium">{order._id}</td>
                                    <td className="py-3 px-4 text-sm text-gray-700">{order.customerName}</td>
                                    <td className="py-3 px-4 text-sm text-gray-700">{new Date(order.date).toLocaleDateString()}</td>
                                    <td className="py-3 px-4 text-sm text-gray-700">${order.total.toFixed(2)}</td>
                                    <td className="py-3 px-4 text-sm">
                                        <span
                                            className={`px-2 py-1 rounded-full text-xs font-semibold ${order.status === "Pending"
                                                ? "bg-yellow-100 text-yellow-800"
                                                : order.status === "Completed"
                                                    ? "bg-green-100 text-green-800"
                                                    : "bg-red-100 text-red-800"
                                                }`}
                                        >
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 text-sm flex gap-2">
                                        <button className="px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition text-xs">
                                            View
                                        </button>
                                        <button className="px-2 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition text-xs">
                                            Edit
                                        </button>
                                        <button className="px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition text-xs">
                                            Cancel
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex justify-end mt-4 gap-2">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`px-3 py-1 rounded ${currentPage === page
                                ? "bg-[#37312F] text-white"
                                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                                } transition`}
                        >
                            {page}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

