const htmlCode = {
	playerLookup: '<div class="leaflet-control-layers leaflet-control left-container" id="player-lookup"></div>',
	partOfLabel: '<span id="part-of-label">Part of <b>{allianceList}</b></span>',
	// residentClickable: Different onclick functions in userscript and extension
	residentClickable: '<span class="resident-clickable" onclick="lookupPlayerFunc(\'{player}\')">{player}</span>',
	residentList: '<span class="resident-list">\t{list}</span>',
	scrollableResidentList: '<div class="resident-list" id="scrollable-list">\t{list}</div>',
	playerLookupLoading: '<div class="leaflet-control-layers leaflet-control left-container" id="player-lookup-loading">Loading...</button>',
	promptBox: '<div id="prompt-box"><p id="message">{message}</p></div>',
	buttons: {
		locate: '<button class="sidebar-button" id="locate-button">{locate-text}</button>',
		searchArchive: '<button class="sidebar-button" id="archive-button">Search archive</button>',
		options: '<button class="sidebar-button" id="options-button">Options</button>',
		switchMapMode: '<button class="sidebar-input" id="switch-map-mode">Switch map mode</button>',
		hideMenu: '<button class="sidebar-input" id="hide-menu">Hide menu</button>'
		// deprecated: togglePlayerList: '<button class="sidebar-input" id="toggle-player-list">Toggle player list</button>'
	},
	options: {
		menu: '<div id="options-menu"></div>',
		option: '<div class="option"></div>',
		label: '<label for="{option}">{optionName}</label>',
		checkbox: '<input id="{option}" type="checkbox" name="{option}">',
		archiveWorldMode: `<select id="archive-mode-world"><option value="" selected disabled hidden>{current}</option></select>`,
		apiKeyRow: `<div id="api-key-row">
			<input class="sidebar-input" id="api-key-input" type="password" placeholder="Enter API key" autocomplete="off">
			<button class="sidebar-input" id="api-key-toggle" type="button" title="Show/hide API key">👁</button>
		</div>
		<div id="api-key-actions">
			<button class="sidebar-input" id="api-key-save" type="button">Save</button>
			<button class="sidebar-input" id="api-key-test" type="button">Test</button>
			<button class="sidebar-input" id="api-key-clear" type="button">Clear</button>
		</div>`,
		clearStorage: '<button class="sidebar-input" id="clear-storage" style="margin-top: 5px; display: block">Refresh site data</button>'
	},
	sidebar: '<div class="leaflet-control-layers leaflet-control" id="emcdynmapplus-sidebar"></div>',
	sidebarOption: '<div class="sidebar-option"></div>',
	locateInput: '<input class="sidebar-input" id="locate-input" placeholder="London">',
	locateSelect: '<select class="sidebar-button" id="locate-select"><option>Town</option><option>Nation</option><option>Resident</option></select>',
	archiveInput: '<input class="sidebar-input" id="archive-input" type="date">',
	currentMapModeLabel: '<div class="sidebar-option" id="current-map-mode-label">Current map mode: {currentMapMode}</div>',
	followingPlayer: '<h1 id="followingWarning">Click on map to unfollow player</h1>',
    messageBox: '<div id="message-box"><p id="message">{message}</p><br><button id="message-close">OK</button></div>',
	/* Exclusively for userscript, deprecated
	updateNotification: '<div class="leaflet-control-layers leaflet-control left-container"
	 	id="update-notification">{text}<br><span class="close-container">×</span></div>'*/
	showMenu: '<div id="show-menu">◀</div>'
}



function waitForHTMLelement(selector) {
	return new Promise(resolve => {
		if (document.querySelector(selector)) {
			return resolve(document.querySelector(selector))
		}

		const observer = new MutationObserver(() => {
			if (document.querySelector(selector)) {
				resolve(document.querySelector(selector))
				observer.disconnect()
			}
		})
		observer.observe(document.documentElement, { childList: true, subtree: true })
	})
}

function addElement(parent, element, returnWhat, all = false) {
	parent.insertAdjacentHTML('beforeend', element)
	return (!all) ? parent.querySelector(returnWhat) : parent.querySelectorAll(returnWhat)
}