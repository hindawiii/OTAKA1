import { createFileRoute, redirect } from "@tanstack/react-router";
import OtakuGoAuth from "@/components/OtakuGoAuth";
import { CONTENT_REVIEW_MODE } from "@/lib/access-mode";

export const Route = createFileRoute("/auth")({
  beforeLoad: () => {
    if (CONTENT_REVIEW_MODE) throw redirect({ to: "/dashboard", replace: true });
  },
  head: () => ({
    meta: [
      { title: "OTAKA — تسجيل الدخول" },
      { name: "description", content: "سجّل الدخول أو أنشئ حسابك للانضمام إلى مجتمع OTAKA." },
      { property: "og:title", content: "OTAKA — تسجيل الدخول" },
      { property: "og:description", content: "حساب واحد لاستكشاف مجتمع OTAKA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OtakuGoAuth,
});
