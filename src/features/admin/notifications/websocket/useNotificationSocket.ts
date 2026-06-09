/**
 * WebSocket STOMP hook for realtime notifications
 * Library: @stomp/stompjs
 * Connects to BE /ws, subscribes to /topic/alerts/{orgId}
 */
import { useEffect, useRef, useCallback } from 'react';
import { Client } from '@stomp/stompjs';
import { useAuthStore } from '../../../../shared/stores/authStore';
import type { WsAlertMessage } from '../types';

// Relative /ws routed through nginx proxy — works in all environments without extra env var
const _proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
const WS_BASE_URL = (import.meta.env['VITE_WS_BASE_URL'] as string | undefined)
  ?? `${_proto}://${window.location.host}/ws`;

interface UseNotificationSocketOptions {
  onMessage: (msg: WsAlertMessage) => void;
  enabled?: boolean;
}

export function useNotificationSocket({ onMessage, enabled = true }: UseNotificationSocketOptions) {
  const { accessToken, user } = useAuthStore();
  const clientRef = useRef<Client | null>(null);
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  const disconnect = useCallback(() => {
    if (clientRef.current?.active) {
      clientRef.current.deactivate();
    }
  }, []);

  useEffect(() => {
    if (!enabled || !accessToken || !user?.orgId) return;

    const client = new Client({
      brokerURL: WS_BASE_URL,
      connectHeaders: { Authorization: `Bearer ${accessToken}` },
      reconnectDelay: 5000,
      onConnect: () => {
        client.subscribe(`/topic/alerts/${user.orgId}`, (frame) => {
          try {
            const msg = JSON.parse(frame.body) as WsAlertMessage;
            onMessageRef.current(msg);
          } catch {
            // malformed message — ignore
          }
        });
      },
    });

    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate();
    };
  }, [enabled, accessToken, user?.orgId]);

  return { disconnect };
}
