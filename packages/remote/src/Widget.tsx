import {getStatusText} from '@repro/api';

export function Widget() {
	return <div className="remote-widget">{getStatusText(200)}</div>;
}
