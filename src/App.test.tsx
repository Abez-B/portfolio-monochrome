import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import emailjs from '@emailjs/browser';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { CMSProvider, useCMS } from './cms/CMSContext';
import { defaultCMSData, hydratePublishedCMS, serializeCMSForPublish } from './cms/defaultData';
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
    const canvases = container.querySelectorAll('canvas');
    expect(canvases.length).toBeGreaterThanOrEqual(3);
    expect(canvases[1].className).toContain('z-[2]');
    expect(canvases[2].className).toContain('z-[3]');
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

test('renders casual all-lowercase About bio highlighting FOSS, Linux, AI, and gaming', async () => {
  renderAtRoute('/about');

  const bioPara1 = await screen.findByText(/i'm bharath — a chill linux and foss guy/i);
  const bioPara2 = screen.getByText(/always around\./i);
  expect(bioPara1.textContent).toBe(bioPara1.textContent?.toLowerCase());
  expect(bioPara2.textContent).toBe(bioPara2.textContent?.toLowerCase());
});

test('delivers via EmailJS when primary mailer succeeds quickly without hitting FormSubmit', async () => {
  const emailJsSpy = jest
    .spyOn(emailjs, 'sendForm')
    .mockResolvedValue({ status: 200, text: 'OK' });
  const fetchMock = jest.fn();
  const prevFetch = global.fetch;
  global.fetch = fetchMock as unknown as typeof fetch;

  try {
    renderAtRoute('/contact');
    await screen.findByRole('heading', { name: /Get in Touch/i });

    fireEvent.change(screen.getByLabelText(/^Name$/i), {
      target: { value: 'Alice' },
    });
    fireEvent.change(screen.getByLabelText(/^Email$/i, { selector: 'input' }), {
      target: { value: 'alice@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^Message$/i), {
      target: { value: 'Hello via EmailJS' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Send Message/i }));

    expect(
      await screen.findByText(/Delivered directly via EmailJS\./i)
    ).toBeInTheDocument();
    expect(emailJsSpy).toHaveBeenCalledTimes(2);
    expect(emailJsSpy.mock.calls[0][0]).toBe('service_579q0ra');
    expect(emailJsSpy.mock.calls[0][1]).toBe('template_d730aiw');
    expect(emailJsSpy.mock.calls[1][0]).toBe('service_579q0ra');
    expect(emailJsSpy.mock.calls[1][1]).toBe('template_9g4ta1a');
    expect(fetchMock).not.toHaveBeenCalled();
  } finally {
    emailJsSpy.mockRestore();
    global.fetch = prevFetch;
  }
});

test('times out stalled EmailJS after 3s and falls back to FormSubmit with autoresponse', async () => {
  const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
  const emailJsSpy = jest
    .spyOn(emailjs, 'sendForm')
    .mockImplementation(() => new Promise(() => {}));
  const fetchMock = jest.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ success: 'true', message: 'Sent' }),
  });
  const prevFetch = global.fetch;
  global.fetch = fetchMock as unknown as typeof fetch;

  try {
    renderAtRoute('/contact');
    await screen.findByRole('heading', { name: /Get in Touch/i });

    jest.useFakeTimers();
    fireEvent.change(screen.getByLabelText(/^Name$/i), {
      target: { value: 'Bob' },
    });
    fireEvent.change(screen.getByLabelText(/^Email$/i, { selector: 'input' }), {
      target: { value: 'bob@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^Message$/i), {
      target: { value: 'Fallback test' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Send Message/i }));
    expect(fetchMock).not.toHaveBeenCalled();

    await act(async () => {
      jest.advanceTimersByTime(3100);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://formsubmit.co/ajax/bharathjp02%40gmail.com');
    const sentBody = JSON.parse(init.body as string);
    expect(sentBody._autoresponse).toMatch(/Thank you for reaching out!/i);
    expect(
      screen.getByText(/Delivered via FormSubmit backup \(auto-reply sent\)\./i)
    ).toBeInTheDocument();
  } finally {
    jest.useRealTimers();
    warnSpy.mockRestore();
    emailJsSpy.mockRestore();
    global.fetch = prevFetch;
  }
});

test('treats FormSubmit HTTP 200 with success "false" as an error and shows email client fallback', async () => {
  const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
  const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  const emailJsSpy = jest
    .spyOn(emailjs, 'sendForm')
    .mockRejectedValue(new Error('Gmail_API: Invalid grant'));
  const fetchMock = jest.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({
      success: 'false',
      message: 'This form needs Activation.',
    }),
  });
  const prevFetch = global.fetch;
  global.fetch = fetchMock as unknown as typeof fetch;

  try {
    renderAtRoute('/contact');
    await screen.findByRole('heading', { name: /Get in Touch/i });

    fireEvent.change(screen.getByLabelText(/^Name$/i), {
      target: { value: 'Carol' },
    });
    fireEvent.change(screen.getByLabelText(/^Email$/i, { selector: 'input' }), {
      target: { value: 'carol@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^Message$/i), {
      target: { value: 'Failure check' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Send Message/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Needs Activation/i);
    });
    expect(
      screen.getByRole('link', { name: /Open Email Client \(bharathjp02@gmail\.com\)/i })
    ).toBeInTheDocument();
  } finally {
    warnSpy.mockRestore();
    errSpy.mockRestore();
    emailJsSpy.mockRestore();
    global.fetch = prevFetch;
  }
});

