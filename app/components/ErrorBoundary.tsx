// Recover in place: a page that throws shows what went wrong and offers a way
// on, and the rest of the site keeps working (UPS-FE-16).
import { Component, type ReactNode } from 'react';
import { Alert, Button, Group, Stack } from '@mantine/core';

interface Props {
  resetKey: string;
  children: ReactNode;
}
interface State {
  error: Error | null;
  key: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null, key: this.props.resetKey };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error };
  }

  static getDerivedStateFromProps(props: Props, state: State): Partial<State> | null {
    // Moving to another page clears the error.
    return props.resetKey !== state.key ? { error: null, key: props.resetKey } : null;
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <Stack maw={640} mx="auto" p="xl" gap="md">
        <Alert color="red" title="This page could not be shown">
          {this.state.error.message || 'Something went wrong while drawing it.'}
        </Alert>
        <Group>
          <Button onClick={() => this.setState({ error: null })}>Try again</Button>
          <Button variant="default" component="a" href="/">Go home</Button>
        </Group>
      </Stack>
    );
  }
}
