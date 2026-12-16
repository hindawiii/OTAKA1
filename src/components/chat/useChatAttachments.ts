import { type ChangeEvent, useCallback, useRef, useState } from "react";
import { sendTextMessage } from "@/hooks/useChatData";
import {
  compressImageToDataUrl,
  formatFileSize,
  saveMediaBlob,
  type ChatLocationAttachment,
} from "@/lib/chat-media";
import { interpolate, type ChatI18n } from "@/lib/i18n";
import { playUiSound } from "@/lib/ui-sounds";
import type { PendingImageDraft } from "./ChatAttachmentModals";
import { describeMessagePreview, type ChatMsg } from "./chat-conversation-types";

type UseChatAttachmentsOptions = {
  chatId: string;
  conversationId?: string;
  userId: string | null;
  isLive: boolean;
  conv: ChatI18n["conversation"];
  text: string;
  replyTo: ChatMsg | null;
  viewOnceNext: boolean;
  onLocalMessageAdded: (msg: ChatMsg) => void;
  onAfterSend: (opts: { clearText?: boolean; clearViewOnce?: boolean }) => void;
  onCloseTray: () => void;
  onShowNotice: (msg: string) => void;
};

export function useChatAttachments({
  chatId,
  conversationId,
  userId,
  isLive,
  conv,
  text,
  replyTo,
  viewOnceNext,
  onLocalMessageAdded,
  onAfterSend,
  onCloseTray,
  onShowNotice,
}: UseChatAttachmentsOptions) {
  const [pendingImage, setPendingImage] = useState<PendingImageDraft | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; caption?: string } | null>(
    null,
  );
  const [locationPickerOpen, setLocationPickerOpen] = useState(false);
  const [locationLabel, setLocationLabel] = useState("");
  const [locatingGps, setLocatingGps] = useState(false);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePickImageFile = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      onCloseTray();
      try {
        const compressed = await compressImageToDataUrl(file);
        setPendingImage({
          dataUrl: compressed.dataUrl,
          width: compressed.width,
          height: compressed.height,
          name: file.name,
          caption: text.trim(),
          viewOnce: viewOnceNext,
        });
      } catch {
        onShowNotice(conv.notices.imagePrepareFailed);
      }
    },
    [conv.notices.imagePrepareFailed, onCloseTray, onShowNotice, text, viewOnceNext],
  );

  const sendPendingImage = useCallback(async () => {
    if (!pendingImage) return;
    const msgId = `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const mediaKey = `img-blob-${chatId}-${msgId}`;
    await saveMediaBlob(mediaKey, pendingImage.dataUrl);

    if (isLive && conversationId && userId) {
      const label = pendingImage.caption
        ? `[${conv.photoAlt}] ${pendingImage.caption}`
        : `[${conv.photoAlt}: ${pendingImage.name}]`;
      try {
        await sendTextMessage(conversationId, userId, label, replyTo?.id, pendingImage.viewOnce);
      } catch {
        onShowNotice(conv.notices.liveImageFailed);
        return;
      }
    } else {
      const newMsg: ChatMsg = {
        id: msgId,
        from: "me",
        text: pendingImage.caption.trim(),
        ts: Date.now(),
        status: "delivered",
        viewOnce: pendingImage.viewOnce,
        image: {
          dataUrl: pendingImage.dataUrl,
          width: pendingImage.width,
          height: pendingImage.height,
          name: pendingImage.name,
          mediaKey,
        },
        replyTo: replyTo
          ? {
              id: replyTo.id,
              text: describeMessagePreview(replyTo, conv),
              from: replyTo.from,
              senderName: replyTo.senderName,
            }
          : undefined,
      };
      onLocalMessageAdded(newMsg);
    }

    playUiSound("send");
    setPendingImage(null);
    onAfterSend({ clearText: true, clearViewOnce: true });
  }, [
    chatId,
    conv,
    conversationId,
    isLive,
    onAfterSend,
    onLocalMessageAdded,
    onShowNotice,
    pendingImage,
    replyTo,
    userId,
  ]);

  const handlePickDocumentFile = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      onCloseTray();
      if (file.size > 5 * 1024 * 1024) {
        onShowNotice(conv.notices.maxFileSize);
        return;
      }

      const msgId = `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const mediaKey = `file-blob-${chatId}-${msgId}`;
      let dataUrl: string | undefined;
      if (file.size <= 1.2 * 1024 * 1024) {
        dataUrl = await new Promise<string | undefined>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ""));
          reader.onerror = () => resolve(undefined);
          reader.readAsDataURL(file);
        });
        if (dataUrl) await saveMediaBlob(mediaKey, dataUrl);
      }

      if (isLive && conversationId && userId) {
        try {
          await sendTextMessage(
            conversationId,
            userId,
            `📎 ${conv.attachDoc}: ${file.name} (${formatFileSize(file.size)})`,
            replyTo?.id,
          );
        } catch {
          onShowNotice(conv.notices.fileSendFailed);
          return;
        }
      } else {
        const newMsg: ChatMsg = {
          id: msgId,
          from: "me",
          text: "",
          ts: Date.now(),
          status: "delivered",
          file: {
            name: file.name,
            size: file.size,
            mime: file.type || "application/octet-stream",
            dataUrl,
            mediaKey: dataUrl ? mediaKey : undefined,
          },
          replyTo: replyTo
            ? {
                id: replyTo.id,
                text: describeMessagePreview(replyTo, conv),
                from: replyTo.from,
                senderName: replyTo.senderName,
              }
            : undefined,
        };
        onLocalMessageAdded(newMsg);
      }
      playUiSound("send");
      onAfterSend({});
      onShowNotice(interpolate(conv.notices.fileSent, { name: file.name }));
    },
    [
      chatId,
      conv,
      conversationId,
      isLive,
      onAfterSend,
      onCloseTray,
      onLocalMessageAdded,
      onShowNotice,
      replyTo,
      userId,
    ],
  );

  const sendLocationMessage = useCallback(
    async (loc: ChatLocationAttachment) => {
      setLocationPickerOpen(false);
      setLocationLabel("");
      onCloseTray();

      if (isLive && conversationId && userId) {
        try {
          await sendTextMessage(
            conversationId,
            userId,
            `📍 ${loc.label} — https://www.google.com/maps?q=${loc.lat.toFixed(5)},${loc.lng.toFixed(5)}`,
            replyTo?.id,
          );
        } catch {
          onShowNotice(conv.notices.locationSendFailed);
          return;
        }
      } else {
        const newMsg: ChatMsg = {
          id: `loc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          from: "me",
          text: "",
          ts: Date.now(),
          status: "delivered",
          location: loc,
          replyTo: replyTo
            ? {
                id: replyTo.id,
                text: describeMessagePreview(replyTo, conv),
                from: replyTo.from,
                senderName: replyTo.senderName,
              }
            : undefined,
        };
        onLocalMessageAdded(newMsg);
      }
      playUiSound("send");
      onAfterSend({});
      onShowNotice(conv.notices.locationShared);
    },
    [
      conv,
      conversationId,
      isLive,
      onAfterSend,
      onCloseTray,
      onLocalMessageAdded,
      onShowNotice,
      replyTo,
      userId,
    ],
  );

  const handleShareLocation = useCallback(() => {
    onCloseTray();
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setLocationPickerOpen(true);
      return;
    }
    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocatingGps(false);
        void sendLocationMessage({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: conv.myCurrentLocation,
        });
      },
      () => {
        setLocatingGps(false);
        setLocationPickerOpen(true);
      },
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 60_000 },
    );
  }, [conv.myCurrentLocation, onCloseTray, sendLocationMessage]);

  return {
    pendingImage,
    setPendingImage,
    lightboxImage,
    setLightboxImage,
    locationPickerOpen,
    setLocationPickerOpen,
    locationLabel,
    setLocationLabel,
    locatingGps,
    imageInputRef,
    fileInputRef,
    handlePickImageFile,
    sendPendingImage,
    handlePickDocumentFile,
    sendLocationMessage,
    handleShareLocation,
  };
}
