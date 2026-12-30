import { describe, expect, it } from "vitest";

import { errorFromResponse, readFields, messageOf } from "@/services/api-error";

import { apiError } from "./fake-api";

describe("field errors", () => {
  it("keep their path, also inside a list", () => {
    expect(readFields({ email: ["Wrong."], "items.0.quantity": ["Too much.", "Too long."] }))
      .toEqual({ email: ["Wrong."], "items.0.quantity": ["Too much.", "Too long."] });
  });

  it("about the whole request have no path", () => {
    expect(readFields({ _schema: ["Invalid input."] })).toEqual({ "": ["Invalid input."] });
    expect(readFields(null)).toEqual({});
  });
});

describe("messages", () => {
  it("says plainly that a file is too large", async () => {
    const error = await errorFromResponse(
      apiError(413, "FILE_TOO_LARGE", "The data value transmitted exceeds the capacity limit."),
    );
    expect(error.message).toBe("This file is too large.");
  });

  it("copes with an answer that is not from the API", async () => {
    const error = await errorFromResponse(new Response("Internal Server Error", { status: 500 }));
    expect(error).toMatchObject({ status: 500, code: "SERVER_UNAVAILABLE" });
  });

  it("prefers the reason over the general message", async () => {
    const error = await errorFromResponse(apiError(422, "VALIDATION_ERROR",
      "Some fields are not valid.", { user_id: ["Not an active user of this company."] }));
    expect(messageOf(error)).toBe("Not an active user of this company.");
  });
});
