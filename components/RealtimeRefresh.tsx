'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export default function RealtimeRefresh() {
  const router = useRouter();

  useEffect(() => {
    if (!socket) {
      socket = io({ path: '/socket.io', transports: ['websocket', 'polling'] });
    }

    const handleUpdate = () => {
      router.refresh();
    };

    socket.on('db_update', handleUpdate);
    socket.on('connect_error', (err) => {
      console.warn('socket connect_error', err.message);
    });

    return () => {
      socket?.off('db_update', handleUpdate);
    };
  }, [router]);

  return null;
}
