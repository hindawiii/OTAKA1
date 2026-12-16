import type { I18nDictionary } from "../../types";
import { arCommonDict } from "./common";
import { arDashboardDict } from "./dashboard";
import { arChatDict } from "./chat";
import { arAnimeDict } from "./anime";
import { arRoomsDict } from "./rooms";

export const arDict: I18nDictionary = {
  ...arCommonDict,
  dashboard: arDashboardDict,
  chat: arChatDict,
  anime: arAnimeDict,
  rooms: arRoomsDict,
};
