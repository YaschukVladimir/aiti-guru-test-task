import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { z } from 'zod';
import { loginUser } from '../api/auth';
import { useAuth } from '../hooks/useAuth';

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Введите логин'),
  password: z.string().trim().min(1, 'Введите пароль'),
  remember: z.boolean(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const DEMO_CREDENTIALS = {
  username: 'emilys',
  password: 'emilyspass',
};

export const Login = () => {
  const navigate = useNavigate();
  const { isAuthenticated, login } = useAuth();
  const [apiError, setApiError] = useState('');
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
      remember: true,
    },
  });

  const loginMutation = useMutation({
    mutationFn: ({ username, password }: LoginFormValues) => loginUser({ username, password }),
    onSuccess: (data, values) => {
      const accessToken = data.accessToken ?? data.token;

      if (!accessToken) {
        setApiError('Сервис не вернул токен авторизации. Попробуйте ещё раз.');
        return;
      }

      login(
        {
          accessToken,
          refreshToken: data.refreshToken,
          user: {
            id: data.id,
            username: data.username,
            email: data.email,
            firstName: data.firstName,
            lastName: data.lastName,
            image: data.image,
          },
        },
        values.remember,
      );

      toast.success('Вы успешно вошли в систему');
      navigate('/', { replace: true });
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        const message =
          (error.response?.data as { message?: string } | undefined)?.message ??
          'Не удалось выполнить вход';
        setApiError(message);
        return;
      }

      setApiError('Произошла непредвиденная ошибка. Попробуйте ещё раз.');
    },
  });

  const onSubmit = (values: LoginFormValues) => {
    setApiError('');
    loginMutation.mutate(values);
  };

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="login-shell">
      <section className="login-panel">
        <div className="login-brand">
          <div className="login-brand__mark" aria-hidden="true">
            <span />
            <span />
          </div>
          <p className="eyebrow">Aiti Guru</p>
          <h1>Добро пожаловать!</h1>
          <p className="login-subtitle">Войдите, чтобы управлять каталогом товаров.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit(onSubmit)}>
          <div className="credentials-card">
            <div>
              <p className="credentials-card__title">Тестовый аккаунт DummyJSON</p>
              <p className="credentials-card__text">
                Можно ввести вручную или подставить в один клик.
              </p>
            </div>
            <button
              type="button"
              className="ghost-button"
              onClick={() => {
                setValue('username', DEMO_CREDENTIALS.username, { shouldValidate: true });
                setValue('password', DEMO_CREDENTIALS.password, { shouldValidate: true });
              }}
            >
              Заполнить
            </button>
          </div>

          <label className="field">
            <span>Логин</span>
            <input {...register('username')} placeholder="emilys" autoComplete="username" />
            {errors.username ? <small>{errors.username.message}</small> : null}
          </label>

          <label className="field">
            <span>Пароль</span>
            <input
              {...register('password')}
              type="password"
              placeholder="emilyspass"
              autoComplete="current-password"
            />
            {errors.password ? <small>{errors.password.message}</small> : null}
          </label>

          <label className="checkbox-field">
            <input {...register('remember')} type="checkbox" />
            <span>Запомнить меня после закрытия браузера</span>
          </label>

          {apiError ? <div className="error-banner">{apiError}</div> : null}

          <button
            type="submit"
            className="primary-button primary-button--full"
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? 'Входим...' : 'Войти'}
          </button>

          <p className="login-hint">
            Если чекбокс выключен, сессия сохранится только до закрытия вкладки.
          </p>
        </form>
      </section>
    </main>
  );
};
