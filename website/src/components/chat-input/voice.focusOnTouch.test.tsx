import { renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { ComposerControl } from '../composerControl'

vi.mock('../../store', () => ({ useAppSelector: () => null }))

import { useDictationControls } from './voice'

/*
 * A programmatic focus() on a touch device raises the on-screen keyboard over
 * the hold-to-talk bar. The composer is focused while a batch transcript lands
 * only where there is no soft keyboard to raise.
 */

function stubTouch(touch: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: touch && (query === '(pointer: coarse)' || query === '(hover: none)'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  }))
}

function mount(voiceTranscribing: boolean) {
  const focus = vi.fn()
  const control: ComposerControl = {
    focus,
    getRootElement: () => null,
    getSelection: () => null,
    setSelection: () => {},
  }
  renderHook(() => useDictationControls({
    composerControl: () => control, value: '', anyPickerOpenRef: { current: false },
    voiceCaretRef: undefined, voicePendingCaretRef: undefined, voiceDictationPanel: false, voiceRecording: false,
    voiceDrainCancellable: false, voiceError: undefined, voiceSampleRef: undefined, voiceTranscribing,
    onVoiceCancel: undefined, onVoiceToggle: undefined,
  }))
  return focus
}

afterEach(() => vi.unstubAllGlobals())

describe('composer focus while a transcript lands', () => {
  it('focuses the composer on a pointer-and-hover device', () => {
    stubTouch(false)
    expect(mount(true)).toHaveBeenCalled()
  })

  it('leaves the composer unfocused on a touch device so no keyboard opens', () => {
    stubTouch(true)
    expect(mount(true)).not.toHaveBeenCalled()
  })
})
