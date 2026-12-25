import { exec, toast } from './kernelsu.js';
import router_state from './router.js';
import { addLog } from './logs.js';
import { fetchIsConfigFile, applyFullScreenMode } from './common.js';

const FULLSCREEN_OFF_FILE = "fullscreen_off";

export async function initSettings() {
	const fullscreenToggle = document.getElementById('fullscreen-toggle');

	// Full Screen Mode defaults to on; fullscreen_off means windowed mode
	if (router_state.settingsPageParams.fullScreen == null)
		router_state.settingsPageParams.fullScreen = !(await fetchIsConfigFile(FULLSCREEN_OFF_FILE));

	fullscreenToggle.checked = router_state.settingsPageParams.fullScreen;

	fullscreenToggle.addEventListener('change', async () => {
		const enabled = fullscreenToggle.checked;
		const moduleDir = router_state.moduleInformation.moduleDir;
		try {
			await exec(`rm -f ${moduleDir}/${FULLSCREEN_OFF_FILE} ${moduleDir}/fullscreen`);
			if (!enabled)
				await exec(`touch ${moduleDir}/${FULLSCREEN_OFF_FILE} && chmod 644 ${moduleDir}/${FULLSCREEN_OFF_FILE}`);

			applyFullScreenMode(enabled);
			router_state.settingsPageParams.fullScreen = enabled;
			toast(enabled ? "Full Screen Mode enabled" : "Full Screen Mode disabled");
			addLog(`Full Screen Mode ${enabled ? "enabled" : "disabled"}`);
		} catch (error) {
			console.error('Error applying full screen setting:', error);
			fullscreenToggle.checked = !enabled;
			toast("Error applying full screen setting.");
		}
	});

	router_state.isInitializing = false;
}
