import { act, fireEvent, render, screen } from '@testing-library/react';
import LineFocus from '../contents/LineFocus';
import Overlay from '../contents/Overlay';
import '../contents/TextStyles';

jest.mock('data-text:~/contents/css/overlay.css', () => '', { virtual: true });
jest.mock('data-text:~/contents/css/line-focus.css', () => '', { virtual: true });

test('content scripts follow only sync appState changes', async () => {
  const { container } = render(<><Overlay /><LineFocus /></>);
  const appState = {
    overlay: { enabled: true },
    lineFocus: { enabled: true, height: 30 },
    text: { enabled: true, textColor: 'blue' },
  };

  await act(async () => {
    await chrome.storage.sync.set({ unrelated: true });
    await chrome.storage.local.set({ appState });
  });
  expect(screen.queryByTestId('floating-overlay')).toBeNull();
  expect(container.querySelector('.line-focus')).toBeNull();
  expect(document.getElementById('text-style-id')).toBeNull();

  await act(async () => {
    await chrome.storage.sync.set({ appState });
    await chrome.storage.local.set({ unrelated: false });
  });
  expect(screen.getByTestId('floating-overlay')).toBeInTheDocument();
  expect(container.querySelector('.line-focus')).toBeInTheDocument();
  expect(document.getElementById('text-style-id')).toHaveTextContent('color: blue');

  fireEvent.mouseDown(container.querySelector('.line-focus')!);
  act(() => {
    for (const [listener] of (chrome.storage.onChanged.addListener as jest.Mock).mock.calls) {
      listener({ appState: { oldValue: appState } }, 'sync');
    }
  });
  fireEvent.mouseMove(window, { clientY: 45 });
  expect(screen.queryByTestId('floating-overlay')).toBeNull();
  expect(container.querySelector('.line-focus')).toBeNull();
  expect(document.getElementById('text-style-id')).toBeNull();
});
