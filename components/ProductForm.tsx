'use client';

import { useState, useEffect } from 'react';
import { X, Upload, Plus, Trash2, Star } from 'lucide-react';

interface ProductFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  product?: any;
}

interface Category {
  id: string;
  name: string;
  subcategories: Array<{ id: string; name: string }>;
}

interface Vendor {
  id: string;
  name: string;
}

interface ProductImage {
  id: string;
  url: string;
  isPrimary: boolean;
}

const COMMON_COLORS = [
  { name: 'Black', hex: '#000000' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Gray', hex: '#808080' },
  { name: 'Brown', hex: '#8B4513' },
  { name: 'Beige', hex: '#F5F5DC' },
  { name: 'Red', hex: '#FF0000' },
  { name: 'Blue', hex: '#0000FF' },
  { name: 'Green', hex: '#008000' },
  { name: 'Yellow', hex: '#FFFF00' },
  { name: 'Orange', hex: '#FFA500' },
  { name: 'Mahogany', hex: '#C04000' },
  { name: 'Walnut', hex: '#773F1A' },
  { name: 'Oak', hex: '#D2B48C' },
  { name: 'Cherry', hex: '#990000' },
];

export default function ProductForm({
  isOpen,
  onClose,
  onSuccess,
  product,
}: ProductFormProps) {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [images, setImages] = useState<ProductImage[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [customColorHex, setCustomColorHex] = useState('#000000');

  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    description: '',
    subcategoryId: '',
    vendorId: '',
    basePrice: '',
    currentPrice: '',
    costPrice: '',
    color: '',
    material: '',
    weight: '',
    weightUnit: 'kg',
    length: '',
    width: '',
    height: '',
    dimensionUnit: 'cm',
    stockQuantity: '0',
    reorderLevel: '10',
    isActive: true,
    isFeatured: false,
    warranty: '',
    leadTime: '',
    notes: '',
  });

  useEffect(() => {
    if (isOpen) {
      fetchCategories();
      fetchVendors();
      if (product) {
        setFormData({
          sku: product.sku || '',
          name: product.name || '',
          description: product.description || '',
          subcategoryId: product.subcategoryId || '',
          vendorId: product.vendorId || '',
          basePrice: product.basePrice?.toString() || '',
          currentPrice: product.currentPrice?.toString() || '',
          costPrice: product.costPrice?.toString() || '',
          color: product.color || '',
          material: product.material || '',
          weight: product.weight?.toString() || '',
          weightUnit: product.weightUnit || 'kg',
          length: product.length?.toString() || '',
          width: product.width?.toString() || '',
          height: product.height?.toString() || '',
          dimensionUnit: product.dimensionUnit || 'cm',
          stockQuantity: product.stockQuantity?.toString() || '0',
          reorderLevel: product.reorderLevel?.toString() || '10',
          isActive: product.isActive ?? true,
          isFeatured: product.isFeatured ?? false,
          warranty: product.warranty || '',
          leadTime: product.leadTime?.toString() || '',
          notes: product.notes || '',
        });
        // Set custom color hex if product has a matching preset color
        const matchingColor = COMMON_COLORS.find(c => c.name === product.color);
        if (matchingColor) {
          setCustomColorHex(matchingColor.hex);
        } else if (product.color?.startsWith('#')) {
          setCustomColorHex(product.color);
        }
        fetchProductImages(product.id);
      } else {
        setImages([]);
        setSelectedFiles([]);
        setCustomColorHex('#000000');
      }
    }
  }, [isOpen, product]);

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : null;
  };

  const handleCustomColorChange = (hex: string) => {
    setCustomColorHex(hex);
    setFormData({ ...formData, color: hex });
  };

  const fetchCategories = async () => {
    const response = await fetch('/api/categories');
    const data = await response.json();
    setCategories(data);
  };

  const fetchVendors = async () => {
    const response = await fetch('/api/vendors');
    const data = await response.json();
    setVendors(data);
  };

  const fetchProductImages = async (productId: string) => {
    try {
      const response = await fetch(`/api/products/${productId}/images`);
      if (response.ok) {
        const data = await response.json();
        setImages(data);
      }
    } catch (error) {
      console.error('Error fetching product images:', error);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      setSelectedFiles(Array.from(files));
    }
  };

  const handleUploadImages = async (productId: string) => {
    if (selectedFiles.length === 0) return;

    setUploadingImages(true);
    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        const formData = new FormData();
        formData.append('image', file);
        formData.append('isPrimary', (i === 0 && images.length === 0).toString());

        await fetch(`/api/products/${productId}/images`, {
          method: 'POST',
          body: formData,
        });
      }
      setSelectedFiles([]);
      await fetchProductImages(productId);
    } catch (error) {
      console.error('Error uploading images:', error);
      alert('Failed to upload some images');
    } finally {
      setUploadingImages(false);
    }
  };

  const handleDeleteImage = async (imageId: string, productId: string) => {
    if (!confirm('Are you sure you want to delete this image?')) return;

    try {
      const response = await fetch(`/api/products/${productId}/images/${imageId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchProductImages(productId);
      }
    } catch (error) {
      console.error('Error deleting image:', error);
      alert('Failed to delete image');
    }
  };

  const handleSetPrimaryImage = async (imageId: string, productId: string) => {
    try {
      const response = await fetch(`/api/products/${productId}/images/${imageId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPrimary: true }),
      });

      if (response.ok) {
        await fetchProductImages(productId);
      }
    } catch (error) {
      console.error('Error setting primary image:', error);
      alert('Failed to set primary image');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = product ? `/api/products/${product.id}` : '/api/products';
      const method = product ? 'PUT' : 'POST';

      const payload = {
        ...formData,
        basePrice: parseFloat(formData.basePrice),
        currentPrice: parseFloat(formData.currentPrice),
        costPrice: formData.costPrice ? parseFloat(formData.costPrice) : null,
        weight: formData.weight ? parseFloat(formData.weight) : null,
        length: formData.length ? parseFloat(formData.length) : null,
        width: formData.width ? parseFloat(formData.width) : null,
        height: formData.height ? parseFloat(formData.height) : null,
        stockQuantity: parseInt(formData.stockQuantity),
        reorderLevel: formData.reorderLevel ? parseInt(formData.reorderLevel) : null,
        leadTime: formData.leadTime ? parseInt(formData.leadTime) : null,
      };

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const savedProduct = await response.json();

        // Upload images if there are any selected
        if (selectedFiles.length > 0) {
          await handleUploadImages(savedProduct.id);
        }

        onSuccess();
        onClose();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to save product');
      }
    } catch (error) {
      console.error('Error saving product:', error);
      alert('An error occurred while saving the product');
    } finally {
      setLoading(false);
    }
  };

  const subcategories =
    categories.find((c) => c.id === selectedCategory)?.subcategories || [];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">
            {product ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Basic Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  SKU *
                </label>
                <input
                  type="text"
                  required
                  value={formData.sku}
                  onChange={(e) =>
                    setFormData({ ...formData, sku: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="DESK-001"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Executive Desk"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Product description..."
                />
              </div>
            </div>
          </div>

          {/* Category & Vendor */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Classification
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category *
                </label>
                <select
                  required
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    setFormData({ ...formData, subcategoryId: '' });
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subcategory *
                </label>
                <select
                  required
                  value={formData.subcategoryId}
                  onChange={(e) =>
                    setFormData({ ...formData, subcategoryId: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  disabled={!selectedCategory}
                >
                  <option value="">Select Subcategory</option>
                  {subcategories.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Vendor *
                </label>
                <select
                  required
                  value={formData.vendorId}
                  onChange={(e) =>
                    setFormData({ ...formData, vendorId: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Vendor</option>
                  {vendors.map((vendor) => (
                    <option key={vendor.id} value={vendor.id}>
                      {vendor.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Pricing
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Base Price *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.basePrice}
                  onChange={(e) =>
                    setFormData({ ...formData, basePrice: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="450.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Price *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.currentPrice}
                  onChange={(e) =>
                    setFormData({ ...formData, currentPrice: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="450.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cost Price
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.costPrice}
                  onChange={(e) =>
                    setFormData({ ...formData, costPrice: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="300.00"
                />
              </div>
            </div>
          </div>

          {/* Physical Attributes */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Physical Attributes
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Color
                </label>
                <div className="space-y-3">
                  {/* Color Name Input */}
                  <div>
                    <input
                      type="text"
                      value={formData.color}
                      onChange={(e) =>
                        setFormData({ ...formData, color: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="Color name or hex code"
                    />
                  </div>

                  {/* Custom Color Picker Section */}
                  <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                    <p className="text-xs font-medium text-gray-700 mb-3">
                      Custom Color Picker
                    </p>
                    <div className="flex items-center gap-4">
                      {/* Native Color Picker */}
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={customColorHex}
                          onChange={(e) => handleCustomColorChange(e.target.value)}
                          className="h-12 w-12 rounded border-2 border-gray-300 cursor-pointer"
                          title="Click to open color picker"
                        />
                        <div className="space-y-1">
                          <div className="text-xs text-gray-600">
                            <span className="font-medium">HEX:</span>{' '}
                            <span className="font-mono bg-white px-2 py-1 rounded border">
                              {customColorHex.toUpperCase()}
                            </span>
                          </div>
                          {(() => {
                            const rgb = hexToRgb(customColorHex);
                            return rgb ? (
                              <div className="text-xs text-gray-600">
                                <span className="font-medium">RGB:</span>{' '}
                                <span className="font-mono bg-white px-2 py-1 rounded border">
                                  {rgb.r}, {rgb.g}, {rgb.b}
                                </span>
                              </div>
                            ) : null;
                          })()}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Preset Color Palette */}
                  <div>
                    <p className="text-xs font-medium text-gray-700 mb-2">
                      Quick Select - Furniture Colors:
                    </p>
                    <div className="grid grid-cols-7 gap-2">
                      {COMMON_COLORS.map((color) => (
                        <button
                          key={color.name}
                          type="button"
                          onClick={() => {
                            setFormData({ ...formData, color: color.name });
                            setCustomColorHex(color.hex);
                          }}
                          className={`h-12 rounded border-2 hover:scale-105 transition-all relative ${
                            formData.color === color.name
                              ? 'border-blue-500 ring-2 ring-blue-300 shadow-md'
                              : 'border-gray-300 hover:border-gray-400'
                          }`}
                          style={{ backgroundColor: color.hex }}
                          title={color.name}
                        >
                          {formData.color === color.name && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="w-3 h-3 bg-white rounded-full border-2 border-gray-800 shadow-sm"></div>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-7 gap-2 mt-1">
                      {COMMON_COLORS.map((color) => (
                        <div
                          key={`label-${color.name}`}
                          className="text-[9px] text-center text-gray-500 truncate"
                        >
                          {color.name}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Material
                </label>
                <input
                  type="text"
                  value={formData.material}
                  onChange={(e) =>
                    setFormData({ ...formData, material: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Wood, Metal, Fabric, Leather, etc."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Weight
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="0.01"
                    value={formData.weight}
                    onChange={(e) =>
                      setFormData({ ...formData, weight: e.target.value })
                    }
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="85"
                  />
                  <select
                    value={formData.weightUnit}
                    onChange={(e) =>
                      setFormData({ ...formData, weightUnit: e.target.value })
                    }
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="kg">kg</option>
                    <option value="lb">lb</option>
                  </select>
                </div>
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dimensions (L × W × H)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="0.01"
                    value={formData.length}
                    onChange={(e) =>
                      setFormData({ ...formData, length: e.target.value })
                    }
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Length"
                  />
                  <span className="self-center text-gray-500">×</span>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.width}
                    onChange={(e) =>
                      setFormData({ ...formData, width: e.target.value })
                    }
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Width"
                  />
                  <span className="self-center text-gray-500">×</span>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.height}
                    onChange={(e) =>
                      setFormData({ ...formData, height: e.target.value })
                    }
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Height"
                  />
                  <select
                    value={formData.dimensionUnit}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        dimensionUnit: e.target.value,
                      })
                    }
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="cm">cm</option>
                    <option value="in">in</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Inventory */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Inventory
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Stock Quantity *
                </label>
                <input
                  type="number"
                  required
                  value={formData.stockQuantity}
                  onChange={(e) =>
                    setFormData({ ...formData, stockQuantity: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="15"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reorder Level
                </label>
                <input
                  type="number"
                  value={formData.reorderLevel}
                  onChange={(e) =>
                    setFormData({ ...formData, reorderLevel: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="5"
                />
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Additional Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Warranty
                </label>
                <input
                  type="text"
                  value={formData.warranty}
                  onChange={(e) =>
                    setFormData({ ...formData, warranty: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="5 years"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Lead Time (days)
                </label>
                <input
                  type="number"
                  value={formData.leadTime}
                  onChange={(e) =>
                    setFormData({ ...formData, leadTime: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="14"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Additional notes..."
                />
              </div>
            </div>
          </div>

          {/* Product Images */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Product Images
            </h3>

            {/* Existing Images (when editing) */}
            {product && images.length > 0 && (
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">Current Images:</p>
                <div className="grid grid-cols-4 gap-4">
                  {images.map((image) => (
                    <div
                      key={image.id}
                      className="relative group border-2 rounded-lg overflow-hidden"
                      style={{
                        borderColor: image.isPrimary ? '#3B82F6' : '#E5E7EB',
                      }}
                    >
                      <img
                        src={image.url}
                        alt="Product"
                        className="w-full h-32 object-cover"
                      />
                      {image.isPrimary && (
                        <div className="absolute top-1 left-1 bg-blue-600 text-white px-2 py-1 rounded text-xs flex items-center gap-1">
                          <Star className="h-3 w-3 fill-white" />
                          Primary
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                        {!image.isPrimary && (
                          <button
                            type="button"
                            onClick={() =>
                              handleSetPrimaryImage(image.id, product.id)
                            }
                            className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                            title="Set as primary"
                          >
                            <Star className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteImage(image.id, product.id)}
                          className="p-2 bg-red-600 text-white rounded hover:bg-red-700"
                          title="Delete image"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Upload New Images */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {product ? 'Add More Images' : 'Upload Images'}
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="cursor-pointer flex flex-col items-center"
                >
                  <Upload className="h-12 w-12 text-gray-400 mb-2" />
                  <span className="text-sm text-gray-600">
                    Click to upload or drag and drop
                  </span>
                  <span className="text-xs text-gray-500 mt-1">
                    PNG, JPG, WebP up to 5MB
                  </span>
                </label>
              </div>

              {selectedFiles.length > 0 && (
                <div className="mt-3">
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    Selected files ({selectedFiles.length}):
                  </p>
                  <div className="space-y-1">
                    {selectedFiles.map((file, index) => (
                      <div
                        key={index}
                        className="text-sm text-gray-600 flex items-center gap-2"
                      >
                        <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                        {file.name}
                        {index === 0 && images.length === 0 && (
                          <span className="text-xs text-blue-600">(Primary)</span>
                        )}
                      </div>
                    ))}
                  </div>
                  {product && (
                    <button
                      type="button"
                      onClick={() => handleUploadImages(product.id)}
                      disabled={uploadingImages}
                      className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm"
                    >
                      {uploadingImages ? 'Uploading...' : 'Upload Images Now'}
                    </button>
                  )}
                  <p className="text-xs text-gray-500 mt-2">
                    {!product &&
                      'Images will be uploaded after creating the product'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Status Toggles */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Status</h3>
            <div className="flex gap-6">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) =>
                    setFormData({ ...formData, isActive: e.target.checked })
                  }
                  className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="text-sm font-medium text-gray-700">
                  Active
                </span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.isFeatured}
                  onChange={(e) =>
                    setFormData({ ...formData, isFeatured: e.target.checked })
                  }
                  className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="text-sm font-medium text-gray-700">
                  Featured Product
                </span>
              </label>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading
                ? 'Saving...'
                : product
                ? 'Update Product'
                : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
