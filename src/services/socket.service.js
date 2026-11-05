import io from "socket.io-client";

const SOCKET_SERVER_URL = "https://sbg.ingenioushitech.com/";
const CHANNEL_NAME = "sbg_shift_handover_channel";

class SocketService {
  constructor() {
    this.socket = null;
    this.requestCallbacks = new Set();
    this.responseCallbacks = new Set();

    // Cross-tab BroadcastChannel fallback
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      try {
        this.channel = new BroadcastChannel(CHANNEL_NAME);
        this.channel.onmessage = (event) => {
          this._handleLocalMessage(event.data);
        };
      } catch (e) {
        console.warn("BroadcastChannel initialization failed:", e);
      }
    }

    // Storage event listener as secondary cross-tab fallback
    if (typeof window !== "undefined") {
      window.addEventListener("storage", (event) => {
        if (event.key === "sbg_handover_event" && event.newValue) {
          try {
            const data = JSON.parse(event.newValue);
            this._handleLocalMessage(data);
          } catch (e) { }
        }
      });
    }
  }

  _handleLocalMessage(data) {
    if (!data || !data.event) return;

    const payload = this._extractPayload(data.payload);

    if (
      data.event === "receive-shift-handover-request" ||
      data.event === "request-shift-handover"
    ) {
      this.requestCallbacks.forEach((cb) => cb(payload));
    } else if (
      data.event === "receive-shift-handover-response" ||
      data.event === "respond-shift-handover"
    ) {
      this.responseCallbacks.forEach((cb) => cb(payload));
    }
  }

  _broadcastLocally(event, payload) {
    const msg = { event, payload, timestamp: Date.now(), rand: Math.random() };
    if (this.channel) {
      try {
        this.channel.postMessage(msg);
      } catch (e) { }
    }
    try {
      localStorage.setItem("sbg_handover_event", JSON.stringify(msg));
    } catch (e) { }
  }

  _extractPayload(data) {
    if (!data) return data;
    if (data.data && typeof data.data === "object" && (data.data.incomingOfficerId || data.data.outgoingOfficerId)) {
      return data.data;
    }
    return data;
  }

  connect(officerId) {
    let currentOfficerId = officerId;
    if (!currentOfficerId) {
      try {
        const raw = localStorage.getItem("userId");
        currentOfficerId = raw ? JSON.parse(raw) : raw;
      } catch (e) {
        currentOfficerId = localStorage.getItem("userId");
      }
    }

    const joinOfficerRoom = () => {
      if (!currentOfficerId || !this.socket) return;
      const strId = String(currentOfficerId).trim();
      this.socket.emit("officer-join", strId);
    };

    if (!this.socket) {
      this.socket = io(SOCKET_SERVER_URL, {
        transports: ["websocket", "polling"],
        reconnection: true,
      });

      this.socket.on("connect", () => {
        joinOfficerRoom();
        this._bindListeners();
      });
    } else if (!this.socket.connected) {
      this.socket.connect();
      joinOfficerRoom();
    } else {
      joinOfficerRoom();
    }

    this._bindListeners();
    return this.socket;
  }

  _bindListeners() {
    if (!this.socket) return;

    this.socket.off("receive-shift-handover-request");
    this.socket.off("receive-shift-handover-response");
    this.socket.off("shift-handover-error");

    this.socket.on("receive-shift-handover-request", (raw) => {
      const data = this._extractPayload(raw);
      this.requestCallbacks.forEach((cb) => cb(data));
    });

    this.socket.on("receive-shift-handover-response", (raw) => {
      const data = this._extractPayload(raw);
      this.responseCallbacks.forEach((cb) => cb(data));
    });

    this.socket.on("shift-handover-error", (errData) => {
      console.error("❌ BACKEND SHIFT HANDOVER ERROR:", errData);
    });

    if (this.socket.onAny) {
      this.socket.offAny();
      this.socket.onAny((eventName, ...args) => {
      });
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  requestShiftHandover(payload) {
    this.connect();
    if (this.socket) {
      this.socket.emit("request-shift-handover", payload);
    }
    this._broadcastLocally("request-shift-handover", payload);
  }

  onShiftHandoverRequest(callback) {
    this.requestCallbacks.add(callback);
    this.connect();
  }

  respondShiftHandover(payload) {
    this.connect();
    if (this.socket) {
      this.socket.emit("respond-shift-handover", payload);
    }
    this._broadcastLocally("respond-shift-handover", payload);
  }

  onShiftHandoverResponse(callback) {
    this.responseCallbacks.add(callback);
    this.connect();
  }

  offShiftHandoverRequest(callback) {
    if (callback) {
      this.requestCallbacks.delete(callback);
    } else {
      this.requestCallbacks.clear();
    }
  }

  offShiftHandoverResponse(callback) {
    if (callback) {
      this.responseCallbacks.delete(callback);
    } else {
      this.responseCallbacks.clear();
    }
  }
}

const socketServiceInstance = new SocketService();
export default socketServiceInstance;
