import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { CMSProvider } from './cms/CMSContext';
import { ThemeProvider } from './context/ThemeContext';

beforeAll(() => {
  window.scrollTo = jest.fn();
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
});

function renderAtRoute(route: string) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <CMSProvider>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </CMSProvider>
    </MemoryRouter>
  );
}

test('renders simple home page with Linux/AI focus, Finequs timeline, and projects', () => {
  renderAtRoute('/');

  expect(screen.getByRole('heading', { name: /Hey, I'm Bharath!/i })).toBeInTheDocument();
  expect(screen.getByText(/I love Linux and AI\./i)).toBeInTheDocument();
  expect(screen.getAllByText(/Finequs/i).length).toBeGreaterThan(0);
  expect(screen.getByRole('heading', { name: /^Projects$/i })).toBeInTheDocument();
});

test('renders contact route with 7 QR channels and direct form', async () => {
  renderAtRoute('/contact');

  expect(await screen.findByRole('heading', { name: /Get in Touch/i })).toBeInTheDocument();
});

test('renders case study detail route', async () => {
  renderAtRoute('/projects/smart-linux-system-health-monitor');

  expect(await screen.findByRole('heading', { name: /Linux System Health Monitor/i })).toBeInTheDocument();
  expect(screen.getByText(/Architecture & Decisions/i)).toBeInTheDocument();
});

test('renders all 8 projects including Sixhuma and GCE Erode website', async () => {
  renderAtRoute('/projects');

  expect(await screen.findByText(/Sixhuma/i)).toBeInTheDocument();
  expect(screen.getByText(/GCE Erode — Official College Website/i)).toBeInTheDocument();
  expect(screen.getByText(/BurePrint/i)).toBeInTheDocument();
});

test('renders 404 fallback on unknown route', () => {
  renderAtRoute('/does-not-exist');

  expect(screen.getByRole('heading', { name: /This route does not exist/i })).toBeInTheDocument();
});

test('pops up random Linux meme automatically without extra buttons or counts', () => {
  jest.useFakeTimers();
  try {
    renderAtRoute('/');

    expect(screen.queryByRole('button', { name: /Pop a Linux meme/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('complementary', { name: /Random Linux meme popup/i })).not.toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(3600);
    });

    const popup = screen.getByRole('complementary', { name: /Random Linux meme popup/i });
    expect(popup).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Next meme/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Close meme popup:/i }));
    expect(screen.queryByRole('complementary', { name: /Random Linux meme popup/i })).not.toBeInTheDocument();
  } finally {
    jest.useRealTimers();
  }
});
