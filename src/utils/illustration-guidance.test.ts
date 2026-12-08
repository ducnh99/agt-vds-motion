import { expect, it } from 'vitest';
import { illustrationGuidance } from '../../studio/shared/illustration-guidance';

it('routes both illustrated styles to the no-model workflow in both prompt languages', () => {
  for (const style of ['2D Frame-by-Frame Cel Animation (12fps)', '2D Illustrated Storybook / Motion Comic']) {
    for (const locale of ['vi', 'en'] as const) {
      const prompt = illustrationGuidance(style, locale).join('\n');
      expect(prompt).toContain('ILLUSTRATION_WORKFLOW.md');
      expect(prompt).toContain('character-library.json');
      expect(prompt).toContain('StorybookCharacter.tsx');
    }
  }
  expect(illustrationGuidance('Cinematic Hybrid Animated Documentary', 'vi')).toEqual([]);
});
