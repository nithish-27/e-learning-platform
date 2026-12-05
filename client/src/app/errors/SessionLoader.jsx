// SCR-G03. Shown until the session is known; nothing protected renders before that.
import { Button, Center, Loader, Stack, Text } from '@mantine/core';
import { useAuth } from '../../hooks/useAuth.js';

export function SessionLoader() {
  const { status, limited, retry } = useAuth();
  return (
    <Center mih="60vh" p="md">
      {status === 'offline' ? (
        <Stack align="center">
          <Text ta="center">
            {limited
              ? 'Too many requests. Wait a moment, then retry.'
              : 'Could not reach the server. Check your connection.'}
          </Text>
          <Button onClick={retry}>Retry</Button>
        </Stack>
      ) : (
        <Loader aria-label="Loading your session" />
      )}
    </Center>
  );
}
