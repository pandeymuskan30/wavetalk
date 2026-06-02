"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import ChatLayout from "@/components/ChatLayout";
import { socket } from "@/lib/socket";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useRef, useState } from "react";

export default function ChatPage() {
  const [user, setUser] = useState(null);
  const [activeChannel, setActiveChannel] =
    useState("general");
  
  const [selectedFile, setSelectedFile] =
  useState(null);

  const [channels, setChannels] = useState([
    "general",
  ]);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const [onlineUsers, setOnlineUsers] =
    useState([]);

  const [typingUser, setTypingUser] =
    useState("");

  const messagesEndRef = useRef(null);

  const typingTimeoutRef = useRef(null);

  /* ================= AUTH ================= */
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        if (currentUser) {
          setUser(currentUser);
        }
      }
    );

    return unsubscribe;
  }, []);

  /* ================= SOCKET ================= */
  useEffect(() => {
    if (!user) return;

    socket.connect();

    socket.emit("join-channel", {
      channel: activeChannel,
      user: user.email,
    });

    socket.on(
      "message",
      handleIncomingMessage
    );

    socket.on(
      "previous-messages",
      (msgs) => {
        setMessages(msgs);
      }
    );

    socket.on(
      "channels-updated",
      (chs) => {
        setChannels(chs);
      }
    );

    socket.on(
      "online-users",
      (users) => {
        setOnlineUsers(users);
      }
    );

    socket.on(
      "typing",
      handleTypingEvent
    );

    socket.on(
      "message-deleted",
      (deletedMsg) => {
        setMessages((prev) =>
          prev.filter(
            (msg) =>
              !(
                msg.text ===
                  deletedMsg.text &&
                msg.sender ===
                  deletedMsg.sender &&
                msg.time ===
                  deletedMsg.time
              )
          )
        );
      }
    );

    return () => {
      socket.off(
        "message",
        handleIncomingMessage
      );

      socket.off(
        "previous-messages"
      );

      socket.off(
        "channels-updated"
      );

      socket.off(
        "online-users"
      );

      socket.off(
        "typing",
        handleTypingEvent
      );

      socket.off(
        "message-deleted"
      );

      socket.disconnect();
    };
  }, [user]);

  /* ================= SCROLL ================= */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, typingUser]);

  /* ================= HANDLERS ================= */

  function handleIncomingMessage(message) {
    setMessages((prev) => [
      ...prev,
      message,
    ]);
  }

  function handleTypingEvent(username) {
    setTypingUser(username);

    clearTimeout(
      typingTimeoutRef.current
    );

    typingTimeoutRef.current =
      setTimeout(() => {
        setTypingUser("");
      }, 1200);
  }

  async function handleSendMessage() {
  if (!user) return;

  let uploadedFile = null;

  if (selectedFile) {
    try {
      const formData = new FormData();

      formData.append(
        "file",
        selectedFile
      );

      const response =
        await fetch(
  `${process.env.NEXT_PUBLIC_SOCKET_URL}/api/upload`,
          {
            method: "POST",
            body: formData,
          }
        );

      uploadedFile =
        await response.json();
    } catch (err) {
      console.error(
        "Upload failed:",
        err
      );
      return;
    }
  }

  if (
    !input.trim() &&
    !uploadedFile
  )
    return;

  socket.emit("message", {
    channel: activeChannel,
    text: input.trim(),
    user: user.email,
    file: uploadedFile,
  });

  setInput("");
  setSelectedFile(null);
}

  function handleTyping() {
    if (!user) return;

    socket.emit("typing", {
      channel: activeChannel,
      user: user.email,
    });
  }

  function handleChannelChange(
    channel
  ) {
    if (
      channel === activeChannel ||
      !user
    )
      return;

    setMessages([]);

    setActiveChannel(channel);

    socket.emit("join-channel", {
      channel,
      user: user.email,
    });
  }

  function handleCreateChannel() {
    const name = prompt(
      "Enter channel name"
    );

    if (!name?.trim()) return;

    socket.emit(
      "create-channel",
      name.trim().toLowerCase()
    );
  }

  function handleDeleteChannel(
    channel
  ) {
    if (channel === "general") {
      alert(
        "General channel cannot be deleted."
      );
      return;
    }

    socket.emit(
      "delete-channel",
      channel
    );

    if (
      activeChannel === channel
    ) {
      setActiveChannel(
        "general"
      );

      socket.emit(
        "join-channel",
        {
          channel: "general",
          user: user.email,
        }
      );
    }
  }

  function handleDeleteMessage(message) {
  const confirmDelete = window.confirm(
    "Do you want to delete this message?"
  );

  if (!confirmDelete) return;

  socket.emit("delete-message", message);
}

  /* ================= UI ================= */

  return (
    <ProtectedRoute>
      <ChatLayout
        activeChannel={
          activeChannel
        }
        onSelect={
          handleChannelChange
        }
        onCreateChannel={
          handleCreateChannel
        }
        onDeleteChannel={
          handleDeleteChannel
        }
        channels={channels}
        onlineUsers={
          onlineUsers
        }
      >
        <div className="flex flex-col h-screen">
          {/* HEADER */}
          <div className="h-12 flex items-center pl-16 sm:pl-4 pr-4 border-b border-gray-700 bg-gray-850">
  <span className="font-semibold text-sm text-white truncate">
    # {activeChannel}
  </span>
</div>

          {/* MESSAGES */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-900 pb-20">
            {messages.map(
              (
                msg,
                index
              ) =>
                msg.system ? (
                  <div
                    key={index}
                    className="text-center text-xs text-gray-400"
                  >
                    {
                      msg.text
                    }
                  </div>
                ) : (
                  <div
                    key={
                      index
                    }
                    className="group"
                  >
                    <div className="text-xs text-gray-400 flex items-center justify-between">
                      <span>
                        {msg.sender ||
                          msg.user}
                      </span>

                      {(msg.sender ===
                        user?.email ||
                        msg.user ===
                          user?.email) && (
                        <button
  onClick={() =>
    handleDeleteMessage(msg)
  }
  className="
    flex
    sm:hidden

    sm:group-hover:flex

    items-center
    gap-1
    px-2
    py-1

    rounded-md
    bg-red-500/10
    border
    border-red-500/20

    text-red-400
    text-xs
    font-medium

    transition
    duration-200

    hover:bg-red-500
    hover:text-white
  "
>
  🗑 Delete
</button>
                      )}
                    </div>

                    <div className="inline-block bg-gray-800 px-3 py-2 rounded-md text-sm text-white max-w-md">
  {msg.text && <p>{msg.text}</p>}

  {msg.file && (
    <>
      {/* IMAGE FILES */}
      {msg.file.mimeType?.startsWith("image/") && (
        <img
          src={msg.file.url}
          alt={msg.file.name}
          className="mt-2 rounded-lg max-w-full"
        />
      )}

      {/* PDF FILES */}
      {msg.file.mimeType === "application/pdf" && (
        <a
          href={msg.file.url}
          target="_blank"
          rel="noreferrer"
          className="block mt-2 text-red-400 underline"
        >
           {msg.file.name}
        </a>
      )}

      {/* DOCX, PPTX, ZIP, ETC */}
      {msg.file.mimeType &&
        !msg.file.mimeType.startsWith("image/") &&
        msg.file.mimeType !== "application/pdf" && (
          <a
            href={msg.file.url}
            target="_blank"
            rel="noreferrer"
            className="block mt-2 text-blue-400 underline"
          >
            📄 {msg.file.name}
          </a>
        )}
    </>
  )}
</div>
                  </div>
                )
            )}

            {typingUser && (
              <div className="text-xs text-gray-400">
                {
                  typingUser
                }{" "}
                is typing...
              </div>
            )}

            <div
              ref={
                messagesEndRef
              }
            />
          </div>

          

          {/* INPUT */}
          <div className="flex items-center p-3 gap-2 bg-gray-850 border-t border-gray-700">
            <input
              value={input}
              onChange={(
                e
              ) => {
                setInput(
                  e.target.value
                );

                handleTyping();
              }}
              onKeyDown={(
                e
              ) =>
                e.key ===
                  "Enter" &&
                handleSendMessage()
              }
              placeholder={`Message #${activeChannel}`}
              className="flex-1 bg-gray-800 text-white rounded-md px-4 py-2 outline-none placeholder-gray-400 focus:ring-2 focus:ring-indigo-500"
            />

            <input
  type="file"
  hidden
  id="fileUpload"
  onChange={(e) =>
    setSelectedFile(
      e.target.files[0]
    )
  }
/>

<label
  htmlFor="fileUpload"
  className="
    px-3
    py-2
    bg-gray-700
    hover:bg-gray-600
    rounded-md
    cursor-pointer
    text-white
  "
>
  📎
</label>

            <button
              onClick={
                handleSendMessage
              }
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-md text-white font-semibold transition"
            >
              Send
            </button>
          </div>
        </div>
      </ChatLayout>
    </ProtectedRoute>
  );
}