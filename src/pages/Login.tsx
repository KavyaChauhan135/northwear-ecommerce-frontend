import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ROUTES } from '@/constants';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loginUser } from '@/store/slices/authSlice';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { hasErrors, validateLogin, type FieldErrors } from '@/utils/validators';
import AuthCard from '@/components/common/AuthCard';
import Button from '@/components/common/Button';
import { Input } from '@/components/common/FormField';
import PasswordToggle from '@/components/common/PasswordToggle';

type LoginValues = { email: string; password: string };

/** Mock-mode demo accounts (see src/data/users.ts). */
const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@northwear.com', password: 'admin123' },
  { label: 'Customer', email: 'rahul@example.com', password: 'user123' },
];

const Login = () => {
  useDocumentTitle('Login');
  const dispatch = useAppDispatch();
  const location = useLocation();
  const loading = useAppSelector((s) => s.auth.status === 'loading');
  const [values, setValues] = useState<LoginValues>({ email: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors<LoginValues>>({});
  const [showPassword, setShowPassword] = useState(false);

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setErrors((err) => ({ ...err, [e.target.name]: undefined }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateLogin(values);
    setErrors(validation);
    if (hasErrors(validation)) return;
    try {
      const { user } = await dispatch(loginUser(values)).unwrap();
      toast.success(`Welcome back, ${user.firstName}!`);
      // GuestRoute now redirects to the page that required login (or home).
    } catch (message) {
      toast.error(String(message));
    }
  };

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to your account to continue."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to={ROUTES.register} state={location.state} className="font-medium text-accent hover:underline">
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={onChange}
          error={errors.email}
          placeholder="you@example.com"
        />
        <Input
          label="Password"
          name="password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          value={values.password}
          onChange={onChange}
          error={errors.password}
          placeholder="••••••••"
          rightElement={<PasswordToggle visible={showPassword} onToggle={() => setShowPassword((v) => !v)} />}
        />
        <Button type="submit" fullWidth size="lg" loading={loading}>
          Log in
        </Button>
      </form>

      <div className="mt-8 rounded-md border border-gray-200 bg-gray-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Demo accounts</p>
        <div className="mt-3 space-y-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => {
                setValues({ email: acc.email, password: acc.password });
                setErrors({});
              }}
              className="flex w-full flex-wrap items-center justify-between gap-1 rounded-md bg-white px-3 py-2 text-left text-sm ring-1 ring-gray-200 hover:ring-gray-400"
            >
              <span className="font-medium text-gray-900">{acc.label}</span>
              <span className="text-gray-500">
                {acc.email} / {acc.password}
              </span>
            </button>
          ))}
        </div>
      </div>
    </AuthCard>
  );
};

export default Login;
