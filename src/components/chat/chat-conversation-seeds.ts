import type { Locale } from "@/lib/i18n";
import type { ChatMeta, ChatMsg } from "./chat-conversation-types";

export function buildSeedMessages(
  chat: ChatMeta,
  locale: Locale = "ar",
): { messages: ChatMsg[]; unreadAnchorId: string | null } {
  const now = Date.now();
  const min = 60_000;
  const hour = 3_600_000;
  const day = 86_400_000;
  const isEn = locale === "en";

  if (chat.id === "c1") {
    return {
      unreadAnchorId: "c1-5",
      messages: isEn
        ? [
            {
              id: "c1-sys-1",
              kind: "system",
              from: "them",
              text: "Ahmed created «Naruto Guild» — Direct Join enabled",
              ts: now - day - 4 * hour,
            },
            {
              id: "c1-1",
              from: "them",
              senderName: "Ahmed",
              senderAvatar: "A",
              text: "Hey everyone! Did you watch this week's new episode? The final clash blew expectations away.",
              ts: now - day - 2 * hour,
            },
            {
              id: "c1-2",
              from: "them",
              senderName: "Sara",
              senderAvatar: "S",
              text: "Yes! The animation at minute 16 and the OST brought back pure classic Shippuden vibes.",
              ts: now - day - 2 * hour + 3 * min,
              reactions: { "🔥": { count: 4, mine: false }, "❤️": { count: 2, mine: true } },
            },
            {
              id: "c1-3",
              from: "me",
              text: "Totally agree, especially the snappy camera whip and that flashback right before the finishing blow.",
              ts: now - 3 * hour,
              status: "read",
            },
            {
              id: "c1-4",
              from: "them",
              senderName: "Yuki",
              senderAvatar: "Y",
              text: "By the way, «Kage Bunshin» in this episode is pronounced with a crisp light stress on 'Ka' — I'll add it to the Japanese room today.",
              ts: now - 95 * min,
              replyTo: {
                id: "c1-3",
                text: "Totally agree, especially the snappy camera whip and that flashback...",
                from: "me",
              },
            },
            {
              id: "c1-5",
              from: "them",
              senderName: "Mohammed",
              senderAvatar: "M",
              text: "Episode 289 discussion is live! Drop your rating out of 10 and predictions for next week.",
              ts: now - 25 * min,
            },
            {
              id: "c1-6",
              from: "them",
              senderName: "Mohammed",
              senderAvatar: "M",
              text: "Reminder: please use spoiler tags before sharing any manga details.",
              ts: now - 23 * min,
              reactions: { "👍": { count: 3, mine: false } },
            },
            {
              id: "c1-link",
              from: "them",
              senderName: "Sara",
              senderAvatar: "S",
              text: "Shared the hype opening theme for this arc on YouTube 🎵 https://www.youtube.com/watch?v=yK8vK0kS8aA",
              ts: now - 14 * min,
            },
          ]
        : [
            {
              id: "c1-sys-1",
              kind: "system",
              from: "them",
              text: "أنشأ أحمد مجموعة «مجموعة ناروتو» — الانضمام المباشر مفعّل",
              ts: now - day - 4 * hour,
            },
            {
              id: "c1-1",
              from: "them",
              senderName: "أحمد",
              senderAvatar: "أ",
              text: "مرحباً يا رفاق! هل شاهدتم حلقة الأسبوع الجديدة؟ القتال الأخير فاق كل التوقعات.",
              ts: now - day - 2 * hour,
            },
            {
              id: "c1-2",
              from: "them",
              senderName: "سارة",
              senderAvatar: "س",
              text: "نعم! التحريك في الدقيقة السادسة عشرة والموسيقى التصويرية أعادتنا لأجواء شيبودن الكلاسيكية.",
              ts: now - day - 2 * hour + 3 * min,
              reactions: { "🔥": { count: 4, mine: false }, "❤️": { count: 2, mine: true } },
            },
            {
              id: "c1-3",
              from: "me",
              text: "أتفق تماماً، خصوصاً انتقال الكاميرا السريع ولحظة استرجاع الذكريات قبل الضربة الحاسمة.",
              ts: now - 3 * hour,
              status: "read",
            },
            {
              id: "c1-4",
              from: "them",
              senderName: "يوكي",
              senderAvatar: "ي",
              text: "بالمناسبة، مصطلح «Kage Bunshin» في الحلقة يُنطق بشدة خفيفة على الكاف — سأضيفه لغرفة اليابانية اليوم.",
              ts: now - 95 * min,
              replyTo: {
                id: "c1-3",
                text: "أتفق تماماً، خصوصاً انتقال الكاميرا السريع ولحظة استرجاع الذكريات...",
                from: "me",
              },
            },
            {
              id: "c1-5",
              from: "them",
              senderName: "محمد",
              senderAvatar: "م",
              text: "صدرت الحلقة 289 للمناقشة الآن! شاركونا تقييمكم من 10 وتوقعاتكم للأسبوع القادم.",
              ts: now - 25 * min,
            },
            {
              id: "c1-6",
              from: "them",
              senderName: "محمد",
              senderAvatar: "م",
              text: "ملاحظة: يفضّل وضع تحذير الحرق قبل أي تفاصيل من المانجا.",
              ts: now - 23 * min,
              reactions: { "👍": { count: 3, mine: false } },
            },
            {
              id: "c1-link",
              from: "them",
              senderName: "سارة",
              senderAvatar: "س",
              text: "شاركتُ معكم أغنية البداية الحماسية لهذا الآرك على يوتيوب 🎵 https://www.youtube.com/watch?v=yK8vK0kS8aA",
              ts: now - 14 * min,
            },
          ],
    };
  }

  if (chat.id === "c2") {
    return {
      unreadAnchorId: "c2-4",
      messages: isEn
        ? [
            {
              id: "c2-1",
              from: "them",
              senderName: "Ahmed",
              senderAvatar: "A",
              text: "Hey! Are you caught up with the latest manga chapter or sticking to the anime?",
              ts: now - day - hour,
            },
            {
              id: "c2-2",
              from: "me",
              text: "Hey Ahmed, read the chapter yesterday and the plot just hit an unreal twist.",
              ts: now - 2 * hour,
              status: "read",
            },
            {
              id: "c2-3",
              from: "me",
              text: "Still super hyped to see that exact scene animated with full voice acting and music.",
              ts: now - 2 * hour + min,
              status: "read",
            },
            {
              id: "c2-4",
              from: "them",
              senderName: "Ahmed",
              senderAvatar: "A",
              text: "Did you watch the new One Piece episode? The visual direction is incredible.",
              ts: now - 20 * min,
            },
            {
              id: "c2-5",
              from: "them",
              senderName: "Ahmed",
              senderAvatar: "A",
              text: "Let me know once you finish it so we can break down that ending theory.",
              ts: now - 19 * min,
            },
            {
              id: "c2-link",
              from: "them",
              senderName: "Ahmed",
              senderAvatar: "A",
              text: "And here is the breakdown post I mentioned on Facebook: https://www.facebook.com/share/p/otaka-anime-theory",
              ts: now - 11 * min,
            },
          ]
        : [
            {
              id: "c2-1",
              from: "them",
              senderName: "أحمد",
              senderAvatar: "أ",
              text: "أهلاً! هل وصلت إلى أحدث فصل في المانجا أم ما زلت تتابع الأنمي؟",
              ts: now - day - hour,
            },
            {
              id: "c2-2",
              from: "me",
              text: "أهلاً أحمد، قرأت الفصل أمس والأحداث دخلت في ذروة غير متوقعة أبداً.",
              ts: now - 2 * hour,
              status: "read",
            },
            {
              id: "c2-3",
              from: "me",
              text: "لكنني ما زلت متحمساً لرؤية نفس المشهد بالصوت والموسيقى في الأنمي.",
              ts: now - 2 * hour + min,
              status: "read",
            },
            {
              id: "c2-4",
              from: "them",
              senderName: "أحمد",
              senderAvatar: "أ",
              text: "هل شاهدت الحلقة الجديدة من One Piece؟ الإخراج البصري فيها مدهش.",
              ts: now - 20 * min,
            },
            {
              id: "c2-5",
              from: "them",
              senderName: "أحمد",
              senderAvatar: "أ",
              text: "إذا انتهيت منها أخبرني لنناقش نظرية النهاية.",
              ts: now - 19 * min,
            },
            {
              id: "c2-link",
              from: "them",
              senderName: "أحمد",
              senderAvatar: "أ",
              text: "وهذا منشور التحليل الذي تحدثت عنه على فيسبوك: https://www.facebook.com/share/p/otaka-anime-theory",
              ts: now - 11 * min,
            },
          ],
    };
  }

  if (chat.id === "c3") {
    return {
      unreadAnchorId: null,
      messages: isEn
        ? [
            {
              id: "c3-sys-1",
              kind: "system",
              from: "them",
              text: "Weekly seasonal schedule & verified simulcast alerts enabled",
              ts: now - day - 3 * hour,
            },
            {
              id: "c3-1",
              from: "them",
              senderName: "Chapter Alerts",
              senderAvatar: "C",
              text: "Reminder: Friday's episode airs at 6:30 PM AST with synchronized official subtitles.",
              ts: now - day - 2 * hour,
            },
            {
              id: "c3-2",
              from: "them",
              senderName: "Chapter Alerts",
              senderAvatar: "C",
              text: "Weekly episode & chapter schedule updated — check the Manga tab for release details.",
              ts: now - 4 * hour,
              reactions: { "👍": { count: 2, mine: false } },
            },
          ]
        : [
            {
              id: "c3-sys-1",
              kind: "system",
              from: "them",
              text: "تم تفعيل إشعارات المواسم الأسبوعية والترجمات المعتمدة",
              ts: now - day - 3 * hour,
            },
            {
              id: "c3-1",
              from: "them",
              senderName: "تنبيهات الفصول",
              senderAvatar: "ت",
              text: "تذكير: تصدر حلقة الجمعة الساعة 6:30 مساءً بتوقيت مكة مع ترجمة عربية متزامنة.",
              ts: now - day - 2 * hour,
            },
            {
              id: "c3-2",
              from: "them",
              senderName: "تنبيهات الفصول",
              senderAvatar: "ت",
              text: "تم تحديث جدول مواعيد الحلقات والفصول لهذا الأسبوع — تفقد قسم المانجا للاطلاع على التفاصيل.",
              ts: now - 4 * hour,
              reactions: { "👍": { count: 2, mine: false } },
            },
          ],
    };
  }

  if (chat.id === "c4") {
    return {
      unreadAnchorId: null,
      messages: isEn
        ? [
            {
              id: "c4-1",
              from: "them",
              senderName: "Sara",
              senderAvatar: "S",
              text: "Good evening! Just finished coloring a new shonen-style portrait in the Drawing Studio.",
              ts: now - day - 3 * hour,
            },
            {
              id: "c4-2",
              from: "me",
              text: "Awesome! Your shading detail has leveled up so much lately — heading in to see it now.",
              ts: now - day - 2 * hour,
              status: "read",
            },
            {
              id: "c4-3",
              from: "them",
              senderName: "Sara",
              senderAvatar: "S",
              text: "Shared a new illustration in the Drawing Studio — would love your feedback on the warm palette!",
              ts: now - 5 * hour,
              reactions: { "❤️": { count: 1, mine: true } },
            },
          ]
        : [
            {
              id: "c4-1",
              from: "them",
              senderName: "سارة",
              senderAvatar: "س",
              text: "مساء الخير! انتهيت للتو من تلوين بورتريه جديد بأسلوب الشونين في غرفة الرسم.",
              ts: now - day - 3 * hour,
            },
            {
              id: "c4-2",
              from: "me",
              text: "رائع! تفاصيل التظليل عندك تحسنت كثيراً في آخر أعمالك، سأدخل لمشاهدتها الآن.",
              ts: now - day - 2 * hour,
              status: "read",
            },
            {
              id: "c4-3",
              from: "them",
              senderName: "سارة",
              senderAvatar: "س",
              text: "شاركت لوحة جديدة في غرفة الرسم — يسعدني سماع رأيك في اختيار الألوان الدافئة.",
              ts: now - 5 * hour,
              reactions: { "❤️": { count: 1, mine: true } },
            },
          ],
    };
  }

  if (chat.id === "c5") {
    return {
      unreadAnchorId: "c5-3",
      messages: isEn
        ? [
            {
              id: "c5-sys-1",
              kind: "system",
              from: "them",
              text: "«Smart Approval» mode enabled — join link requests require admin confirmation",
              ts: now - day - 5 * hour,
            },
            {
              id: "c5-1",
              from: "them",
              senderName: "Kai",
              senderAvatar: "K",
              text: "Hey everyone, what scene from the recent episodes has stayed stuck in your head?",
              ts: now - day - 2 * hour,
            },
            {
              id: "c5-2",
              from: "me",
              text: "Honestly, the quiet dialogue before the final choice hit harder than any battle — brilliant tension building.",
              ts: now - day - hour,
              status: "read",
            },
            {
              id: "c5-3",
              from: "them",
              senderName: "Sara",
              senderAvatar: "S",
              text: "Exactly! Bringing back the classic leitmotif in the closing scene gave the ending massive emotional weight.",
              ts: now - 55 * min,
              reactions: { "🔥": { count: 5, mine: false } },
            },
            {
              id: "c5-4",
              from: "them",
              senderName: "Ahmed",
              senderAvatar: "A",
              text: "We have 2 new join requests via invite code — check the group panel to review them.",
              ts: now - 16 * min,
            },
          ]
        : [
            {
              id: "c5-sys-1",
              kind: "system",
              from: "them",
              text: "وضع «القبول الذكي» مفعّل — طلبات الانضمام عبر الرابط تمر بموافقة المشرف",
              ts: now - day - 5 * hour,
            },
            {
              id: "c5-1",
              from: "them",
              senderName: "كاي",
              senderAvatar: "ك",
              text: "أهلاً بالجميع، برأيكم ما أكثر مشهد عالق في أذهانكم من الحلقات الأخيرة؟",
              ts: now - day - 2 * hour,
            },
            {
              id: "c5-2",
              from: "me",
              text: "بصراحة، الحوار الهادئ قبل القرار الحاسم كان أقوى من أي معركة؛ طريقة بناء التوتر عبقرية.",
              ts: now - day - hour,
              status: "read",
            },
            {
              id: "c5-3",
              from: "them",
              senderName: "سارة",
              senderAvatar: "س",
              text: "بالضبط! وإعادة سماع الألحان القديمة في المشهد الختامي أعطت النهاية ثقلاً عاطفياً كبيراً.",
              ts: now - 55 * min,
              reactions: { "🔥": { count: 5, mine: false } },
            },
            {
              id: "c5-4",
              from: "them",
              senderName: "أحمد",
              senderAvatar: "أ",
              text: "لدينا طلبان جديدان للانضمام عبر رمز الدعوة — راجع لوحة المجموعة لإقرارهما.",
              ts: now - 16 * min,
            },
          ],
    };
  }

  if (chat.id === "c6") {
    return {
      unreadAnchorId: null,
      messages: isEn
        ? [
            {
              id: "c6-1",
              from: "them",
              senderName: "Mohammed",
              senderAvatar: "M",
              text: "Hey! Hit 9/10 today on the «Who Said It?» quote challenge.",
              ts: now - 2 * day + 2 * hour,
            },
            {
              id: "c6-2",
              from: "me",
              text: "Awesome score! Especially the classic anime quotes were pretty tricky.",
              ts: now - 2 * day + 3 * hour,
              status: "read",
            },
            {
              id: "c6-3",
              from: "them",
              senderName: "Mohammed",
              senderAvatar: "M",
              text: "Ready to start the trivia challenge now? Set up a fresh round in the Challenge Arena.",
              ts: now - 6 * hour,
            },
          ]
        : [
            {
              id: "c6-1",
              from: "them",
              senderName: "محمد",
              senderAvatar: "م",
              text: "مرحباً! وصلت اليوم لنتيجة 9/10 في تحدي «من قائل هذه العبارة؟».",
              ts: now - 2 * day + 2 * hour,
            },
            {
              id: "c6-2",
              from: "me",
              text: "نتيجة ممتازة! خصوصاً اقتباسات الأنميات الكلاسيكية كانت صعبة بعض الشيء.",
              ts: now - 2 * day + 3 * hour,
              status: "read",
            },
            {
              id: "c6-3",
              from: "them",
              senderName: "محمد",
              senderAvatar: "م",
              text: "هل نبدأ تحدي المعرفة الآن؟ جهّزت جولة جديدة في غرفة التحدي.",
              ts: now - 6 * hour,
            },
          ],
    };
  }

  if (chat.isGroup) {
    return {
      unreadAnchorId: null,
      messages: isEn
        ? [
            {
              id: `${chat.id}-sys`,
              kind: "system",
              from: "them",
              text:
                chat.joinPolicy === "approval"
                  ? `Created «${chat.name}» with Smart Approval enabled for join requests`
                  : `Group «${chat.name}» created successfully`,
              ts: now - 5 * min,
            },
            {
              id: `${chat.id}-welcome`,
              from: "me",
              text: `Welcome everyone to «${chat.name}»! Share your thoughts and picks here.`,
              ts: now - 2 * min,
              status: "read",
            },
          ]
        : [
            {
              id: `${chat.id}-sys`,
              kind: "system",
              from: "them",
              text:
                chat.joinPolicy === "approval"
                  ? `تم إنشاء «${chat.name}» مع تفعيل القبول الذكي لطلبات الانضمام`
                  : `تم إنشاء مجموعة «${chat.name}» بنجاح`,
              ts: now - 5 * min,
            },
            {
              id: `${chat.id}-welcome`,
              from: "me",
              text: `أهلاً بكم جميعاً في «${chat.name}»! شاركونا آراءكم ومقترحاتكم هنا.`,
              ts: now - 2 * min,
              status: "read",
            },
          ],
    };
  }

  return {
    unreadAnchorId: null,
    messages: isEn
      ? [
          {
            id: `${chat.id}-1`,
            from: "them",
            senderName: chat.name,
            senderAvatar: chat.avatar,
            text: "Hey there! Glad to connect with you on OTAKA.",
            ts: now - 25 * min,
          },
          {
            id: `${chat.id}-2`,
            from: "me",
            text: "Hey! How is your day going so far?",
            ts: now - 10 * min,
            status: "read",
          },
        ]
      : [
          {
            id: `${chat.id}-1`,
            from: "them",
            senderName: chat.name,
            senderAvatar: chat.avatar,
            text: "أهلاً بك! سررت ببدء المحادثة معك في أوتاكو جو.",
            ts: now - 25 * min,
          },
          {
            id: `${chat.id}-2`,
            from: "me",
            text: "أهلاً وسهلاً! كيف يسير يومك اليوم؟",
            ts: now - 10 * min,
            status: "read",
          },
        ],
  };
}
