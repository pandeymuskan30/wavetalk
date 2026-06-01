"use client";

import { useState } from "react";
import { getAuth, signOut } from "firebase/auth";

export default function ChatLayout({
  children,
  activeChannel,
  onSelect,
  onCreateChannel,
  onDeleteChannel,
  channels = [],
  onlineUsers = [],
}) {
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const auth = getAuth();
  const user = auth.currentUser;

  const handleLogout = async () => {
    await signOut(auth);
    window.location.reload();
  };

  const filteredChannels = channels.filter((ch) =>
    ch.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-gray-900 text-white relative">
      {/* MOBILE MENU BUTTON */}
      <button
  className="fixed top-3 left-3 z-50 sm:hidden bg-gray-800 p-2 rounded-md shadow-lg"
  onClick={() => setSidebarOpen(true)}
>
  ☰
</button>

      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 sm:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed top-0 left-0 h-full z-40 w-[240px]
        bg-gray-800 border-r border-gray-700 flex flex-col
        transform transition-transform duration-300
        sm:relative sm:translate-x-0
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* MOBILE CLOSE */}
        <div className="flex justify-end sm:hidden p-3 border-b border-gray-700">
          <button onClick={() => setSidebarOpen(false)}>✕</button>
        </div>

        {/* SEARCH */}
        <div className="p-3 border-b border-gray-700">
          <input
            type="text"
            placeholder="Search channels..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3 py-2 rounded-md bg-gray-700 border border-gray-600
            text-sm placeholder-gray-400 focus:outline-none focus:ring-2
            focus:ring-indigo-500"
          />
        </div>

        {/* HEADER */}
        <div className="flex items-center justify-between px-3 pt-3 text-xs text-gray-400 uppercase">
          <span>Text Channels</span>

          {onCreateChannel && (
            <button
              onClick={onCreateChannel}
              className="text-lg hover:text-white"
              title="Create Channel"
            >
              +
            </button>
          )}
        </div>

        {/* CHANNEL LIST */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {filteredChannels.map((ch) => (
            <div
              key={ch}
              className={`flex items-center justify-between px-2 py-2 rounded text-sm transition
              ${
                activeChannel === ch
                  ? "bg-indigo-700 text-white font-semibold"
                  : "hover:bg-gray-700"
              }`}
            >
              <div
                className="flex-1 cursor-pointer"
                onClick={() => {
                  onSelect(ch);
                  setSidebarOpen(false);
                }}
              >
                # {ch}
              </div>

              {/* DELETE */}
              {onDeleteChannel && ch !== "general" && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();

                    const confirmDelete = window.confirm(
                      `Delete #${ch}?`
                    );

                    if (confirmDelete) {
                      onDeleteChannel(ch);
                    }
                  }}
                  className="ml-2 text-red-400 hover:text-red-500"
                  title="Delete channel"
                >
                  🗑️
                </button>
              )}
            </div>
          ))}
        </div>

        {/* ONLINE USERS */}
        {onlineUsers.length > 0 && (
          <div className="p-3 border-t border-gray-700">
            <div className="text-xs text-gray-400 mb-2">
              ONLINE — {onlineUsers.length}
            </div>

            <div className="space-y-2">
              {onlineUsers.map((u, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 text-sm text-gray-300"
                >
                  <span className="w-2 h-2 bg-green-500 rounded-full" />
                  {u}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* USER INFO */}
        {user && (
          <div className="p-3 border-t border-gray-700 flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt="avatar"
                  className="w-8 h-8 rounded-full"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gray-600" />
              )}

              <span className="text-sm truncate max-w-[110px]">
                {user.displayName || user.email}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="text-red-400 text-xs hover:text-red-500"
            >
              Logout
            </button>
          </div>
        )}
      </aside>

      {/* MAIN CHAT */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {children}
      </main>
    </div>
  );
}