import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/db';
import { authOptions } from '@/lib/auth';
import { unlink } from 'fs/promises';
import path from 'path';

// DELETE /api/products/[id]/images/[imageId] - Delete product image
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; imageId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id: productId, imageId } = await params;

    // Find the image
    const image = await prisma.productImage.findUnique({
      where: { id: imageId },
    });

    if (!image) {
      return NextResponse.json(
        { error: 'Image not found' },
        { status: 404 }
      );
    }

    if (image.productId !== productId) {
      return NextResponse.json(
        { error: 'Image does not belong to this product' },
        { status: 403 }
      );
    }

    // Delete file from filesystem
    try {
      const filepath = path.join(process.cwd(), 'public', image.url);
      await unlink(filepath);
    } catch (error) {
      console.error('Error deleting file:', error);
      // Continue even if file deletion fails
    }

    // Delete image record from database
    await prisma.productImage.delete({
      where: { id: imageId },
    });

    return NextResponse.json(
      { message: 'Image deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting image:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PATCH /api/products/[id]/images/[imageId] - Update image (set as primary)
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; imageId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id: productId, imageId } = await params;
    const body = await req.json();

    // Find the image
    const image = await prisma.productImage.findUnique({
      where: { id: imageId },
    });

    if (!image) {
      return NextResponse.json(
        { error: 'Image not found' },
        { status: 404 }
      );
    }

    if (image.productId !== productId) {
      return NextResponse.json(
        { error: 'Image does not belong to this product' },
        { status: 403 }
      );
    }

    // If setting as primary, unset other primary images
    if (body.isPrimary === true) {
      await prisma.productImage.updateMany({
        where: {
          productId: productId,
          isPrimary: true,
        },
        data: {
          isPrimary: false,
        },
      });
    }

    // Update the image
    const updatedImage = await prisma.productImage.update({
      where: { id: imageId },
      data: {
        isPrimary: body.isPrimary,
      },
    });

    return NextResponse.json(updatedImage);
  } catch (error) {
    console.error('Error updating image:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
