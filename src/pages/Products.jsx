import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { PlusIcon, PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline';
import { productService } from '../services/productService';
import Button from '../components/ui/Button';
import SearchBox from '../components/ui/SearchBox';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import ErrorState from '../components/ui/ErrorState';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' | 'edit'
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Delete confirm state
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { register, handleSubmit, reset, setValue, setError, formState: { errors } } = useForm();

  const fetchProducts = async (search = '') => {
    setIsLoading(true);
    setIsError(false);
    try {
      const data = await productService.getProducts(search);
      setProducts(data);
    } catch (error) {
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Debounce search
    const timer = setTimeout(() => {
      fetchProducts(searchTerm);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleOpenAdd = () => {
    setModalMode('add');
    setSelectedProduct(null);
    reset({ name: '', sku: '', price: '', stock_quantity: '' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (product) => {
    setModalMode('edit');
    setSelectedProduct(product);
    setValue('name', product.name);
    setValue('sku', product.sku);
    setValue('price', product.price);
    setValue('stock_quantity', product.stock_quantity);
    setIsModalOpen(true);
  };

  const handleOpenDelete = (product) => {
    setSelectedProduct(product);
    setIsDeleteOpen(true);
  };

  const onSubmitForm = async (data) => {
    setIsSubmitting(true);
    try {
      const payload = {
        ...data,
        price: parseFloat(data.price),
        stock_quantity: parseInt(data.stock_quantity, 10),
      };

      if (modalMode === 'add') {
        await productService.createProduct(payload);
        toast.success('Product created successfully');
      } else {
        await productService.updateProduct(selectedProduct.id, payload);
        toast.success('Product updated successfully');
      }
      setIsModalOpen(false);
      fetchProducts(searchTerm);
    } catch (error) {
      if (error.response?.status === 422) {
        const validationErrors = error.response.data.errors;
        if (validationErrors) {
          Object.keys(validationErrors).forEach(key => {
            setError(key, { type: 'server', message: validationErrors[key][0] });
          });
        }
        toast.error(error.response.data.message || 'Validation failed');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    setIsDeleting(true);
    try {
      await productService.deleteProduct(selectedProduct.id);
      toast.success('Product deleted successfully');
      setIsDeleteOpen(false);
      fetchProducts(searchTerm);
    } catch (error) {
      if (error.response?.status === 409) {
        // Backend message displayed globally via interceptor, but we still close the modal
        setIsDeleteOpen(false);
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const getStockBadgeVariant = (stock) => {
    if (stock >= 10) return 'green';
    if (stock >= 5) return 'yellow';
    return 'red';
  };

  const columns = [
    { label: 'Name', className: 'w-1/3' },
    { label: 'SKU' },
    { label: 'Price' },
    { label: 'Stock' },
    { label: 'Actions', className: 'text-right' },
  ];

  if (isError && !products.length) {
    return <ErrorState onRetry={() => fetchProducts(searchTerm)} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Products</h1>
        <Button onClick={handleOpenAdd} icon={PlusIcon}>
          Add Product
        </Button>
      </div>

      <div className="flex w-full md:w-1/3">
        <SearchBox 
          placeholder="Search by name or sku..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <Table
        isLoading={isLoading}
        columns={columns}
        data={products}
        keyField="id"
        renderRow={(product) => (
          <>
            <td className="px-6 py-4 whitespace-nowrap">
              <div className="font-medium text-slate-900">{product.name}</div>
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
              {product.sku}
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
              ${parseFloat(product.price).toFixed(2)}
            </td>
            <td className="px-6 py-4 whitespace-nowrap">
              <Badge variant={getStockBadgeVariant(product.stock_quantity)}>
                {product.stock_quantity} in stock
              </Badge>
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
              <button 
                onClick={() => handleOpenEdit(product)}
                className="text-primary-600 hover:text-primary-900 transition-colors"
                title="Edit Product"
              >
                <PencilSquareIcon className="w-5 h-5 inline" />
              </button>
              <button 
                onClick={() => handleOpenDelete(product)}
                className="text-red-600 hover:text-red-900 transition-colors"
                title="Delete Product"
              >
                <TrashIcon className="w-5 h-5 inline" />
              </button>
            </td>
          </>
        )}
      />

      {/* Product Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => !isSubmitting && setIsModalOpen(false)}
        title={modalMode === 'add' ? 'Add Product' : 'Edit Product'}
      >
        <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
          <Input 
            label="Product Name" 
            {...register('name', { required: 'Name is required' })}
            error={errors.name?.message}
            disabled={isSubmitting}
          />
          <Input 
            label="SKU" 
            {...register('sku', { required: 'SKU is required' })}
            error={errors.sku?.message}
            disabled={isSubmitting}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Price" 
              type="number" 
              step="0.01"
              {...register('price', { 
                required: 'Price is required',
                min: { value: 0.01, message: 'Price must be greater than 0' }
              })}
              error={errors.price?.message}
              disabled={isSubmitting}
            />
            <Input 
              label="Stock Quantity" 
              type="number"
              {...register('stock_quantity', { 
                required: 'Stock is required',
                min: { value: 0, message: 'Stock cannot be negative' }
              })}
              error={errors.stock_quantity?.message}
              disabled={isSubmitting}
            />
          </div>
          <div className="mt-6 flex justify-end space-x-3 pt-4 border-t border-slate-100">
            <Button 
              type="button"
              variant="ghost" 
              onClick={() => setIsModalOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              isLoading={isSubmitting}
            >
              {modalMode === 'add' ? 'Create Product' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => !isDeleting && setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Product"
        message={`Are you sure you want to delete "${selectedProduct?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        isDestructive={true}
        isLoading={isDeleting}
      />
    </div>
  );
}
