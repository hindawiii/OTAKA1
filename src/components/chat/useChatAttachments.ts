import { type ChangeEvent, useCallback, useRef, useState } from "react";
import type { LightboxMediaItem } from "@/components/shared/MediaLightbox";
import { sendTextMessage } from "@/hooks/useChatData";
import {
  compressImageToDataUrl,
  formatFileSize,
  saveMediaBlob,
  type ChatLocationAttachment,
} from "@/lib/chat-media";
import { readFileAsDataUrl, type ChatSticker } from "@/lib/chat-stickers";
import { interpolate, type ChatI18n } from "@/lib/i18n";
import { playUiSound } from "@/lib/ui-sounds";
import type { PendingImageDraft, PendingImageItem } from "./ChatAttachmentModals";
import { describeMessagePreview, type ChatMsg } from "./chat-conversation-types";

export type ChatLightboxState = {
  items: LightboxMediaItem[];
  initialIndex: number;
  allowDownload: boolean;
  viewOnceMsgId?: string;
  viewOnceNotice?: string;
};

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

const MAX_PENDING_PHOTOS = 10;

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
  const [pendingStickerSrc, setPendingStickerSrc] = useState<string | null>(null);
  const [lightboxState, setLightboxState] = useState<ChatLightboxState | null>(null);
  const [locationPickerOpen, setLocationPickerOpen] = useState(false);
  const [locationLabel, setLocationLabel] = useState("");
  const [locatingGps, setLocatingGps] = useState(false);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const stickerInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const appendImagesRef = useRef(false);

  const triggerPickImages = useCallback((append = false) => {
    appendImagesRef.current = append;
    imageInputRef.current?.click();
  }, []);

  const triggerPickSticker = useCallback(() => {
    onCloseTray();
    stickerInputRef.current?.click();
  }, [onCloseTray]);

  const handlePickStickerFile = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      try {
        const dataUrl = await readFileAsDataUrl(file);
        if (!dataUrl) throw new Error("empty");
        setPendingStickerSrc(dataUrl);
      } catch {
        onShowNotice(conv.notices.stickerPrepareFailed);
      }
    },
    [conv.notices.stickerPrepareFailed, onShowNotice],
  );

  const handlePickImageFile = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []).slice(0, MAX_PENDING_PHOTOS);
      const shouldAppend = appendImagesRef.current;
      appendImagesRef.current = false;
      e.target.value = "";
      if (files.length === 0) return;
      onCloseTray();

      try {
        const compressedList = await Promise.all(files.map((f) => compressImageToDataUrl(f)));
        const newItems: PendingImageItem[] = compressedList.map((compressed, idx) => ({
          id: `pimg-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          dataUrl: compressed.dataUrl,
          width: compressed.width,
          height: compressed.height,
          sizeBytes: compressed.sizeBytes,
          mime: compressed.mime,
          name: files[idx]?.name || `photo-${idx + 1}.webp`,
          caption: !shouldAppend && idx === 0 ? text.trim() : "",
        }));

        if (shouldAppend) {
          setPendingImage((cur) => {
            if (!cur) {
              return { items: newItems, activeIndex: 0, viewOnce: viewOnceNext };
            }
            const remaining = Math.max(0, MAX_PENDING_PHOTOS - cur.items.length);
            if (remaining === 0) return cur;
            const merged = [...cur.items, ...newItems.slice(0, remaining)];
            return {
              ...cur,
              items: merged,
              activeIndex: cur.items.length,
            };
          });
        } else {
          setPendingImage({
            items: newItems,
            activeIndex: 0,
            viewOnce: viewOnceNext,
          });
        }
      } catch {
        onShowNotice(conv.notices.imagePrepareFailed);
      }
    },
    [conv.notices.imagePrepareFailed, onCloseTray, onShowNotice, text, viewOnceNext],
  );

  const sendPendingImage = useCallback(async () => {
    if (!pendingImage || pendingImage.items.length === 0) return;
    const batchId =
      pendingImage.items.length > 1
        ? `batch-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
        : undefined;
    const baseTs = Date.now();

    for (let idx = 0; idx < pendingImage.items.length; idx += 1) {
      const item = pendingImage.items[idx];
      const msgId = `img-${baseTs}-${idx}-${Math.random().toString(36).slice(2, 6)}`;
      const mediaKey = `img-blob-${chatId}-${msgId}`;
      await saveMediaBlob(mediaKey, item.dataUrl);

      if (isLive && conversationId && userId) {
        const label = item.caption.trim()
          ? `[${conv.photoAlt}] ${item.caption.trim()}`
          : `[${conv.photoAlt}: ${item.name}]`;
        try {
          await sendTextMessage(
            conversationId,
            userId,
            label,
            idx === 0 ? replyTo?.id : undefined,
            pendingImage.viewOnce,
          );
        } catch {
          onShowNotice(conv.notices.liveImageFailed);
          return;
        }
      } else {
        const newMsg: ChatMsg = {
          id: msgId,
          from: "me",
          text: item.caption.trim(),
          ts: baseTs + idx,
          status: "delivered",
          viewOnce: pendingImage.viewOnce,
          batchId,
          mediaLoaded: true,
          image: {
            dataUrl: item.dataUrl,
            width: item.width,
            height: item.height,
            name: item.name,
            sizeBytes: item.sizeBytes,
            mime: item.mime,
            mediaKey,
          },
          replyTo:
            idx === 0 && replyTo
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
            `${conv.attachDoc}: ${file.name} (${formatFileSize(file.size)})`,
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
            `${loc.label} — https://www.google.com/maps?q=${loc.lat.toFixed(5)},${loc.lng.toFixed(5)}`,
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

  const sendStickerMessage = useCallback(
    async (sticker: ChatSticker) => {
      const msgId = `stk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const mediaKey = `stk-blob-${chatId}-${msgId}`;
      await saveMediaBlob(mediaKey, sticker.dataUrl);

      if (isLive && conversationId && userId) {
        const label = sticker.captionText
          ? `[${conv.stickerAlt}] ${sticker.captionText}`
          : `[${conv.stickerAlt}]`;
        try {
          await sendTextMessage(conversationId, userId, label, replyTo?.id);
        } catch {
          onShowNotice(conv.notices.sendFailed);
          return;
        }
      } else {
        const newMsg: ChatMsg = {
          id: msgId,
          from: "me",
          text: "",
          ts: Date.now(),
          status: "delivered",
          sticker: {
            dataUrl: sticker.dataUrl,
            width: sticker.width,
            height: sticker.height,
            mediaKey,
            captionText: sticker.captionText,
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
    },
    [
      chatId,
      conv,
      conversationId,
      isLive,
      onAfterSend,
      onLocalMessageAdded,
      onShowNotice,
      replyTo,
      userId,
    ],
  );

  return {
    pendingImage,
    setPendingImage,
    pendingStickerSrc,
    setPendingStickerSrc,
    lightboxState,
    setLightboxState,
    locationPickerOpen,
    setLocationPickerOpen,
    locationLabel,
    setLocationLabel,
    locatingGps,
    imageInputRef,
    stickerInputRef,
    fileInputRef,
    triggerPickImages,
    triggerPickSticker,
    handlePickImageFile,
    handlePickStickerFile,
    sendPendingImage,
    sendStickerMessage,
    handlePickDocumentFile,
    sendLocationMessage,
    handleShareLocation,
  };
}
