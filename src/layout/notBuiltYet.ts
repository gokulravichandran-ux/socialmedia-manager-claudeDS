import { toast } from '@gokulravichandran-ux/claude-ds';

export const notBuiltYet = (name: string) =>
  toast({ title: `${name} isn’t built yet`, description: 'It will open here once its screen is ready.' });
