import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/db';
import { authOptions } from '@/lib/auth';
import { generateOrderNumber } from '@/lib/utils';

// POST /api/quotes/[id]/convert - Convert quote to order
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { deliveryAddress, expectedDeliveryDate, notes } = body;

    // Get quote with items
    const quote = await prisma.quote.findUnique({
      where: { id: params.id },
      include: {
        items: true,
        order: true,
      },
    });

    if (!quote) {
      return NextResponse.json(
        { error: 'Quote not found' },
        { status: 404 }
      );
    }

    if (quote.order) {
      return NextResponse.json(
        { error: 'Quote has already been converted to an order' },
        { status: 400 }
      );
    }

    if (quote.status === 'EXPIRED' || quote.status === 'REJECTED') {
      return NextResponse.json(
        { error: `Cannot convert ${quote.status.toLowerCase()} quote` },
        { status: 400 }
      );
    }

    // Create order
    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        quoteId: quote.id,
        clientId: quote.clientId,
        userId: session.user.id,
        status: 'CONFIRMED',
        deliveryStatus: 'PENDING',
        subtotal: quote.subtotal,
        taxRate: quote.taxRate,
        taxAmount: quote.taxAmount,
        discountAmount: quote.discountAmount,
        totalAmount: quote.totalAmount,
        deliveryAddress,
        expectedDeliveryDate,
        notes: notes || quote.notes,
        items: {
          create: quote.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            discount: item.discount,
            subtotal: item.subtotal,
            notes: item.notes,
          })),
        },
      },
      include: {
        client: true,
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
    });

    // Update quote status
    await prisma.quote.update({
      where: { id: params.id },
      data: {
        status: 'CONVERTED',
        convertedAt: new Date(),
      },
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error('Error converting quote to order:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
