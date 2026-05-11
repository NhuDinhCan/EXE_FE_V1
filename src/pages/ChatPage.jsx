import { useEffect, useState, useRef } from "react";
import { chatApi } from "../services/chatApi";
import { connectWebSocket, sendMessage, disconnectWebSocket } from "../services/socket";
import "../styles/chat.css";
import { Link, useNavigate } from "react-router-dom";
// URL Avatar mặc định (style tối giản như trong ảnh)
const DEFAULT_AVATAR = "https://api.dicebear.com/7.x/notionists/svg?seed=Felix";

export default function ChatPage({ currentUserId, currentUserEmail }) {
  const [usersList, setUsersList] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [convId, setConvId] = useState(null);
  const scrollRef = useRef();
  const token = localStorage.getItem("accessToken");


  // Giả lập/Fetch danh sách user
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await chatApi.getUsers();
        const others = res.data.content.filter(u => u.id !== currentUserId);
        setUsersList(others);
        if (others.length > 0) setSelectedUser(others[0]);
      } catch (err) {
        console.error(err);
      }
    };
    fetchUsers();
  }, [currentUserId]);

  const navigate = useNavigate();

  const getUserFromToken = () => {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) return null;

      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload; // chứa email, name tuỳ backend
    } catch (e) {
      return null;
    }
  };

  const userFromToken = getUserFromToken();

  const displayName =
    userFromToken?.first_name ||
    userFromToken?.sub?.split("@")[0] ||
    currentUserEmail?.split("@")[0] ||
    "User";

  const role = userFromToken?.authorities?.[0] || "USER";

  // 3. Hàm xử lý đăng xuất
  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("userEmail");
    // Chuyển hướng về trang chủ
    navigate("/");
    // Reload nhẹ để xóa trạng thái cũ nếu cần
    window.location.reload();
  };

  // Logic Chat & Socket (Giữ nguyên của bạn)
  useEffect(() => {
    if (!selectedUser) return;
    const initChat = async () => {
      try {
        const resConv = await chatApi.getOrCreateConversation({
          userId: currentUserId,
          mentorId: selectedUser.id,
        });
        const id = resConv.data.id;
        setConvId(id);
        const resHistory = await chatApi.getHistory(id);
        setMessages(resHistory.data.messages.reverse());
        connectWebSocket(token, id, (newMsg) => {
          setMessages(prev => [...prev, newMsg]);
        });
      } catch (err) { console.error(err); }
    };
    initChat();
    return () => disconnectWebSocket();
  }, [selectedUser, currentUserId, token]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || !convId || !selectedUser) return;
    const payload = {
      conversationId: Number(convId),
      content: input,
      recipientId: selectedUser.id,
      createdAt: new Date().toISOString(),
      senderEmail: currentUserEmail,
    };
    sendMessage(payload);

    setInput("");
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden font-sans bg-[#f8fafc]">
      {/* --- HEADER --- */}
      <header className="h-16 bg-[#0f2c3f] text-white flex justify-between items-center px-6 shrink-0 z-50 shadow-md">
        {/* Click vào Logo để về Home */}
        <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-all cursor-pointer">
          <div className="bg-[#4fd1c5] p-1.5 rounded-lg">
            <iconify-icon icon="lucide:graduation-cap" className="text-xl"></iconify-icon>
          </div>
          <div>
            <h1 className="font-bold text-base leading-tight">TGrowth Pro</h1>
            <p className="text-[10px] text-gray-300">Kết nối cộng đồng sinh viên giỏi</p>
          </div>
        </Link>

        <div className="flex items-center gap-8">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] uppercase text-gray-400 font-bold">Trạng thái</p>
            <p className="text-xs text-[#4fd1c5] flex items-center justify-end gap-1 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4fd1c5]"></span> Trực tuyến
            </p>
          </div>

          {/* User Profile & Logout Dropdown */}
          <div className="flex items-center gap-3 border-l border-gray-700 pl-8 group relative py-4 cursor-pointer">
            <div className="text-right">
              <p className="text-sm font-medium">{displayName}</p>
              <p className="text-[11px] text-gray-400">
                {userFromToken?.role || "Sinh viên"}
              </p>
            </div>

            <div className="relative">
              <img
                src={DEFAULT_AVATAR}
                className="w-9 h-9 rounded-full bg-white p-0.5 border border-gray-600 group-hover:border-[#4fd1c5] transition-all"
                alt="me"
              />

              {/* Menu Dropdown hiện ra khi hover vào avatar */}
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-2 text-gray-800 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all transform origin-top-right scale-95 group-hover:scale-100 z-[60]">
                <Link to="/" className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-50 transition-colors">
                  <iconify-icon icon="lucide:home" className="text-gray-500"></iconify-icon> Trang chủ
                </Link>
                <Link to="/strategy" className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-50 transition-colors">
                  <iconify-icon icon="lucide:map" className="text-gray-500"></iconify-icon> Lộ trình cá nhân
                </Link>
                <div className="h-px bg-gray-100 my-1 mx-2"></div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors font-bold"
                >
                  <iconify-icon icon="lucide:log-out"></iconify-icon> Đăng xuất
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* --- SIDEBAR (LEFT) --- */}
        <aside className="w-80 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-50">
            <div className="relative">
              <iconify-icon icon="lucide:search" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></iconify-icon>
              <input
                placeholder="Tìm kiếm sinh viên, trường..."
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl text-sm focus:ring-1 focus:ring-teal-500"
              />
            </div>
            <div className="flex gap-2 mt-4">
              <button className="px-4 py-1.5 bg-[#00b5ad] text-white rounded-full text-xs font-bold">Tất cả</button>
              <button className="px-4 py-1.5 bg-gray-100 text-gray-600 rounded-full text-xs font-bold">Đang Online</button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {usersList.map(u => (
              <div
                key={u.id}
                onClick={() => setSelectedUser(u)}
                className={`p-4 flex gap-3 cursor-pointer hover:bg-gray-50 transition-colors ${selectedUser?.id === u.id ? "bg-cyan-50/50" : ""}`}
              >
                <div className="relative">
                  <img src={DEFAULT_AVATAR} className="w-12 h-12 rounded-2xl bg-gray-100" alt="avatar" />
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <h4 className="text-sm font-bold text-gray-800">{u.firstName} {u.lastName}</h4>
                    <span className="text-[10px] text-gray-400 uppercase font-medium">Vừa xong</span>
                  </div>
                  <p className="text-[11px] text-[#00b5ad] font-bold truncate">{u.school || "ĐH FPT Hà Nội"}</p>
                  <p className="text-[11px] text-gray-400 truncate italic mt-0.5">Đang nhập...</p>
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* --- MAIN CHAT AREA --- */}
        <main className="flex-1 flex flex-col bg-white">
          <header className="h-16 px-6 border-b border-gray-100 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-3">
              <img src={DEFAULT_AVATAR} className="w-10 h-10 rounded-xl" alt="selected" />
              <div>
                <h3 className="text-sm font-bold text-gray-800 flex items-center gap-1">
                  {selectedUser
                    ? `${selectedUser.firstName} ${selectedUser.lastName}`
                    : displayName}
                  <span className="text-yellow-400 text-xs">★ 4.9</span>
                </h3>
                <p className="text-[11px] text-[#00b5ad] font-semibold">Sinh viên năm 4 | {selectedUser?.school || "ĐH FPT"}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="p-2 text-gray-400 hover:bg-gray-50 rounded-lg border border-gray-100"><iconify-icon icon="lucide:phone"></iconify-icon></button>
              <button className="p-2 text-gray-400 hover:bg-gray-50 rounded-lg border border-gray-100"><iconify-icon icon="lucide:video"></iconify-icon></button>
              <button className="p-2 text-gray-400 hover:bg-gray-50 rounded-lg border border-gray-100"><iconify-icon icon="lucide:more-vertical"></iconify-icon></button>
            </div>
          </header>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white">
            {messages.map((m, i) => {
              // Lấy email trực tiếp từ storage để đảm bảo luôn có dữ liệu mới nhất sau khi login
              const emailInStorage = localStorage.getItem("userEmail");
              const isMe = m.senderEmail === emailInStorage || m.senderEmail === currentUserEmail;

              const messageTime = new Date(m.createdAt).toLocaleTimeString('en-GB', {
                hour: '2-digit',
                minute: '2-digit',
              });
              return (
                <div key={i} className={`flex gap-3 ${isMe ? "flex-row-reverse" : ""}`}>
                  {/* Avatar cho người gửi */}
                  <img
                    src={isMe ? DEFAULT_AVATAR : (selectedUser?.avatar || DEFAULT_AVATAR)}
                    className="w-9 h-9 rounded-xl mt-1 object-cover bg-slate-100"
                    alt="avt"
                  />
                  <div className={`flex flex-col max-w-[70%] ${isMe ? "items-end" : "items-start"}`}>
                    <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${isMe
                      ? "bg-[#0f4c5c] text-white rounded-tr-none"
                      : "bg-white text-slate-700 border border-slate-100 rounded-tl-none"
                      }`}>
                      <p>{m.content}</p>
                    </div>
                    <span className={`text-[10px] mt-1 font-medium text-slate-400`}>
                      {messageTime}
                    </span>
                  </div>
                </div>
              );
            })}
            <div ref={scrollRef}></div>
          </div>

          <form onSubmit={handleSend} className="chat-form-container">
            {/* Nút đính kèm (Link/File) */}
            <button type="button" className="chat-util-btn" title="Đính kèm file">
              <iconify-icon icon="lucide:paperclip" className="text-xl"></iconify-icon>
            </button>

            {/* Nút Gửi ảnh */}
            <button type="button" className="chat-util-btn" title="Gửi ảnh">
              <iconify-icon icon="lucide:image" className="text-xl"></iconify-icon>
            </button>

            {/* Input nhập liệu */}
            <div className="chat-input-wrapper">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="chat-main-input"
                placeholder="Nhập tin nhắn của bạn..."
              />
              <button type="button" className="emoji-btn">
                <iconify-icon icon="lucide:smile" className="text-xl"></iconify-icon>
              </button>
            </div>

            {/* Nút gửi */}
            <button
              type="submit"
              disabled={!input.trim()}
              className={`send-btn ${input.trim() ? "send-btn-active" : "send-btn-disabled"}`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-6 h-6 transition-transform duration-300"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M20.33 3.67a2.46 2.46 0 0 0-2.39-.39L3.45 8.3a2.47 2.47 0 0 0-.21 4.57l4.06 1.58c.31.12.55.36.67.67l1.58 4.06a2.47 2.47 0 0 0 4.57-.21l5.02-14.49a2.47 2.47 0 0 0-.39-2.39Z"
                  fill="currentColor"
                />
                <path
                  d="M8.22 13.89 13.89 8.22"
                  stroke="white"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </form>
        </main>

        {/* --- INFO PANEL (RIGHT) --- */}
        <aside className="w-72 bg-white border-l border-gray-200 p-6 hidden lg:block overflow-y-auto">
          <div className="text-center">
            <img
              src={selectedUser?.avatar || DEFAULT_AVATAR}
              className="w-24 h-24 rounded-[2rem] mx-auto bg-gray-50 border-4 border-white shadow-sm mb-4 object-cover"
              alt="profile"
            />

            {/* Tên */}
            <h4 className="text-lg font-bold text-gray-800 leading-tight">
              {selectedUser
                ? `${selectedUser.firstName || ""} ${selectedUser.lastName || ""}`.trim()
                : displayName}
            </h4>

            {/* Role / Info */}
            {/* <p className="text-[11px] text-[#00b5ad] font-bold uppercase mt-2 tracking-widest">
              {selectedUser ? (selectedUser.role || "MENTOR") : role}
            </p> */}

            {/* Rating */}
            <div className="flex items-center justify-center gap-1 mt-1 text-yellow-400 text-xs">
              ★ 4.9
            </div>
          </div>

          <div className="mt-8 space-y-4">
            <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
              <h5 className="text-[10px] font-bold text-gray-400 uppercase mb-3">Thành tích học tập</h5>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-gray-500">GPA Tích lũy</span>
                  <span className="text-gray-800 font-bold">3.82 / 4.0</span>
                </div>
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-gray-500">Học bổng</span>
                  <span className="text-[#00b5ad] font-bold">Loại Xuất sắc</span>
                </div>
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-gray-500">IELTS</span>
                  <span className="text-gray-800 font-bold">8.0</span>
                </div>
              </div>
            </div>

            <div>
              <h5 className="text-[10px] font-bold text-gray-400 uppercase mb-3 px-1">Chuyên môn tư vấn</h5>
              <div className="flex flex-wrap gap-2">
                {['Lập trình C/C++', 'Tư vấn học bổng', 'Toán cao cấp', 'Kỹ thuật máy tính'].map(tag => (
                  <span key={tag} className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-[10px] font-bold text-gray-600 shadow-sm">{tag}</span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100">
              <h5 className="text-[10px] font-bold text-gray-400 uppercase mb-3 px-1">Đánh giá gần đây</h5>
              <div className="flex gap-2 bg-gray-50 p-3 rounded-xl">
                <img src={DEFAULT_AVATAR} className="w-6 h-6 rounded-full" alt="rev" />
                <div>
                  <p className="text-[11px] font-bold">Hoàng Nam</p>
                  <p className="text-[10px] text-gray-500 italic">"Anh hướng dẫn rất tận tình..."</p>
                </div>
              </div>
            </div>
          </div>

          <button className="w-full mt-8 py-3 bg-[#1e293b] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-black transition-all">
            <iconify-icon icon="lucide:gift" className="text-yellow-400"></iconify-icon>
            Tặng quà cảm ơn
          </button>
        </aside>
      </div>
    </div>
  );
}