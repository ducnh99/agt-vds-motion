/** Own selection synchronously so delayed SSE/navigation responses cannot reopen an old project. */
export function createProjectSelection<T extends { id: string }>(
  load: (id: string) => Promise<T>,
  publish: (project: T | null) => void,
) {
  let selected: T | null = null;
  let navigation = 0;
  let refreshRequest = 0;

  const invalidate = () => { navigation++; refreshRequest++; };
  const select = (project: T | null) => {
    invalidate();
    selected = project;
    publish(project);
  };

  return {
    select,
    invalidate,
    currentId: () => selected?.id ?? null,
    updateCurrent(project: T) {
      if (selected?.id === project.id) select(project);
    },
    async open(id: string): Promise<boolean> {
      select(null);
      const generation = navigation;
      const project = await load(id);
      if (generation !== navigation) return false;
      selected = project;
      publish(project);
      return true;
    },
    async refresh(id: string): Promise<void> {
      if (selected?.id !== id) return;
      const generation = navigation;
      const request = ++refreshRequest;
      const project = await load(id);
      if (generation !== navigation || request !== refreshRequest || selected?.id !== id) return;
      selected = project;
      publish(project);
    },
  };
}
