import tailwind from 'eslint-plugin-better-tailwindcss';

export const portableUtilityRule = 'no-unavailable-installed-classes';
export const rules = {
  ...tailwind.rules,
  [portableUtilityRule]: tailwind.rules['no-unknown-classes'],
};
