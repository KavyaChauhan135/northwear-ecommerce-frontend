import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ROUTES } from '@/constants';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { registerUser } from '@/store/slices/authSlice';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { hasErrors, validateRegister, type FieldErrors, type RegisterFormValues } from '@/utils/validators';
import AuthCard from '@/components/common/AuthCard';
import Button from '@/components/common/Button';
import { Input } from '@/components/common/FormField';
import PasswordToggle from '@/components/common/PasswordToggle';

const EMPTY: RegisterFormValues = { firstName: '', lastName: '', email: '', password: '', confirmPassword: '' };

const Register = () => {
  useDocumentTitle('Create account');
  const dispatch = useAppDispatch();
  const location = useLocation();
  const loading = useAppSelector((s) => s.auth.status === 'loading');
  const [values, setValues] = useState<RegisterFormValues>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors<RegisterFormValues>>({});
  const [showPassword, setShowPassword] = useState(false);

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setErrors((err) => ({ ...err, [e.target.name]: undefined }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateRegister(values);
    setErrors(validation);
    if (hasErrors(validation)) return;
    try {
      const { firstName, lastName, email, password } = values;
      const { user } = await dispatch(registerUser({ firstName, lastName, email, password })).unwrap();
      toast.success(`Account created. Welcome, ${user.firstName}!`);
    } catch (message) {
      toast.error(String(message));
    }
  };

  const passwordToggle = <PasswordToggle visible={showPassword} onToggle={() => setShowPassword((v) => !v)} />;

  return (
    <AuthCard
      title="Create an account"
      subtitle="Join to save your wishlist and check out faster."
      footer={
        <>
          Already have an account?{' '}
          <Link to={ROUTES.login} state={location.state} className="font-medium text-accent hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="First name" name="firstName" autoComplete="given-name" value={values.firstName} onChange={onChange} error={errors.firstName} />
          <Input label="Last name" name="lastName" autoComplete="family-name" value={values.lastName} onChange={onChange} error={errors.lastName} />
        </div>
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
          autoComplete="new-password"
          value={values.password}
          onChange={onChange}
          error={errors.password}
          hint="At least 6 characters"
          rightElement={passwordToggle}
        />
        <Input
          label="Confirm password"
          name="confirmPassword"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={onChange}
          error={errors.confirmPassword}
        />
        <Button type="submit" fullWidth size="lg" loading={loading}>
          Create account
        </Button>
      </form>
    </AuthCard>
  );
};

export default Register;
