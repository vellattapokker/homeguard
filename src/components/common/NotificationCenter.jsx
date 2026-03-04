import { useState, useEffect, useRef } from 'react';
import { Bell, X, Check, Trash2, Calendar, MessageSquare, Briefcase, Info } from 'lucide-react';
import { notifications as notificationApi } from '../../lib/api';

export default function NotificationCenter() {
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const dropdownRef = useRef(null);

    useEffect(() => {
        fetchNotifications();
        // Poll for notifications every 30 seconds
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchNotifications = async () => {
        try {
            const res = await notificationApi.getAll();
            setNotifications(res.data);
            setUnreadCount(res.data.filter(n => !n.is_read).length);
        } catch (err) {
            console.error("Failed to fetch notifications:", err);
        }
    };

    const markAsRead = async (id) => {
        try {
            await notificationApi.markAsRead(id);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (err) {
            console.error("Failed to mark notification as read:", err);
        }
    };

    const deleteNotification = async (e, id) => {
        e.stopPropagation();
        try {
            await notificationApi.delete(id);
            const deleted = notifications.find(n => n.id === id);
            setNotifications(prev => prev.filter(n => n.id !== id));
            if (deleted && !deleted.is_read) {
                setUnreadCount(prev => Math.max(0, prev - 1));
            }
        } catch (err) {
            console.error("Failed to delete notification:", err);
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'assignment': return <Briefcase className="w-5 h-5 text-brand-blue" />;
            case 'chat': return <MessageSquare className="w-5 h-5 text-brand-purple" />;
            case 'system': return <Info className="w-5 h-5 text-emerald-400" />;
            default: return <Bell className="w-5 h-5 text-slate-400" />;
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all group"
            >
                <Bell className={`w-5 h-5 ${unreadCount > 0 ? 'text-brand-blue animate-pulse' : 'text-slate-400 group-hover:text-white'}`} />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-brand-blue text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-[#0A0D14] animate-in zoom-in">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl z-[100] overflow-hidden animate-in fade-in slide-in-from-top-2">
                    <div className="p-4 border-b border-white/5 flex items-center justify-between">
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider">Notifications</h3>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-blue/10 text-brand-blue border border-brand-blue/20 uppercase tracking-widest leading-normal">
                            {unreadCount} New
                        </span>
                    </div>

                    <div className="max-h-[70vh] overflow-y-auto custom-scrollbar">
                        {notifications.length === 0 ? (
                            <div className="p-10 text-center">
                                <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <Bell className="w-6 h-6 text-slate-600" />
                                </div>
                                <p className="text-sm text-slate-500 font-medium">No notifications yet</p>
                            </div>
                        ) : (
                            notifications.map((n) => (
                                <div
                                    key={n.id}
                                    onClick={() => !n.is_read && markAsRead(n.id)}
                                    className={`p-4 border-b border-white/5 last:border-0 hover:bg-white/[0.03] transition-colors cursor-pointer relative group ${!n.is_read ? 'bg-brand-blue/5' : ''}`}
                                >
                                    {!n.is_read && (
                                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-brand-blue" />
                                    )}

                                    <div className="flex gap-4">
                                        <div className="flex-shrink-0 mt-1">
                                            <div className={`p-2 rounded-xl border ${!n.is_read ? 'bg-white/5 border-white/10' : 'bg-transparent border-transparent'}`}>
                                                {getIcon(n.type)}
                                            </div>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-2 mb-1">
                                                <h4 className={`text-sm font-bold truncate ${!n.is_read ? 'text-white' : 'text-slate-300'}`}>
                                                    {n.title}
                                                </h4>
                                                <button
                                                    onClick={(e) => deleteNotification(e, n.id)}
                                                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-rose-400 transition-all"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                            <p className="text-xs text-slate-400 leading-relaxed mb-2 line-clamp-2">
                                                {n.message}
                                            </p>
                                            <div className="flex items-center justify-between">
                                                <span className="text-[10px] font-medium text-slate-500 flex items-center gap-1">
                                                    <Calendar className="w-3 h-3" />
                                                    {new Date(n.created_at).toLocaleDateString()}
                                                </span>
                                                {!n.is_read && (
                                                    <span className="text-[10px] font-bold text-brand-blue flex items-center gap-1">
                                                        <Check className="w-3 h-3" /> Mark Read
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {notifications.length > 0 && (
                        <div className="p-3 bg-white/[0.02] border-t border-white/5 text-center">
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                                Showing latest 50 alerts
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
