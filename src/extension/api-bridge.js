(() => {
	const CHANNEL = 'emcdynmapplus'
	const ALLOWED_ACTIONS = new Set(['api-fetch', 'api-key-has', 'api-key-set'])

	window.addEventListener('message', event => {
		if (event.source !== window) return
		const msg = event.data
		if (!msg || msg.channel !== CHANNEL || msg.direction !== 'to-extension') return
		if (!ALLOWED_ACTIONS.has(msg.action)) return

		chrome.runtime.sendMessage(
			{
				channel: CHANNEL,
				action: msg.action,
				endpoint: msg.endpoint,
				options: msg.options,
				apiKeyOverride: msg.apiKeyOverride,
				key: msg.key
			},
			response => {
				const result = chrome.runtime.lastError
					? { ok: false, code: null, data: null, error: chrome.runtime.lastError.message }
					: response
				window.postMessage(
					{
						channel: CHANNEL,
						direction: 'to-page',
						id: msg.id,
						result
					},
					location.origin
				)
			}
		)
	})
})()
