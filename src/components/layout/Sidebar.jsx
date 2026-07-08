import { NavLink } from 'react-router-dom';
import { 
  HomeIcon, 
  CubeIcon, 
  ShoppingCartIcon,
  PlusCircleIcon
} from '@heroicons/react/24/outline';
import { twMerge } from 'tailwind-merge';

const navigation = [
  { name: 'Dashboard', href: '/', icon: HomeIcon },
  { name: 'Products', href: '/products', icon: CubeIcon },
  { name: 'Orders', href: '/orders', icon: ShoppingCartIcon },
  { name: 'Create Order', href: '/orders/create', icon: PlusCircleIcon },
];

export default function Sidebar({ className = '' }) {
  return (
    <div className={twMerge('flex flex-col flex-grow bg-white border-r border-slate-200 pt-5 pb-4 overflow-y-auto', className)}>
      <div className="mt-5 flex-grow flex flex-col">
        <nav className="flex-1 px-4 space-y-2 bg-white" aria-label="Sidebar">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              className={({ isActive }) =>
                twMerge(
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                  'group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={twMerge(
                      isActive ? 'text-primary-600' : 'text-slate-400 group-hover:text-slate-500',
                      'mr-3 flex-shrink-0 h-5 w-5 transition-colors'
                    )}
                    aria-hidden="true"
                  />
                  {item.name}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
