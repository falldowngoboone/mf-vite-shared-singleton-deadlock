// M1: trivial synchronous shared singleton — NO top-level async init.
export const i18n = {
	t: (key: string): string => key,
};
