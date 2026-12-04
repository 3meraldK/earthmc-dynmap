/* Utility function */
async function getCurrentURL() {
	return new Promise((resolve, reject) => {
        chrome.tabs.query({lastFocusedWindow: true, active: true}, (tabs) => {
            if (!tabs[0]?.url) return resolve(null)
            try {
                let url = new URL(tabs[0].url)
                resolve(url.origin)
            } catch (error) { reject(error) }
        })
    })
}

/* Main function */
async function update() {
	const url = await getCurrentURL()
	if (url != 'https://aurora.earthmc.net' && url != 'https://legacymap.earthmc.net') {
		return chrome.declarativeNetRequest.updateDynamicRules({
			removeRuleIds: [1],
			addRules: []
		})
	}
    chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: [1],
        addRules: [{
            id: 1,
            priority: 1,
            action: {
                type: 'modifyHeaders',
                responseHeaders: [
                    { header: 'Access-Control-Allow-Origin', operation: 'set', value: url },
                    { header: 'Access-Control-Allow-Methods', operation: 'set', value: 'GET, POST, OPTIONS' },
                    { header: 'Access-Control-Allow-Headers', operation: 'set', value: '*' }
                ]
            },
			condition: { resourceTypes: ["xmlhttprequest"], initiatorDomains: ["earthmc.net"] }
        }]
    })
}

/* API key storage & isolated fetch */
const API_BASE_URL = 'https://api.earthmc.net/v4'
const API_KEY_STORAGE_KEY = 'emcdynmapplus-api-key'

function normalizeApiKey(rawKey) {
	return (typeof rawKey === 'string' ? rawKey : '').trim().replace(/^Bearer\s+/i, '').trim()
}

async function handleApiMessage(message) {
	if (message.action === 'api-key-has') {
		const stored = await chrome.storage.local.get(API_KEY_STORAGE_KEY)
		return { hasKey: Boolean(normalizeApiKey(stored[API_KEY_STORAGE_KEY])) }
	}

	if (message.action === 'api-key-set') {
		const key = normalizeApiKey(message.key)
		if (key) {
			await chrome.storage.local.set({ [API_KEY_STORAGE_KEY]: key })
		} else {
			await chrome.storage.local.remove(API_KEY_STORAGE_KEY)
		}
		return { ok: true, hasKey: Boolean(key) }
	}

	if (message.action === 'api-fetch') {
		const endpoint = typeof message.endpoint === 'string' && message.endpoint.startsWith('/')
			? message.endpoint
			: null
		if (!endpoint) return { ok: false, code: null, data: null }

		const overrideKey = normalizeApiKey(message.apiKeyOverride)
		let key = overrideKey
		if (!key) {
			const stored = await chrome.storage.local.get(API_KEY_STORAGE_KEY)
			key = normalizeApiKey(stored[API_KEY_STORAGE_KEY])
		}

		const fetchOptions = {
			method: message.options?.method ?? 'GET'
		}
		if (message.options?.body !== undefined) fetchOptions.body = message.options.body
		const headers = { ...(message.options?.headers ?? {}) }
		if (key) headers.Authorization = `Bearer ${key}`
		if (Object.keys(headers).length > 0) fetchOptions.headers = headers

		try {
			const response = await fetch(API_BASE_URL + endpoint, fetchOptions)
			let data = null
			try { data = await response.json() } catch {}
			return { ok: response.ok, code: response.status, data }
		} catch {
			return { ok: false, code: null, data: null }
		}
	}

	return { ok: false, code: null, data: null }
}

/* Event listeners */
chrome.tabs.onUpdated.addListener(async () => await update())
chrome.tabs.onActivated.addListener(async () => await update())
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
	if (sender.id !== chrome.runtime.id || message?.channel !== 'emcdynmapplus') return false
	handleApiMessage(message).then(sendResponse, () => sendResponse({ ok: false, code: null, data: null }))
	return true
})