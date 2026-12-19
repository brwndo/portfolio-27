'use client';

import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {useColorMode, type ColorMode} from './colorMode';

export function ColorModeSwitch() {
  const {mode, setMode} = useColorMode();
  return (
    <SegmentedControl label="Color mode" value={mode} onChange={(value) => setMode(value as ColorMode)} size="sm">
      <SegmentedControlItem value="dark" label="Dark" />
      <SegmentedControlItem value="light" label="Light" />
    </SegmentedControl>
  );
}
