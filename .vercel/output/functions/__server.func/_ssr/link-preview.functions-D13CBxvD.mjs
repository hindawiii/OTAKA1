import { c as createServerRpc } from "./createServerRpc-rZbSpCXD.mjs";
import { a as createServerFn } from "./server-C933B1jx.mjs";
import "../_libs/react.mjs";
import "node:async_hooks";
import "../_libs/h3-v2.mjs";
import "../_libs/rou3.mjs";
import "../_libs/srvx.mjs";
import "node:stream";
import "../_libs/tanstack__router-core.mjs";
import "../_libs/tanstack__history.mjs";
import "../_libs/seroval.mjs";
import "../_libs/cookie-es.mjs";
import "../_libs/seroval-plugins.mjs";
import "../_libs/tanstack__react-router.mjs";
import "../_libs/react-dom.mjs";
import "util";
import "crypto";
import "async_hooks";
import "stream";
import "../_libs/isbot.mjs";
const fetchLinkPreview_createServerFn_handler = createServerRpc({
  id: "fad1c5bf3ad558accee7f5dbb6793876830679215d2a8355fc7fef43bea761d1",
  name: "fetchLinkPreview",
  filename: "src/lib/link-preview.functions.ts"
}, (opts) => fetchLinkPreview.__executeServer(opts));
const fetchLinkPreview = createServerFn({
  method: "POST"
}).inputValidator((input) => {
  const url = typeof input?.url === "string" ? input.url.trim() : "";
  if (!url || url.length > 2048) {
    throw new Error("valid url required");
  }
  return {
    url
  };
}).handler(fetchLinkPreview_createServerFn_handler, async ({
  data
}) => {
  const {
    resolveLinkPreview
  } = await import("./link-preview.server-Bj1vB8KR.mjs");
  const preview = await resolveLinkPreview(data.url);
  return {
    preview
  };
});
export {
  fetchLinkPreview_createServerFn_handler
};
