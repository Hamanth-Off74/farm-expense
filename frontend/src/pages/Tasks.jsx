import { useState, useEffect } from 'react';
import api from '../api';
import { Plus, CheckCircle, Circle, Trash2, Calendar, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Tasks() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [filter, setFilter] = useState('all'); // all, pending, completed

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        priority: 'medium',
        dueDate: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        setLoading(true);
        try {
            const res = await api.get('/tasks');
            if (res.data.success) {
                setTasks(res.data.data);
            }
        } catch (err) {
            console.error('Error fetching tasks:', err);
        } finally {
            setLoading(false);
        }
    };

    const addTask = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/tasks', formData);
            if (res.data.success) {
                setTasks([res.data.data, ...tasks]);
                setShowModal(false);
                setFormData({ title: '', description: '', priority: 'medium', dueDate: new Date().toISOString().split('T')[0] });
            }
        } catch (err) {
            console.error('Error adding task:', err);
        }
    };

    const toggleStatus = async (task) => {
        try {
            const newStatus = task.status === 'pending' ? 'completed' : 'pending';
            const res = await api.put(`/tasks/${task._id}`, { status: newStatus });
            if (res.data.success) {
                setTasks(tasks.map(t => t._id === task._id ? res.data.data : t));
            }
        } catch (err) {
            console.error('Error updating task:', err);
        }
    };

    const deleteTask = async (id) => {
        if (!window.confirm('Delete this task?')) return;
        try {
            await api.delete(`/tasks/${id}`);
            setTasks(tasks.filter(t => t._id !== id));
        } catch (err) {
            console.error('Error deleting task:', err);
        }
    };

    const filteredTasks = tasks.filter(task => {
        if (filter === 'pending') return task.status === 'pending';
        if (filter === 'completed') return task.status === 'completed';
        return true;
    });

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return 'text-red-600 bg-red-50';
            case 'medium': return 'text-amber-600 bg-amber-50';
            case 'low': return 'text-blue-600 bg-blue-50';
            default: return 'text-gray-600 bg-gray-50';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Farm Tasks</h1>
                    <p className="text-gray-500">Plan and manage your daily farming activities</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-prime text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-prime/20 flex items-center gap-2 hover:scale-105 transition-transform"
                >
                    <Plus size={20} /> Create Task
                </button>
            </div>

            <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-gray-100 inline-flex">
                {['all', 'pending', 'completed'].map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${filter === f ? 'bg-prime text-white' : 'text-gray-400 hover:text-gray-600'
                            }`}
                    >
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="flex justify-center p-20">
                    <div className="w-10 h-10 border-4 border-prime border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    <AnimatePresence>
                        {filteredTasks.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                className="bg-white p-20 rounded-3xl border border-dashed border-gray-200 text-center"
                            >
                                <CheckCircle className="mx-auto h-12 w-12 text-gray-200 mb-4" />
                                <p className="text-gray-400">No tasks found for this view.</p>
                            </motion.div>
                        ) : (
                            filteredTasks.map((task) => (
                                <motion.div
                                    key={task._id}
                                    layout
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className={`bg-white p-5 rounded-2xl shadow-sm border ${task.status === 'completed' ? 'border-gray-100 opacity-60' : 'border-gray-100'} flex items-start gap-4 hover:shadow-md transition-shadow`}
                                >
                                    <button onClick={() => toggleStatus(task)} className="mt-1">
                                        {task.status === 'completed' ? (
                                            <CheckCircle className="text-prime h-6 w-6" />
                                        ) : (
                                            <Circle className="text-gray-300 h-6 w-6" />
                                        )}
                                    </button>

                                    <div className="flex-1">
                                        <h3 className={`text-lg font-bold ${task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                                            {task.title}
                                        </h3>
                                        <p className={`text-sm ${task.status === 'completed' ? 'text-gray-400' : 'text-gray-500'} mt-1`}>
                                            {task.description}
                                        </p>
                                        <div className="flex items-center gap-4 mt-3">
                                            <div className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md ${getPriorityColor(task.priority)}`}>
                                                {task.priority} Priority
                                            </div>
                                            {task.dueDate && (
                                                <div className="flex items-center gap-1 text-gray-400 text-xs">
                                                    <Calendar size={12} />
                                                    {new Date(task.dueDate).toLocaleDateString()}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => deleteTask(task._id)}
                                        className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </motion.div>
                            ))
                        )}
                    </AnimatePresence>
                </div>
            )}

            {/* Add Task Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                        className="bg-white rounded-3xl shadow-xl w-full max-w-md p-8"
                    >
                        <h2 className="text-2xl font-bold mb-6 text-gray-800">New Task</h2>
                        <form onSubmit={addTask} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Activity Name</label>
                                <input
                                    type="text" required placeholder="e.g. Irrigation for Wheat"
                                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-prime outline-none"
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Details</label>
                                <textarea
                                    placeholder="Additional notes..."
                                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-prime outline-none resize-none h-24"
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Priority</label>
                                    <select
                                        className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-prime outline-none font-bold text-gray-600"
                                        value={formData.priority}
                                        onChange={e => setFormData({ ...formData, priority: e.target.value })}
                                    >
                                        <option value="low">Low</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Due Date</label>
                                    <input
                                        type="date"
                                        className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-prime outline-none font-bold text-gray-600"
                                        value={formData.dueDate}
                                        onChange={e => setFormData({ ...formData, dueDate: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button" onClick={() => setShowModal(false)}
                                    className="flex-1 py-3 bg-gray-100 text-gray-500 rounded-2xl font-bold hover:bg-gray-200"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-3 bg-prime text-white rounded-2xl font-bold shadow-lg shadow-prime/20"
                                >
                                    Create
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
