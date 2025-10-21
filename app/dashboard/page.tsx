import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import {
  Users,
  Building2,
  Package,
  FileText,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  // Fetch stats
  const [
    clientCount,
    vendorCount,
    productCount,
    quoteCount,
    orderCount,
    pendingOrders,
  ] = await Promise.all([
    prisma.client.count({ where: { isActive: true } }),
    prisma.vendor.count({ where: { isActive: true } }),
    prisma.product.count({ where: { isActive: true } }),
    prisma.quote.count(),
    prisma.order.count(),
    prisma.order.count({ where: { deliveryStatus: 'PENDING' } }),
  ]);

  const stats = [
    {
      name: 'Active Clients',
      value: clientCount,
      icon: Users,
      color: 'bg-blue-500',
    },
    {
      name: 'Active Vendors',
      value: vendorCount,
      icon: Building2,
      color: 'bg-green-500',
    },
    {
      name: 'Products',
      value: productCount,
      icon: Package,
      color: 'bg-purple-500',
    },
    {
      name: 'Quotes',
      value: quoteCount,
      icon: FileText,
      color: 'bg-yellow-500',
    },
    {
      name: 'Orders',
      value: orderCount,
      icon: ShoppingCart,
      color: 'bg-indigo-500',
    },
    {
      name: 'Pending Deliveries',
      value: pendingOrders,
      icon: TrendingUp,
      color: 'bg-red-500',
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Welcome back, {session?.user?.name}!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.name}
              className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    {stat.name}
                  </p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {stat.value}
                  </p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="h-8 w-8 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Quick Actions
          </h2>
          <div className="space-y-2">
            <a
              href="/dashboard/quotes"
              className="block px-4 py-3 bg-blue-50 hover:bg-blue-100 rounded-lg text-blue-700 font-medium transition"
            >
              + Create New Quote
            </a>
            <a
              href="/dashboard/clients"
              className="block px-4 py-3 bg-green-50 hover:bg-green-100 rounded-lg text-green-700 font-medium transition"
            >
              + Add New Client
            </a>
            <a
              href="/dashboard/products"
              className="block px-4 py-3 bg-purple-50 hover:bg-purple-100 rounded-lg text-purple-700 font-medium transition"
            >
              + Add New Product
            </a>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            System Info
          </h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">User Role:</span>
              <span className="font-medium text-gray-900">
                {session?.user?.role}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Email:</span>
              <span className="font-medium text-gray-900">
                {session?.user?.email}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Status:</span>
              <span className="inline-flex px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">
                Active
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
