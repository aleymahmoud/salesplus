'use client';

import { useEffect, useState } from 'react';
import { Package, Truck, CheckCircle } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';

interface Order {
  id: string;
  orderNumber: string;
  totalAmount: number;
  deliveryStatus: string;
  deliveryAddress?: string;
  expectedDeliveryDate?: string;
  createdAt: string;
  client: {
    name: string;
    phone?: string;
    email?: string;
  };
  items: Array<{
    id: string;
    quantity: number;
    unitPrice: number;
    product: {
      name: string;
      sku: string;
      vendor: {
        name: string;
      };
    };
  }>;
}

export default function WarehousePage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPendingOrders();
  }, []);

  const fetchPendingOrders = async () => {
    try {
      // Fetch orders that are not delivered
      const response = await fetch('/api/orders');
      const data = await response.json();
      const pendingOrders = data.filter(
        (order: Order) => order.deliveryStatus !== 'DELIVERED'
      );
      setOrders(pendingOrders);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deliveryStatus: newStatus }),
      });
      fetchPendingOrders();
    } catch (error) {
      console.error('Error updating order:', error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Package className="h-6 w-6" />;
      case 'IN_TRANSIT':
        return <Truck className="h-6 w-6" />;
      case 'DELIVERED':
        return <CheckCircle className="h-6 w-6" />;
      default:
        return <Package className="h-6 w-6" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'border-yellow-300 bg-yellow-50';
      case 'IN_TRANSIT':
        return 'border-blue-300 bg-blue-50';
      case 'DELIVERED':
        return 'border-green-300 bg-green-50';
      default:
        return 'border-gray-300 bg-gray-50';
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Warehouse Delivery List
        </h1>
        <p className="text-gray-600 mt-1">
          Orders ready for implementation and delivery to customers
        </p>
      </div>

      {loading ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading deliveries...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            All Clear!
          </h2>
          <p className="text-gray-600">
            No pending deliveries. All orders have been delivered.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className={`border-2 rounded-lg p-6 ${getStatusColor(
                order.deliveryStatus
              )}`}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    {getStatusIcon(order.deliveryStatus)}
                    <h3 className="text-xl font-bold text-gray-900">
                      {order.orderNumber}
                    </h3>
                  </div>
                  <p className="text-lg font-semibold text-gray-800">
                    {order.client.name}
                  </p>
                  <p className="text-sm text-gray-600">
                    Order Date: {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="text-right">
                  <span
                    className={`inline-block px-4 py-2 rounded-lg font-semibold text-white ${
                      order.deliveryStatus === 'IN_TRANSIT'
                        ? 'bg-blue-600'
                        : 'bg-yellow-500'
                    }`}
                  >
                    {order.deliveryStatus.replace('_', ' ')}
                  </span>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {formatCurrency(Number(order.totalAmount))}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-lg p-4 mb-4">
                <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  Items to Prepare & Deliver:
                </h4>
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-gray-300">
                      <th className="text-left py-2 font-semibold text-gray-700">
                        Item
                      </th>
                      <th className="text-left py-2 font-semibold text-gray-700">
                        Vendor
                      </th>
                      <th className="text-center py-2 font-semibold text-gray-700">
                        Quantity
                      </th>
                      <th className="text-right py-2 font-semibold text-gray-700">
                        Unit Price
                      </th>
                      <th className="text-right py-2 font-semibold text-gray-700">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items.map((item) => (
                      <tr key={item.id} className="border-b">
                        <td className="py-3">
                          <div className="font-medium">
                            {item.product.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            SKU: {item.product.sku}
                          </div>
                        </td>
                        <td className="py-3 text-sm text-gray-600">
                          {item.product.vendor.name}
                        </td>
                        <td className="text-center py-3">
                          <span className="bg-orange-200 px-3 py-1 rounded-full font-bold">
                            {item.quantity}
                          </span>
                        </td>
                        <td className="text-right py-3 text-gray-600">
                          {formatCurrency(Number(item.unitPrice))}
                        </td>
                        <td className="text-right py-3 font-semibold">
                          {formatCurrency(
                            Number(item.unitPrice) * item.quantity
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-white rounded-lg p-4 mb-4">
                <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  Delivery Information:
                </h4>
                <div className="text-gray-700">
                  <p className="mb-1">
                    <strong>Customer:</strong> {order.client.name}
                  </p>
                  {order.client.phone && (
                    <p className="mb-1">
                      <strong>Phone:</strong> {order.client.phone}
                    </p>
                  )}
                  {order.client.email && (
                    <p className="mb-1">
                      <strong>Email:</strong> {order.client.email}
                    </p>
                  )}
                  {order.deliveryAddress && (
                    <p className="mb-1">
                      <strong>Delivery Address:</strong>{' '}
                      {order.deliveryAddress}
                    </p>
                  )}
                  {order.expectedDeliveryDate && (
                    <p className="mb-1">
                      <strong>Expected Delivery:</strong>{' '}
                      {formatDate(order.expectedDeliveryDate)}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                {order.deliveryStatus === 'PENDING' && (
                  <button
                    onClick={() =>
                      handleUpdateStatus(order.id, 'IN_TRANSIT')
                    }
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-semibold transition"
                  >
                    ✓ Mark as In Transit (Out for Delivery)
                  </button>
                )}
                {order.deliveryStatus === 'IN_TRANSIT' && (
                  <button
                    onClick={() =>
                      handleUpdateStatus(order.id, 'DELIVERED')
                    }
                    className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 font-semibold transition"
                  >
                    ✓ Confirm Delivered to Customer
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