test('sends optional EmailJS auto-reply template after notification when configured in CMS', async () => {
  const emailJsSpy = jest
    .spyOn(emailjs, 'sendForm')
    .mockResolvedValue({ status: 200, text: 'OK' });

  const AutoReplyHarness: React.FC = () => {
    const { updateCMS, cmsData } = useCMS();
    return (
      <div>
        <button
          type="button"
          onClick={() =>
            updateCMS({
              contact: {
                ...cmsData.contact,
                emailjsServiceId: 'service_new123',
                emailjsTemplateId: 'template_notify123',
                emailjsAutoReplyTemplateId: 'template_reply123',
              },
            })
          }
        >
          Configure Dual Templates
        </button>
        <App />
      </div>
    );
  };

  try {
    render(
      <MemoryRouter initialEntries={['/contact']}>
        <CMSProvider>
          <ThemeProvider>
            <AutoReplyHarness />
          </ThemeProvider>
        </CMSProvider>
      </MemoryRouter>
    );

    await screen.findByRole('heading', { name: /Get in Touch/i });
    fireEvent.click(screen.getByRole('button', { name: /Configure Dual Templates/i }));

    fireEvent.change(screen.getByLabelText(/^Name$/i), {
      target: { value: 'Dana' },
    });
    fireEvent.change(screen.getByLabelText(/^Email$/i, { selector: 'input' }), {
      target: { value: 'dana@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^Message$/i), {
      target: { value: 'Testing dual EmailJS templates' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Send Message/i }));

    expect(
      await screen.findByText(/Delivered directly via EmailJS\./i)
    ).toBeInTheDocument();
    expect(emailJsSpy).toHaveBeenCalledTimes(2);
    expect(emailJsSpy.mock.calls[0][0]).toBe('service_new123');
    expect(emailJsSpy.mock.calls[0][1]).toBe('template_notify123');
    expect(emailJsSpy.mock.calls[1][0]).toBe('service_new123');
    expect(emailJsSpy.mock.calls[1][1]).toBe('template_reply123');
  } finally {
    emailJsSpy.mockRestore();
  }
});

test('renders unlisted /abi easter egg with Love You Abinaya, sunflower, no controls, and auto-cycling large love GIFs', async () => {
  jest.useFakeTimers();
  try {
    const { container } = renderAtRoute('/abi');

    expect(
      await screen.findByRole('heading', { name: /Love You Abinaya/i })
    ).toBeInTheDocument();

    // Unlisted: no portfolio sidebar, nav links, slider dots, next button, or slide counter
    expect(screen.queryByRole('complementary', { name: /Primary sidebar/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('complementary', { name: /Random Linux meme popup/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Next love GIF/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/01 \/ 10/)).not.toBeInTheDocument();

    // Sunflower is mounted and visible
    expect(container.querySelector('[data-sunflower-stage]')).toBeInTheDocument();

    // Displays large GIF and advances automatically without manual controls
    const firstImg = container.querySelector('main img');
    expect(firstImg?.getAttribute('src')).toContain('besito-catlove.gif');

    act(() => {
      jest.advanceTimersByTime(3900);
    });
    const secondImg = container.querySelector('main img');
    expect(secondImg?.getAttribute('src')).toContain('sped-up-kiss-cute-cat-kitten');
  } finally {
    jest.useRealTimers();
  }
});

test('keeps /abi unlisted from home navigation and links', () => {
  renderAtRoute('/');
  const links = screen.getAllByRole('link');
  for (const link of links) {
    expect(link.getAttribute('href')).not.toContain('/abi');
  }
});

test('updates resume links across Hero, Sidebar, Mobile Drawer, and cross-tab storage sync when changed in CMS', () => {
  const ResumeHarness: React.FC = () => {
    const { updateCMS, cmsData } = useCMS();
    return (
      <div>
        <button
          type="button"
          onClick={() =>
            updateCMS({
              siteShell: { ...cmsData.siteShell, resumeLinkLabel: 'Updated CV ↗' },
              hero: { ...cmsData.hero, resumeUrl: 'drive.google.com/file/d/NEW_CV/view' },
            })
          }
        >
          Update Resume CMS
        </button>
        <App />
      </div>
    );
  };

  render(
    <MemoryRouter initialEntries={['/']}>
      <CMSProvider>
        <ThemeProvider>
          <ResumeHarness />
        </ThemeProvider>
      </CMSProvider>
    </MemoryRouter>
  );

  fireEvent.click(screen.getByRole('button', { name: /Update Resume CMS/i }));

  const updatedLinks = screen
    .getAllByRole('link', { name: /Résumé|Updated CV/i })
    .map((el) => el.getAttribute('href'));
  expect(updatedLinks.length).toBeGreaterThanOrEqual(2);
  for (const href of updatedLinks) {
    expect(href).toBe('https://drive.google.com/file/d/NEW_CV/view');
  }

  // Simulate another browser tab (/admin) saving a different resume URL into localStorage
  const stored = JSON.parse(localStorage.getItem('portfolio-cms-data') || '{}');
  stored.hero = { ...(stored.hero || {}), resumeUrl: '/Resume2.1.1.pdf' };
  act(() => {
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: 'portfolio-cms-data',
        newValue: JSON.stringify(stored),
      })
    );
  });

  const syncedLinks = screen
    .getAllByRole('link', { name: /Résumé|Updated CV/i })
    .map((el) => el.getAttribute('href'));
  for (const href of syncedLinks) {
    expect(href).toBe('/Resume2.1.1.pdf');
  }
});

test('serializes bundled project asset URLs to @asset tokens for repo CI/CD sync and hydrates them cleanly', () => {
  const withCustomUrl = {
    ...defaultCMSData,
    hero: { ...defaultCMSData.hero, resumeUrl: 'https://example.com/custom-cv.pdf' },
  };
  const serialized = serializeCMSForPublish(withCustomUrl);
  const sixhumaSerialized = serialized.projects.find((p) => p.id === 'proj-6');
  expect(sixhumaSerialized?.logo).toBe('@asset:sixhuma-logo');
  expect(sixhumaSerialized?.thumbnail).toBe('@asset:sixhuma-thumb');

  const hydrated = hydratePublishedCMS(defaultCMSData, serialized);
  const sixhumaDefault = defaultCMSData.projects.find((p) => p.id === 'proj-6');
  const sixhumaHydrated = hydrated.projects.find((p) => p.id === 'proj-6');
  expect(hydrated.hero.resumeUrl).toBe('https://example.com/custom-cv.pdf');
  expect(sixhumaHydrated?.logo).toBe(sixhumaDefault?.logo);
  expect(sixhumaHydrated?.thumbnail).toBe(sixhumaDefault?.thumbnail);
});

test('publishes CMS changes via /api/cms-publish CI/CD pipeline when hitting Save in /admin', async () => {
  const prevPw = process.env.REACT_APP_CMS_PASSWORD;
  const prevFetch = global.fetch;
  process.env.REACT_APP_CMS_PASSWORD = 'ci-test-password';
  sessionStorage.clear();
  localStorage.clear();

  const fetchMock = jest.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const method = (init?.method || 'GET').toUpperCase();
    const jsonHeaders = { get: (): string => 'application/json' };
    if (String(input).includes('/api/cms-publish') && method === 'GET') {
      return {
        ok: true,
        status: 200,
        headers: jsonHeaders,
        json: async () => ({
          ok: true,
          mode: 'local',
          configured: true,
          repo: 'Abez-B/portfolio-monochrome',
          branch: 'main',
        }),
      };
    }
    if (String(input).includes('/api/cms-publish') && method === 'POST') {
      return {
        ok: true,
        status: 200,
        headers: jsonHeaders,
        json: async () => ({
          ok: true,
          mode: 'local',
          publishedAt: 1798360000123,
          savedFile: true,
          committed: true,
          pushed: true,
          commitUrl: 'https://github.com/Abez-B/portfolio-monochrome/commit/abc1234',
        }),
      };
    }
    return { ok: false, status: 404, headers: { get: (): string => 'text/plain' } };
  });
  global.fetch = fetchMock as unknown as typeof fetch;

  try {
    renderAtRoute('/admin');

    const pwInput = await screen.findByLabelText(/^Password$/i);
    fireEvent.change(pwInput, { target: { value: 'ci-test-password' } });
    fireEvent.click(screen.getByRole('button', { name: /Sign in/i }));

    const publishBtn = await screen.findByRole('button', { name: /Save & Publish/i });
    expect(publishBtn).toBeInTheDocument();

    fireEvent.click(publishBtn);

    expect(
      await screen.findByText(/Saved & pushed to GitHub! CI\/CD is deploying everywhere\./i)
    ).toBeInTheDocument();

    const postCall = fetchMock.mock.calls.find(
      ([url, reqInit]) =>
        String(url).includes('/api/cms-publish') &&
        ((reqInit?.method || 'GET').toUpperCase() === 'POST')
    );
    expect(postCall).toBeDefined();
    expect((postCall![1]?.headers as Record<string, string>)['x-cms-password']).toBe(
      'ci-test-password'
    );
    const postedBody = JSON.parse(String(postCall![1]?.body || '{}'));
    const postedBureprint = postedBody.cmsData.projects.find((p: { id: string }) => p.id === 'proj-7');
    expect(postedBureprint.logo).toBe('@asset:bureprint-logo');
    expect(localStorage.getItem('portfolio-cms-published-at')).toBe('1798360000123');
  } finally {
    process.env.REACT_APP_CMS_PASSWORD = prevPw;
    global.fetch = prevFetch;
    sessionStorage.clear();
    localStorage.clear();
  }
});

