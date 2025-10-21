import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/db';
import { authOptions } from '@/lib/auth';

// GET /api/products - List all products
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search');
    const categoryId = searchParams.get('categoryId');
    const subcategoryId = searchParams.get('subcategoryId');
    const vendorId = searchParams.get('vendorId');
    const isActive = searchParams.get('isActive');
    const isFeatured = searchParams.get('isFeatured');

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { sku: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (subcategoryId) {
      where.subcategoryId = subcategoryId;
    } else if (categoryId) {
      where.subcategory = {
        categoryId: categoryId,
      };
    }

    if (vendorId) {
      where.vendorId = vendorId;
    }

    if (isActive !== null) {
      where.isActive = isActive === 'true';
    }

    if (isFeatured !== null) {
      where.isFeatured = isFeatured === 'true';
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        subcategory: {
          include: {
            category: true,
          },
        },
        vendor: true,
        images: {
          orderBy: [
            { isPrimary: 'desc' },
            { createdAt: 'asc' },
          ],
        },
      },
      orderBy: {
        name: 'asc',
      },
    });

    return NextResponse.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/products - Create new product
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const {
      sku,
      name,
      description,
      subcategoryId,
      vendorId,
      basePrice,
      currentPrice,
      costPrice,
      color,
      material,
      weight,
      weightUnit,
      length,
      width,
      height,
      dimensionUnit,
      stockQuantity,
      reorderLevel,
      isActive,
      isFeatured,
      warranty,
      leadTime,
      notes,
    } = body;

    // Validation
    if (!sku || !name || !subcategoryId || !vendorId || !basePrice || !currentPrice) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if SKU already exists
    const existingProduct = await prisma.product.findUnique({
      where: { sku },
    });

    if (existingProduct) {
      return NextResponse.json(
        { error: 'Product with this SKU already exists' },
        { status: 409 }
      );
    }

    const product = await prisma.product.create({
      data: {
        sku,
        name,
        description,
        subcategoryId,
        vendorId,
        basePrice,
        currentPrice,
        costPrice,
        color,
        material,
        weight,
        weightUnit,
        length,
        width,
        height,
        dimensionUnit,
        stockQuantity: stockQuantity || 0,
        reorderLevel,
        isActive: isActive !== false,
        isFeatured: isFeatured || false,
        warranty,
        leadTime,
        notes,
      },
      include: {
        subcategory: {
          include: {
            category: true,
          },
        },
        vendor: true,
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
