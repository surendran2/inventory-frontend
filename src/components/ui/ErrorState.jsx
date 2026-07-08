import { ExclamationCircleIcon } from '@heroicons/react/24/outline';
import Button from './Button';

export default function ErrorState({ 
  title = 'Something went wrong', 
  description = 'There was an error loading the data. Please try again.',
  onRetry 
}) {
  return (
    <div className="text-center py-16 px-6 bg-white rounded-xl shadow-sm border border-red-100">
      <ExclamationCircleIcon className="mx-auto h-12 w-12 text-red-400" aria-hidden="true" />
      <h3 className="mt-4 text-sm font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
      {onRetry && (
        <div className="mt-6">
          <Button variant="secondary" onClick={onRetry}>
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
}
