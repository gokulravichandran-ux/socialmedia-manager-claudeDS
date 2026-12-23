import { EmptyState } from '@gokulravichandran-ux/claude-ds';

export function App() {
  return (
    <main>
      <EmptyState
        size="lg"
        headingLevel={2}
        title="No screens yet"
        description="Screens are added one pull request at a time."
      />
    </main>
  );
}
