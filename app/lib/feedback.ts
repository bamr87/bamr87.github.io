// The address of a pre-filled GitHub issue for the "Improve this page" dialog.
// No token and no server: the reader lands on github.com's own form and submits
// there (the fleet feedback contract's `url` mode, UPS-FB-01).

export const FEEDBACK_TYPES = [
  { value: 'fix-page', label: 'Report a problem', option: 'Report a problem (fix-page)' },
  { value: 'improve-page', label: 'Improve this page', option: 'Improve this page (improve-page)' },
  { value: 'update-page', label: 'Flag outdated content', option: 'Flag outdated content (update-page)' },
  { value: 'accessibility', label: 'Accessibility issue', option: 'Accessibility issue (accessibility)' },
  { value: 'ui-ux', label: 'UI / UX improvement', option: 'UI / UX improvement (ui-ux)' },
  { value: 'question', label: 'Ask a question', option: 'Ask a question (question)' },
] as const;

export type FeedbackType = (typeof FEEDBACK_TYPES)[number]['value'];

export interface FeedbackInput {
  repository: string;
  template: string;
  labels: string[];
  pageUrl: string;
  pageTitle: string;
  type?: FeedbackType;
  description?: string;
  environment?: string;
}

/** github.com/<repo>/issues/new with the issue form's fields filled in by id. */
export function issueUrl(input: FeedbackInput): string {
  const type = FEEDBACK_TYPES.find((t) => t.value === input.type) ?? FEEDBACK_TYPES[1];
  const params = new URLSearchParams({
    template: input.template,
    labels: input.labels.join(','),
    title: `[Page feedback] ${input.pageTitle}`.slice(0, 180),
    type: type.option,
    url: input.pageUrl,
  });
  if (input.description?.trim()) params.set('description', input.description.trim().slice(0, 4000));
  if (input.environment) params.set('environment', input.environment);
  return `https://github.com/${input.repository}/issues/new?${params.toString()}`;
}
