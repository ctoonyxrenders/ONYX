"use client";
import { errorSummary } from "@/lib/safeLog";
import { imageSrc, initials } from "@/lib/avatar";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { App, Avatar, Form, Input, Button, Spin, FormInstance, InputRef, Tooltip } from "antd";
import { SendOutlined, FileOutlined, DownloadOutlined, PaperClipOutlined, CloseOutlined, VideoCameraOutlined, FolderOpenOutlined } from "@ant-design/icons";
import { PendingProjectFile, ProjectFileMessage, ProjectFilePicker, toFileRef } from "@/components/dashboard/shared/ChatProjectFile";
import { Scrollbar } from "react-scrollbars-custom";
import { getAllMessagesOfConversation, getConversationApi, uploadChatFile } from "@/app/api/backend/chat";
import { getSocket } from "@/lib/socket";
import { CHAT_ATTACHMENT_ACCEPT, chatAttachmentKind, checkChatAttachment } from "@/lib/chatAttachments";
import { useSelector } from "react-redux";
import { RootState } from "@/app/store/store";
import { Reply } from "lucide-react";
import dayjs from "dayjs";

import "./conversation.css";
import Image from "next/image";
import { InvoiceContentRenderMessage, ProjectContentMessage, ProjectFileRef } from "@/types/api";
import RenderProjectCard from "./RenderProjectCard";
import RenderInvoiceCard from "./RenderInvoiceCard";
import { useChatAttachments } from "@/hooks/useChatAttachments";
import { useChatReconnect } from "@/hooks/useChatReconnect";
import { useChatDelivery, type GuardPrompt } from "@/hooks/useChatDelivery";
import { StudioMessageGuard } from "./StudioMessageGuard";
import { deliveryState, newTempId } from "@/lib/chatDelivery";
import MessageStatus from "@/components/dashboard/shared/MessageStatus";
import { MAX_MESSAGE_LENGTH, mergeMessages, toChatMessage } from "@/lib/chatMessages";
import { SAFETY_WARNING_EVENT, applySafetyWarning, parseSafetyWarningEvent, type SafetyWarning } from "@/lib/chatSafety";
import { ChatSafetyNotice, MessageSafetyWarning } from "@/components/dashboard/shared/ChatSafety";
import { MessageText } from "@/components/dashboard/shared/ChatLinks";

type Props = { id: string };



interface Message {
  _id: string;
  conversationId: string;
  senderId: string;
  senderInfo?: { name: string; profilePic?: string; role: string };
  type: string;
  content: string | ProjectContentMessage | InvoiceContentRenderMessage;
  fileUrl?: string;
  metadata?: { text?: string; projectFile?: ProjectFileRef; clientTempId?: string }; // projectFile: shared by ID, link made on click
  createdAt: string;
  tempId?: string;
  replyTo?: Message;
  status?: string; // server-confirmed: sent / delivered
  safetyWarning?: SafetyWarning; // 5C-1: recipient-only, from the server
  localState?: "sending" | "failed"; // this page only, until the server answers
  sendError?: string;
}

interface FilePreview {
  file: File;
  type: "image" | "video" | "file";
  preview?: string;
}

