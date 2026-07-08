import { useState, useEffect } from 'react';
import { ChartBarIcon, CubeIcon, ShoppingCartIcon } from '@heroicons/react/24/outline';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { orderService } from '../services/orderService';
import { productService } from '../services/productService';
import { format } from 'date-fns';

const chartData = [
  { name: 'Mon', revenue: 4000 },
  { name: 'Tue', revenue: 3000 },
  { name: 'Wed', revenue: 5000 },
  { name: 'Thu', revenue: 2780 },
  { name: 'Fri', revenue: 6890 },
  { name: 'Sat', revenue: 8390 },
  { name: 'Sun', revenue: 10490 },
];

export default function Dashboard() {
  const [recentOrders, setRecentOrders] = useState([]);
  const [stats, setStats] = useState([
    { name: 'Total Revenue', value: '$45,231.89', icon: ChartBarIcon, change: '+20.1%', changeType: 'positive' },
    { name: 'Active Products', value: '1,204', icon: CubeIcon, change: '+10.5%', changeType: 'positive' },
    { name: 'Total Orders', value: '425', icon: ShoppingCartIcon, change: '-3.2%', changeType: 'negative' },
  ]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersRes, productsRes] = await Promise.all([
          orderService.getOrders().catch(() => []),
          productService.getProducts().catch(() => [])
        ]);
        
        const orders = Array.isArray(ordersRes) ? ordersRes : [];
        const products = Array.isArray(productsRes) ? productsRes : [];
        
        setRecentOrders(orders.slice(0, 5));
        
        // Update stats if we have data
        if (orders.length > 0) {
          const totalRevenue = orders.reduce((sum, order) => sum + parseFloat(order.total_amount || 0), 0);
          setStats(current => [
            { ...current[0], value: `$${totalRevenue.toFixed(2)}` },
            { ...current[1], value: products.length.toString() },
            { ...current[2], value: orders.length.toString() }
          ]);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((item, index) => (
          <motion.div
            key={item.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <Card className="p-6 relative overflow-hidden group">
              <div className="flex items-center">
                <div className="p-3 rounded-xl bg-primary-50 text-primary-600 group-hover:scale-110 group-hover:bg-primary-100 transition-all duration-300">
                  <item.icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-slate-500 truncate">{item.name}</dt>
                    <dd className="flex items-baseline pb-1">
                      <p className="text-2xl font-semibold text-slate-900">{item.value}</p>
                      <p
                        className={`ml-2 flex items-baseline text-sm font-semibold ${
                          item.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {item.change}
                      </p>
                    </dd>
                  </dl>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 h-[400px] flex flex-col bg-white border border-slate-100 shadow-sm">
           <h3 className="text-base font-semibold text-slate-900 mb-4">Revenue Overview</h3>
           <div className="flex-1 w-full">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                 <defs>
                   <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                     <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                 <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                 <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} tickFormatter={(value) => `$${value}`} />
                 <Tooltip 
                   contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                   formatter={(value) => [`$${value}`, 'Revenue']}
                 />
                 <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
               </AreaChart>
             </ResponsiveContainer>
           </div>
        </Card>
        
        <Card className="p-6 h-[400px] flex flex-col bg-white border border-slate-100 shadow-sm overflow-hidden">
           <h3 className="text-base font-semibold text-slate-900 mb-4">Recent Orders</h3>
           <div className="flex-1 overflow-y-auto pr-2">
             {recentOrders.length === 0 ? (
               <div className="h-full flex flex-col items-center justify-center text-slate-400">
                 <ShoppingCartIcon className="h-12 w-12 opacity-50 mb-2" />
                 <p className="text-sm">No recent orders found</p>
               </div>
             ) : (
               <div className="space-y-4">
                 {recentOrders.map((order) => (
                   <div key={order.id} className="flex items-center justify-between p-4 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors">
                     <div>
                       <p className="font-medium text-slate-900 text-sm">{order.order_number}</p>
                       <p className="text-xs text-slate-500 mt-1">
                         {order.created_at ? format(new Date(order.created_at), 'MMM dd, yyyy') : 'N/A'}
                       </p>
                     </div>
                     <div className="text-right">
                       <p className="font-semibold text-slate-900">${parseFloat(order.total_amount).toFixed(2)}</p>
                       <Badge variant="gray" className="mt-1">
                         {order.items_count || order.items?.length || 0} items
                       </Badge>
                     </div>
                   </div>
                 ))}
               </div>
             )}
           </div>
        </Card>
      </div>
    </div>
  );
}
