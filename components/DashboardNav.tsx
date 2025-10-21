'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import {
  LayoutDashboard,
  Users,
  Building2,
  Package,
  FileText,
  ShoppingCart,
  Warehouse,
  UserCircle,
  LogOut,
} from 'lucide-react';

interface DashboardNavProps {
  user: {
    name?: string | null;
    email?: string | null;
    role?: string;
  };
}

export default function DashboardNav({ user }: DashboardNavProps) {
  const pathname = usePathname();

  const navItems = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      roles: ['ADMIN', 'SALES', 'WAREHOUSE'],
    },
    {
      name: 'Clients',
      href: '/dashboard/clients',
      icon: Users,
      roles: ['ADMIN', 'SALES'],
    },
    {
      name: 'Vendors',
      href: '/dashboard/vendors',
      icon: Building2,
      roles: ['ADMIN', 'SALES'],
    },
    {
      name: 'Products',
      href: '/dashboard/products',
      icon: Package,
      roles: ['ADMIN', 'SALES'],
    },
    {
      name: 'Quotes',
      href: '/dashboard/quotes',
      icon: FileText,
      roles: ['ADMIN', 'SALES'],
    },
    {
      name: 'Orders',
      href: '/dashboard/orders',
      icon: ShoppingCart,
      roles: ['ADMIN', 'SALES', 'WAREHOUSE'],
    },
    {
      name: 'Warehouse',
      href: '/dashboard/warehouse',
      icon: Warehouse,
      roles: ['ADMIN', 'WAREHOUSE'],
    },
    {
      name: 'Users',
      href: '/dashboard/users',
      icon: UserCircle,
      roles: ['ADMIN'],
    },
  ];

  const filteredNavItems = navItems.filter((item) =>
    item.roles.includes(user.role || '')
  );

  const handleSignOut = () => {
    signOut({ callbackUrl: '/login' });
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link
              href="/dashboard"
              className="flex items-center px-2 text-xl font-bold text-blue-600"
            >
              SalesPlus
            </Link>

            <div className="hidden sm:ml-6 sm:flex sm:space-x-4">
              {filteredNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`inline-flex items-center px-3 py-2 text-sm font-medium rounded-md transition ${
                      isActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{user.name}</p>
              <p className="text-xs text-gray-500">{user.role}</p>
            </div>
            <button
              onClick={handleSignOut}
              className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-md transition"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div className="sm:hidden border-t border-gray-200">
        <div className="px-2 pt-2 pb-3 space-y-1">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Icon className="h-4 w-4 mr-2" />
                {item.name}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
