// The analytics question, asked once. Production only: a local preview never
// loads a tracker.
import { useEffect, useState } from 'react';
import { Button, Group, Paper, Text } from '@mantine/core';
import meta from 'virtual:site/meta';
import { loadAnalytics, optedOutByBrowser, readChoice, writeChoice, type Choice } from '../lib/consent';
import classes from './Consent.module.css';

const GA4 = meta.site.analytics?.ga4;
const storage = () => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

export function Consent() {
  const [ask, setAsk] = useState(false);

  useEffect(() => {
    if (!GA4 || !import.meta.env.PROD || window.location.hostname !== new URL(meta.site.url).hostname || optedOutByBrowser()) return;
    const choice = readChoice(storage());
    if (choice === 'granted') loadAnalytics(GA4);
    else if (choice === null) setAsk(true);
  }, []);

  if (!ask || !GA4) return null;
  const answer = (choice: Choice) => {
    writeChoice(storage(), choice);
    if (choice === 'granted') loadAnalytics(GA4);
    setAsk(false);
  };

  return (
    <Paper className={`${classes.banner} no-print`} role="region" aria-label="Analytics consent" shadow="md" p="md">
      <Text size="sm">
        <strong>Anonymous usage statistics?</strong> With your OK this site loads Google Analytics to see which pages are read. No ads, and nothing loads if you decline.
      </Text>
      <Group gap="xs" mt="sm" justify="flex-end">
        <Button size="xs" variant="default" onClick={() => answer('denied')}>Decline</Button>
        <Button size="xs" onClick={() => answer('granted')}>Allow</Button>
      </Group>
    </Paper>
  );
}
