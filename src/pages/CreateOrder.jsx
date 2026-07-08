import { useState, useEffect, useMemo, Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { PlusIcon, TrashIcon, ArrowLeftIcon, ChevronUpDownIcon, CheckIcon } from '@heroicons/react/24/outline';
import { Listbox, Transition } from '@headlessui/react';
import { productService } from '../services/productService';
import { orderService } from '../services/orderService';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function CreateOrder() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  
  const [items, setItems] = useState([{ productId: '', quantity: 1, unitPrice: 0, stock_quantity: 0 }]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await productService.getProducts();
        setProducts(data);
      } catch (error) {
        // Handled by global interceptor
      } finally {
        setIsLoadingProducts(false);
      }
    };
    fetchProducts();
  }, []);

  const availableProducts = useMemo(() => products.filter(p => p.stock_quantity > 0), [products]);

  const handleAddItem = () => {
    setItems([...items, { productId: '', quantity: 1, unitPrice: 0, stock_quantity: 0 }]);
  };

  const handleRemoveItem = (index) => {
    const newItems = [...items];
    newItems.splice(index, 1);
    setItems(newItems);
    
    // Clear validation error for this index if exists
    if (validationErrors[`items.${index}.product_id`] || validationErrors[`items.${index}.quantity`]) {
      const newErrors = { ...validationErrors };
      delete newErrors[`items.${index}.product_id`];
      delete newErrors[`items.${index}.quantity`];
      setValidationErrors(newErrors);
    }
  };

  const handleProductChange = (index, productId) => {
    const product = products.find(p => p.id === parseInt(productId));
    const newItems = [...items];
    newItems[index] = {
      ...newItems[index],
      productId: productId,
      unitPrice: product ? product.price : 0,
      stock_quantity: product ? product.stock_quantity : 0,
      quantity: 1, // reset quantity on product change
    };
    setItems(newItems);
  };

  const handleQuantityChange = (index, quantity) => {
    const parsedQty = parseInt(quantity) || '';
    const newItems = [...items];
    newItems[index] = {
      ...newItems[index],
      quantity: parsedQty
    };
    setItems(newItems);
  };

  const calculateSubtotal = (item) => {
    return (item.quantity || 0) * item.unitPrice;
  };

  const grandTotal = items.reduce((total, item) => total + calculateSubtotal(item), 0);
  const totalItems = items.reduce((total, item) => total + (parseInt(item.quantity) || 0), 0);

  const getAvailableProductsForDropdown = (currentIndex) => {
    const selectedIds = items.map((item, idx) => idx !== currentIndex ? item.productId : null).filter(Boolean);
    return availableProducts.filter(p => !selectedIds.includes(p.id.toString()));
  };

  const handleSubmit = async () => {
    setValidationErrors({});
    
    // Validate empty rows
    if (items.length === 0) {
      toast.error('Please add at least one item');
      return;
    }
    
    const hasEmptyProduct = items.some(item => !item.productId);
    if (hasEmptyProduct) {
      toast.error('Please select a product for all rows');
      return;
    }

    const hasInvalidQty = items.some(item => !item.quantity || item.quantity < 1);
    if (hasInvalidQty) {
      toast.error('Quantity must be at least 1');
      return;
    }

    const hasOverStock = items.some(item => item.quantity > item.stock_quantity);
    if (hasOverStock) {
      toast.error('Quantity exceeds available stock');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        items: items.map(item => ({
          product_id: parseInt(item.productId),
          quantity: parseInt(item.quantity)
        }))
      };
      
      await orderService.createOrder(payload);
      toast.success('Order created successfully!');
      navigate('/orders');
    } catch (error) {
      if (error.response?.status === 422) {
        setValidationErrors(error.response.data.errors || {});
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingProducts) {
    return (
      <div className="flex h-full items-center justify-center">
        <LoadingSpinner className="w-8 h-8" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center space-x-4">
        <button 
          onClick={() => navigate('/orders')}
          className="p-2 rounded-full hover:bg-slate-200 transition-colors"
        >
          <ArrowLeftIcon className="w-5 h-5 text-slate-600" />
        </button>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Create Order</h1>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Order Builder */}
        <div className="flex-1 space-y-4">
          <Card className="p-6 overflow-visible">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Order Items</h2>
            
            <div className="space-y-4">
              {items.map((item, index) => (
                <div key={index} className="flex flex-col sm:flex-row gap-4 items-start p-4 border border-slate-100 rounded-lg bg-slate-50 relative group">
                  <div className="w-full sm:w-1/2">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Product</label>
                    <Listbox value={item.productId} onChange={(value) => handleProductChange(index, value)}>
                      <div className="relative mt-1">
                        <Listbox.Button className={`relative w-full cursor-default rounded-md border bg-white py-2 pl-3 pr-10 text-left shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 sm:text-sm ${validationErrors[`items.${index}.product_id`] ? 'border-red-500' : 'border-slate-300'}`}>
                          <span className="block truncate">
                            {item.productId ? `${products.find(p => p.id === parseInt(item.productId))?.name} (Stock: ${products.find(p => p.id === parseInt(item.productId))?.stock_quantity})` : 'Select a product...'}
                          </span>
                          <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                            <ChevronUpDownIcon className="h-5 w-5 text-slate-400" aria-hidden="true" />
                          </span>
                        </Listbox.Button>
                        <Transition
                          as={Fragment}
                          enter="transition ease-out duration-200"
                          enterFrom="opacity-0 -translate-y-1 scale-95"
                          enterTo="opacity-100 translate-y-0 scale-100"
                          leave="transition ease-in duration-150"
                          leaveFrom="opacity-100 translate-y-0 scale-100"
                          leaveTo="opacity-0 -translate-y-1 scale-95"
                        >
                          <Listbox.Options className="absolute z-10 mt-1 max-h-60 w-max min-w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                            <Listbox.Option
                              className={({ active }) =>
                                `relative cursor-default select-none py-2 pl-10 pr-4 ${
                                  active ? 'bg-primary-100 text-primary-900' : 'text-slate-900'
                                }`
                              }
                              value=""
                            >
                              {({ selected }) => (
                                <>
                                  <span className={`block truncate ${selected ? 'font-medium' : 'font-normal'}`}>
                                    Select a product...
                                  </span>
                                  {selected ? (
                                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-primary-600">
                                      <CheckIcon className="h-5 w-5" aria-hidden="true" />
                                    </span>
                                  ) : null}
                                </>
                              )}
                            </Listbox.Option>
                            
                            {/* Available products */}
                            {getAvailableProductsForDropdown(index).map(product => (
                              <Listbox.Option
                                key={product.id}
                                className={({ active }) =>
                                  `relative cursor-pointer select-none py-2.5 pl-10 pr-4 mx-1 rounded-md transition-colors ${
                                    active ? 'bg-primary-50 text-primary-900' : 'text-slate-700'
                                  }`
                                }
                                value={product.id.toString()}
                              >
                                {({ selected }) => (
                                  <div className="flex items-center gap-2">
                                    <span className={`block truncate flex-1 ${selected ? 'font-semibold text-primary-700' : 'font-medium'}`}>
                                      {product.name}
                                    </span>
                                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                                      selected ? 'bg-primary-100 text-primary-700' : 'bg-slate-100 text-slate-600'
                                    }`}>
                                      Stock: {product.stock_quantity}
                                    </span>
                                    {selected ? (
                                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-primary-600">
                                        <CheckIcon className="h-5 w-5 stroke-2" aria-hidden="true" />
                                      </span>
                                    ) : null}
                                  </div>
                                )}
                              </Listbox.Option>
                            ))}
                          </Listbox.Options>
                        </Transition>
                      </div>
                    </Listbox>
                    {validationErrors[`items.${index}.product_id`] && (
                      <p className="mt-1 text-sm text-red-600">{validationErrors[`items.${index}.product_id`][0]}</p>
                    )}
                  </div>
                  
                  <div className="w-full sm:w-1/4">
                    <Input
                      label="Quantity"
                      type="number"
                      min="1"
                      max={item.stock_quantity || 1}
                      value={item.quantity}
                      onChange={(e) => handleQuantityChange(index, e.target.value)}
                      disabled={!item.productId}
                      error={validationErrors[`items.${index}.quantity`]?.[0] || (item.quantity > item.stock_quantity ? `Max stock is ${item.stock_quantity}` : null)}
                    />
                  </div>

                  <div className="w-full sm:w-1/4">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Unit Price</label>
                    <div className="py-2 text-slate-900">${parseFloat(item.unitPrice).toFixed(2)}</div>
                  </div>

                  <div className="w-full sm:w-1/4">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Subtotal</label>
                    <div className="py-2 font-medium text-slate-900">${calculateSubtotal(item).toFixed(2)}</div>
                  </div>

                  {items.length > 1 && (
                    <button
                      onClick={() => handleRemoveItem(index)}
                      className="absolute -top-3 -right-3 p-1.5 bg-white border border-slate-200 text-slate-400 rounded-full hover:text-red-600 hover:border-red-200 shadow-sm opacity-0 group-hover:opacity-100 transition-all sm:static sm:opacity-100 sm:mt-7 sm:border-none sm:shadow-none sm:bg-transparent"
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <Button 
              type="button" 
              variant="secondary" 
              onClick={handleAddItem} 
              className="mt-4"
              icon={PlusIcon}
            >
              Add Row
            </Button>
          </Card>
        </div>

        {/* Sticky Summary Card */}
        <div className="w-full lg:w-80 flex-shrink-0">
          <div className="sticky top-24">
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Order Summary</h3>
              <dl className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <dt className="text-slate-500">Total Items</dt>
                  <dd className="font-medium text-slate-900">{totalItems}</dd>
                </div>
                <div className="pt-4 flex items-center justify-between border-t border-slate-100">
                  <dt className="text-base font-medium text-slate-900">Grand Total</dt>
                  <dd className="text-2xl font-bold text-primary-600">${grandTotal.toFixed(2)}</dd>
                </div>
              </dl>
              <div className="mt-6">
                <Button 
                  className="w-full" 
                  size="lg" 
                  onClick={handleSubmit}
                  isLoading={isSubmitting}
                  disabled={items.length === 0}
                >
                  Submit Order
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
