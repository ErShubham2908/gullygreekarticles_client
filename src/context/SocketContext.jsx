'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    let socketUrl =
      process.env.NEXT_PUBLIC_SOCKET_URL?.replace(/\/$/, '') || 'http://localhost:5000';
    if (typeof window !== 'undefined') {
      const host = window.location.hostname;
      if (
        host &&
        host !== 'localhost' &&
        host !== '127.0.0.1' &&
        (socketUrl.includes('localhost') || socketUrl.includes('127.0.0.1'))
      ) {
        socketUrl = `http://${host}:5000`;
      }
    }

    const instance = io(socketUrl, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 5000,
    });

    instance.on('connect', () => setConnected(true));
    instance.on('disconnect', () => setConnected(false));

    setSocket(instance);

    return () => {
      instance.disconnect();
    };
  }, []);

  useEffect(() => {
    if (socket && connected && user?._id) {
      socket.emit('user:register', { userId: user._id });
    }
  }, [socket, connected, user?._id]);

  // Global real-time toast alerts for notifications & newly published stories
  useEffect(() => {
    if (!socket) return undefined;
    const onNotification = ({ notification }) => {
      if (!notification?.message) return;
      toast.info(notification.message, {
        title: 'Notification',
        link: notification.link || null,
      });
    };
    const onArticlePublished = ({ article }) => {
      if (!article?.title) return;
      toast.success(`"${article.title}" just went live!`, {
        title: 'New Story',
        link: article.slug ? `/articles/${article.slug}` : '/',
        duration: 5000,
      });
    };
    socket.on('notification:new', onNotification);
    socket.on('article:published', onArticlePublished);
    return () => {
      socket.off('notification:new', onNotification);
      socket.off('article:published', onArticlePublished);
    };
  }, [socket, toast]);

  return (
    <SocketContext.Provider value={{ socket, connected }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext) || { socket: null, connected: false };
}
