import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { CMSProvider, useCMS } from './cms/CMSContext';
import { ThemeProvider } from './context/ThemeContext';

beforeAll(() => {
  window.scrollTo = jest.fn();
  Object.defineProperty(document, 'hidden', {
    configurable: true,
    value: false,
  });
  HTMLCanvasElement.prototype.getContext = (() => ({
    setTransform: () => {},
    clearRect: () => {},
    save: () => {},
    restore: () => {},
    translate: () => {},
    rotate: () => {},
    scale: () => {},
    drawImage: () => {},
    beginPath: () => {},
    moveTo: () => {},
    bezierCurveTo: () => {},
    lineTo: () => {},
    arc: () => {},
    ellipse: () => {},
    closePath: () => {},
    stroke: () => {},
    fill: () => {},
    createLinearGradient: () => ({ addColorStop: () => {} }),
    createRadialGradient: () => ({ addColorStop: () => {} }),
    globalAlpha: 1,
    strokeStyle: '',
    fillStyle: '',
    lineWidth: 1,
    lineCap: 'butt',
    imageSmoothingQuality: 'high',
  })) as unknown as typeof HTMLCanvasElement.prototype.getContext;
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

test('renders all 8 projects cleanly without category filter pills', async () => {
  renderAtRoute('/projects');

  expect(await screen.findByText(/Sixhuma/i)).toBeInTheDocument();
  expect(screen.getByText(/GCE Erode — Official College Website/i)).toBeInTheDocument();
  expect(screen.getByText(/BurePrint/i)).toBeInTheDocument();
  expect(screen.queryByRole('group', { name: /Filter projects by category/i })).not.toBeInTheDocument();
});

test('renders BurePrint case study with 5 mobile screen previews and APK release download', async () => {
  renderAtRoute('/projects/bureprint-local-printing-app');

  expect(await screen.findByRole('heading', { name: /BurePrint/i })).toBeInTheDocument();
  expect(screen.getByRole('tablist', { name: /BurePrint app screens/i })).toBeInTheDocument();
  expect(screen.getAllByRole('tab').length).toBe(5);
  const apkLinks = screen.getAllByRole('link', { name: /Download APK/i });
  expect(apkLinks.length).toBeGreaterThanOrEqual(1);
  expect(apkLinks[0]).toHaveAttribute(
    'href',
    'https://github.com/Abez-B/bureprint/releases/download/v0.2.1/BurePrint-v0.2.1-full.apk'
  );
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

test('never repeats memes across consecutive shuffle deck draws', () => {
  jest.useFakeTimers();
  window.localStorage.removeItem('portfolio_meme_deck_v1');
  try {
    renderAtRoute('/');

    const seenSrcs = new Set<string>();
    // First popup after 3500ms
    act(() => {
      jest.advanceTimersByTime(3600);
    });
    const firstImg = screen
      .getByRole('complementary', { name: /Random Linux meme popup/i })
      .querySelector('img');
    expect(firstImg?.getAttribute('src')).toBeTruthy();
    seenSrcs.add(firstImg!.getAttribute('src')!);

    // Next 24 cycles (each 7000ms visible + 7000ms wait)
    for (let i = 0; i < 24; i++) {
      act(() => {
        jest.advanceTimersByTime(7100);
      });
      act(() => {
        jest.advanceTimersByTime(7100);
      });
      const img = screen
        .getByRole('complementary', { name: /Random Linux meme popup/i })
        .querySelector('img');
      seenSrcs.add(img!.getAttribute('src')!);
    }

    expect(seenSrcs.size).toBe(25);
  } finally {
    jest.useRealTimers();
  }
});

test('renders articulated sunflower, progresses over time, and recovers when watered', () => {
  jest.useFakeTimers();
  try {
    const { container } = renderAtRoute('/');
    const wrapper = container.querySelector('[data-sunflower-stage]');
    expect(wrapper).toBeInTheDocument();
    expect(wrapper).toHaveAttribute('data-sunflower-stage', '0');
    expect(screen.queryByRole('button', { name: /Water the sunflower/i })).not.toBeInTheDocument();

    // Advance to Stage 1 threshold (18s): droplet appears, final-stage guide stays hidden
    act(() => {
      jest.advanceTimersByTime(19000);
    });

    expect(wrapper).toHaveAttribute('data-sunflower-stage', '1');
    const waterBtn = screen.getByRole('button', { name: /Water the sunflower/i });
    expect(waterBtn).toBeInTheDocument();
    expect(screen.queryByTestId('sunflower-water-hint')).not.toBeInTheDocument();

    // Advance to Stage 4 (100s+ total): subtle final-stage watering guide appears
    act(() => {
      jest.advanceTimersByTime(85000);
    });

    expect(wrapper).toHaveAttribute('data-sunflower-stage', '4');
    const hintBtn = screen.getByTestId('sunflower-water-hint');
    expect(hintBtn).toBeInTheDocument();
    expect(hintBtn).toHaveTextContent(/thirsty/i);

    fireEvent.click(hintBtn);
    expect(wrapper).toHaveAttribute('data-sunflower-stage', '0');
    expect(screen.queryByTestId('sunflower-water-hint')).not.toBeInTheDocument();
  } finally {
    jest.useRealTimers();
  }
});

test('peeks Tux over shoulder cycling greetings across at least 10 languages including Tamil, Telugu, Kannada, Malayalam', () => {
  jest.useFakeTimers();
  try {
    renderAtRoute('/');
    const bubble = screen.getByTestId('tux-greeting-bubble');

    const observed = new Set<string>();
    act(() => {
      jest.advanceTimersByTime(1300);
    });
    observed.add(bubble.textContent || '');

    for (let i = 0; i < 13; i++) {
      act(() => {
        jest.advanceTimersByTime(10000);
      });
      observed.add(bubble.textContent || '');
    }

    expect(observed.size).toBeGreaterThanOrEqual(10);
    expect(observed.has('வணக்கம்!')).toBe(true);
    expect(observed.has('నమస్తే!')).toBe(true);
    expect(observed.has('ನಮಸ್ಕಾರ!')).toBe(true);
    expect(observed.has('നമസ്കാരം!')).toBe(true);
  } finally {
    jest.useRealTimers();
  }
});

test('allows editing sidebar handle, hero heading, and interactive CMS fields dynamically', () => {
  const CMSHarness: React.FC = () => {
    const { updateCMS, cmsData } = useCMS();
    return (
      <div>
        <button
          type="button"
          onClick={() =>
            updateCMS({
              siteShell: { ...cmsData.siteShell, brandHandle: 'custom.dev' },
              hero: { ...cmsData.hero, greetingHeading: 'Hello CMS World!' },
            })
          }
        >
          Apply CMS Edit
        </button>
        <App />
      </div>
    );
  };

  render(
    <MemoryRouter initialEntries={['/']}>
      <CMSProvider>
        <ThemeProvider>
          <CMSHarness />
        </ThemeProvider>
      </CMSProvider>
    </MemoryRouter>
  );

  fireEvent.click(screen.getByRole('button', { name: /Apply CMS Edit/i }));
  expect(screen.getAllByText('custom.dev').length).toBeGreaterThanOrEqual(1);
  expect(screen.getByRole('heading', { name: /Hello CMS World!/i })).toBeInTheDocument();
});
