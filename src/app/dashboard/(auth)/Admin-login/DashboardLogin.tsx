'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  LuArrowLeft,
  LuCircleAlert,
  LuEye,
  LuEyeOff,
  LuLoaderCircle,
  LuLock,
  LuMail,
  LuShieldCheck
} from 'react-icons/lu';
import { useAppDispatch } from 'components/Others/HelperRedux';
import { useDashTheme } from 'components/Dashboard/theme/dashTheme';
import { loggedInAdminAction } from '../../../../redux/slices/Admin/AdminsSlice';
import { useMutation } from '@apollo/client';
import { ADMIN_LOGIN, super_admin_ADMIN_LOGIN } from 'graphql/mutations';
import Cookies from 'js-cookie';
import { showAlert } from 'utils/Alert';

// The two account types. The values are what the sign-in code and the
// admin_data cookie have always used, so they must not change.
const ACCOUNT_TYPES = [
  { value: 'Admin', label: 'Admin' },
  { value: 'Super-Admin', label: 'Super admin' }
];

const DashboardLogin = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const intialvalue = {
    email: '',
    password: ''
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const [formData, setFormData] = useState(intialvalue);

  const [loginError, setError] = useState<string | null | undefined>();
  const [adminType, setadminType] = useState<string | undefined>('Admin');

  const [adminLogin, { loading: adminLoading }] = useMutation(ADMIN_LOGIN);
  const [superadminLogin, { loading: superAdminLoading }] = useMutation(
    super_admin_ADMIN_LOGIN
  );
  const loading = adminLoading || superAdminLoading;

  const [showPassword, setShowPassword] = useState(false);
  const theme = useDashTheme();
  // The dashboard's light/dark choice (hooks/useColorMode) lives in
  // localStorage; read it after mount so the server render stays light.
  const [dark, setDark] = useState(false);
  useEffect(() => {
    try {
      setDark(window.localStorage.getItem('colorMode') === 'dark');
    } catch {
      // Storage blocked: stay light.
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    if (!formData.email || !formData.password) {
      return setError('All fields are required');
    }
    try {
      const { email, password } = formData;

      const adminFlag = adminType == 'Admin';
      const Admin_type = adminFlag ? 'adminLogin' : 'superAdminLogin';

      const response = adminFlag
        ? await adminLogin({ variables: { email, password } })
        : await superadminLogin({ variables: { email, password } });
      dispatch(loggedInAdminAction(response.data[Admin_type]));
      Cookies.set(
        adminType == 'Admin'
          ? 'admin_access_token'
          : 'super_admin_access_token',
        response.data[Admin_type].token,
        {
          // js-cookie expires is in days; keep in sync with the backend's 24h JWT
          expires: 1
        }
      );
      Cookies.set(
        'admin_data',
        JSON.stringify({ ...response.data[Admin_type], role: adminType }),
        { expires: 1 }
      );
      setFormData(intialvalue);
      showAlert({
        title: 'You have sucessfully login',
        icon: 'success'
      });
      setTimeout(() => {
        router.push('/dashboard');
      }, 1000);
    //eslint-disable-next-line
    } catch (err: any) {

      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else if (err.message) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred.');
      }
      throw err;
    }
  };

  const inputClass =
    'h-11 w-full rounded-lg border border-dash-line bg-dash-surface pl-10 text-sm text-dash-ink outline-none transition-colors placeholder:text-dash-faint focus:border-dash-accent focus:ring-4 focus:ring-dash-accent-soft';

  return (
    <div className={dark ? 'dark' : undefined}>
      <div
        className="dash-root min-h-screen bg-dash-canvas text-dash-ink"
        data-dash-theme={theme}
      >
        <div className="mx-auto flex min-h-screen w-full max-w-[420px] flex-col justify-center px-4 py-10">
          <Link href="/" className="mx-auto mb-8 block" aria-label="Cheap Floors home">
            <Image
              width={176}
              height={32}
              src="/assets/images/logo/logo1.png"
              alt="Cheap Floors"
              priority
              className="h-auto w-[150px] rounded-md dark:bg-white dark:px-2 dark:py-1"
            />
          </Link>

          <div className="rounded-2xl border border-dash-line bg-dash-surface p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_12px_32px_-16px_rgba(16,24,40,0.18)] sm:p-8">
            <span className="grid size-11 place-items-center rounded-xl bg-dash-accent-soft text-dash-accent-text">
              <LuShieldCheck className="size-5" />
            </span>
            <h1 className="mt-4 text-xl font-semibold tracking-tight text-dash-ink">
              Sign in to the dashboard
            </h1>
            <p className="mt-1 text-sm text-dash-muted">
              Use the admin account issued to you.
            </p>

            <div
              role="radiogroup"
              aria-label="Account type"
              className="mt-6 grid grid-cols-2 gap-1 rounded-lg bg-dash-sunken p-1"
            >
              {ACCOUNT_TYPES.map((type) => {
                const active = adminType === type.value;
                return (
                  <button
                    key={type.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setadminType(type.value)}
                    className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-dash-surface text-dash-ink shadow-sm'
                        : 'text-dash-muted hover:text-dash-ink'
                    }`}
                  >
                    {type.label}
                  </button>
                );
              })}
            </div>

            <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-dash-ink">
                  Email
                </label>
                <div className="relative">
                  <LuMail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-dash-faint" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    placeholder="you@cheapfloors.ae"
                    value={formData.email}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-dash-ink">
                  Password
                </label>
                <div className="relative">
                  <LuLock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-dash-faint" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    className={`${inputClass} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((shown) => !shown)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-dash-faint transition-colors hover:bg-dash-sunken hover:text-dash-ink"
                  >
                    {showPassword ? <LuEyeOff className="size-4" /> : <LuEye className="size-4" />}
                  </button>
                </div>
              </div>

              {loginError ? (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-lg bg-dash-negative-soft px-3 py-2.5 text-sm text-dash-negative"
                >
                  <LuCircleAlert className="mt-0.5 size-4 shrink-0" />
                  <span>{loginError}</span>
                </p>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-dash-accent text-sm font-semibold text-dash-accent-ink transition-opacity hover:opacity-90 disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <LuLoaderCircle className="size-4 animate-spin" />
                    Signing in…
                  </>
                ) : (
                  `Sign in${adminType === 'Admin' ? '' : ' as super admin'}`
                )}
              </button>
            </form>
          </div>

          <div className="mt-6 flex items-center justify-between text-xs text-dash-faint">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-dash-ink">
              <LuArrowLeft className="size-3.5" />
              cheapfloors.ae
            </Link>
            <span>Authorised staff only</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardLogin;
