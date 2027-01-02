// GLOBAL FAVOURITE FILTER SYSTEM STATES 🎯
window.showFavouritesOnlyActive = false; 

/**
 * Global macro execution function to toggle the Favorite cross-filtering layer state
 */
window.toggleFavouritesOnlyFilterMode = function() {
    window.showFavouritesOnlyActive = !window.showFavouritesActiveState();
    
    // Update structural button UI rendering tokens across viewports
    const favHeaderButtons = document.querySelectorAll(".fav-toggle-action-trigger");
    favHeaderButtons.forEach(btn => {
        btn.classList.toggle("fav-filter-active-state", window.showFavouritesOnlyActive);
    });
    
    // Core pipeline execution block triggers runtime viewport filtration
    window.applyCombinedFilter();
};

window.showFavouritesActiveState = function() {
    return !!window.showFavouritesOnlyActive;
};

// UNIFIED RUNTIME BOOTLOADER ENGINE (Combines all listeners into one safe thread) 🎯
document.addEventListener("DOMContentLoaded", () => {
    const tbody = document.getElementById("tableBody");
    if (!tbody) return;
    window.globalTableRows = [];

    // A. Bind UI Controls Panel Elements safely within the active thread [INDEX: 0.1.217]
    document.getElementById("dashboardToggleBtn")?.addEventListener("click", function() {
        const isCollapsed = document.querySelector(".filter-dashboard-panel")?.classList.toggle("collapsed-state");
        this.innerHTML = isCollapsed ? "&#9660;" : "&#9650;";
        
        // 🚀 INJECT THIS CALL TO TRIGGER THE SWAP ON CLICK:
        if (typeof window.synchronizeMirrorChipsViewport === "function") {
            window.synchronizeMirrorChipsViewport();
        }
    });

    let fontTrackerSize = 14;
    document.getElementById("decreaseFontBtn")?.addEventListener("click", () => {
        if (fontTrackerSize > 8) {
            document.documentElement.style.setProperty('--base-font', (fontTrackerSize -= 1) + "px");
        }
    });
    document.getElementById("increaseFontBtn")?.addEventListener("click", () => {
        if (fontTrackerSize < 20) {
            document.documentElement.style.setProperty('--base-font', (fontTrackerSize += 1) + "px");
        }
    });

    // Hook up the global accordion toggle listener cleanly
    document.getElementById("globalSlicersToggleBtn")?.addEventListener("click", function() {
        if (typeof window.toggleAllSlicerDrawersGlobal === "function") {
            window.toggleAllSlicerDrawersGlobal();
        }
    });

    // B. Initiate Cloud Data Connection Pipeline
    const targetSourceUrl = window.APP_DATA_SOURCE_URL || "js/fallback-data.json";

	// Centralized global profile configuration storage structures tracking memory cache pointers
	window.globalCachedFullPayloadConfig = null;
	window.currentActiveProfileKeyName = "DEFAULT";

	fetch(targetSourceUrl)
		.then(res => {
			if (!res.ok) throw new Error("Cloud data response failed");
			return res.json();
		})
		.then(payload => {
			// =========================================================================
			// 🌿 CENTRALIZED IN-MEMORY INHERITANCE LAYER (With Profile Override Priority)
			// =========================================================================
			if (payload.COMMON && payload.PROFILES) {
				//const commonSettings = payload.COMMON;
				const allProfiles = payload.PROFILES || {};
				const commonSettings = payload.COMMON || {};

				Object.keys(allProfiles).forEach(profileKey => {
					const currentProfile = allProfiles[profileKey];
					if (!currentProfile) return;

					Object.keys(commonSettings).forEach(commonKey => {
						const commonVal = commonSettings[commonKey];
						const profileVal = currentProfile[commonKey];

						if (Array.isArray(commonVal)) {
							const mergedArray = [...commonVal];
						if (Array.isArray(profileVal)) {
							profileVal.forEach(pItem => {
								const getItemId = (obj) => obj && typeof obj === 'object' ? (obj.jsonKey || obj.type || obj.label) : obj;
								const pId = getItemId(pItem);
								const existingIdx = pId !== undefined ? mergedArray.findIndex(cItem => getItemId(cItem) === pId) : -1;

								if (existingIdx !== -1) {
									mergedArray[existingIdx] = pItem;
								} else {
									mergedArray.push(pItem);
								}
							});
						}

						// Sort by optional numeric listOrder (items without listOrder stay at the end in original order)
						mergedArray.sort((a, b) => {
							const orderA = (a && typeof a === 'object' && typeof a.listOrder === 'number') ? a.listOrder : 999;
							const orderB = (b && typeof b === 'object' && typeof b.listOrder === 'number') ? b.listOrder : 999;
							return orderA - orderB;
							});

							currentProfile[commonKey] = mergedArray;
						}
							else if (commonVal && typeof commonVal === 'object') {
							currentProfile[commonKey] = { ...commonVal, ...(profileVal || {}) };
						} else if (profileVal === undefined) {
							currentProfile[commonKey] = commonVal;
						}
					});
				});
			}
			// ====================================================================

			// Cache the master payload globally for lookups across profile swaps
			window.globalCachedFullPayloadConfig = payload;
			window.currentCustomSortPriority = payload.customSortPriority || {};

			// ====================================================================
			// 🎛️ DYNAMIC KEY-VALUE PROFILE SWITCHER ENGINE
			// ====================================================================
			window.executeSwitchToActiveProfile = function(profileKey) {
				window.currentActiveProfileKeyName = profileKey;
				
				// Resolve the configuration profile from the key dictionary layout structure
				let activeProfile = null;
				if (payload.PROFILES && payload.PROFILES[profileKey]) {
					activeProfile = payload.PROFILES[profileKey];
				} else {
					activeProfile = payload.CONFIG || {};
				}

				// ====================================================================
				// 🧼 STATE MANAGER LAYER: PURGE UNTOUCHED DEFAULTS & RECONCILE MEMORY
				// ====================================================================
				window.manualSelections = window.manualSelections || {};
				window.upgradedNormalFilters = window.upgradedNormalFilters || new Set();
				window.userExplicitlyClearedDefaults = window.userExplicitlyClearedDefaults || new Set();

				// Clean out untouched defaults from the previous view profile before moving forward
				if (window.activeFiltersSchema && Array.isArray(window.activeFiltersSchema)) {
					window.activeFiltersSchema.forEach(oldConfig => {
						if (oldConfig.initFilter) {
							const oldCleanKey = String(oldConfig.jsonKey || "").replace(/data-|-/g, '').trim();
							const oldValuesList = Array.isArray(oldConfig.initFilter) ? oldConfig.initFilter : String(oldConfig.initFilter).split(";");

							oldValuesList.forEach(rawOldVal => {
								const oldDefaultValue = String(rawOldVal).trim();
								if (!oldDefaultValue) return;
								const signatureKey = `${oldCleanKey}:${oldDefaultValue}`;

								// Scrub ONLY if the user didn't intentionally interact with it
								if (!window.upgradedNormalFilters.has(signatureKey)) {
									if (window.manualSelections[oldCleanKey]) {
										window.manualSelections[oldCleanKey].delete(oldDefaultValue);
									}
								}
							});
						}
					});
				}

				// 1. Re-map internal data schema descriptors references for the incoming layout profile
				window.activeFiltersSchema = activeProfile.filters || [];
				window.activeColumnsWidthsSchema = activeProfile.columns || [];
				
				// Reinitialize core object and copy over persistent manual selections safely
				window.selectedFilters = {};
				Object.keys(window.manualSelections).forEach(key => {
					window.selectedFilters[key] = new Set(window.manualSelections[key]);
				});

				// ====================================================================
				// 🚀 POPULATE INCOMING INITIAL FILTER PROPS
				// ====================================================================
				(activeProfile.filters || []).forEach(config => {
					const cleanKey = String(config.jsonKey || "").replace(/data-|-/g, '').trim();

					if (!window.selectedFilters[cleanKey]) {
						window.selectedFilters[cleanKey] = new Set();
					}
					if (!window.manualSelections[cleanKey]) {
						window.manualSelections[cleanKey] = new Set();
					}

					if (config.initFilter) {
						const initValuesList = Array.isArray(config.initFilter) ? config.initFilter : String(config.initFilter).split(";");

						initValuesList.forEach(rawInitVal => {
							const defaultFilterValue = String(rawInitVal).trim();
							if (!defaultFilterValue) return;
							const signatureKey = `${cleanKey}:${defaultFilterValue}`;

							// Only load if the user hasn't explicitly clicked it away inside this view
							if (!window.userExplicitlyClearedDefaults.has(signatureKey)) {
								window.selectedFilters[cleanKey].add(defaultFilterValue);
							}
						});
					}

					// Override defaultBooleanLogicMode if "initBoolean" is set OR if multiple initFilter items are active
					if (window.booleanLogicalModes) {
						if (config.initBoolean && String(config.initBoolean).trim() !== "") {
							window.booleanLogicalModes[cleanKey] = String(config.initBoolean).trim().toUpperCase();
						} else if (window.selectedFilters[cleanKey] && window.selectedFilters[cleanKey].size > 1 && window.booleanLogicalModes[cleanKey] === "ONLY") {
							window.booleanLogicalModes[cleanKey] = "OR";
						}
					}
				});

				// Force a full evaluation run to paint chips and hide non-matching rows on the initial layout frame
				if (typeof window.applyCombinedFilter === "function") {
					window.applyCombinedFilter();
				}
				if (typeof window.updateAllSlicerButtonsUI === "function") {
					window.updateAllSlicerButtonsUI(window.getRuntimeRows());
				}

				// 🎯 THE MATCHING LOCK: Binds your JSON priority schema directly to the engine register key
				window.currentCustomSortPriority = activeProfile.customSortPriority || {};
				window.globalStatisticsConfigSchema = activeProfile.statisticsConfig || {};

				// 2. NON-DESTRUCTIVE RECONCILIATION LAYER: Safely retains active filters on view swap
				if (!window.selectedFilters) window.selectedFilters = {};
				if (!window.booleanLogicalModes) window.booleanLogicalModes = {};
				if (!window.slicerExpandedStates) window.slicerExpandedStates = {};

				const globalAppDefaults = activeProfile.defaults || {};
				const shouldExpandDrawersOnBoot = globalAppDefaults.initialSlicersExpanded === true;
				const defaultGlobalMode = String(globalAppDefaults.defaultBooleanLogicMode || "OR").trim().toUpperCase();

				// Register configuration parameters seamlessly without wiping existing filter settings
				window.activeFiltersSchema.forEach(filterConfig => {
					const cleanKey = String(filterConfig.jsonKey || "").replace('data-', '').replace('-', '').trim();
					
					if (!window.selectedFilters[cleanKey]) {
						window.selectedFilters[cleanKey] = new Set();
					}
					if (!window.booleanLogicalModes[cleanKey]) {
						const initialModeSetting = filterConfig.booleanLogicMode || defaultGlobalMode;
						window.booleanLogicalModes[cleanKey] = String(initialModeSetting).toUpperCase();
					}
					if (window.slicerExpandedStates[cleanKey] === undefined) {
						window.slicerExpandedStates[cleanKey] = shouldExpandDrawersOnBoot;
					}
				});

				// 3. Sync page text headings indicators fields
				const configurationTitle = activeProfile.pageTitle || "Dashboard";
				document.title = configurationTitle;
				
				const targetTitleHeader = document.getElementById("dynamicDashboardTitle");
				if (targetTitleHeader) targetTitleHeader.textContent = configurationTitle;

				const targetVersionHeader = document.getElementById("dynamicDashboardVersion");
				if (targetVersionHeader) targetVersionHeader.textContent = activeProfile.version || "";

				// 4. Reset table rendering content canvas
				tbody.innerHTML = "";
				const tbodyFragment = document.createDocumentFragment();
				const rawRecords = payload.DATA || [];
				const columnConfigs = activeProfile.columns || [];
				const badgeSchema = payload.statusBadges || activeProfile.statusBadges || {};

	// Group identical visible rows when any column in this profile has "type": "count"
	const hasCountColumn = columnConfigs.some(c => c && c.type === "count");
	let records = rawRecords;

	if (hasCountColumn) {
		const visibleDataKeys = columnConfigs
		.filter(c => c && c.type !== "checkbox" && c.isToggle !== true && c.type !== "count" && c.jsonKey) .map(c => c.jsonKey);
		const filterKeys = (window.activeFiltersSchema || []) .map(f => String(f.jsonKey || "").replace(/data-|-/g, '').trim()) .filter(Boolean);

		const groupedMap = new Map();
		rawRecords.forEach(item => {
			const groupSig = visibleDataKeys.map(k => {
				const v = item[k];
				return (v && typeof v === "object") ? JSON.stringify(v) : String(v ?? "").trim();
			}).join("||");

			if (!groupedMap.has(groupSig)) {
				const clonedItem = { ...item, _groupedCount: 1, _mergedTagSets: {} };
				filterKeys.forEach(fk => {
					const rawTag = (item[fk] !== undefined) ? String(item[fk]) : ((item.TAGS && item.TAGS[fk] !== undefined) ? String(item.TAGS[fk]) : "");
					const parts = rawTag ? rawTag.split(';').map(x => x.trim()).filter(Boolean) : [];
					clonedItem._mergedTagSets[fk] = new Set(parts);
				});
				groupedMap.set(groupSig, clonedItem);
			} else {
				const existing = groupedMap.get(groupSig);
				existing._groupedCount += 1;
				filterKeys.forEach(fk => {
					const rawTag = (item[fk] !== undefined) ? String(item[fk]) : ((item.TAGS && item.TAGS[fk] !== undefined) ? String(item.TAGS[fk]) : "");
					if (rawTag) {
						rawTag.split(';').map(x => x.trim()).filter(Boolean).forEach(t => existing._mergedTagSets[fk].add(t));
					}
				});
			}
		});

		records = Array.from(groupedMap.values()).map(gItem => {
			filterKeys.forEach(fk => {
				gItem[fk] = Array.from(gItem._mergedTagSets[fk] || []).join("; ");
			});
			return gItem;
		});
	}

	// Read localStorage ONCE outside the loop and use Set for O(1) instant lookup
	const savedCheckedKeysSet = new Set(JSON.parse(localStorage.getItem("dashboardSelectedCheckedKeys") || "[]"));
	const savedFavouritesSet = new Set(JSON.parse(localStorage.getItem("dashboardPersistentFavKeys") || "[]"));

	// Check if any columns are explicitly marked with "isSignature": true
	const explicitSignatureCols = columnConfigs.filter(c => c && c.isSignature === true && c.jsonKey);
	const hasExplicitSignature = explicitSignatureCols.length > 0;

	// CLEAN, DE-DUPLICATED DYNAMIC RESTORATION ENGINE RUNTIME LOOP
	records.forEach(item => {
		const tr = document.createElement("tr");

		// Generate a collision-free row signature (uses "isSignature": true columns if set, otherwise falls back)
		let signatureFieldsStr = "";
		if (hasExplicitSignature) {
			signatureFieldsStr = explicitSignatureCols.map(c => {
				const v = item[c.jsonKey];
				return (v && typeof v === "object") ? JSON.stringify(v) : String(v ?? "");
			}).join("_");
		} else {
			signatureFieldsStr = hasCountColumn ? columnConfigs.filter(c => c && c.type !== "checkbox" && c.isToggle !== true && c.type !== "count" && c.jsonKey).map(c => String(item[c.jsonKey] ?? "")).join(" ") : Object.keys(item).filter(k => k.startsWith("val")).sort().map(k => {
				const v = item[k];
				return (v && typeof v === "object") ? JSON.stringify(v) : String(v ?? "");
			}).join(" ");
		}
		const rowStorageKeySignature = hasExplicitSignature ? `${targetSourceUrl}::${signatureFieldsStr}`.trim().toLowerCase() : `${targetSourceUrl}::${profileKey}::${signatureFieldsStr}`.trim().toLowerCase();
		const initialCheckedMemoryState = savedCheckedKeysSet.has(rowStorageKeySignature);
		const isRowCurrentlyFavourited = savedFavouritesSet.has(rowStorageKeySignature);

		tr.setAttribute("data-row-key", rowStorageKeySignature);

		// Pre-index tag Sets in memory once on load for O(1) instant filtering
		tr._tagSets = {};
		tr._tagLists = {};
		(window.activeFiltersSchema || []).forEach(filterConfig => {
			const cleanKey = String(filterConfig.jsonKey || "").replace('data-', '').replace('-', '').trim();
			const rawTagVal = (item[cleanKey] !== undefined) ? String(item[cleanKey]) : ((item.TAGS && item.TAGS[cleanKey] !== undefined) ? String(item.TAGS[cleanKey]) : "");
			tr.setAttribute(cleanKey, rawTagVal);
			const parsedArr = rawTagVal ? rawTagVal.split(';').map(x => x.trim()).filter(Boolean) : [];
			tr._tagLists[cleanKey] = parsedArr;
			tr._tagSets[cleanKey] = new Set(parsedArr);
		});

        let checkedAttributeMarker = initialCheckedMemoryState ? "checked" : "";

        // Initialise row cells content tracking as a blank text canvas layer [▲]
        let cellsContentHtml = "";

        // 🎯 THE DIRECT FIX: Use a dedicated data value tracking index counter [▲]
        // This separates the JSON schema array index from your physical val1, val2 data properties!
        let dataValueKeyIndexTracker = 1;

        // Loop column schema components dynamically straight from your JSON file! [▲]
        columnConfigs.forEach((colConf) => {
            
            // Is this index track configured as our selector checkbox? [▲]
            if (colConf.type === "checkbox") {
                cellsContentHtml += `
                    <td class="checkbox-data-cell" style="width: ${colConf.width || '40px'}; min-width: ${colConf.minWidth || '33px'};">
                        <input type="checkbox" class="row-selector-checkbox" ${checkedAttributeMarker} aria-label="Select row">
                    </td>
                `;
            }
            else if (colConf.isToggle === true) {
                // Keep your working Fav button toggle code track exactly verbatim [▲]
                const textSortingDataValue = isRowCurrentlyFavourited ? "1" : "0";
                const buttonLabel = isRowCurrentlyFavourited ? (colConf.activeLabel || "★") : (colConf.inactiveLabel || "☆");
                const currentColors = isRowCurrentlyFavourited ? colConf.activeColors : colConf.inactiveColors;
                const customConfigStyles = `background-color: ${currentColors.bg} !important; color: ${currentColors.text} !important; border: 1px solid ${currentColors.border} !important; border-radius: ${currentColors.borderRadius || '4px'} !important;`.replace(/\s+/g, ' ');

                cellsContentHtml += `
                    <td class="schema-declarative-data-cell" style="width: ${colConf.width || '65px'};">
                        <span style="display: none !important;">${textSortingDataValue}</span>
					<button type="button" class="declarative-saved-toggle-btn" style="${customConfigStyles}">${buttonLabel}</button>
				</td>
				`;
			} else if (colConf.type === "count") {
					const countStyles = [];
					if (colConf.textColor) countStyles.push(`color: ${colConf.textColor} !important;`);
					if (colConf.alignRight) countStyles.push(`text-align: right !important;`);
					const countStyleAttr = countStyles.length > 0 ? `style="${countStyles.join(' ')}"` : '';
					cellsContentHtml += `<td ${countStyleAttr}>${item._groupedCount || 1}</td>`;
				} else {
				// 🎯 THE UNIVERSAL HOOK: Read explicitly from the jsonKey configuration parameter map!
				// Fall back to a blank string if the database cell field doesn't exist.
				const variableKey = colConf.jsonKey || "";
				const rawFieldData = variableKey ? item[variableKey] : "";
				const rawValue = (typeof rawFieldData === "string" || typeof rawFieldData === "number") ? String(rawFieldData).trim() : "";

				let stylesArray = [];
				if (colConf.textColor) stylesArray.push(`color: ${colConf.textColor} !important;`);
				if (colConf.alignRight) stylesArray.push(`text-align: right !important;`);

				// Detect positive/negative sign when "colorSign": true is enabled on this column
				let signClassAttr = "";
				if (colConf.colorSign && rawValue !== "") {
					const parsedSignVal = parseFloat(String(rawValue).replace(/,/g, "").replace(/[^\d.-]/g, ""));
					if (!isNaN(parsedSignVal)) {
						if (parsedSignVal < 0) signClassAttr = `class="num-negative"`;
						else if (parsedSignVal > 0) signClassAttr = `class="num-positive"`;
					}
				}

				const stylingAttributes = stylesArray.length > 0 ? `style="${stylesArray.join(' ')}"` : '';
				let cellDisplayValue = rawValue;

				// Format decimal places when "precision" is configured on the column (e.g., "precision": 1)
				if (typeof colConf.precision === "number" && cellDisplayValue !== "") {
					const numToFormat = parseFloat(String(cellDisplayValue).replace(/,/g, ""));
					if (!isNaN(numToFormat)) {
						cellDisplayValue = numToFormat.toFixed(colConf.precision);
					}
				}

				// MULTI-VALUE KEY-VALUE LIST RENDERER
				if (colConf.isKeyValueList && rawFieldData && typeof rawFieldData === "object") {
					const entries = Array.isArray(rawFieldData)? rawFieldData.map(entry => [entry.label || entry.key || "", entry.value || ""]): Object.entries(rawFieldData);
					const kvRowsHtml = entries
					.filter(([k, v]) => k !== "" || v !== "").map(([k, v]) => {
					let valHtml = String(v);
					const lookup = valHtml.trim().toLowerCase();
					if (colConf.isStatusBadge && badgeSchema[lookup]) {
					const b = badgeSchema[lookup];
					valHtml = `<span class="status-badge-token" style="background-color:${b.bg || ''};color:${b.text || ''};border:1px solid ${b.border || 'transparent'};border-radius:${b.borderRadius || '4px'};padding:${b.padding || '1px 6px'};">${b.label || v}</span>`;
					}
					return `
					<div class="kv-cell-row">
					<span class="kv-cell-key">${k}:</span>
					<span class="kv-cell-val">${valHtml}</span>
					</div>
					`;
					}).join("");

					cellDisplayValue = `<div class="kv-cell-grid">${kvRowsHtml}</div>`;
				}
                if (colConf.isCurrency && rawValue !== "") {
                    const numericValue = parseFloat(rawValue.replace(/,/g, ''));
                    if (!isNaN(numericValue)) {
                        const decimals = typeof colConf.precision !== 'undefined' ? colConf.precision : 2;
                        cellDisplayValue = "\$" + numericValue.toLocaleString('en-US', {
                            minimumFractionDigits: decimals,
                            maximumFractionDigits: decimals
                        });
                    }
                }

				if (colConf.format === "uri" && rawValue !== "") {
					const hasProtocol = /^(https?:\/\/|file:\/\/\/|\/)/i.test(rawValue);
					let targetUrl = rawValue;
					if (!hasProtocol) {
						if (colConf.baseUrl && String(colConf.baseUrl).trim() !== "") {
							targetUrl = `${String(colConf.baseUrl)}${rawValue}`;
						} else {
						targetUrl = `https://${rawValue}`;
						}	
					}
					const linkText = colConf.linkLabel || rawValue;
					cellDisplayValue = `<a href="${targetUrl}" target="_blank" class="table-cell-hyperlink" style="color: inherit !important;">${linkText}</a>`;
				}

				if (colConf.isStatusBadge && !colConf.isKeyValueList) {
					// Splits on whitespace ONLY outside <...> HTML tags so inline-description-badge spans stay intact
					const statusWordsArray = cellDisplayValue.trim().match(/(?:<[^>]+>[^<]*<\/[^>]+>|<[^>]+>|[^\s<])+/g) || [];
					let compiledBadgesHtmlString = "";

					statusWordsArray.forEach(word => {
						const badgeLookupKey = word.toLowerCase();

						if (badgeLookupKey === "<br>" || badgeLookupKey === "<br/>" || badgeLookupKey === "<br />") {
							compiledBadgesHtmlString += '<div style="flex-basis: 100%; height: 0; margin: 0; padding: 0;"></div>';
						}
						// Preserve already-rendered HTML tags (such as inline-description-badge spans) untouched
						else if (word.startsWith("<")) {
							compiledBadgesHtmlString += `<span style="margin-right: 4px !important; display: inline-block;">${word}</span>`;
						}
						// 🎯 NEW WILDCARD-ENABLED BADGE RESOLVER
						else if (Object.keys(badgeSchema).some(key => {
							if (key.endsWith('*')) {
								const prefix = key.slice(0, -1).toLowerCase();
								return badgeLookupKey.startsWith(prefix);
							}
							return key === badgeLookupKey;
						})) {
							// Find the rule key that matched (either an exact string or a wildcard prefix)
							const matchedKey = Object.keys(badgeSchema).find(key => {
								if (key.endsWith('*')) {
									const prefix = key.slice(0, -1).toLowerCase();
									return badgeLookupKey.startsWith(prefix);
								}
								return key === badgeLookupKey;
							});
							
							const badgeRules = badgeSchema[matchedKey];
							
							// 🚀 CLEAN & LEAN INLINE WRITER: Maps JSON inputs directly without duplicate code strings!
							let inlineStyles = [];
							
							// 🚀 MOVED TO TOP: Map Background/Color modifiers first so they cannot wipe sizing structures!
							if (badgeRules.background)    inlineStyles.push(`background: ${badgeRules.background} !important;`);
							if (badgeRules.bg)           inlineStyles.push(`background-color: ${badgeRules.bg} !important;`);
							if (badgeRules.text)         inlineStyles.push(`color: ${badgeRules.text} !important;`);
							if (badgeRules.border)       inlineStyles.push(`border: 1px solid ${badgeRules.border} !important;`);
							if (badgeRules.borderRadius) inlineStyles.push(`border-radius: ${badgeRules.borderRadius} !important;`);
							if (badgeRules.boxShadow)     inlineStyles.push(`box-shadow: ${badgeRules.boxShadow} !important;`);
							if (badgeRules.letterSpacing) inlineStyles.push(`letter-spacing: ${badgeRules.letterSpacing} !important;`);
							if (badgeRules.fontWeight)    inlineStyles.push(`font-weight: ${badgeRules.fontWeight} !important;`);
							if (badgeRules.fontStyle)     inlineStyles.push(`font-style: ${badgeRules.fontStyle} !important;`);

							// 🚀 MOVED TO BOTTOM: Sizing parameters are evaluated LAST, overriding all shorthand layouts!
							if (badgeRules.padding)       inlineStyles.push(`padding: ${badgeRules.padding} !important;`);
							
							if (badgeRules.minWidth) {
								inlineStyles.push(`min-width: ${badgeRules.minWidth} !important;`);
								inlineStyles.push(`width: ${badgeRules.minWidth} !important;`); // Lock width to force compliance
							}

							const finalInlineStylesString = inlineStyles.length > 0 ? `style="${inlineStyles.join(' ')}"` : '';

							compiledBadgesHtmlString += `
								<span class="status-badge-token" ${finalInlineStylesString}>
									${badgeRules.label || word}
								</span>
							`;
						} else if (word !== "") {
							compiledBadgesHtmlString += `<span style="margin-right: 4px !important; display: inline-block;">${word}</span>`;
						}
					});

					const multiBadgeWrapperHtml = `
						<div style="display: flex !important; flex-wrap: wrap !important; align-items: center !important;">
							${compiledBadgesHtmlString}
						</div>
					`;

					cellsContentHtml += `<td ${signClassAttr} ${stylingAttributes}>${multiBadgeWrapperHtml}</td>`;
				}
				else {
					cellsContentHtml += `<td ${signClassAttr} ${stylingAttributes}>${cellDisplayValue}</td>`;
				}
            }
        });

		tr.innerHTML = cellsContentHtml;
			// Pre-cache searchable text & checkbox reference once on load
			const tdNodes = tr.querySelectorAll("td");
			let textParts = [];
			for (let c = 1; c < tdNodes.length; c++) {
				textParts.push(tdNodes[c].textContent);
			}
			tr._searchText = textParts.join(" ").toLowerCase();
			tr._checkboxEl = tr.querySelector(".row-selector-checkbox");
			tr._isHidden = false;
			tbodyFragment.appendChild(tr);
		});
		tbody.appendChild(tbodyFragment);

			// 🎯 THE RUNTIME OVERHAUL: Dynamic Description Badge Color Mapping Engine
			const descBadgeSchema = payload.descriptionBadges || activeProfile.descriptionBadges || {};
			
			// Scan the freshly built document fragment table body for inline description badges
			tbody.querySelectorAll(".inline-description-badge").forEach(badgeSpan => {
				const badgeTypeKey = badgeSpan.getAttribute("data-badge")?.toLowerCase();
				
				if (badgeTypeKey && descBadgeSchema[badgeTypeKey]) {
					const colorsProfile = descBadgeSchema[badgeTypeKey];
					
					// Write the style properties dynamically from the JSON payload variables
					if (colorsProfile.bg) badgeSpan.style.setProperty("background-color", colorsProfile.bg, "important");
					if (colorsProfile.text) badgeSpan.style.setProperty("color", colorsProfile.text, "important");
					
					if (colorsProfile.border) {
						badgeSpan.style.setProperty("border", `1px solid ${colorsProfile.border}`, "important");
					} else {
						badgeSpan.style.setProperty("border", "1px solid transparent", "important");
					}
				}
			});

			window.globalTableRows = Array.from(tbody.querySelectorAll("tr"));

			// Re-initialize layouts and filter view grids components dynamically
			if (typeof window.initColumnResizableEngine === "function") window.initColumnResizableEngine();
			if (typeof window.initHorizontalFilters === "function") window.initHorizontalFilters(window.globalTableRows);
			if (typeof window.bindSortingTriggers === "function") window.bindSortingTriggers();

			// Run initial sort ONCE before filtering
			if (typeof window.executeSort === "function" && columnConfigs) {
				const defaultSortIdx = columnConfigs.findIndex(col => col && col.initSort === true && col.isSortable !== false);
				if (defaultSortIdx !== -1) {
					const isAscendingSortOrder = String(columnConfigs[defaultSortIdx].initsortOrder).toLowerCase() !== "desc";
					window.executeSort(defaultSortIdx, isAscendingSortOrder);
					const headerElements = document.querySelectorAll("#dataTable th");
					if (headerElements[defaultSortIdx]) {
						document.querySelectorAll(".sort-icon-trigger").forEach(c => c.classList.remove("asc", "desc"));
						headerElements[defaultSortIdx].querySelector(".sort-icon-trigger")?.classList.add(isAscendingSortOrder ? "asc" : "desc");
						}
				}
			}

			if (typeof window.applyCombinedFilter === "function") window.applyCombinedFilter();

				// Synchronize active indicator highlight flags across layout buttons
				document.querySelectorAll(".profile-switch-action-btn").forEach(btn => {
					btn.classList.toggle("active-profile-state", btn.dataset.profileKey === profileKey);
				});
			};

			// ====================================================================
			// ⚡ GENERATE ROW 2 PROFILE SELECTION SWITCHER TOOLBAR
			// ====================================================================
			const switchButtonsWrapperNode = document.getElementById("profileSwitcherContainerDeck");
			if (switchButtonsWrapperNode) {
				switchButtonsWrapperNode.innerHTML = "";
				
				const targetProfilesRegistry = payload.PROFILES || {};
				const profileKeysArray = Object.keys(targetProfilesRegistry);

				// If there is only 1 profile configured, hide the container row completely
				if (profileKeysArray.length <= 1) {
					switchButtonsWrapperNode.style.display = "none";
				} else {
					switchButtonsWrapperNode.style.display = "flex";
					
					profileKeysArray.forEach(key => {
						const profileItem = targetProfilesRegistry[key];
						const btn = document.createElement("button");
						btn.type = "button";
						btn.className = "profile-switch-action-btn";
						btn.dataset.profileKey = key;
						
						// Read custom string name from buttonLabel, fallback to profile key name
						btn.textContent = profileItem.buttonLabel || key;
						
						btn.onclick = (e) => {
							e.stopPropagation();
							window.executeSwitchToActiveProfile(key);
						};
						switchButtonsWrapperNode.appendChild(btn);
					});
				}
			}

			// Load your JSON's configured fallback tracking profile on boot launch frame
			const bootstrapBootProfileKeyName = payload.CURRENT_ACTIVE_PROFILE || "DEFAULT";
			window.executeSwitchToActiveProfile(bootstrapBootProfileKeyName);
		})
		.catch(err => {
            console.error("JSON Pipeline initial load halted:", err);
            tbody.innerHTML = `<tr><td colspan="20" style="text-align:center;color:#D13438;font-weight:bold;padding:20px;">無法自雲端載入 JSON 數據。</td></tr>`;
        });
    // 🎯 ZERO-INTERFERENCE ACTIONS DELEGATOR FOR SAVING TOGGLE FIELDS
    tbody?.addEventListener("click", function(event) {
        const toggleBtn = event.target.closest(".declarative-saved-toggle-btn");
        if (!toggleBtn) return;
        
        event.stopPropagation();
        
        const parentRowNode = toggleBtn.closest("tr");
        const targetedRowSignatureKey = parentRowNode.getAttribute("data-row-key");
        if (!targetedRowSignatureKey) return;
        
        // Query the schema array mapping layers dynamically directly on clicks
        const schemaColumnConfigs = window.activeColumnsWidthsSchema || [];
        const targetToggleConfig = schemaColumnConfigs.find(c => c.isToggle === true);
        if (!targetToggleConfig) return;
        
        let activeFavKeysDatabase = JSON.parse(localStorage.getItem("dashboardPersistentFavKeys") || "[]");
        const isCurrentlySaved = activeFavKeysDatabase.includes(targetedRowSignatureKey);
        
        if (isCurrentlySaved) {
            activeFavKeysDatabase = activeFavKeysDatabase.filter(key => key !== targetedRowSignatureKey);
        } else {
            activeFavKeysDatabase.push(targetedRowSignatureKey);
        }
        
        // Write the fresh states back to local memory safely
        localStorage.setItem("dashboardPersistentFavKeys", JSON.stringify(activeFavKeysDatabase));
        
        const nextStateSaved = !isCurrentlySaved;
        const targetColors = nextStateSaved ? targetToggleConfig.activeColors : targetToggleConfig.inactiveColors;

        // 🎯 FIXED: Swapped out foreign index names with correct localized variables
        if (!nextStateSaved && window.showFavouritesActiveState()) {
            // If we are un-favoriting a row under active filter mode, mark it as pending
            parentRowNode.classList.add("is-unfav-pending");
        } else {
            // If favoriting or if filter mode is turned off, clear the state
            parentRowNode.classList.remove("is-unfav-pending");
        }

        const hiddenDataTracker = parentRowNode.querySelector(".schema-declarative-data-cell span");
        if (hiddenDataTracker) {
            hiddenDataTracker.textContent = nextStateSaved ? "1" : "0";
        }
        
        // Re-apply design colors directly from your configurations without triggering re-renders
        toggleBtn.textContent = nextStateSaved ? (targetToggleConfig.activeLabel || "★") : (targetToggleConfig.inactiveLabel || "☆");
        toggleBtn.style.setProperty("background-color", targetColors.bg, "important");
        toggleBtn.style.setProperty("color", targetColors.text, "important");
        toggleBtn.style.setProperty("border", `1px solid ${targetColors.border}`, "important");
        toggleBtn.style.setProperty("border-radius", targetColors.borderRadius, "important");
		// INJECT THIS CALL RIGHT BEFORE CLOSING THE EVENT LISTENER LAYER:
		window.recalculateRealtimeFavCounters();
		window.applyCombinedFilter(); // Re-evaluates viewport matching layers instantly
    });

});
window.recalculateRealtimeFavCounters = function() {
    const activeRowsArray = window.getRuntimeRows();
    const favColumnIndex = (window.activeColumnsWidthsSchema || []).findIndex(col => col && col.isToggle === true);
    
    if (favColumnIndex === -1) return;
    
    let matchedVisibleFavoritesCount = 0;
    const savedFavouritesDatabase = JSON.parse(localStorage.getItem("dashboardPersistentFavKeys") || "[]");
    
    activeRowsArray.forEach(row => {
        const rowStorageKeySignature = row.getAttribute("data-row-key");
        const isFav = savedFavouritesDatabase.includes(rowStorageKeySignature);
        
        if (isFav) {
            // Count rows matching active text queries, filters, or checkboxes
            if (row.style.display !== "none" && !row.classList.contains("is-unchecked-pending")) {
                matchedVisibleFavoritesCount++;
            }
        }
    });
    
    // Update the master column label marker badge element only
    const columnHeaderCounterSlot = document.getElementById("favColumnCounterBadge");
    if (columnHeaderCounterSlot) {
        columnHeaderCounterSlot.textContent = `(${matchedVisibleFavoritesCount})`;
    }
    
    // Keep button label static as "★ only" and use class tracking for highlights
    const toggleButton = document.getElementById("favFilterToggleBtn");
    if (toggleButton) {
        toggleButton.textContent = "★ only";
        toggleButton.classList.toggle("fav-filter-active-state", window.showFavouritesActiveState());
    }
};

