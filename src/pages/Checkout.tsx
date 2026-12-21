import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import type { ShippingAddress } from '@/types';
import { ROUTES } from '@/constants';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCartCount, selectCartItems, selectCartTotals, selectCurrentUser } from '@/store/selectors';
import { placeOrder } from '@/store/slices/orderSlice';
import { clearCart } from '@/store/slices/cartSlice';
import { fetchProducts } from '@/store/slices/productSlice';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatPrice, fullName } from '@/utils/format';
import { hasErrors, type FieldErrors } from '@/utils/validators';
import Button from '@/components/common/Button';
import { Input } from '@/components/common/FormField';
import OrderSummary from '@/components/common/OrderSummary';
import ProductImage from '@/components/common/ProductImage';

const validate = (v: ShippingAddress) => {
  const e: FieldErrors<ShippingAddress> = {};
  if (!v.fullName.trim()) e.fullName = 'Full name is required';
  if (!v.address.trim()) e.address = 'Address is required';
  if (!v.city.trim()) e.city = 'City is required';
  if (!/^\d{6}$/.test(v.postalCode.trim())) e.postalCode = 'Enter a valid 6-digit PIN code';
  if (!/^\d{10}$/.test(v.phone.trim())) e.phone = 'Enter a valid 10-digit phone number';
  return e;
};

const Checkout = () => {
  useDocumentTitle('Checkout');
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector(selectCurrentUser);
  const items = useAppSelector(selectCartItems);
  const count = useAppSelector(selectCartCount);
  const totals = useAppSelector(selectCartTotals);
  const placing = useAppSelector((s) => s.orders.placing);

  const [values, setValues] = useState<ShippingAddress>({
    fullName: user ? fullName(user) : '',
    address: '',
    city: '',
    postalCode: '',
    phone: user?.phone ?? '',
  });
  const [errors, setErrors] = useState<FieldErrors<ShippingAddress>>({});
  const orderPlaced = useRef(false);

  if (items.length === 0) return orderPlaced.current ? null : <Navigate to={ROUTES.cart} replace />;

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setErrors((err) => ({ ...err, [e.target.name]: undefined }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validate(values);
    setErrors(validation);
    if (hasErrors(validation)) return;
    try {
      const order = await dispatch(
        placeOrder({
          shippingAddress: values,
          items: items.map(({ productId, name, image, price, size, color, quantity }) => ({
            product: productId,
            name,
            image,
            price,
            size,
            color,
            quantity,
          })),
        }),
      ).unwrap();
      orderPlaced.current = true; // skip the empty-cart redirect above
      navigate(ROUTES.account, { replace: true });
      dispatch(clearCart());
      dispatch(fetchProducts()); // refresh stock levels
      toast.success(`Order placed! Total ${formatPrice(order.totalPrice)}`);
    } catch (message) {
      toast.error(String(message));
    }
  };

  return (
    <div className="container-page py-8 sm:py-12">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight text-gray-900">Checkout</h1>
      <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <form id="checkout-form" onSubmit={onSubmit} noValidate className="space-y-5 self-start rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900">Shipping address</h2>
          <Input label="Full name" name="fullName" value={values.fullName} onChange={onChange} error={errors.fullName} autoComplete="name" />
          <Input
            label="Address"
            name="address"
            value={values.address}
            onChange={onChange}
            error={errors.address}
            autoComplete="street-address"
            placeholder="House no., street, area"
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="City" name="city" value={values.city} onChange={onChange} error={errors.city} autoComplete="address-level2" />
            <Input
              label="PIN code"
              name="postalCode"
              inputMode="numeric"
              value={values.postalCode}
              onChange={onChange}
              error={errors.postalCode}
              autoComplete="postal-code"
            />
          </div>
          <Input
            label="Phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            value={values.phone}
            onChange={onChange}
            error={errors.phone}
            autoComplete="tel"
          />
          <p className="rounded-md bg-gray-50 px-3 py-2 text-xs text-gray-500">
            Payment: Cash on delivery. A payment gateway can be added with the backend.
          </p>
        </form>

        <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <ul className="max-h-72 space-y-3 overflow-y-auto rounded-lg border border-gray-200 p-4">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3">
                <ProductImage src={item.image} alt="" className="h-14 w-11 rounded" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gray-900">{item.name}</p>
                  <p className="text-xs text-gray-500">
                    {item.size} · {item.color.name} · Qty {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-medium">{formatPrice(item.price * item.quantity)}</p>
              </li>
            ))}
          </ul>
          <OrderSummary {...totals} itemCount={count}>
            <Button type="submit" form="checkout-form" fullWidth size="lg" loading={placing}>
              Place order
            </Button>
          </OrderSummary>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
