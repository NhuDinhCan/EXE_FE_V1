import api from "./api";

// Lưu ý: gửi id số, không gửi cả object
export const chatApi = {
  // 1️⃣ Lấy danh sách user/mentor khác
  getUsers: () => api.get("/users?excludeSelf=true"),

  // 2️⃣ Lấy hoặc tạo conversation
  getOrCreateConversation: ({ userId, mentorId }) =>
    api.post(`/chat/conversation`, { userId, mentorId }),

  // 3️⃣ Lấy lịch sử tin nhắn
  getHistory: (conversationId, page = 0) =>
    api.get(`/chat/history/${conversationId}?page=${page}&size=20`),
};