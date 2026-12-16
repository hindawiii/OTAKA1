import { describe, expect, it } from "bun:test";
import {
  isPrivateOrBlockedHost,
  MAX_PREVIEW_HTML_BYTES,
  readTextWithByteLimit,
  validateExternalPreviewUrl,
  verifyPublicHostWithDns,
} from "./link-preview.server";

describe("link-preview SSRF & DoS hardening", () => {
  it("blocks private, loopback, metadata, and IPv4-mapped IPv6 targets", () => {
    const blocked = [
      "http://localhost/admin",
      "http://127.0.0.1:8080/secret",
      "http://10.0.0.5/",
      "http://172.16.12.1/",
      "http://192.168.1.1/",
      "http://169.254.169.254/latest/meta-data/",
      "http://[::1]/",
      "http://[::ffff:127.0.0.1]/",
      "http://[::ffff:169.254.169.254]/",
      "http://[fe80::1]/",
      "http://[fc00::1]/",
      "ftp://example.com/file",
      "https://user:pass@example.com/",
    ];

    for (const url of blocked) {
      expect(validateExternalPreviewUrl(url)).toBeNull();
    }

    expect(isPrivateOrBlockedHost("metadata.google.internal")).toBe(true);
    expect(isPrivateOrBlockedHost("::ffff:7f00:1")).toBe(true);
    expect(validateExternalPreviewUrl("https://example.com/article")).not.toBeNull();
  });

  it("validates DNS resolution results before allowing network fetch", async () => {
    const rebindToLoopback = async () => [{ address: "127.0.0.1", family: 4 }];
    const rebindToMetadata = async () => [{ address: "169.254.169.254", family: 4 }];
    const rebindToPrivateIpv6 = async () => [{ address: "::ffff:10.0.0.2", family: 6 }];
    const mixedPublicAndPrivate = async () => [
      { address: "93.184.216.34", family: 4 },
      { address: "192.168.0.10", family: 4 },
    ];
    const publicDns = async () => [{ address: "93.184.216.34", family: 4 }];

    expect(await verifyPublicHostWithDns("evil.example", rebindToLoopback)).toBe(false);
    expect(await verifyPublicHostWithDns("evil.example", rebindToMetadata)).toBe(false);
    expect(await verifyPublicHostWithDns("evil.example", rebindToPrivateIpv6)).toBe(false);
    expect(await verifyPublicHostWithDns("evil.example", mixedPublicAndPrivate)).toBe(false);
    expect(await verifyPublicHostWithDns("evil.example", async () => [])).toBe(false);
    expect(
      await verifyPublicHostWithDns("evil.example", async () => {
        throw new Error("ENOTFOUND");
      }),
    ).toBe(false);
    expect(await verifyPublicHostWithDns("example.com", publicDns)).toBe(true);
  });

  it("caps HTML streaming reads at 120 KB and cancels excess stream chunks", async () => {
    let chunksPulled = 0;
    let canceled = false;
    const chunkSize = 32 * 1024;
    const stream = new ReadableStream({
      pull(controller) {
        chunksPulled += 1;
        controller.enqueue(new Uint8Array(chunkSize).fill(65));
        if (chunksPulled >= 20) {
          controller.close();
        }
      },
      cancel() {
        canceled = true;
      },
    });

    const response = new Response(stream, {
      status: 200,
      headers: { "content-type": "text/html" },
    });

    const text = await readTextWithByteLimit(response, MAX_PREVIEW_HTML_BYTES);
    expect(MAX_PREVIEW_HTML_BYTES).toBe(120 * 1024);
    expect(Buffer.byteLength(text, "utf8")).toBe(MAX_PREVIEW_HTML_BYTES);
    expect(canceled).toBe(true);
    expect(chunksPulled).toBeLessThan(8);
  });
});
