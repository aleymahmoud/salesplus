import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seed...');

  // Create Admin User
  const adminPassword = await hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@salesplus.com' },
    update: {},
    create: {
      email: 'admin@salesplus.com',
      password: adminPassword,
      name: 'Admin User',
      role: 'ADMIN',
      isActive: true,
    },
  });
  console.log('✓ Created admin user');

  // Create Sales User
  const salesPassword = await hash('sales123', 12);
  const salesUser = await prisma.user.upsert({
    where: { email: 'sales@salesplus.com' },
    update: {},
    create: {
      email: 'sales@salesplus.com',
      password: salesPassword,
      name: 'Sales Representative',
      role: 'SALES',
      isActive: true,
    },
  });
  console.log('✓ Created sales user');

  // Create Warehouse User
  const warehousePassword = await hash('warehouse123', 12);
  const warehouseUser = await prisma.user.upsert({
    where: { email: 'warehouse@salesplus.com' },
    update: {},
    create: {
      email: 'warehouse@salesplus.com',
      password: warehousePassword,
      name: 'Warehouse Manager',
      role: 'WAREHOUSE',
      isActive: true,
    },
  });
  console.log('✓ Created warehouse user');

  // Create Vendors
  const vendors = await Promise.all([
    prisma.vendor.upsert({
      where: { id: 'vendor-1' },
      update: {},
      create: {
        id: 'vendor-1',
        name: 'Premium Furniture Co.',
        email: 'contact@premiumfurniture.com',
        phone: '+1-555-0101',
        contactPerson: 'John Smith',
        paymentTerms: 'Net 30',
        isActive: true,
      },
    }),
    prisma.vendor.upsert({
      where: { id: 'vendor-2' },
      update: {},
      create: {
        id: 'vendor-2',
        name: 'Comfort Seating Ltd.',
        email: 'sales@comfortseating.com',
        phone: '+1-555-0102',
        contactPerson: 'Sarah Johnson',
        paymentTerms: 'Net 30',
        isActive: true,
      },
    }),
    prisma.vendor.upsert({
      where: { id: 'vendor-3' },
      update: {},
      create: {
        id: 'vendor-3',
        name: 'Storage Solutions Inc.',
        email: 'info@storagesolutions.com',
        phone: '+1-555-0103',
        contactPerson: 'Mike Davis',
        paymentTerms: 'Net 45',
        isActive: true,
      },
    }),
    prisma.vendor.upsert({
      where: { id: 'vendor-4' },
      update: {},
      create: {
        id: 'vendor-4',
        name: 'Modern Office Inc.',
        email: 'contact@modernoffice.com',
        phone: '+1-555-0104',
        contactPerson: 'Emily Chen',
        paymentTerms: 'Net 30',
        isActive: true,
      },
    }),
  ]);
  console.log('✓ Created vendors');

  // Create Categories
  const officeCategory = await prisma.category.upsert({
    where: { name: 'Office Furniture' },
    update: {},
    create: {
      name: 'Office Furniture',
      description: 'Professional office furniture for workspaces',
      isActive: true,
    },
  });

  const storageCategory = await prisma.category.upsert({
    where: { name: 'Storage Solutions' },
    update: {},
    create: {
      name: 'Storage Solutions',
      description: 'Storage and organization furniture',
      isActive: true,
    },
  });

  const seatingCategory = await prisma.category.upsert({
    where: { name: 'Seating' },
    update: {},
    create: {
      name: 'Seating',
      description: 'Chairs and seating solutions',
      isActive: true,
    },
  });
  console.log('✓ Created categories');

  // Create Subcategories
  const desksSubcat = await prisma.subcategory.upsert({
    where: {
      categoryId_name: {
        categoryId: officeCategory.id,
        name: 'Desks',
      },
    },
    update: {},
    create: {
      categoryId: officeCategory.id,
      name: 'Desks',
      description: 'Various types of office desks',
      isActive: true,
    },
  });

  const tablesSubcat = await prisma.subcategory.upsert({
    where: {
      categoryId_name: {
        categoryId: officeCategory.id,
        name: 'Tables',
      },
    },
    update: {},
    create: {
      categoryId: officeCategory.id,
      name: 'Tables',
      description: 'Meeting and conference tables',
      isActive: true,
    },
  });

  const cabinetsSubcat = await prisma.subcategory.upsert({
    where: {
      categoryId_name: {
        categoryId: storageCategory.id,
        name: 'Cabinets',
      },
    },
    update: {},
    create: {
      categoryId: storageCategory.id,
      name: 'Cabinets',
      description: 'Filing and storage cabinets',
      isActive: true,
    },
  });

  const shelvesSubcat = await prisma.subcategory.upsert({
    where: {
      categoryId_name: {
        categoryId: storageCategory.id,
        name: 'Shelves',
      },
    },
    update: {},
    create: {
      categoryId: storageCategory.id,
      name: 'Shelves',
      description: 'Bookshelves and display units',
      isActive: true,
    },
  });

  const officeChairsSubcat = await prisma.subcategory.upsert({
    where: {
      categoryId_name: {
        categoryId: seatingCategory.id,
        name: 'Office Chairs',
      },
    },
    update: {},
    create: {
      categoryId: seatingCategory.id,
      name: 'Office Chairs',
      description: 'Ergonomic office chairs',
      isActive: true,
    },
  });

  const conferenceChairsSubcat = await prisma.subcategory.upsert({
    where: {
      categoryId_name: {
        categoryId: seatingCategory.id,
        name: 'Conference Chairs',
      },
    },
    update: {},
    create: {
      categoryId: seatingCategory.id,
      name: 'Conference Chairs',
      description: 'Meeting room chairs',
      isActive: true,
    },
  });
  console.log('✓ Created subcategories');

  // Create Products
  const products = await Promise.all([
    prisma.product.upsert({
      where: { sku: 'DESK-001' },
      update: {},
      create: {
        sku: 'DESK-001',
        name: 'Executive Desk',
        description: 'Premium executive desk with leather inlay',
        subcategoryId: desksSubcat.id,
        vendorId: vendors[0].id,
        basePrice: 450,
        currentPrice: 450,
        costPrice: 300,
        color: 'Mahogany',
        material: 'Solid Wood',
        weight: 85,
        weightUnit: 'kg',
        length: 180,
        width: 90,
        height: 75,
        dimensionUnit: 'cm',
        stockQuantity: 15,
        reorderLevel: 5,
        isActive: true,
        isFeatured: true,
        warranty: '5 years',
        leadTime: 14,
      },
    }),
    prisma.product.upsert({
      where: { sku: 'CHAIR-001' },
      update: {},
      create: {
        sku: 'CHAIR-001',
        name: 'Office Chair - Ergonomic',
        description: 'High-back ergonomic office chair with lumbar support',
        subcategoryId: officeChairsSubcat.id,
        vendorId: vendors[1].id,
        basePrice: 180,
        currentPrice: 180,
        costPrice: 120,
        color: 'Black',
        material: 'Mesh & Fabric',
        weight: 18,
        weightUnit: 'kg',
        length: 65,
        width: 65,
        height: 120,
        dimensionUnit: 'cm',
        stockQuantity: 45,
        reorderLevel: 15,
        isActive: true,
        isFeatured: true,
        warranty: '3 years',
        leadTime: 7,
      },
    }),
    prisma.product.upsert({
      where: { sku: 'TABLE-001' },
      update: {},
      create: {
        sku: 'TABLE-001',
        name: 'Meeting Table (6-person)',
        description: 'Modern conference table for 6 people',
        subcategoryId: tablesSubcat.id,
        vendorId: vendors[0].id,
        basePrice: 600,
        currentPrice: 600,
        costPrice: 400,
        color: 'White Oak',
        material: 'Engineered Wood',
        weight: 65,
        weightUnit: 'kg',
        length: 200,
        width: 100,
        height: 75,
        dimensionUnit: 'cm',
        stockQuantity: 8,
        reorderLevel: 3,
        isActive: true,
        isFeatured: false,
        warranty: '2 years',
        leadTime: 10,
      },
    }),
    prisma.product.upsert({
      where: { sku: 'CAB-001' },
      update: {},
      create: {
        sku: 'CAB-001',
        name: 'Filing Cabinet',
        description: '4-drawer steel filing cabinet with lock',
        subcategoryId: cabinetsSubcat.id,
        vendorId: vendors[2].id,
        basePrice: 120,
        currentPrice: 120,
        costPrice: 80,
        color: 'Gray',
        material: 'Steel',
        weight: 45,
        weightUnit: 'kg',
        length: 45,
        width: 60,
        height: 132,
        dimensionUnit: 'cm',
        stockQuantity: 25,
        reorderLevel: 8,
        isActive: true,
        isFeatured: false,
        warranty: '5 years',
        leadTime: 5,
      },
    }),
    prisma.product.upsert({
      where: { sku: 'SHELF-001' },
      update: {},
      create: {
        sku: 'SHELF-001',
        name: 'Bookshelf',
        description: '5-tier wooden bookshelf',
        subcategoryId: shelvesSubcat.id,
        vendorId: vendors[2].id,
        basePrice: 150,
        currentPrice: 150,
        costPrice: 100,
        color: 'Walnut',
        material: 'Wood',
        weight: 28,
        weightUnit: 'kg',
        length: 80,
        width: 30,
        height: 180,
        dimensionUnit: 'cm',
        stockQuantity: 20,
        reorderLevel: 5,
        isActive: true,
        isFeatured: false,
        warranty: '2 years',
        leadTime: 7,
      },
    }),
    prisma.product.upsert({
      where: { sku: 'CHAIR-002' },
      update: {},
      create: {
        sku: 'CHAIR-002',
        name: 'Conference Chair',
        description: 'Stackable conference chair with cushioned seat',
        subcategoryId: conferenceChairsSubcat.id,
        vendorId: vendors[1].id,
        basePrice: 95,
        currentPrice: 95,
        costPrice: 60,
        color: 'Blue',
        material: 'Plastic & Fabric',
        weight: 8,
        weightUnit: 'kg',
        length: 50,
        width: 50,
        height: 85,
        dimensionUnit: 'cm',
        stockQuantity: 60,
        reorderLevel: 20,
        isActive: true,
        isFeatured: false,
        warranty: '1 year',
        leadTime: 5,
      },
    }),
    prisma.product.upsert({
      where: { sku: 'DESK-002' },
      update: {},
      create: {
        sku: 'DESK-002',
        name: 'Standing Desk',
        description: 'Height-adjustable standing desk with electric motor',
        subcategoryId: desksSubcat.id,
        vendorId: vendors[3].id,
        basePrice: 520,
        currentPrice: 520,
        costPrice: 350,
        color: 'Black',
        material: 'Steel & Laminate',
        weight: 42,
        weightUnit: 'kg',
        length: 140,
        width: 70,
        height: 120,
        dimensionUnit: 'cm',
        stockQuantity: 12,
        reorderLevel: 4,
        isActive: true,
        isFeatured: true,
        warranty: '3 years',
        leadTime: 10,
      },
    }),
  ]);
  console.log('✓ Created products');

  // Create Sample Clients
  const client1 = await prisma.client.create({
    data: {
      name: 'Tech Solutions Inc.',
      email: 'purchasing@techsolutions.com',
      phone: '+1-555-0201',
      companyName: 'Tech Solutions Inc.',
      taxId: 'TAX-123456',
      isActive: true,
      addresses: {
        create: [
          {
            addressType: 'BOTH',
            street: '123 Business Ave',
            city: 'New York',
            state: 'NY',
            postalCode: '10001',
            country: 'USA',
            isPrimary: true,
          },
        ],
      },
    },
  });

  const client2 = await prisma.client.create({
    data: {
      name: 'Creative Agency LLC',
      email: 'admin@creativeagency.com',
      phone: '+1-555-0202',
      companyName: 'Creative Agency LLC',
      taxId: 'TAX-789012',
      isActive: true,
      addresses: {
        create: [
          {
            addressType: 'BILLING',
            street: '456 Design Street',
            city: 'Los Angeles',
            state: 'CA',
            postalCode: '90001',
            country: 'USA',
            isPrimary: true,
          },
          {
            addressType: 'SHIPPING',
            street: '789 Studio Blvd',
            city: 'Los Angeles',
            state: 'CA',
            postalCode: '90002',
            country: 'USA',
            isPrimary: false,
          },
        ],
      },
    },
  });
  console.log('✓ Created sample clients');

  console.log('\n✅ Database seeded successfully!');
  console.log('\n📝 Login credentials:');
  console.log('Admin: admin@salesplus.com / admin123');
  console.log('Sales: sales@salesplus.com / sales123');
  console.log('Warehouse: warehouse@salesplus.com / warehouse123');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
