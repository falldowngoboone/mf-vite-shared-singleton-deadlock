import {createElement} from 'react';
import {createRoot} from 'react-dom/client';
import {loadRemote} from '@module-federation/enhanced/runtime';

import {getStatusText} from '@repro/api';

interface WidgetModule {
	Widget: () => React.ReactNode;
}

async function bootstrap(): Promise<void> {
	// Touch the shared chain (@repro/api -> @repro/i18n top-level init) during
	// host bootstrap, exactly like Portal's shell consumes its shared singletons
	// before mounting the router.
	const statusText = getStatusText(200);

	// Load the remote like Portal's bootstrapShell loadRemote loop.
	const mod = await loadRemote<WidgetModule>('remote/Widget');

	const root = document.getElementById('root');
	if (root && mod) {
		createRoot(root).render(createElement(mod.Widget));
	}

	const health = document.getElementById('health');
	if (health) {
		health.setAttribute('data-status', statusText);
		health.setAttribute('data-health', 'pass');
	}
}

void bootstrap();
