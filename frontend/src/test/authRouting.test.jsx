import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { apiClient } from '../api/axiosClient';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';

vi.mock('../api/axiosClient', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    apiClient: {
      get: vi.fn(),
      post: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    },
  };
});

const renderAtRoute = (initialEntry = '/') =>
  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );

describe('Frontend Authentication & Protected Routing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('5. Redirects unauthenticated users accessing /dashboard to /login', async () => {
    apiClient.get.mockRejectedValueOnce({ response: { status: 401 } });

    renderAtRoute('/dashboard');

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /^login$/i })).toBeInTheDocument();
  });

  it('8. Restricts standard user from /admin route and shows 403 Access Denied', async () => {
    apiClient.get.mockResolvedValueOnce({
      data: {
        success: true,
        user: {
          _id: 'u1',
          name: 'Standard User',
          email: 'user@example.com',
          role: 'user',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      },
    });

    renderAtRoute('/admin');

    await waitFor(() => {
      expect(screen.getByText(/403 — access denied/i)).toBeInTheDocument();
    });
  });

  it('Allows authenticated admin to view /admin dashboard', async () => {
    apiClient.get.mockImplementation((url) => {
      if (url === '/auth/me') {
        return Promise.resolve({
          data: {
            success: true,
            user: {
              _id: 'a1',
              name: 'Admin User',
              email: 'admin@example.com',
              role: 'admin',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          },
        });
      }
      if (url === '/admin/dashboard') {
        return Promise.resolve({
          data: {
            success: true,
            stats: { totalUsers: 2, adminCount: 1, standardUserCount: 1 },
            users: [],
          },
        });
      }
      return Promise.reject(new Error('Unexpected URL'));
    });

    renderAtRoute('/admin');

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /admin dashboard/i })).toBeInTheDocument();
    });
  });

  it('Supports password visibility toggle and client validation on Login page', async () => {
    apiClient.get.mockRejectedValueOnce({ response: { status: 401 } });

    renderAtRoute('/login');

    const passwordInput = await screen.findByLabelText(/^password$/i);
    expect(passwordInput).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByRole('button', { name: /show password/i }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    fireEvent.click(screen.getByRole('button', { name: /^login$/i }));
    expect(screen.getByText(/email address is required/i)).toBeInTheDocument();
  });

  it('Shows live password strength criteria and validates confirm password on Register page', async () => {
    apiClient.get.mockRejectedValueOnce({ response: { status: 401 } });

    renderAtRoute('/register');

    const nameInput = await screen.findByLabelText(/full name/i);
    const emailInput = screen.getByLabelText(/email address/i);
    const passwordInput = screen.getByLabelText(/^password$/i);
    const confirmInput = screen.getByLabelText(/confirm password/i);

    fireEvent.change(nameInput, { target: { value: 'Alice Johnson' } });
    fireEvent.change(emailInput, { target: { value: 'alice@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'Strong@123' } });
    fireEvent.change(confirmInput, { target: { value: 'Mismatch@123' } });

    expect(screen.getByText(/at least 8 characters/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^register$/i }));
    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
  });
});
