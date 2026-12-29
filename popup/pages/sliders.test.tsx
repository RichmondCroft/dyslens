import { fireEvent, render, screen } from '@testing-library/react';

import StoreContext from '../storage/StoreContext';
import { initialState } from '../storage/chrome-storage';
import OverlayTint from './OverlayTint';
import TextToSpeech from './TextToSpeech';

jest.mock('../images/dyslens-gif-feat.gif', () => 'speech.gif');

beforeAll(() => {
  Object.assign(chrome, { tts: { getVoices: jest.fn() } });
});

// A keyboard change can update and commit the slider before React re-renders.
test.each([
  { Page: OverlayTint, section: 'overlay', setting: 'opacity', index: 0, value: 0.55 },
  { Page: TextToSpeech, section: 'textToSpeech', setting: 'pitch', index: 0, value: 1.1 },
  { Page: TextToSpeech, section: 'textToSpeech', setting: 'rate', index: 1, value: 1.2 },
  { Page: TextToSpeech, section: 'textToSpeech', setting: 'volume', index: 2, value: 0.7 },
] as const)('saves the committed $setting on the first change', ({ Page, section, setting, index, value }) => {
  const setAppState = jest.fn();
  render(
    <StoreContext.Provider value={{ appData: initialState, setAppState }}>
      <Page />
    </StoreContext.Provider>
  );

  fireEvent.change(screen.getAllByRole('slider')[index], { target: { value } });

  expect(setAppState).toHaveBeenCalledWith({
    ...initialState,
    [section]: { ...initialState[section], [setting]: value },
  });
});
