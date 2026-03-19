import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Radix UI uses these browser APIs not present in jsdom
global.ResizeObserver = class ResizeObserver {
  observe()   {}
  unobserve() {}
  disconnect() {}
};

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media:   query,
    addEventListener:    vi.fn(),
    removeEventListener: vi.fn(),
  })),
});

// next/navigation — mocked globally so every test file gets it
vi.mock('next/navigation', () => ({
  useRouter:   vi.fn(() => ({ push: vi.fn(), back: vi.fn(), replace: vi.fn() })),
  usePathname: vi.fn(() => '/'),
  use:         vi.fn(),
}));

// next/link — render as a plain <a> in jsdom
vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: any) =>
    <a href={href} {...props}>{children}</a>,
}));

// @clerk/nextjs — not needed in component tests
vi.mock('@clerk/nextjs', () => ({
  useAuth:      vi.fn(() => ({ getToken: vi.fn().mockResolvedValue('test-token') })),
  UserButton:   () => null,
  ClerkProvider: ({ children }: any) => children,
}));
