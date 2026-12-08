import { describe, expect, it } from 'vitest';
import { createProjectSelection } from '../../studio/web/project-selection';

type Project = { id: string; title: string };
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
}

describe('project selection with delayed responses', () => {
  it('does not replace newly created video 2 when an SSE refresh of video 1 finishes late', async () => {
    const oldResponse = deferred<Project>();
    const view: { current: Project | null } = { current: null };
    const selection = createProjectSelection(() => oldResponse.promise, value => { view.current = value; });
    selection.select({ id: 'video-1', title: 'First video' });
    const refresh = selection.refresh('video-1');
    selection.select(null); // Opening the create form invalidates the prior selection.
    selection.select({ id: 'video-2', title: 'Second video' });
    oldResponse.resolve({ id: 'video-1', title: 'Late first video' });
    await refresh;
    expect(view.current).toEqual({ id: 'video-2', title: 'Second video' });
    expect(selection.currentId()).toBe('video-2');
  });

  it('keeps the latest clicked project when navigation requests complete in reverse order', async () => {
    const first = deferred<Project>(), second = deferred<Project>();
    const view: { current: Project | null } = { current: null };
    const selection = createProjectSelection(id => id === 'first' ? first.promise : second.promise, value => { view.current = value; });
    const openFirst = selection.open('first');
    const openSecond = selection.open('second');
    second.resolve({ id: 'second', title: 'Second' });
    expect(await openSecond).toBe(true);
    first.resolve({ id: 'first', title: 'First' });
    expect(await openFirst).toBe(false);
    expect(view.current?.id).toBe('second');
  });

  it('ignores older refreshes even after reopening the same project ID', async () => {
    const response = deferred<Project>();
    const view: { current: Project | null } = { current: null };
    const selection = createProjectSelection(() => response.promise, value => { view.current = value; });
    selection.select({ id: 'same', title: 'Original' });
    const refresh = selection.refresh('same');
    selection.select(null);
    selection.select({ id: 'same', title: 'Reopened' });
    response.resolve({ id: 'same', title: 'Stale' });
    await refresh;
    expect(view.current?.title).toBe('Reopened');
  });

  it('allows the newest SSE refresh and ignores old workspace action callbacks', async () => {
    const first = deferred<Project>(), second = deferred<Project>();
    let calls = 0;
    const view: { current: Project | null } = { current: null };
    const selection = createProjectSelection(() => ++calls === 1 ? first.promise : second.promise, value => { view.current = value; });
    selection.select({ id: 'current', title: 'Initial' });
    const older = selection.refresh('current');
    const newer = selection.refresh('current');
    second.resolve({ id: 'current', title: 'Newest' });
    await newer;
    first.resolve({ id: 'current', title: 'Older' });
    await older;
    selection.updateCurrent({ id: 'previous', title: 'Late action' });
    expect(view.current?.title).toBe('Newest');
  });
});
