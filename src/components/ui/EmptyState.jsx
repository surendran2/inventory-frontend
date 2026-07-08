import { FolderOpenIcon } from '@heroicons/react/24/outline';
import Button from './Button';

export default function EmptyState({ 
  title = 'No Data Found', 
  description = 'Get started by creating a new record.',
  actionLabel,
  onAction,
  icon: Icon = FolderOpenIcon
}) {
  return (
    <div className="text-center py-16 px-6 bg-white rounded-xl shadow-sm border border-slate-100">
      <Icon className="mx-auto h-12 w-12 text-slate-300" aria-hidden="true" />
      <h3 className="mt-4 text-sm font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
      {actionLabel && onAction && (
        <div className="mt-6">
          <Button onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
