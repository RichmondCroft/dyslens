import { FONTS } from "~popup/constants/fonts";

const TEXT_STYLE_ID = 'text-style-id';

function addTextStyles(textSettings) {
  if (!textSettings.enabled) {
    return;
  }

  const css = `
    ${textSettings.fontFamily ? `
      @font-face {
        font-family: ${textSettings.fontFamily};
        src: url("${chrome.runtime.getURL(FONTS[textSettings.fontFamily].path)}");
      }
      `
      :
      ''
    }

    * {
      ${textSettings.textColor ? `color: ${textSettings.textColor} !important;` : ''} 
      ${textSettings.fontFamily ? `font-family: ${textSettings.fontFamily} !important;` : 'inherit'} 
    }
  `;
  const head = document.head || document.getElementsByTagName('head')[0];
  const styleEl = document.createElement('style');
  styleEl.id = TEXT_STYLE_ID;
  head.appendChild(styleEl);
  styleEl.appendChild(document.createTextNode(css));
}

function removeTextStyles() {
  const styleEl = document.getElementById(TEXT_STYLE_ID);
  if (styleEl) {
    styleEl.remove();
  }
}

function handleOnStorageChange(changes, areaName) {
  if (areaName !== 'sync' || !changes.appState) return;
  const text = changes.appState.newValue?.text;
  const previous = changes.appState.oldValue?.text;

  if (
    text?.enabled !== previous?.enabled ||
    text?.fontFamily !== previous?.fontFamily ||
    text?.textColor !== previous?.textColor
  ) {
    removeTextStyles();
    if (text) addTextStyles(text);
  }
}

(async function () {
  chrome.storage.onChanged.addListener(handleOnStorageChange)

  const { appState } = await chrome.storage.sync.get('appState');
  if (appState && appState.text && appState.text.enabled) {
    addTextStyles(appState.text);
  }
})()

export default {};