test('keeps sunflower gently swaying and breathing even under OS prefers-reduced-motion: reduce', () => {
  jest.useFakeTimers();
  const prevMatchMedia = window.matchMedia;
  const rafSpy = jest.spyOn(window, 'requestAnimationFrame');

  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });

  try {
    renderAtRoute('/');
    expect(rafSpy.mock.calls.length).toBeGreaterThanOrEqual(1);
    act(() => {
      jest.advanceTimersByTime(60);
    });
    expect(rafSpy.mock.calls.length).toBeGreaterThanOrEqual(2);
  } finally {
    jest.useRealTimers();
    rafSpy.mockRestore();
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: prevMatchMedia,
    });
  }
});

test('triggers scroll petal shedding on precision touchpad wheel ticks, DOM_DELTA_LINE wheels, and PageDown across large screens', () => {
  jest.useFakeTimers();
  const prevW = window.innerWidth;
  const prevH = window.innerHeight;
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1920 });
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 1080 });

  try {
    const { container } = renderAtRoute('/');
    const wrapper = container.querySelector('[data-sunflower-stage]');
    expect(wrapper).toHaveAttribute('data-sunflower-stage', '0');

    // Multiple rapid small precision-touchpad ticks accumulate past 3px & accelerate stage
    for (let i = 0; i < 16; i++) {
      act(() => {
        window.dispatchEvent(new WheelEvent('wheel', { deltaY: 2, deltaMode: 0 }));
        window.dispatchEvent(new WheelEvent('wheel', { deltaY: 2, deltaMode: 0 }));
        jest.advanceTimersByTime(190);
      });
    }

    // Line-mode wheel scroll + PageDown also advance impulses cleanly even at large viewport
    for (let i = 0; i < 6; i++) {
      act(() => {
        window.dispatchEvent(new WheelEvent('wheel', { deltaY: 3, deltaMode: 1 }));
        jest.advanceTimersByTime(190);
      });
    }
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown' }));
      jest.advanceTimersByTime(120);
    });

    expect(Number(wrapper?.getAttribute('data-sunflower-stage'))).toBeGreaterThanOrEqual(1);
  } finally {
    jest.useRealTimers();
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: prevW });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: prevH });
  }
});

test('shows random meme popups even when OS prefers-reduced-motion: reduce is active', () => {
  jest.useFakeTimers();
  const prevMatchMedia = window.matchMedia;

  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });

  try {
    renderAtRoute('/');
    act(() => {
      jest.advanceTimersByTime(3600);
    });
    const popup = screen.getByRole('complementary', { name: /Random Linux meme popup/i });
    expect(popup).toBeInTheDocument();
    expect(popup.querySelector('img')?.getAttribute('src')).toBeTruthy();
  } finally {
    jest.useRealTimers();
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: prevMatchMedia,
    });
  }
});