export default function Conversation({ id }: Props) {
  const { message } = App.useApp(); // themed messages (static message.* can't read context)
  const { attachmentsAvailable, attachLabel } = useChatAttachments();
  const formRef = useRef<FormInstance>(null);
  const chatBodyRef = useRef<Scrollbar | null>(null);
  const inputRef = useRef<InputRef>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [headingInfo, setHeadingInfo] = useState<{ name: string; profilePic?: string }>({ name: "" });
  const [msgList, setMsgList] = useState<Message[]>([]);
  const [safetyNotice, setSafetyNotice] = useState(false); // 5C-1: shown only when the server enables it
  const [linkSafety, setLinkSafety] = useState(false); // 5C-3: links clickable (via the leaving dialog) only when the server enables it
  const [isLoading, setIsLoading] = useState(false);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  // A checked project file chosen to share (instead of a small chat file).
  const [projectFile, setProjectFile] = useState<ProjectFileRef | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  // File preview state
  const [filePreview, setFilePreview] = useState<FilePreview | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [hasMore, setHasMore] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const oldestMsgIdRef = useRef<string | null>(null);

  const [_, setShouldAutoScroll] = useState(true);
  const [__, setLoadingImages] = useState(new Set<string>());

  const socket = getSocket();
  const { user } = useSelector((state: RootState) => state.auth);
  // Acknowledged sends, delivered/read receipts, typing (see hooks/useChatDelivery).
  // 5C-4: the server may ask the Studio to confirm payment details, or refuse a credential request
  const [guardPrompt, setGuardPrompt] = useState<GuardPrompt | null>(null);
  const delivery = useChatDelivery<Message>({ socket, conversationId: id, userId: user?._id, setMessages: setMsgList, onGuard: setGuardPrompt });
  const guardEdit = useCallback(() => {
    const p = guardPrompt;
    setGuardPrompt(null);
    if (!p) return;
    delivery.discardLocal(p.tempId); // never stored or delivered: back to the composer
    if (!formRef.current?.getFieldValue("newMsg")) formRef.current?.setFieldsValue({ newMsg: p.content });
  }, [guardPrompt, delivery]);
  const guardSendAnyway = useCallback(
    (token: string) => {
      const p = guardPrompt;
      setGuardPrompt(null);
      if (p) delivery.confirmSend(p.tempId, token);
    },
    [guardPrompt, delivery]
  );
  const { acceptHistoryReadState } = delivery;

  /** ✅ Detect file type */
  const getFileType = (file: File): "image" | "video" | "file" => chatAttachmentKind(file); // same rule as the server

  /** ✅ Create preview URL for files */
  const createPreviewUrl = (file: File, type: "image" | "video" | "file"): string | undefined => {
    if (type === "image" || type === "video") {
      return URL.createObjectURL(file);
    }
    return undefined;
  };

  /** ✅ Clear file preview and revoke URL */
  const clearFilePreview = () => {
    if (filePreview?.preview) {
      URL.revokeObjectURL(filePreview.preview);
    }
    setFilePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  /** ✅ File selection handler with preview */
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user?._id) return;

    // Same allowlist, limits and messages as the server (which also checks the real content).
    const problem = checkChatAttachment(file);
    if (problem) {
      message.error(problem);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setProjectFile(null); // one attachment per message
    const type = getFileType(file);
    const preview = createPreviewUrl(file, type);

    setFilePreview({
      file,
      type,
      preview,
    });
  };

  /** ✅ Send message (with or without file) */
  const handleSendMessage = async (textContent: string = "") => {
    if (!user?._id) return;

    // Check if we have either text or file
    const hasText = textContent.trim();
    const hasFile = filePreview?.file;
    const sharedFile = projectFile;

    if (!hasText && !hasFile && !sharedFile) return;
    if (!delivery.begin()) return; // a send is already starting (double click / repeated Enter)

    setIsUploading(true);
    let fileUrl = "";
    let messageType = "text";

    try {
      // If file exists, upload it first
      if (hasFile) {
        message.loading({ content: "Uploading file...", key: "upload" });

        const uploadRes = await uploadChatFile(filePreview.file);

        if (uploadRes.success && uploadRes.data?.fileUrl) {
          fileUrl = uploadRes.data.fileUrl;
          messageType = uploadRes.data.fileType ?? filePreview.type; // the server's verdict
          message.success({ content: "File uploaded!", key: "upload" });
        } else {
          // The server says why (e.g. type not allowed, content doesn't match, unsafe ZIP).
          message.error({ content: uploadRes.message || "File upload failed", key: "upload" });
          return;
        }
      }

      if (sharedFile) messageType = "projectFile"; // the server checks it again before saving
      const content = hasText ? textContent : hasFile ? filePreview.file.name : sharedFile ? sharedFile.name : "";

      // Create optimistic message for UI ("Sending…" until the server acknowledges it)
      const tempId = newTempId();
      const optimisticMsg: Message = {
        _id: tempId,
        tempId,
        localState: "sending",
        conversationId: id,
        senderId: user._id,
        senderInfo: { name: user.name || "You", role: user.role || "user" },
        type: messageType,
        content,
        fileUrl: fileUrl || undefined,
        metadata: sharedFile ? { projectFile: sharedFile } : undefined,
        createdAt: new Date().toISOString(),
        replyTo: replyingTo || undefined,
      };

      // Add optimistic message to UI
      setMsgList((prev) => [...prev, optimisticMsg]);

      // Clear form and states
      formRef.current?.setFieldsValue({ newMsg: "" });
      clearFilePreview();
      setProjectFile(null);
      setReplyingTo(null);
      setShouldAutoScroll(true);
      delivery.stopTyping();

      // Send via socket, acknowledged by the server (see hooks/useChatDelivery)
      delivery.emitSend({
        content,
        conversationId: id,
        type: messageType,
        fileUrl: fileUrl || null,
        projectFileId: sharedFile ? sharedFile.id : null,
        tempId,
        replyTo: replyingTo?._id || null,
      });

    } catch (err) {
      console.error("Error sending message:", errorSummary(err));
      message.error("Failed to send message");
    } finally {
      setIsUploading(false);
      delivery.end();
    }
  };

  /** ✅ Handle form submit (text message or text + file) */
  const onSend = async (values: { newMsg: string }) => {
    const textContent = values.newMsg || "";
    const hasText = textContent.trim();
    const hasFile = filePreview?.file;

    // If no text and no attachment, do nothing
    if (!hasText && !hasFile && !projectFile) return;

    await handleSendMessage(textContent);
  };

  /** ✅ Render different message types */
  const getMsgType = (msg: Message) => {
    // If message has fileUrl, show the file content
    if (msg.fileUrl) {
      if (msg.type === "image") {
        return (
          <div>
            <a href={msg.fileUrl} target="_blank" rel="noopener noreferrer">
              <Image
                width={300}
                height={300}
                src={msg.fileUrl}
                alt="img"
                style={{ maxWidth: "min(250px, 100%)", height: "auto", borderRadius: 6 }}
              />
            </a>
            {/* Show text content below image if exists */}
            {msg.content && String(msg.content).trim() && (
              <div style={{ marginTop: 8 }}>
                <MessageText text={msg.content as string} enabled={linkSafety} />
              </div>
            )}
          </div>
        );
      }

      if (msg.type === "video") {
        return (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <VideoCameraOutlined style={{ fontSize: 18, color: "#1890ff" }} />
            <span style={{ wordBreak: "break-all", maxWidth: 200 }}>
              {msg.fileUrl.split("/").pop()}
            </span>
            <Button
              icon={<DownloadOutlined />}
              size="small"
              onClick={() => window.open(msg.fileUrl, "_blank", "noopener,noreferrer")}
            />
          </div>
        );
      }

      if (msg.type === "file") {
        return (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <FileOutlined />
              <span style={{ wordBreak: "break-all", maxWidth: 200 }}>
                {msg.fileUrl.split("/").pop()}
              </span>
              <Button
                icon={<DownloadOutlined />}
                size="small"
                onClick={() => window.open(msg.fileUrl, "_blank", "noopener,noreferrer")}
              />
            </div>
            {/* Show text content below file if exists */}
            {msg.content && String(msg.content).trim() && (
              <div style={{ marginTop: 8 }}>
                <MessageText text={msg.content as string} enabled={linkSafety} />
              </div>
            )}
          </div>
        );
      }
    }

    // A shared project file (checked large file): ID + details; Download asks for a link on click.
    if (msg.type === "projectFile" && msg.metadata?.projectFile) {
      return <ProjectFileMessage file={msg.metadata.projectFile} text={typeof msg.content === "string" ? msg.content : undefined} />;
    }

    if (msg.type === "project" && typeof msg.content !== "string") {
      return <RenderProjectCard {...(msg.content as ProjectContentMessage)} />;
    }

    if (msg.type === "invoice" && typeof msg.content !== "string") {
      return <RenderInvoiceCard {...(msg.content as InvoiceContentRenderMessage)} />;
    }

    // Regular text message
    return <MessageText text={msg.content as string} enabled={linkSafety} />;
  };

  /** ✅ Render file preview component */
  const renderFilePreview = () => {
    if (!filePreview) return null;

    return (
      <div
        style={{
          padding: "12px",
          borderTop: "1px solid #eee",
          background: "#fafafa",
          display: "flex",
          alignItems: "center",
          gap: "12px",
        }}
      >
        {/* Preview Content */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flex: 1 }}>
          {filePreview.type === "image" && filePreview.preview && (
            <Image
              src={filePreview.preview}
              alt="Preview"
              width={40}
              height={40}
              style={{ borderRadius: 4, objectFit: "cover" }}
            />
          )}

          {filePreview.type === "video" && filePreview.preview && (
            <video
              src={filePreview.preview}
              style={{ width: 40, height: 40, borderRadius: 4, objectFit: "cover" }}
            />
          )}

          {filePreview.type === "file" && (
            <div
              style={{
                width: 40,
                height: 40,
                backgroundColor: "#e6f7ff",
                borderRadius: 4,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <FileOutlined style={{ color: "#1890ff", fontSize: 16 }} />
            </div>
          )}

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: "#333" }}>
              {filePreview.file.name}
            </div>
            <div style={{ fontSize: 12, color: "#666" }}>
              {(filePreview.file.size / 1024 / 1024).toFixed(2)} MB
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: "flex", gap: "8px" }}>
          <Button
            size="small"
            onClick={clearFilePreview}
            icon={<CloseOutlined />}
            disabled={isUploading}
          >
            Cancel
          </Button>
        </div>
      </div>
    );
  };

  /** ✅ Scroll helper */
  const scrollToBottom = useCallback((smooth = false) => {
    if (chatBodyRef.current?.scrollerElement) {
      const el = chatBodyRef.current.scrollerElement;
      el.scrollTo({
        top: el.scrollHeight,
        behavior: smooth ? "smooth" : "auto",
      });
    }
  }, []);

  const isNearBottom = useCallback(() => {
    if (!chatBodyRef.current?.scrollerElement) return true;
    const el = chatBodyRef.current.scrollerElement;
    const threshold = 100;
    return el.scrollHeight - el.scrollTop - el.clientHeight < threshold;
  }, []);

  const handleScrollPositionChange = useCallback(() => {
    setShouldAutoScroll(isNearBottom());
  }, [isNearBottom]);

  /** ✅ Load messages */
  const loadMessages = useCallback(
    async (convId: string, limit = 30, beforeId: string | null = null) => {
      if (!convId) return;
      if (beforeId) setIsFetchingMore(true);
      else setIsLoading(true);

      try {
        const res = await getAllMessagesOfConversation(convId, limit, beforeId);
        if (res.success && res.data) {
          setSafetyNotice((res.data as { safetyNotice?: unknown }).safetyNotice === true);
          setLinkSafety((res.data as { linkSafety?: unknown }).linkSafety === true);
          const formatted = res.data.messages.map(toChatMessage);

          if (beforeId) {
            if (formatted.length === 0) {
              setHasMore(false);
            } else {
              const el = chatBodyRef.current?.scrollerElement;
              const prevHeight = el?.scrollHeight || 0;
              const prevScrollTop = el?.scrollTop || 0;

              setMsgList((prev) => [...formatted, ...prev]);

              setTimeout(() => {
                if (el) {
                  const newHeight = el.scrollHeight || 0;
                  const heightDiff = newHeight - prevHeight;
                  el.scrollTop = prevScrollTop + heightDiff;
                }
              }, 50);
            }
          } else {
            setMsgList(formatted);
            acceptHistoryReadState(res.data.readState);
            const clientInfo = res.data.client;
            setHeadingInfo({
              name: clientInfo.name,
              profilePic: clientInfo.profilePic,
            });
            setShouldAutoScroll(true);
            setTimeout(() => scrollToBottom(false), 100);
          }

          if (res.data.messages.length > 0) oldestMsgIdRef.current = res.data.messages[0]._id;
        }
      } catch (err) {
        message.error("Failed to load messages");
      } finally {
        setIsLoading(false);
        setIsFetchingMore(false);
      }
    },
    [user?._id, scrollToBottom, acceptHistoryReadState]
  );

  useEffect(() => {
    if (id) {
      setMsgList([]);
      setHasMore(true);
      setShouldAutoScroll(true);
      setLoadingImages(new Set());
      oldestMsgIdRef.current = null;
      clearFilePreview(); // Clear any existing preview when switching conversations
      loadMessages(id);
    }
  }, [id, loadMessages]);

  /** ✅ Cleanup preview URLs on unmount */
  useEffect(() => {
    return () => {
      if (filePreview?.preview) {
        URL.revokeObjectURL(filePreview.preview);
      }
    };
  }, [filePreview?.preview]);

  /** Room membership: "viewing" this conversation only while it is on screen. Switching to
   *  another conversation or leaving the chat leaves the room, so the server counts new messages
   *  as unread again; StrictMode's extra mount/unmount is harmless (the server cancels a join
   *  that a leave follows). */
  useEffect(() => {
    if (!socket || !id) return;
    socket.emit("join_conversation", { conversationId: id });
    return () => {
      socket.emit("leave_conversation", { conversationId: id });
    };
  }, [socket, id]);

  /** ✅ Socket listeners */
  useEffect(() => {
    if (!socket || !id) return;

    const handleReceiveMessage = (msg: Message) => {
      if (msg.conversationId !== id) return;

      const wasNearBottom = isNearBottom();

      setMsgList((prev) => {
        if (msg.tempId) {
          const tempIndex = prev.findIndex((m) => m.tempId === msg.tempId);
          if (tempIndex !== -1) {
            const newMsg = [...prev];
            newMsg[tempIndex] = { ...msg };
            return newMsg;
          }
        }
        if (prev.find((m) => m._id === msg._id)) return prev;
        return [...prev, msg];
      });

      if (wasNearBottom) {
        setTimeout(() => scrollToBottom(true), msg.type === "image" ? 300 : 50);
      }
    };

    // typing indicators: hooks/useChatDelivery
    socket.on("receive_message", handleReceiveMessage);
    // 5C-1: the server sends this ONLY to the recipient side; it marks a message already on screen.
    const handleSafetyWarning = (raw: unknown) => {
      const w = parseSafetyWarningEvent(raw);
      if (!w || w.conversationId !== id) return;
      setMsgList((prev) => applySafetyWarning(prev, w.messageId, w.safetyWarning));
    };
    socket.on(SAFETY_WARNING_EVENT, handleSafetyWarning);

    return () => {
      socket.off("receive_message", handleReceiveMessage);
      socket.off(SAFETY_WARNING_EVENT, handleSafetyWarning);
    };
  }, [socket, id, user, scrollToBottom, isNearBottom]);

  /** After a dropped connection: re-join and fetch anything sent meanwhile (no duplicates). */
  const catchUp = useCallback(async () => {
    if (!id) return;
    const res = await getAllMessagesOfConversation(id, 30, null);
    if (res.success && res.data) setMsgList((prev) => mergeMessages(prev, res.data!.messages.map(toChatMessage)));
  }, [id]);
  const showSocketError = useCallback((text: string) => message.error(text), [message]);
  useChatReconnect(socket, id, catchUp, showSocketError);

  const handleScroll = useCallback(() => {
    if (!chatBodyRef.current) return;
    const el = chatBodyRef.current.scrollerElement;

    handleScrollPositionChange();

    if (el && el.scrollTop < 50 && hasMore && !isFetchingMore) {
      loadMessages(id, 30, oldestMsgIdRef.current);
    }
  }, [hasMore, isFetchingMore, id, loadMessages, handleScrollPositionChange]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      delivery.onTypingInput(e.target.value); // throttled typing_start, typing_stop when idle/cleared
    },
    [delivery]
  );

  const handleReply = (msg: Message) => {
    setReplyingTo(msg);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, minHeight: 0 }}>
      {/* Header */}
      <div
        style={{
          padding: 12,
          height: "60px",
          flexShrink: 0,
          borderBottom: "1px solid #eee",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h4>{headingInfo.name || "Loading..."}</h4>
        {delivery.typingName && <span style={{ fontStyle: "italic", color: "#114046" }} role="status">{delivery.typingName} is typing…</span>}
      </div>

      {/* Messages */}
      <Scrollbar ref={(el: any) => {
        chatBodyRef.current = el;
      }} onScroll={handleScroll} style={{ flex: 1, overflow: "auto", backgroundColor: "#f9fafb" }}>
        {safetyNotice && <ChatSafetyNotice />}
        {isLoading ? (
          <div style={{ textAlign: "center", padding: 20 }}>
            {/* antd shows a tip only when Spin wraps content */}
            <Spin tip="Loading messages...">
              <div style={{ minHeight: 64 }} />
            </Spin>
          </div>
        ) : (
          <>
            {isFetchingMore && <div style={{ textAlign: "center", padding: 10 }}>Loading more...</div>}
            {!hasMore && msgList.length > 0 && (
              <div style={{ textAlign: "center", padding: 10, color: "#888", fontSize: 13 }}>
                --- You&apos;ve reached the end of the conversation ---
              </div>
            )}
            {msgList.length === 0 && !isLoading ? (
              <div style={{ textAlign: "center", padding: 20 }}>No messages yet.</div>
            ) : (
              msgList.map((msg) => {
                const isMe = msg.senderId === user?._id;
                const senderName = isMe ? "Me" : (msg.senderInfo?.name || "Unknown");

                return (
                  <div
                    key={msg._id || msg.tempId}
                    style={{
                      padding: "8px 16px",
                      borderBottom: "1px solid #f0f0f0",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "12px",
                      }}
                      className="msg-bubble"
                    >
                      <Avatar
                        src={imageSrc(isMe ? user?.profilePic : msg.senderInfo?.profilePic)}
                        style={{ flexShrink: 0 }}
                        size={32}
                      >
                        {initials(isMe ? user?.name : msg.senderInfo?.name)}
                      </Avatar>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            marginBottom: "4px",
                          }}
                        >
                          <span style={{ fontWeight: 600, fontSize: 14, color: "#333" }}>
                            {senderName}
                          </span>
                          <span style={{ fontSize: 12, color: "#999" }}>
                            {dayjs(msg.createdAt).format("MMM D, h:mm A")}
                          </span>
                          {isMe && (
                            <MessageStatus
                              state={deliveryState(msg, "admin", delivery.readState)}
                              error={msg.sendError}
                              onRetry={msg.tempId ? () => delivery.retry(msg.tempId!) : undefined}
                            />
                          )}
                        </div>

                        {msg.replyTo && (
                          <div
                            style={{
                              borderLeft: "3px solid #ddd",
                              paddingLeft: 8,
                              marginBottom: 6,
                              fontSize: 12,
                              color: "#666",
                              background: "#f8f9fa",
                              borderRadius: 4,
                              padding: "4px 8px",
                            }}
                          >
                            <b>{msg.replyTo.senderId === user?._id ? "Me" : (msg.replyTo.senderInfo?.name || "Unknown")}:</b>{" "}
                            <span>{String(msg.replyTo.content).slice(0, 60)}...</span>
                          </div>
                        )}

                        {/* Compact recipient-only safety flag (5C), just above the message; the message itself is unchanged */}
                        <MessageSafetyWarning warning={msg.safetyWarning} />
                        <div
                          style={{
                            padding: "8px 12px",
                            borderRadius: 8,
                            position: "relative",
                            transition: "box-shadow 0.2s ease",
                          }}
                        >
                          {getMsgType(msg)}

                          <Reply
                            size={14}
                            className="reply-icon"
                            onClick={() => handleReply(msg)}
                            style={{
                              position: "absolute",
                              top: "8px",
                              right: "8px",
                              cursor: "pointer",
                              opacity: 0,
                              transition: "opacity 0.2s ease",
                              color: "#666",
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </>
        )}
      </Scrollbar>

      {/* File Preview */}
      {renderFilePreview()}
      {projectFile && <PendingProjectFile file={projectFile} onRemove={() => setProjectFile(null)} />}
      <ProjectFilePicker
        conversationId={id}
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={(f) => {
          setProjectFile(toFileRef(f));
          clearFilePreview(); // one attachment per message
          setPickerOpen(false);
        }}
      />

      {/* Reply preview above input */}
      {replyingTo && (
        <div
          style={{
            padding: "8px 12px",
            flexShrink: 0,
            borderTop: "1px solid #eee",
            background: "#fafafa",
            fontSize: 13,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            Replying to <b>{replyingTo.senderId === user?._id ? "Me" : (replyingTo.senderInfo?.name || "Unknown")}</b> –{" "}
            <span style={{ color: "#666" }}>{String(replyingTo.content).slice(0, 80)}...</span>
          </div>
          <Button type="link" size="small" onClick={() => setReplyingTo(null)} style={{ padding: 0 }}>
            Cancel
          </Button>
        </div>
      )}

      {/* Input */}
      <div style={{ padding: 12, borderTop: "1px solid #eee", flexShrink: 0 }}>
        <Form ref={formRef} onFinish={onSend} layout="inline" style={{ display: "flex", flexWrap: "nowrap", gap: 8, alignItems: "center" }}>
          {/* Hidden File Input */}
          <input
            type="file"
            ref={fileInputRef}
            style={{ display: "none" }}
            onChange={handleFileSelect}
            accept={CHAT_ATTACHMENT_ACCEPT}
          />

          {/* File Upload Button — disabled (with an explanation) when attachment storage isn't available */}
          <Tooltip title={attachLabel}>
            <span>
              <Button
                icon={<PaperClipOutlined />}
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading || !attachmentsAvailable}
                aria-label={attachLabel}
              />
            </span>
          </Tooltip>
          {/* Share a checked project file (SKP, RVT, DWG, ZIP) */}
          <Button icon={<FolderOpenOutlined />} onClick={() => setPickerOpen(true)} disabled={isUploading} aria-label="Share a project file" title="Share a project file" />

          {/* Text Input */}
          <Form.Item name="newMsg" style={{ flex: 1, marginBottom: 0 }}>
            <Input
              placeholder={filePreview || projectFile ? "Add a message (optional)" : "Type a message"}
              aria-label="Message"
              maxLength={MAX_MESSAGE_LENGTH}
              onChange={handleInputChange}
              ref={inputRef}
              disabled={isUploading}
            />
          </Form.Item>

          {/* Send Button */}
          <Form.Item style={{ marginBottom: 0 }}>
            <Button
              type="primary"
              htmlType="submit"
              icon={<SendOutlined />}
              loading={isUploading}
              disabled={isUploading}
              aria-label="Send message"
              title="Send message"
            />
          </Form.Item>
        </Form>
        <StudioMessageGuard prompt={guardPrompt} onEdit={guardEdit} onSendAnyway={guardSendAnyway} />
      </div>
    </div>
  );
}