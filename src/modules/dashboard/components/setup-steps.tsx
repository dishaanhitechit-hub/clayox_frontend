"use client";

import { ArrowRight, Circle, CircleCheck } from "lucide-react";
import { useState } from "react";

import { Button, ButtonLink } from "@/components/ui/button";
import { useMe } from "@/contexts/auth-context";
import { useCompany } from "@/contexts/company-context";
import { useCompanyQuery, type Area } from "@/hooks/use-company-data";
import type { Need } from "@/lib/access";
import { cx } from "@/lib/cx";
import { listWorkflows } from "@/modules/approvals/api";
import { listCostCentres } from "@/modules/cost-centres/api";
import { listProducts } from "@/modules/products/api";
import { listProjects } from "@/modules/projects/api";
import { listRequisitions } from "@/modules/requisitions/api";
import { listSuppliers } from "@/modules/suppliers/api";
import type { Page } from "@/types/common";

interface Step {
  title: string;
  text: string;
  href: string;
  action: string;
  /** All of these, to see the page and to add something there. */
  needs: Need[];
  area: Area;
  /** The step is done once this list has something in it. */
  list: (companyId: string) => Promise<Page<unknown>>;
}

const ONE = { page_size: 1 };

/** What a company needs before it can buy, in the order in which it is needed. */
const STEPS: Step[] = [
  {
    title: "Add a project", href: "/projects", action: "Open projects",
    text: "Every requisition and order belongs to a project.",
    needs: ["super-admin"], area: "projects", list: (id) => listProjects(id, ONE),
  },
  {
    title: "Add the products you buy", href: "/products", action: "Open products",
    text: "People choose from these when they ask for something.",
    needs: ["products.create"], area: "products", list: (id) => listProducts(id, ONE),
  },
  {
    title: "Set up CC codes", href: "/cost-centres", action: "Open CC codes",
    text: "They say which budget pays for a purchase.",
    needs: ["anywhere:cost_centres.create"], area: "cost-centres",
    list: (id) => listCostCentres(id, ONE),
  },
  {
    title: "Add a supplier", href: "/suppliers", action: "Open suppliers",
    text: "An order needs a supplier with a GST state.",
    needs: ["suppliers.view", "suppliers.create"], area: "suppliers",
    list: (id) => listSuppliers(id, ONE),
  },
  {
    title: "Decide who approves", href: "/approval-setup", action: "Open approval setup",
    text: "Add a workflow and activate it. Without one, nothing can be approved.",
    needs: ["approvals.view", "approvals.configure"], area: "approvals",
    list: (id) => listWorkflows(id, { ...ONE, status: "ACTIVE" }),
  },
  {
    title: "Raise the first requisition", href: "/requisitions/new", action: "Add requisition",
    text: "Ask for what a project needs, and send it for approval.",
    needs: ["anywhere:requisitions.view", "anywhere:requisitions.create"], area: "requisitions",
    list: (id) => listRequisitions(id, ONE),
  },
];

function useIsDone({ area, list }: Step, enabled: boolean): boolean | undefined {
  const { data } = useCompanyQuery(area, ["any"], list, { enabled });
  return data && data.total > 0;
}

/** For admins of a new company. Gone once everything is done, or when dismissed. */
export function SetupSteps() {
  const me = useMe();
  const { company, access } = useCompany();
  const key = `clayox-setup-dismissed:${me.id}:${company.id}`;
  const [dismissed, setDismissed] = useState(() => isStored(key));
  const [chosen, setChosen] = useState<string | null>(null);

  const mine = STEPS.map((step) =>
    !dismissed && access.isAdmin && step.needs.every((need) => access.has(need)));
  // STEPS never changes, so the hooks always run in the same order.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const done = STEPS.map((step, index) => useIsDone(step, mine[index] ?? false));

  const steps = STEPS.map((step, index) => ({ ...step, done: done[index] }))
    .filter((_, index) => mine[index]);
  // Also hidden when a list cannot be loaded: a wrong tick would be worse.
  if (steps.length === 0 || steps.some((step) => step.done === undefined)) return null;
  const next = steps.find((step) => !step.done);
  if (!next) return null;

  const finished = steps.filter((step) => step.done).length;
  const open = chosen ?? next.title;
  return (
    <section aria-labelledby="setup-title" className="mb-6 rounded-xl bg-menu p-3 sm:p-4">
      <div className="flex items-start justify-between gap-3 px-2">
        <div>
          <h2 id="setup-title" className="text-base font-semibold">Get {company.name} ready</h2>
          <p className="text-muted">{finished} of {steps.length} steps done</p>
        </div>
        <Button look="quiet" onClick={() => { store(key); setDismissed(true); }}>Dismiss</Button>
      </div>
      <div aria-hidden className="mt-3 mb-4 flex gap-1 px-2">
        {steps.map((step, index) => (
          <span key={step.title} className={cx("h-1 grow rounded-full", index < finished ? "bg-ink" : "bg-line")} />
        ))}
      </div>
      <ul className="space-y-1">
        {steps.map((step) => {
          const isOpen = step.title === open;
          const Icon = step.done ? CircleCheck : Circle;
          return (
            <li key={step.title} className={cx("rounded-lg", isOpen && "bg-surface shadow-sm")}>
              <button type="button" aria-expanded={isOpen} onClick={() => setChosen(step.title)}
                className={cx("flex min-h-10 w-full items-center gap-2.5 rounded-lg px-2 text-left", !isOpen && "hover:bg-canvas")}>
                <Icon aria-hidden className={cx("size-4.5 shrink-0", step.done ? "text-ok" : "text-field")} />
                <span className={cx("font-medium", step.done && "text-muted")}>{step.title}</span>
                {step.done && <span className="sr-only">(done)</span>}
              </button>
              {isOpen && (
                <div className="pr-4 pb-4 pl-9">
                  <p className="mb-3 text-muted">{step.text}</p>
                  <ButtonLink href={step.href} look={step.done ? "secondary" : "primary"}>
                    {step.action}<ArrowRight className="size-4" aria-hidden />
                  </ButtonLink>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function isStored(key: string): boolean {
  try {
    return localStorage.getItem(key) !== null;
  } catch {
    return false; // storage can be switched off
  }
}

function store(key: string): void {
  try {
    localStorage.setItem(key, "yes");
  } catch {
    // Then it is back after a reload.
  }
}
