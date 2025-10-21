import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/db';
import { authOptions } from '@/lib/auth';
import { generateQuoteNumber } from '@/lib/utils';

// GET /api/quotes - List all quotes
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
    const clientId = searchParams.get('clientId');
    const status = searchParams.get('status');
    const userId = searchParams.get('userId');

    const where: any = {};

    if (clientId) {
      where.clientId = clientId;
    }

    if (status) {
      where.status = status;
    }

    if (userId) {
      where.userId = userId;
    }

    const quotes = await prisma.quote.findMany({
      where,
      include: {
        client: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            product: {
              include: {
                vendor: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(quotes);
  } catch (error) {
    console.error('Error fetching quotes:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/quotes - Create new quote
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
      clientId,
      items,
      validUntil,
      taxRate,
      discountAmount,
      notes,
      termsConditions,
    } = body;

    // Validation
    if (!clientId || !items || items.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Calculate totals
    let subtotal = 0;
    const quoteItems = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        return NextResponse.json(
          { error: `Product not found: ${item.productId}` },
          { status: 400 }
        );
      }

      const unitPrice = item.unitPrice || Number(product.currentPrice);
      const discount = item.discount || 0;
      const itemSubtotal = (unitPrice * item.quantity) - discount;
      subtotal += itemSubtotal;

      quoteItems.push({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice,
        discount,
        subtotal: itemSubtotal,
        notes: item.notes,
      });
    }

    const taxAmount = (subtotal * (taxRate || 0)) / 100;
    const totalAmount = subtotal + taxAmount - (discountAmount || 0);

    // Create quote
    const quote = await prisma.quote.create({
      data: {
        quoteNumber: generateQuoteNumber(),
        clientId,
        userId: session.user.id,
        validUntil: validUntil || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        status: 'PENDING',
        subtotal,
        taxRate: taxRate || 0,
        taxAmount,
        discountAmount: discountAmount || 0,
        totalAmount,
        notes,
        termsConditions,
        items: {
          create: quoteItems,
        },
      },
      include: {
        client: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    return NextResponse.json(quote, { status: 201 });
  } catch (error) {
    console.error('Error creating quote:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
