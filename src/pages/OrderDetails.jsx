import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { orderService } from '../services/orderService';
import Card from '../components/ui/Card';
import Table from '../components/ui/Table';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorState from '../components/ui/ErrorState';
import { format } from 'date-fns';

export default function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  const fetchOrderDetails = async () => {
    setIsLoading(true);
    setIsError(false);
    try {
      const data = await orderService.getOrder(id);
      setOrder(data);
    } catch (error) {
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [id]);

  const columns = [
    { label: 'Product' },
    { label: 'Quantity' },
    { label: 'Unit Price' },
    { label: 'Subtotal' },
  ];

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center pt-20">
        <LoadingSpinner className="w-8 h-8" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="max-w-3xl mx-auto pt-10">
        <ErrorState 
          title="Order Not Found" 
          description="The order you are looking for does not exist or there was an error fetching it."
          onRetry={fetchOrderDetails}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center space-x-4">
        <button 
          onClick={() => navigate('/orders')}
          className="p-2 rounded-full hover:bg-slate-200 transition-colors"
        >
          <ArrowLeftIcon className="w-5 h-5 text-slate-600" />
        </button>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Order #{order.order_number}</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card className="p-0 overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100 bg-slate-50">
              <h3 className="text-lg font-medium leading-6 text-slate-900">Items Ordered</h3>
            </div>
            <Table
              isLoading={false}
              columns={columns}
              data={order.items || []}
              keyField="id"
              renderRow={(item) => (
                <>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-slate-900">{item.product?.name || 'Unknown Product'}</div>
                    <div className="text-sm text-slate-500">SKU: {item.product?.sku || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                    {item.quantity}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                    ${parseFloat(item.unit_price).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900">
                    ${parseFloat(item.subtotal).toFixed(2)}
                  </td>
                </>
              )}
            />
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-medium text-slate-900 mb-4">Summary</h3>
            <dl className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <dt className="text-slate-500">Date</dt>
                <dd className="font-medium text-slate-900">
                  {order.created_at ? format(new Date(order.created_at), 'MMM dd, yyyy h:mm a') : 'N/A'}
                </dd>
              </div>
              <div className="flex items-center justify-between text-sm">
                <dt className="text-slate-500">Total Items</dt>
                <dd className="font-medium text-slate-900">{order.items?.length || 0}</dd>
              </div>
              <div className="pt-4 flex items-center justify-between border-t border-slate-100">
                <dt className="text-base font-medium text-slate-900">Total Amount</dt>
                <dd className="text-xl font-bold text-primary-600">${parseFloat(order.total_amount).toFixed(2)}</dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}
