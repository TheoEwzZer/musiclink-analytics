import { Alert, Container } from "@mantine/core";
import { IconAlertCircle } from "@tabler/icons-react";
import {
  ErrorBoundary as ReactErrorBoundary,
  type FallbackProps,
} from "react-error-boundary";
import type { ReactNode } from "react";

function Fallback({ error }: Readonly<FallbackProps>) {
  return (
    <Container size="lg" mt="xl">
      <Alert
        title="Une erreur inattendue est survenue"
        color="red"
        icon={<IconAlertCircle size={16} />}
      >
        {error instanceof Error ? error.message : "Erreur inconnue"}
      </Alert>
    </Container>
  );
}

export function ErrorBoundary({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <ReactErrorBoundary FallbackComponent={Fallback}>
      {children}
    </ReactErrorBoundary>
  );
}
