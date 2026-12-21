import type { ReactNode } from 'react';

interface AuthCardProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

const AuthCard = ({ title, subtitle, children, footer }: AuthCardProps) => (
  <div className="container-page flex justify-center py-12 sm:py-20">
    <div className="w-full max-w-md">
      <div className="rounded-lg border border-gray-200 bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">{title}</h1>
        <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </div>
      <p className="mt-6 text-center text-sm text-gray-600">{footer}</p>
    </div>
  </div>
);

export default AuthCard;
