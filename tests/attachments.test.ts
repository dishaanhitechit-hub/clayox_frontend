// @vitest-environment node
// jsdom's own File cannot be sent with a real Request.
import { describe, expect, it, vi } from "vitest";

import { addAttachment, downloadAttachment } from "@/modules/documents/api";
import { session } from "@/services/session";

import { json } from "./fake-api";

describe("files", () => {
  it("are sent as a form, in the right company", async () => {
    const send = vi.spyOn(session, "authorizedFetch").mockResolvedValue(json({ data: {} }, 201));
    await addAttachment("c1", "d1", new File(["hello"], "note.txt", { type: "text/plain" }));
    const request = send.mock.calls[0]![0];
    expect(new URL(request.url).pathname).toBe("/api/documents/d1/attachments");
    expect(request.headers.get("X-Company-Id")).toBe("c1");
    expect(request.headers.get("Content-Type")).toMatch(/^multipart\/form-data; boundary=/);
    expect(await request.text()).toContain('name="file"; filename="note.txt"');
    send.mockRestore();
  });

  it("are read as they are, even when they look like data", async () => {
    const send = vi.spyOn(session, "authorizedFetch").mockResolvedValue(json({ a: 1 }));
    const file = await downloadAttachment("c1", "d1", "a1");
    expect(await file.text()).toBe('{"a":1}');
    send.mockRestore();
  });
});
