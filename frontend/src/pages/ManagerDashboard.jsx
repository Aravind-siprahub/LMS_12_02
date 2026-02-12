import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { BarChart3, Users, BookOpen, TrendingUp } from 'lucide-react';

const ManagerDashboard = () => {
    const { user } = useContext(AuthContext);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Manager Dashboard</h1>
                <p className="text-gray-500 mt-1">Welcome back, {user?.username || 'Manager'}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-emerald-100 rounded-lg">
                            <Users size={24} className="text-emerald-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Total Learners</p>
                            <p className="text-2xl font-bold text-gray-900">—</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-100 rounded-lg">
                            <BookOpen size={24} className="text-blue-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Active Courses</p>
                            <p className="text-2xl font-bold text-gray-900">—</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-100 rounded-lg">
                            <BarChart3 size={24} className="text-purple-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Completion Rate</p>
                            <p className="text-2xl font-bold text-gray-900">—</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-amber-100 rounded-lg">
                            <TrendingUp size={24} className="text-amber-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Avg Progress</p>
                            <p className="text-2xl font-bold text-gray-900">—</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Manager Overview</h2>
                <p className="text-gray-500">Detailed manager analytics and learner management tools will appear here.</p>
            </div>
        </div>
    );
};

export default ManagerDashboard;