// ============================================================================
// ON-HOVER IMAGE THUMBNAIL PREVIEW FOR LOCAL/WEB JPG LINKS
// ============================================================================
(function initHoverImagePreview() {
	if (window._hoverImagePreviewInitialized) return;
	window._hoverImagePreviewInitialized = true;

	const previewBox = document.createElement("div");
	previewBox.id = "hoverImagePreviewBox";
	const previewImg = document.createElement("img");
	previewBox.appendChild(previewImg);
	document.body.appendChild(previewBox);

	const imageExtRegex = /\.(jpe?g|png|gif|webp|bmp)(\?.*)?$/i;
	let activeLink = null;

	const positionBox = (e) => {
		const offset = 14;
		const boxRect = previewBox.getBoundingClientRect();
		let left = e.clientX + offset;
		let top = e.clientY + offset;

		// Flip left or up if near the right or bottom edge of the viewport
		if (left + boxRect.width > window.innerWidth - 10) {
			left = Math.max(10, e.clientX - boxRect.width - offset);
		}
		if (top + boxRect.height > window.innerHeight - 10) {
			top = Math.max(10, e.clientY - boxRect.height - offset);
		}

		previewBox.style.left = `${left}px`;
		previewBox.style.top = `${top}px`;
	};

	document.addEventListener("mouseover", (e) => {
		const link = e.target.closest("#dataTable tbody a");
		if (!link) return;

		const href = link.getAttribute("href") || "";
		if (!imageExtRegex.test(href)) return;

		activeLink = link;
		previewImg.src = href;
		previewBox.style.display = "block";
		positionBox(e);
	});

	document.addEventListener("mousemove", (e) => {
		if (activeLink && previewBox.style.display === "block") {
			positionBox(e);
		}
	});

	document.addEventListener("mouseout", (e) => {
		if (activeLink && !activeLink.contains(e.relatedTarget)) {
			activeLink = null;
			previewBox.style.display = "none";
			previewImg.removeAttribute("src");
		}
	});

	previewImg.onerror = () => {
		previewBox.style.display = "none";
	};
})();
