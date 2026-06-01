import {i18n} from '@repro/i18n';

export function getStatusText(statusCode: number): string {
	return i18n.t(`status-${statusCode}`);
}
