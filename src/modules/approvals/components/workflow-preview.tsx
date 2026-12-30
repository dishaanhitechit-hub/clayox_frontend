"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { ComboboxField, TextField } from "@/components/form/fields";
import { Form } from "@/components/form/form";
import { Section } from "@/components/ui/section";
import { Alert } from "@/components/ui/states";
import { useCompany } from "@/contexts/company-context";
import { money, optionalChoice, requiredChoice } from "@/lib/fields";
import type { Preview } from "@/modules/approvals/api";
import { usePeople, usePreviewWorkflow } from "@/modules/approvals/hooks";
import { bandWords, completionWords, levelName } from "@/modules/approvals/wording";
import { departmentOptions } from "@/modules/departments/api";
import { projectOptions } from "@/modules/projects/api";

const schema = z.object({
  project_id: requiredChoice, amount: money, department_id: optionalChoice,
  requester_user_id: optionalChoice,
});

export function WorkflowPreview({ workflowId }: { workflowId: string }) {
  const { company, access } = useCompany();
  const people = usePeople();
  const preview = usePreviewWorkflow(workflowId);
  const [result, setResult] = useState<Preview | null>(null);
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { project_id: "", amount: "", department_id: null, requester_user_id: null },
  });
  const { control } = form;
  return (
    <Section title="Try it out" description="Who would approve an example document today? Nothing is saved.">
      <div className="grid gap-6 p-4 sm:p-5 lg:grid-cols-2">
        <Form form={form} submit="Show approvers"
          onSubmit={async (values) => {
            setResult(null);
            setResult(await preview.mutateAsync(values));
          }}>
          <ComboboxField control={control} name="project_id" label="Project"
            source={[company.id, "projects"]} load={(q) => projectOptions(company.id, q)} />
          <TextField control={control} name="amount" label="Amount" inputMode="decimal" />
          <ComboboxField control={control} name="department_id" label="Department" optional
            source={[company.id, "departments"]} load={(q) => departmentOptions(company.id, q)} />
          {(access.approves || access.can("approvals.configure")) && (
            <ComboboxField control={control} name="requester_user_id" label="Requester" optional
              hint="Nobody approves their own document."
              source={[company.id, "people"]} load={people} />
          )}
        </Form>
        <div aria-live="polite">
          {result && (
            <>
              <p className="font-semibold">{bandWords(result)}</p>
              <ol className="mt-3 space-y-3">
                {result.levels.map((level) => (
                  <li key={level.level_no}>
                    <p className="font-medium">{levelName(level)}</p>
                    {level.problem && <Alert tone="warn" className="mt-1">{level.problem}</Alert>}
                    <ul className="list-inside list-disc">
                      {level.approvers.map((person) => (
                        <li key={person.id}>
                          {person.full_name}
                          {person.on_behalf_of && ` for ${person.on_behalf_of.full_name}`}
                        </li>
                      ))}
                    </ul>
                    {level.approvers.length > 1 && (
                      <p className="text-sm text-muted">{completionWords(level)}</p>
                    )}
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
      </div>
    </Section>
  );
}
