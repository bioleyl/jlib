const SAVE_MS = 1200;

/** Stands for a service of the app, whose server takes its time. */
export const createCategory = (_category: { name: string }): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, SAVE_MS));
