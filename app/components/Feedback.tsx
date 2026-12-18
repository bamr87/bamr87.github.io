// "Improve this page": a floating button on every page that opens one dialog
// and files a pre-filled issue in this repository, labelled page-feedback
// (feature PROFILE-006, UPS-FE-13). The button is a real link to the same
// issue form, so it works before the app loads and for readers without JavaScript.
import { useState } from 'react';
import { useLocation } from 'react-router';
import { Button, Group, Modal, Radio, Stack, Text, Textarea } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconBrandGithub, IconMessage2 } from '@tabler/icons-react';
import meta from 'virtual:site/meta';
import { FEEDBACK_TYPES, issueUrl, type FeedbackType } from '../lib/feedback';
import classes from './Feedback.module.css';

const { site } = meta;

export function Feedback() {
  const { pathname } = useLocation();
  const [opened, { open, close }] = useDisclosure(false);
  const [type, setType] = useState<FeedbackType>('improve-page');
  const [description, setDescription] = useState('');

  const page = { repository: site.repository, template: site.feedback.template, labels: site.feedback.labels, pageUrl: site.url + pathname, pageTitle: typeof document === 'undefined' ? pathname : document.title.split(' | ')[0] };
  const environment = typeof navigator === 'undefined' ? undefined : `${navigator.userAgent} · ${window.innerWidth}×${window.innerHeight} · ${document.documentElement.getAttribute('data-theme') ?? 'auto'} theme`;

  return (
    <>
      <a
        id="pageFeedbackFab"
        className={`${classes.fab} no-print`}
        href={issueUrl(page)}
        data-pf-open
        rel="noopener"
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // let "open in a new tab" through
          e.preventDefault();
          open();
        }}
      >
        <IconMessage2 size={18} aria-hidden />
        <span className={classes.fabLabel}>Improve this page</span>
      </a>
      <Modal opened={opened} onClose={close} title="Share feedback" centered zIndex={1096}>
        <Stack gap="md" id="pageFeedbackModal">
          <Text size="sm" c="dimmed">
            This opens a pre-filled issue on GitHub for <strong>{pathname}</strong>. Nothing is sent until you submit it there.
          </Text>
          <Radio.Group label="What kind of feedback?" value={type} onChange={(v) => setType(v as FeedbackType)}>
            <Stack gap={6} mt={6}>
              {FEEDBACK_TYPES.map((t) => <Radio key={t.value} className="pf-type" value={t.value} label={t.label} />)}
            </Stack>
          </Radio.Group>
          <Textarea label="What would you change?" description="Optional here. You can also write it on GitHub." autosize minRows={3} maxRows={8} value={description} onChange={(e) => setDescription(e.currentTarget.value)} />
          <Group justify="flex-end">
            <Button variant="default" onClick={close}>Cancel</Button>
            <Button component="a" href={issueUrl({ ...page, type, description, environment })} target="_blank" rel="noopener" leftSection={<IconBrandGithub size={16} aria-hidden />} onClick={close}>
              Continue on GitHub
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
