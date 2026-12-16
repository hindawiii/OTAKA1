import type { I18nDictionary } from "../../types";
import { enCommonDict } from "./common";
import { enDashboardDict } from "./dashboard";
import { enChatDict } from "./chat";
import { enAnimeDict } from "./anime";
import { enRoomsDict } from "./rooms";

export const enDict: I18nDictionary = {
  ...enCommonDict,
  dashboard: enDashboardDict,
  chat: enChatDict,
  anime: enAnimeDict,
  rooms: enRoomsDict,
};
