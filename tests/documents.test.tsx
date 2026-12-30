import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RevisionContent } from "@/modules/documents/components/document-revisions";
import { words } from "@/lib/words";
import { pathWords } from "@/modules/documents/wording";
import { formatAmount, formatSize } from "@/utils/format";

describe("words for a document", () => {
  it("come from the API's names", () => {
    expect(words("PENDING_APPROVAL")).toBe("Pending approval");
    expect(pathWords("items[2].unit_price")).toBe("Items 2 › Unit price");
  });

  it("keep an amount exact", () => {
    expect(formatAmount("90071992547409931.25", "INR")).toBe("₹90,07,19,92,54,74,09,931.25");
    expect(formatSize(1536)).toBe("1.5 KB");
  });
});

describe("a revision", () => {
  it("shows any content without knowing its fields", () => {
    render(<RevisionContent revision={{
      revision_no: 2, created_at: "2026-12-28T07:00:00Z", change_count: 1,
      created_by: { id: "u1", full_name: "Asha" },
      snapshot: {
        subject: "Cement", urgent: false, note: null, quantity: 0,
        items: [{ id: "row-id", name: "Sand", quantity: "5" }],
      },
      changes: [{ path: "items[1].quantity", before: "8", after: "5" }],
    }} />);
    expect(screen.getByText("Items 1 › Quantity")).toBeInTheDocument();
    expect(screen.getByText("8")).toBeInTheDocument();
    expect(screen.getByText("Sand")).toBeInTheDocument();
    expect(screen.getByText("No")).toBeInTheDocument();
    expect(screen.getByText("0")).toBeInTheDocument(); // zero is a value, not "nothing"
    expect(screen.queryByText("row-id")).not.toBeInTheDocument();
  });
});
