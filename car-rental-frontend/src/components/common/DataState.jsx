import { Loader2 } from 'lucide-react';
import { EmptyState } from './EmptyState';
import { Button } from './Button';

// What a screen shows before its data is there: loading, or the error with a retry
export function DataState({ query }) {
  if (query.error) {
    return (
      <EmptyState
        title="Could not load this page"
        description={query.error.message}
        action={
          <Button size="sm" variant="secondary" onClick={query.refetch}>
            Try Again
          </Button>
        }
      />
    );
  }
  return (
    <div className="flex justify-center p-8" role="status">
      <Loader2 className="w-6 h-6 animate-spin text-gold-dark" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
