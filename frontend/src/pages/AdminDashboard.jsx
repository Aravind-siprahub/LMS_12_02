import { useState, useEffect } from 'react';
import api from '../services/api';
import { Download, Users, Activity, BookOpen, TrendingUp, UserPlus, FileText, Trash2, Edit } from 'lucide-react';
import UserEditModal from '../components/UserEditModal';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [overviewData, setOverviewData] = useState(null);
    const [activityData, setActivityData] = useState([]);
    const [progressData, setProgressData] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal State
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            if (activeTab === 'overview') {
                const res = await api.get('analytics/admin/overview/');
                setOverviewData(res.data);
            } else if (activeTab === 'users') {
                const res = await api.get('analytics/admin/dashboard/learner-activity/');
                setActivityData(res.data);
            } else if (activeTab === 'reports') {
                const res = await api.get('analytics/admin/dashboard/progress/');
                setProgressData(res.data);
            }
        } catch (error) {
            console.error("Failed to fetch admin data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        window.open('http://127.0.0.1:8000/api/analytics/admin/dashboard/export-csv/', '_blank');
    };

    // User Management Handlers
    const handleEditUser = (user) => {
        setSelectedUser(user);
        setIsEditModalOpen(true);
    };

    const handleSaveUser = async (userId, updatedData) => {
        try {
            await api.patch(`users/admin/users/${userId}/`, updatedData);
            // Refresh list
            fetchData();
        } catch (error) {
            console.error("Failed to update user", error);
            alert("Failed to update user. Please try again.");
        }
    };

    const handleDeleteUser = async (userId) => {
        if (window.confirm("Are you sure you want to permanently delete this user? This action cannot be undone.")) {
            try {
                await api.delete(`users/admin/users/${userId}/`);
                // Refresh list
                fetchData();
            } catch (error) {
                console.error("Failed to delete user", error);
                alert("Failed to delete user.");
            }
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Active': return 'bg-green-100 text-green-800';
            case 'Idle': return 'bg-yellow-100 text-yellow-800';
            case 'Inactive': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const OverviewCard = ({ title, value, icon: Icon, colorClass }) => (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between transition-transform hover:scale-[1.02]">
            <div>
                <p className="text-gray-500 text-sm font-medium">{title}</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">{value}</h3>
            </div>
            <div className={`p-3 rounded-lg ${colorClass}`}>
                <Icon size={24} />
            </div>
        </div>
    );

    return (
        <div className="p-8 animate-fade-in max-w-7xl mx-auto min-h-screen bg-gray-50/50">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                    <p className="text-gray-500 mt-1">LMS Overview & Analytics</p>
                </div>
                {activeTab === 'reports' && (
                    <button
                        onClick={handleExport}
                        className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                    >
                        <Download size={18} /> Export Report
                    </button>
                )}
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mb-8 bg-white p-1 rounded-xl shadow-sm border border-gray-100 w-fit">
                {['overview', 'users', 'reports'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${activeTab === tab ? 'bg-indigo-50 text-indigo-700 shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                </div>
            ) : (
                <>
                    {/* OVERVIEW TAB */}
                    {activeTab === 'overview' && overviewData && (
                        <div className="space-y-8 animate-fade-in">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <OverviewCard
                                    title="Active Learners"
                                    value={overviewData.active_learners}
                                    icon={Users}
                                    colorClass="bg-blue-50 text-blue-600"
                                />
                                <OverviewCard
                                    title="Completion Rate"
                                    value={`${overviewData.completion_rate}%`}
                                    icon={TrendingUp}
                                    colorClass="bg-green-50 text-green-600"
                                />
                                <OverviewCard
                                    title="Total Courses"
                                    value={overviewData.total_courses}
                                    icon={BookOpen}
                                    colorClass="bg-purple-50 text-purple-600"
                                />
                                <OverviewCard
                                    title="New Signups (7d)"
                                    value={overviewData.new_signups}
                                    icon={UserPlus}
                                    colorClass="bg-orange-50 text-orange-600"
                                />
                            </div>

                            {/* Recent Activity Section */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                                <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Signups</h3>
                                <div className="space-y-4">
                                    {overviewData.recent_activity && overviewData.recent_activity.length > 0 ? (
                                        overviewData.recent_activity.map((user, idx) => (
                                            <div key={idx} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors border border-gray-50">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm">
                                                        {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-900">{user.name || 'Unknown User'}</p>
                                                        <p className="text-sm text-gray-500">{user.email || 'No Email'}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                        New
                                                    </span>
                                                    <p className="text-xs text-gray-400 mt-1">
                                                        {user.joined_at ? new Date(user.joined_at).toLocaleDateString() : 'N/A'}
                                                    </p>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-gray-500 text-sm">No recent signups found.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* USERS TAB */}
                    {activeTab === 'users' && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="p-4 font-semibold text-gray-600">Learner</th>
                                        <th className="p-4 font-semibold text-gray-600">Email</th>
                                        <th className="p-4 font-semibold text-gray-600">Role</th>
                                        <th className="p-4 font-semibold text-gray-600">Status</th>
                                        <th className="p-4 font-semibold text-gray-600">Enrolled</th>
                                        <th className="p-4 font-semibold text-gray-600">Last Active</th>
                                        <th className="p-4 font-semibold text-gray-600 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {activityData.map((row) => (
                                        <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="p-4 font-medium text-gray-900">{row.name}</td>
                                            <td className="p-4 text-gray-500">{row.email}</td>
                                            <td className="p-4">
                                                <span className={`px-2 py-1 rounded-md text-xs font-semibold ${row.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                                    {row.role}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(row.status)}`}>
                                                    {row.status}
                                                </span>
                                            </td>
                                            <td className="p-4 text-gray-600">{row.enrolled} Courses</td>
                                            <td className="p-4 text-sm text-gray-500">
                                                {row.last_active ? new Date(row.last_active).toLocaleDateString() : 'Never'}
                                            </td>
                                            <td className="p-4 text-right flex gap-2 justify-end">
                                                <button
                                                    onClick={() => handleEditUser(row)}
                                                    className="flex items-center gap-1 text-indigo-600 hover:text-indigo-900 text-sm font-medium bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded transition-colors"
                                                >
                                                    <Edit size={14} /> Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteUser(row.id)}
                                                    className="flex items-center gap-1 text-red-600 hover:text-red-900 text-sm font-medium bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded transition-colors"
                                                >
                                                    <Trash2 size={14} /> Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* REPORTS TAB */}
                    {activeTab === 'reports' && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="p-4 font-semibold text-gray-600">Learner</th>
                                        <th className="p-4 font-semibold text-gray-600">Course</th>
                                        <th className="p-4 font-semibold text-gray-600">Progress</th>
                                        <th className="p-4 font-semibold text-gray-600">Completed</th>
                                        <th className="p-4 font-semibold text-gray-600">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {progressData.map((row, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                            <td className="p-4 font-medium text-gray-900">
                                                <div>{row.user}</div>
                                                <div className="text-xs text-gray-500">{row.email}</div>
                                            </td>
                                            <td className="p-4 text-gray-700">{row.course}</td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-24 bg-gray-200 rounded-full h-2">
                                                        <div
                                                            className={`h-2 rounded-full ${row.progress >= 100 ? 'bg-green-500' : 'bg-blue-500'}`}
                                                            style={{ width: `${row.progress}%` }}
                                                        ></div>
                                                    </div>
                                                    <span className="text-sm font-medium text-gray-700">{row.progress}%</span>
                                                </div>
                                            </td>
                                            <td className="p-4 text-sm text-gray-600">{row.completed} / {row.enrolled} Videos</td>
                                            <td className="p-4">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(row.status)}`}>
                                                    {row.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}

            {/* Modal */}
            <UserEditModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                user={selectedUser}
                onSave={handleSaveUser}
            />
        </div>
    );
};

export default AdminDashboard;
