import { Award, MessagesSquare, Tv, Users } from "lucide-react";
import type { SmartNotification } from "@/lib/smart-notifications";

export function getNotifMeta(cat: SmartNotification["category"]) {
  if (cat === "group") return { Icon: Users, tone: "group" as const };
  if (cat === "anime") return { Icon: Tv, tone: "anime" as const };
  if (cat === "achievement") return { Icon: Award, tone: "achievement" as const };
  return { Icon: MessagesSquare, tone: "message" as const };
}
