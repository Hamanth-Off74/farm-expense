import { useState, useEffect } from 'react';
import api from '../api';
import { Plus, CheckCircle, Circle, Trash2, Calendar, AlertCircle, Bell, X } from 'lucide-react';

export default function Tasks() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [filter, setFilter] = useState('all'); // all, pending, completed

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        priority: 'medium',
        dueDate: new Date().toISOString().split('T')[0],
        dueTime: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) // E.g. "12:30"
    });

    useEffect(() => {
        fetchTasks();
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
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
            const combinedDateTime = new Date(`${formData.dueDate}T${formData.dueTime || '12:00'}:00`);
            const payload = {
                ...formData,
                dueDate: combinedDateTime
            };
            const res = await api.post('/tasks', payload);
            if (res.data.success) {
                const newTask = res.data.data;
                setTasks([newTask, ...tasks]);
                setShowModal(false);
                setFormData({ 
                    title: '', 
                    description: '', 
                    priority: 'medium', 
                    dueDate: new Date().toISOString().split('T')[0],
                    dueTime: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
                });
                
                if ('Notification' in window && Notification.permission === 'granted') {
                    new Notification('🌾 Farm Task Scheduled!', {
                        body: `"${newTask.title}" is set for ${new Date(newTask.dueDate).toLocaleString()}`,
                        tag: newTask._id
                    });
                }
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

    const getTaskAlerts = () => {
        const today = new Date();
        today.setHours(0,0,0,0);
        
        const overdue = [];
        const dueToday = [];
        
        tasks.forEach(task => {
            if (task.status === 'pending') {
                const dueDate = new Date(task.dueDate);
                dueDate.setHours(0,0,0,0);
                
                if (dueDate < today) {
                    overdue.push(task);
                } else if (dueDate.getTime() === today.getTime()) {
                    dueToday.push(task);
                }
            }
        });
        
        return { overdue, dueToday };
    };

    const alerts = getTaskAlerts();

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return 'badge-red';
            case 'medium': return 'badge-yellow';
            case 'low': return 'badge-blue';
            default: return 'badge-gray';
        }
    };

    const [permissionStatus, setPermissionStatus] = useState('default');

    useEffect(() => {
        if ('Notification' in window) {
            setPermissionStatus(Notification.permission);
        }
    }, []);

    const requestNotificationPermission = async () => {
        if ('Notification' in window) {
            const status = await Notification.requestPermission();
            setPermissionStatus(status);
            if (status === 'granted') {
                window.location.reload();
            }
        }
    };

    return (
        <div className="space-y-6">
            {/* Notification Permission Banner */}
            {permissionStatus !== 'granted' && (
                <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-emerald-100/50 rounded-lg text-emerald-700">
                            <Bell size={18} />
                        </div>
                        <div>
                            <p className="font-semibold text-gray-900 text-sm">Enable Desktop Alerts</p>
                            <p className="text-xs text-gray-500 mt-0.5">Get live reminders for scheduled farm tasks.</p>
                        </div>
                    </div>
                    <button
                        onClick={requestNotificationPermission}
                        className="btn-primary py-1.5 px-4 text-xs font-bold"
                    >
                        Allow Alerts
                    </button>
                </div>
            )}

            {/* Clean Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-100">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Farm Tasks</h1>
                    <p className="text-sm text-gray-500 mt-1">Plan and manage your daily farming activities</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="btn-primary"
                >
                    <Plus size={16} /> Create Task
                </button>
            </div>

            {/* Overdue and Due Today Notification Banners */}
            <div className="space-y-3">
                {alerts.overdue.length > 0 && (
                    <div className="bg-red-50 border border-red-100 text-red-800 p-3.5 rounded-xl flex items-start gap-3 shadow-sm">
                        <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={18} />
                        <div>
                            <p className="text-xs font-bold text-red-950 uppercase tracking-wider">Overdue Tasks Need Action</p>
                            <p className="text-xs text-red-700 mt-1 font-medium leading-relaxed">
                                {alerts.overdue.map(t => `"${t.title}"`).join(', ')}
                            </p>
                        </div>
                    </div>
                )}

                {alerts.dueToday.length > 0 && (
                    <div className="bg-amber-50 border border-amber-100 text-amber-800 p-3.5 rounded-xl flex items-start gap-3 shadow-sm">
                        <Calendar className="text-amber-500 shrink-0 mt-0.5" size={18} />
                        <div>
                            <p className="text-xs font-bold text-amber-950 uppercase tracking-wider">Due Today</p>
                            <p className="text-xs text-amber-700 mt-1 font-medium leading-relaxed">
                                {alerts.dueToday.map(t => `"${t.title}"`).join(', ')}
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Filters Bar */}
            <div className="flex bg-white p-1 rounded-xl shadow-sm border border-gray-100 inline-flex">
                {['all', 'pending', 'completed'].map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filter === f ? 'bg-emerald-50 text-emerald-700' : 'text-gray-400 hover:text-gray-600'
                            }`}
                    >
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="flex justify-center p-20">
                    <div className="w-8 h-8 border-2 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-3">
                    {filteredTasks.length === 0 ? (
                        <div className="bg-white p-12 rounded-xl border border-gray-100 text-center">
                            <CheckCircle className="mx-auto h-10 w-10 text-gray-200 mb-3" />
                            <p className="text-xs text-gray-400 font-semibold">No tasks found for this view.</p>
                        </div>
                    ) : (
                        filteredTasks.map((task) => (
                            <div
                                key={task._id}
                                className={`card p-4 bg-white flex items-start gap-3.5 ${task.status === 'completed' ? 'opacity-60' : ''}`}
                            >
                                <button onClick={() => toggleStatus(task)} className="mt-0.5 shrink-0 text-gray-300 hover:text-emerald-600 transition-colors">
                                    {task.status === 'completed' ? (
                                        <CheckCircle className="text-emerald-600 h-5 w-5" />
                                    ) : (
                                        <Circle className="h-5 w-5" />
                                    )}
                                </button>

                                <div className="flex-1 min-w-0">
                                    <h3 className={`text-sm font-semibold ${task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                                        {task.title}
                                    </h3>
                                    {task.description && (
                                        <p className={`text-xs ${task.status === 'completed' ? 'text-gray-400' : 'text-gray-500'} mt-1 leading-relaxed`}>
                                            {task.description}
                                        </p>
                                    )}
                                    <div className="flex items-center gap-3 mt-3.5">
                                        <span className={`badge ${getPriorityColor(task.priority)} text-[10px] uppercase font-bold px-2 py-0.5 rounded`}>
                                            {task.priority}
                                        </span>
                                        {task.dueDate && (
                                            <div className="flex items-center gap-1.5 text-gray-400 text-2xs font-bold uppercase tracking-wider">
                                                <Calendar size={11} />
                                                {new Date(task.dueDate).toLocaleDateString()} at {new Date(task.dueDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <button
                                    onClick={() => deleteTask(task._id)}
                                    className="p-1 text-gray-300 hover:text-red-500 hover:bg-gray-50 rounded transition-colors"
                                >
                                    <Trash2 size={15} />
                                </button>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* Add Task Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-modal w-full max-w-md p-6 border border-gray-100">
                        <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-5">
                            <h2 className="text-base font-bold text-gray-900">New Task</h2>
                            <button onClick={() => setShowModal(false)} className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                                <X size={16} />
                            </button>
                        </div>
                        <form onSubmit={addTask} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Activity Name</label>
                                <input
                                    type="text" required placeholder="e.g. Irrigation for Wheat"
                                    className="form-input"
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Details</label>
                                <textarea
                                    placeholder="Additional notes..."
                                    className="form-input resize-none h-20"
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Priority</label>
                                    <select
                                        className="form-input"
                                        value={formData.priority}
                                        onChange={e => setFormData({ ...formData, priority: e.target.value })}
                                    >
                                        <option value="low">Low</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Due Date</label>
                                    <input
                                        type="date"
                                        className="form-input"
                                        value={formData.dueDate}
                                        onChange={e => setFormData({ ...formData, dueDate: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Due Time</label>
                                    <input
                                        type="time"
                                        className="form-input"
                                        value={formData.dueTime}
                                        onChange={e => setFormData({ ...formData, dueTime: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 pt-3">
                                <button
                                    type="button" onClick={() => setShowModal(false)}
                                    className="btn-secondary flex-1 justify-center"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn-primary flex-1 justify-center"
                                >
                                    Create Task
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
