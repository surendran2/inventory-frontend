import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusIcon, EyeIcon } from '@heroicons/react/24/outline';
import { orderService } from '../services/orderService';
import Button from '../components/ui/Button';
import SearchBox from '../components/ui/SearchBox';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import ErrorState from '../components/ui/ErrorState';
import { format } from 'date-fns';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const fetchOrders = async () => {
    setIsLoading(true);
    setIsError(false);
    try {
      const data = await orderService.getOrders();
      setOrders(data);
    } catch (error) {
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const filteredAndSortedOrders = useMemo(() => {
    return orders
      .filter(o => 
        (o.order_number || '').toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
  }, [orders, searchTerm]);

  const columns = [
    { label: 'Order Number' },
    { label: 'Date' },
    { label: 'Items Count' },
    { label: 'Total' },
    { label: 'Action', className: 'text-right' },
  ];

  if (isError) {
    return <ErrorState onRetry={fetchOrders} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Orders</h1>
        <Button onClick={() => navigate('/orders/create')} icon={PlusIcon}>
          Create Order
        </Button>
      </div>

      <div className="flex w-full md:w-1/3">
        <SearchBox 
          placeholder="Search by order number..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <Table
        isLoading={isLoading}
        columns={columns}
        data={filteredAndSortedOrders}
        keyField="id"
        renderRow={(order) => (
          <>
            <td className="px-6 py-4 whitespace-nowrap">
              <div className="font-medium text-slate-900">{order.order_number}</div>
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
              {order.created_at ? format(new Date(order.created_at), 'MMM dd, yyyy') : 'N/A'}
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
              <Badge variant="gray">{order.items_count || order.items?.length || 0} items</Badge>
            </td>
            <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900">
              ${parseFloat(order.total_amount).toFixed(2)}
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
              <button 
                onClick={() => navigate(`/orders/${order.id}`)}
                className="text-primary-600 hover:text-primary-900 inline-flex items-center transition-colors"
              >
                <EyeIcon className="w-5 h-5 mr-1" />
                View Details
              </button>
            </td>
          </>
        )}
      />
    </div>
  );
}
