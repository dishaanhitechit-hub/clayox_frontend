import { describe, expect, it } from "vitest";

import { errorFromResponse, flattenFields, messageOf } from "@/services/api-error";

import { apiError } from "./fake-api";

describe("field errors", () => {
  it("reads both shapes the API uses", () => {
    const expected = { email: ["Not a valid email address."] };
    expect(flattenFields({ json: { email: ["Not a valid email address."] } })).toEqual(expected);
    expect(flattenFields({ email: ["Not a valid email address."] })).toEqual(expected);
  });

  it("keeps the path of nested items, and record-level errors", () => {
    expect(flattenFields({
      json: { assignments: { 0: { role_id: ["Not a valid UUID."] } }, _schema: ["Invalid input."] },
    })).toEqual({ "assignments.0.role_id": ["Not a valid UUID."], "": ["Invalid input."] });
  });

  it("does not mistake a real field for a location", () => {
    expect(flattenFields({ path: ["Wrong."] })).toEqual({ path: ["Wrong."] });
    expect(flattenFields(null)).toEqual({});
  });
});

describe("messages", () => {
  it("explains rate limits instead of showing the rule", async () => {
    const error = await errorFromResponse(
      apiError(429, "TOO_MANY_REQUESTS", "5 per 15 minute", null, { "Retry-After": "840" }),
    );
    expect(error.message).toBe("Too many attempts. Try again in 14 minutes.");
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
