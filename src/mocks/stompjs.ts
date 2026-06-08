/**
 * Mock @stomp/stompjs for test environment.
 * Prevents WebSocket connections that crash JSDOM test workers.
 */
export class Client {
  active = false

  constructor(_config?: Record<string, unknown>) {
    // no-op
  }

  activate() {
    // no-op — don't open WebSocket in tests
  }

  deactivate() {
    this.active = false
  }

  subscribe(_destination: string, _callback: unknown) {
    return { id: 'mock-sub', unsubscribe: () => undefined }
  }
}
