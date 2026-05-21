import { Button } from "@mantine/core";
import { Link } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { EmptyState } from "../components/EmptyState";

export function NotFoundPage() {
  return (
    <AppShell>
      <EmptyState
        title="Page introuvable"
        description="L'URL demandée n'existe pas."
        action={
          <Button component={Link} to="/">
            Retour au dashboard
          </Button>
        }
      />
    </AppShell>
  );
}
