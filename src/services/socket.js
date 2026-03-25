import SockJS from 'sockjs-client';
import { Stomp } from '@stomp/stompjs';

let stompClient = null;

export const connectWebSocket = (token, conversationId, onMessageReceived) => {
    const socket = new SockJS('http://localhost:8080/ws');
    stompClient = Stomp.over(socket);

    stompClient.connect(
        { Authorization: `Bearer ${token}` }, 
        (frame) => {
            console.log("✅ Connected to WebSocket");

            if (conversationId) {
                stompClient.subscribe(`/topic/messages/${conversationId}`, (message) => {
                    const receivedMsg = JSON.parse(message.body);
                    onMessageReceived(receivedMsg);
                });
                console.log(`📡 Subscribed to room: ${conversationId}`);
            }
        }, 
        (error) => {
            console.error("❌ STOMP Error: ", error);
        }
    );
};

export const sendMessage = (payload) => {
    if (stompClient && stompClient.connected) {
        // ĐÃ SỬA: Khớp với @MessageMapping("/chat.send") của Backend
        stompClient.send("/app/chat.send", {}, JSON.stringify(payload));
    } else {
        console.error("❌ Cannot send message: WebSocket not connected");
    }
};

export const disconnectWebSocket = () => {
    if (stompClient) {
        stompClient.disconnect();
        console.log("🔌 Disconnected WebSocket");
    }
};

// import SockJS from "sockjs-client";
// import { Client } from "@stomp/stompjs";

// let stompClient = null;

// export const connectWebSocket = (token, conversationId, onMessage) => {
//     if (stompClient && stompClient.active) {
//         stompClient.deactivate();
//     }

//     stompClient = new Client({
//         webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
//         connectHeaders: {
//             Authorization: `Bearer ${token}`,
//         },
//         reconnectDelay: 3000,
//         debug: (str) => console.log(str),

//         onConnect: () => {
//             console.log("✅ Connected WebSocket");

//             setTimeout(() => {
//                 stompClient.subscribe(`/topic/messages/${conversationId}`, (msg) => {
//                     const body = JSON.parse(msg.body);
//                     console.log("📥 Received message from server on topic /topic/messages/" + conversationId, body);
//                     onMessage(body);
//                 });

//                 stompClient.subscribe("/topic/online", () => {
//                     console.log("🌐 Nhận cập nhật online từ server"); // 🔥 thêm log
//                     if (window.onOnlineUpdate) {
//                         window.onOnlineUpdate();
//                     }
//                 });
//             }, 200);
//         },

//         onStompError: (frame) => {
//             console.error("❌ STOMP error:", frame);
//         },

//         onDisconnect: () => {
//             console.log("🔴 Disconnected");
//         },
//     });

//     stompClient.activate();
//     window.stompClient = stompClient;
// };

// // 🔥 THÊM ĐOẠN NÀY
// export const sendMessage = (msg) => {
//     if (stompClient && stompClient.connected) {
//         console.log("📤 Gửi message:", msg); // 🔥 thêm log
//         stompClient.publish({
//             destination: "/app/chat.send",
//             body: JSON.stringify(msg),
//         });
//     } else {
//         console.warn("⚠️ Chưa kết nối WebSocket, không thể gửi message:", msg);
//     }
// }

// export const disconnectWebSocket = () => {
//     if (stompClient) {
//         stompClient.deactivate();
//         stompClient = null;
//         console.log("🔌 WebSocket disconnected");
//     }
// };