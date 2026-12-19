import { describe, expect, it } from 'vitest';
import { issueUrl } from './feedback';

describe('issueUrl', () => {
  const base = { repository: 'bamr87/bamr87.github.io', template: 'page_feedback.yml', labels: ['page-feedback'], pageUrl: 'https://bamr87.github.io/projects/', pageTitle: 'Projects' };

  it('opens this repo’s page-feedback form, labelled and with the page named', () => {
    const url = new URL(issueUrl(base));
    expect(url.origin + url.pathname).toBe('https://github.com/bamr87/bamr87.github.io/issues/new');
    expect(url.searchParams.get('template')).toBe('page_feedback.yml');
    expect(url.searchParams.get('labels')).toBe('page-feedback');
    expect(url.searchParams.get('url')).toBe('https://bamr87.github.io/projects/');
    expect(url.searchParams.get('title')).toBe('[Page feedback] Projects');
    expect(url.searchParams.get('type')).toBe('Improve this page (improve-page)');
  });

  it('carries the reader’s words and chosen type, bounded', () => {
    const url = new URL(issueUrl({ ...base, type: 'fix-page', description: `  ${'x'.repeat(5000)}  ` }));
    expect(url.searchParams.get('type')).toBe('Report a problem (fix-page)');
    expect(url.searchParams.get('description')).toHaveLength(4000);
  });
});
