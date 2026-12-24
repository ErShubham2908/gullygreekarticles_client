'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell } from '@fortawesome/free-regular-svg-icons';
import { apiRequest } from '@/lib/api';
import { useSocket } from '@/context/SocketContext';
import { formatDate } from '@/lib/format';

export default function NotificationBell() {
  const { socket } = useSocket();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let active = true;
    apiRequest('/api/users/me/notifications')
      .then((data) => {
        if (!active) return;
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!socket) return undefined;
    const onNew = ({ notification }) => {
      setNotifications((prev) => [notification, ...prev].slice(0, 20));
      setUnreadCount((c) => c + 1);
    };
    socket.on('notification:new', onNew);
    return () => socket.off('notification:new', onNew);
  }, [socket]);

  const handleToggle = async () => {
    const next = !open;
    setOpen(next);
    if (next && unreadCount > 0) {
      try {
        await apiRequest('/api/users/me/notifications/read', { method: 'POST' });
        setUnreadCount(0);
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      } catch {
        // ignore
      }
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleToggle}
        className="relative flex h-9 w-9 items-center justify-center rounded-full text-ink-muted transition hover:bg-neutral-100 hover:text-ink dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
        aria-label="Notifications"
      >
        <FontAwesomeIcon icon={faBell} className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-[16px] animate-bounce items-center justify-center rounded-full bg-editorial-accent px-1 text-[10px] font-semibold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 animate-slide-down overflow-hidden rounded-2xl border border-editorial-border bg-white shadow-editorial dark:border-neutral-700 dark:bg-[#151921] dark:shadow-editorial-dark">
          <div className="flex items-center justify-between border-b border-editorial-border px-4 py-3 dark:border-neutral-800">
            <span className="text-sm font-semibold text-ink dark:text-white">Notifications</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-xs text-ink-muted hover:text-ink dark:text-neutral-400 dark:hover:text-white"
            >
              Close
            </button>
          </div>
          <div className="max-h-80 divide-y divide-neutral-100 overflow-y-auto dark:divide-neutral-800">
            {notifications.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-ink-muted dark:text-neutral-400">
                You are all caught up.
              </p>
            ) : (
              notifications.map((n) => (
                <Link
                  key={n._id}
                  href={n.link || '/'}
                  onClick={() => setOpen(false)}
                  className={`block px-4 py-3 transition hover:bg-neutral-50 dark:hover:bg-neutral-800/70 ${
                    n.isRead ? '' : 'bg-emerald-50/40 dark:bg-emerald-950/30'
                  }`}
                >
                  <p className="text-sm text-ink dark:text-neutral-100">{n.message}</p>
                  <p className="mt-1 text-xs text-ink-muted dark:text-neutral-400">
                    {formatDate(n.createdAt)}
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
