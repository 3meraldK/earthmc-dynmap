const isLegacy = location.href.includes('legacy')

if (!isLegacy) {
    if (!localStorage['emcdynmapplus-legacy-first-time']) {
        sendMessage(`<h3 style="color:black !important">Warning!</h3>
            Due to an unexpected EarthMC map update by staff, EarthMC Dynmap+ will temporarily only work on
            <a target="_blank" href="https://legacymap.earthmc.net">https://legacymap.earthmc.net</a> <b>until it gets fixed</b>!
            Check <a target="_blank" href="https://discord.gg/AVtgkcRgFs">here</a> for further announcements. This message will be displayed <b>only once</b>.`)
        localStorage['emcdynmapplus-legacy-first-time'] = 'false'
    }

    let lastCoords
    waitForHTMLelement('[class^="coords_"]').then(coordsDiv => {
        const observer = new MutationObserver((mutations) => {
            for (const mutation of mutations) {
                let candidate = mutation.addedNodes[0]?.data?.match(/-?\d+/g)
                if (candidate) lastCoords = candidate
            }
        })

        observer.observe(coordsDiv, {childList: true, subtree: true, characterData: true})
    })

    waitForHTMLelement('div[aria-label="World"]').then(elem => {
        elem.insertAdjacentHTML('beforebegin', '<button id="legacy-redirect">Redirect to legacy map for extension to work</button>')
        document.querySelector('#legacy-redirect').onclick = () => {
            let currentWorld = document.querySelector('button[aria-checked=true]').textContent
            let world = currentWorld == 'Moon' ? 'earthmc_moon' : 'minecraft_overworld'
            location.href = `https://legacymap.earthmc.net/?world=${world}&zoom=3&x=${lastCoords[0]}&z=${lastCoords[1]}`
        }
    })
}