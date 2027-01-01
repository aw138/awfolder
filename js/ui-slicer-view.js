/**
 * HYBRID CONDITIONAL UI SLICER ENGINE - PART A
 * Supports switchable conditional Tab layouts based on schema options profiles.
 */

// 1. UNIVERSAL ROW FILTER BUILDER SYSTEM
window.initHorizontalFilters = function(rows) {
    const container = document.getElementById("horizontalFiltersContainer");
    if (!container) return;
    container.innerHTML = "";

    const filterSchema = window.activeFiltersSchema || [];

    filterSchema.forEach((config, index) => {
        const cleanKey = String(config.jsonKey || "").replace('data-', '').replace('-', '').trim();

        // 🎯 THE JSON CONFIG DEFAULTS SEPLIT: Only apply hardcoded defaults if JSON fields are missing
        if (!window.selectedFilters[cleanKey]) window.selectedFilters[cleanKey] = new Set();
        if (window.booleanLogicalModes[cleanKey] === undefined) window.booleanLogicalModes[cleanKey] = true;
        if (window.slicerExpandedStates[cleanKey] === undefined) window.slicerExpandedStates[cleanKey] = false;

		const rowDiv = document.createElement('div');
		rowDiv.className = 'filter-row';
		rowDiv.dataset.attr = cleanKey;
		rowDiv.style.setProperty('order', (index + 1), 'important');

		if (typeof config.rowWidth === "number" && config.rowWidth > 0 && config.rowWidth < 100) {
			rowDiv.classList.add('has-custom-row-width');
			rowDiv.style.setProperty('--slicer-row-width', `${config.rowWidth}%`);
		}
		// --- LOCATE LINES 27-71 INSIDE js/ui-slicer-view.js AND REPLACE WITH THIS BLOCK: ---
		// ROW 1: HEADER CONTROLS (Label + Dropdown Arrow + Selected Chips Wrapper)
		const headerLine = document.createElement('div');
		headerLine.className = 'filter-row-header-line';

		const leftGroup = document.createElement('div');
		leftGroup.className = 'filter-header-left-group';

		const labelDiv = document.createElement('div');
		labelDiv.className = 'filter-label';
		labelDiv.textContent = config.title || "";
		let customWidth = config.labelWidth ? config.labelWidth : 54;
		labelDiv.style.setProperty('min-width', customWidth + 'px', 'important');
		labelDiv.style.setProperty('max-width', customWidth + 'px', 'important');
		leftGroup.appendChild(labelDiv);

		// ✳️ MOVE 1: Create expand/collapse button and attach it IMMEDIATELY after the filter label text node
		const expandToggleBtn = document.createElement('button');
		expandToggleBtn.type = 'button';
		expandToggleBtn.className = 'row-dropdown-expand-btn';
		expandToggleBtn.innerHTML = window.slicerExpandedStates[cleanKey] ? '&#8722;' : '&#43;';
		leftGroup.appendChild(expandToggleBtn);

		// Invert Selection Button ("◐", inverts currently visible/displaying buttons in this category)
		const invertCatBtn = document.createElement('button');
		invertCatBtn.type = 'button';
		invertCatBtn.className = 'row-dropdown-expand-btn category-invert-btn';
		invertCatBtn.innerHTML = '&#9680;';
		invertCatBtn.title = 'Invert visible selections in this category';
		invertCatBtn.style.setProperty('margin-left', '3px', 'important');
		invertCatBtn.onclick = (e) => {
			e.stopPropagation(); // Prevents collapsing/expanding the slicer drawer
			const activeCategorySet = window.selectedFilters[cleanKey];
			if (!activeCategorySet) return;

			// Collect ONLY buttons currently rendered in the visible deck (active tab if useTab:true, or flat deck)
			const visibleBtns = Array.from(optionsDeck.querySelectorAll('.filter-item-btn')).filter(b => !b.classList.contains('disabled-tag') || b.classList.contains('active'));
			if (visibleBtns.length === 0) return;

			window.manualSelections = window.manualSelections || {};
			window.upgradedNormalFilters = window.upgradedNormalFilters || new Set();
			window.userExplicitlyClearedDefaults = window.userExplicitlyClearedDefaults || new Set();
			if (!window.manualSelections[cleanKey]) window.manualSelections[cleanKey] = new Set();

			const filterCfg = (window.activeFiltersSchema || []).find(f => String(f.jsonKey || "").replace(/data-|-/g, '').trim() === cleanKey);
			const defaultList = filterCfg && filterCfg.initFilter ? (Array.isArray(filterCfg.initFilter) ? filterCfg.initFilter : String(filterCfg.initFilter).split(";")).map(v => String(v).trim()).filter(Boolean) : [];

			visibleBtns.forEach(btnNode => {
				const val = String(btnNode.textContent || "").trim();
				if (!val) return;
				const sigKey = `${cleanKey}:${val}`;

				if (activeCategorySet.has(val)) {
					activeCategorySet.delete(val);
					if (defaultList.includes(val) && !window.upgradedNormalFilters.has(sigKey)) {
						window.userExplicitlyClearedDefaults.add(sigKey);
					}
					window.upgradedNormalFilters.delete(sigKey);
					window.manualSelections[cleanKey].delete(val);
				} else {
					window.upgradedNormalFilters.add(sigKey);
					activeCategorySet.add(val);
					window.manualSelections[cleanKey].add(val);
				}
			});

			// Auto-switch ONLY -> OR if inverting resulted in 2 or more active selections
			if (activeCategorySet.size > 1 && window.booleanLogicalModes[cleanKey] === "ONLY") {
				window.booleanLogicalModes[cleanKey] = "OR";
				const logicBtn = rowDiv.querySelector('.boolean-logic-toggle-btn');
				if (logicBtn) {
					logicBtn.textContent = "OR";
					logicBtn.className = "boolean-logic-toggle-btn logic-mode-or";
				}
			}

			window.applyCombinedFilter();
		}																												;
		leftGroup.appendChild(invertCatBtn);

		// Append chips wrapper to occupy the remaining middle real estate space
		const chipsWrapper = document.createElement('div');
		chipsWrapper.className = 'filter-selected-chips-wrapper';
		chipsWrapper.id = `chips-wrapper-${cleanKey}`;
		leftGroup.appendChild(chipsWrapper);
		headerLine.appendChild(leftGroup);

		// ROW 1 RIGHT CONTROLS: Clear-Category ("X") + AND/OR Toggle on the far right edge slot
		const rightControls = document.createElement('div');
		rightControls.className = 'filter-header-right-controls';

		// Category Clear Button ("⨯", shown ONLY when >= 2 buttons are selected in this category)
		const clearCatBtn = document.createElement('button');
		clearCatBtn.type = 'button';
		clearCatBtn.className = 'row-dropdown-expand-btn category-clear-x-btn';
		clearCatBtn.innerHTML = '&#10799;';
		clearCatBtn.title = 'Clear selections in this category';
		clearCatBtn.style.setProperty('display', (window.selectedFilters[cleanKey]?.size >= 2) ? 'inline-flex' : 'none', 'important');
		clearCatBtn.onclick = (e) => {
			e.stopPropagation(); // Prevents collapsing/expanding the slicer drawer
			const activeCategorySet = window.selectedFilters[cleanKey];
			if (!activeCategorySet) return;

			window.manualSelections = window.manualSelections || {};
			window.upgradedNormalFilters = window.upgradedNormalFilters || new Set();
			window.userExplicitlyClearedDefaults = window.userExplicitlyClearedDefaults || new Set();

			const filterCfg = (window.activeFiltersSchema || []).find(f => String(f.jsonKey || "").replace(/data-|-/g, '').trim() === cleanKey);
			const defaultList = filterCfg && filterCfg.initFilter ? (Array.isArray(filterCfg.initFilter) ? filterCfg.initFilter : String(filterCfg.initFilter).split(";")).map(v => String(v).trim()).filter(Boolean) : [];

			Array.from(activeCategorySet).forEach(val => {
				const sigKey = `${cleanKey}:${val}`;
				if (defaultList.includes(val) && !window.upgradedNormalFilters.has(sigKey)) {
					window.userExplicitlyClearedDefaults.add(sigKey);
				}
				window.upgradedNormalFilters.delete(sigKey);
				if (window.manualSelections[cleanKey]) window.manualSelections[cleanKey].delete(val);
			});

			activeCategorySet.clear();
			window.applyCombinedFilter();
		};
		rightControls.appendChild(clearCatBtn);

		// THREE-STATE INTERACTIVE LOOP CYCLE (ONLY -> OR -> AND)
		const logicToggleBtn = document.createElement('button');
		logicToggleBtn.type = 'button';
        
        const activeStateMode = window.booleanLogicalModes[cleanKey];
        logicToggleBtn.className = `boolean-logic-toggle-btn logic-mode-${activeStateMode.toLowerCase()}`;
        logicToggleBtn.textContent = activeStateMode;

		/* 🎯 REPLACE VERBATIM WITH THIS PREVENTATIVE SCOPE: */
        logicToggleBtn.onclick = (e) => {
            e.stopPropagation(); // ⚡ Stops the click from bubbling up and toggling the green area
            let nextMode = "ONLY";
            if (window.booleanLogicalModes[cleanKey] === "ONLY") nextMode = "OR";
            else if (window.booleanLogicalModes[cleanKey] === "OR") nextMode = "AND";

            window.booleanLogicalModes[cleanKey] = nextMode;
            logicToggleBtn.textContent = nextMode;
            logicToggleBtn.className = `boolean-logic-toggle-btn logic-mode-${nextMode.toLowerCase()}`;

            // Enforce single active selection ceiling if switching down onto ONLY mode channel
            if (nextMode === "ONLY" && window.selectedFilters[cleanKey].size > 1) {
                const preservedItem = Array.from(window.selectedFilters[cleanKey])[0];
                window.selectedFilters[cleanKey].clear();
                window.selectedFilters[cleanKey].add(preservedItem);
            }

            window.applyCombinedFilter();
        };
		rightControls.appendChild(logicToggleBtn);
		headerLine.appendChild(rightControls);
		rowDiv.appendChild(headerLine);

		// ROW 2: OPTIONS DRAWER DECK PANEL
		const optionsDeck = document.createElement('div');
		optionsDeck.className = 'filter-options-dropdown-deck' + (window.slicerExpandedStates[cleanKey] ? '' : ' hidden-drawer-state');
		optionsDeck.id = `options-deck-${cleanKey}`;
		rowDiv.appendChild(optionsDeck);

		/* 🎯 REPLACE VERBATIM WITH THIS EXPANDED CONTAINER CONTROLLER: */
        // Make the entire green banner strip show a pointer cursor and handle clicks
        headerLine.style.cursor = 'pointer';
        headerLine.onclick = () => {
            window.slicerExpandedStates[cleanKey] = !window.slicerExpandedStates[cleanKey];
            expandToggleBtn.innerHTML = window.slicerExpandedStates[cleanKey] ? '&#8722;' : '&#43;';
            optionsDeck.classList.toggle('hidden-drawer-state', !window.slicerExpandedStates[cleanKey]);
            window.syncGlobalAccordionButtonLabelState();
        };

		container.appendChild(rowDiv);
    });
	window.syncGlobalAccordionButtonLabelState();
    window.updateAllSlicerButtonsUI(rows);
};
// HYBRID CONDITIONAL UI SLICER ENGINE - PART B (Paste directly beneath Part A)

// 2. LIVE CHIP SELECTION RENDER LOOP
window.updateAllSlicerButtonsUI = function(rows) {
    const container = document.getElementById("horizontalFiltersContainer");
    if (!container) return;

    // 🎯 THE REFIX: Sync slicer options using only the locked query search parameter!
    const searchCtx = (window.lastExecutedSearchQuery !== undefined) ? window.lastExecutedSearchQuery : "";
    const currentFilters = window.selectedFilters || {};

	container.querySelectorAll('.filter-row').forEach(rowEl => {
		const currentAttr = rowEl.dataset.attr;
		const chipsWrapper = rowEl.querySelector('.filter-selected-chips-wrapper');
		const optionsDeck = rowEl.querySelector('.filter-options-dropdown-deck');
		if (!chipsWrapper || !optionsDeck) return;

		const activeSet = currentFilters[currentAttr] || new Set();

		// Toggle visibility of the red "⨯" button (only visible when 2 or more items are selected)
		const clearCatBtnEl = rowEl.querySelector('.category-clear-x-btn');
		if (clearCatBtnEl) {
			clearCatBtnEl.style.setProperty('display', activeSet.size >= 2 ? 'inline-flex' : 'none', 'important');
		}

        // Draw Row 1 Active Removable Chips [INDEX: 0.1.303]
        chipsWrapper.innerHTML = "";
        activeSet.forEach(chosenValue => {
            const chip = document.createElement('button');
            chip.type = 'button';
            
			// 🎯 Replace verbatim with this dynamic string template reference mapping:
			const currentSlicerChoiceMode = window.booleanLogicalModes[currentAttr] || "OR";
			const logicColorClass = `chip-logic-${currentSlicerChoiceMode.toLowerCase()}-state`;
            
            chip.className = `active-selected-chip ${logicColorClass}`;
            chip.innerHTML = `${chosenValue} <span>&times;</span>`;
			chip.onclick = (e) => {
				e.stopPropagation();
				
				window.manualSelections = window.manualSelections || {};
				window.upgradedNormalFilters = window.upgradedNormalFilters || new Set();
				window.userExplicitlyClearedDefaults = window.userExplicitlyClearedDefaults || new Set();

				const signatureKey = `${currentAttr}:${chosenValue}`;
				
				// Identify if this item is a configured default parameter
				const filterConfig = (window.activeFiltersSchema || []).find(f => String(f.jsonKey || "").replace(/data-|-/g, '').trim() === currentAttr);
				const isDefaultParam = filterConfig && String(filterConfig.initFilter || "").trim() === String(chosenValue).trim();

				if (isDefaultParam) {
					if (window.upgradedNormalFilters.has(signatureKey)) {
						// It was converted to a normal filter, so handle standard removal
						window.upgradedNormalFilters.delete(signatureKey);
						if (window.manualSelections[currentAttr]) window.manualSelections[currentAttr].delete(chosenValue);
					} else {
						// It was an untouched default, black-list it from popping up again in this view
						window.userExplicitlyClearedDefaults.add(signatureKey);
					}
				} else {
					// Clear normal user filter options cleanly
					if (window.manualSelections[currentAttr]) window.manualSelections[currentAttr].delete(chosenValue);
					window.upgradedNormalFilters.delete(signatureKey);
				}

				activeSet.delete(chosenValue);
				window.applyCombinedFilter();
			};
            chipsWrapper.appendChild(chip);
        });

        // Collect and calculate options availability
        const uniqueTags = new Set();
        rows.forEach(row => {
            const attrVal = row.getAttribute(currentAttr) || row.getAttribute(`data-${currentAttr}`) || "";
            attrVal.split(';').forEach(tag => { if (tag.trim()) uniqueTags.add(tag.trim()); });
        });

        optionsDeck.innerHTML = "";
        const tagsWithAvailability = window.getTagAvailabilityList(currentAttr, uniqueTags, rows, searchCtx);

        const filterConfig = (window.activeFiltersSchema || []).find(f => String(f.jsonKey || "").replace(/data-|-/g, '').trim() === currentAttr);
        const customTextColor = filterConfig && filterConfig.textColor ? filterConfig.textColor : "";
        const assignedDataType = filterConfig && filterConfig.dataType ? filterConfig.dataType.toLowerCase() : "string";

        // VERBATIM RESTORATION OF ORIGINAL SORT ENGINE CRITERIA RULES
        tagsWithAvailability.sort((a, b) => {
            if (a.available !== b.available) return a.available ? -1 : 1;
            const checkA = a.value.trim(); const checkB = b.value.trim();
            if (checkA === "None" || checkB === "None" || checkA === "" || checkB === "") return checkA === "None" ? 1 : -1;

            // CASE A: Custom Priority Weights
            let priorityA = undefined; let priorityB = undefined;
			const priorityRules = window.currentCustomSortPriority || {};
			const strippedA = checkA.replace(/[\s()]/g, '').toLowerCase();
			const strippedB = checkB.replace(/[\s()]/g, '').toLowerCase();

			for (const key in priorityRules) {
				const rawKey = key.trim();
				const isWildcard = rawKey.endsWith('*');
				const cleanKey = (isWildcard ? rawKey.slice(0, -1) : rawKey).replace(/[\s()]/g, '').toLowerCase();
				if (!cleanKey) continue;

				if (isWildcard ? strippedA.startsWith(cleanKey) : strippedA === cleanKey) priorityA = priorityRules[key];
				if (isWildcard ? strippedB.startsWith(cleanKey) : strippedB === cleanKey) priorityB = priorityRules[key];
			}
			if (priorityA !== undefined && priorityB !== undefined) return priorityA - priorityB;
			if (priorityA !== undefined) return priorityA >= 500 ? 1 : -1;
			if (priorityB !== undefined) return priorityB >= 500 ? -1 : 1;

			// CASE B: Explicit Date Timeline Sorting
			if (assignedDataType === "date") {
				const matchA = checkA.match(/(\d{4})\/(\d{1,2})\/(\d{1,2})/);
				const matchB = checkB.match(/(\d{4})\/(\d{1,2})\/(\d{1,2})/);
				if (matchA && matchB) {
					const timeA = new Date(parseInt(matchA[1], 10), parseInt(matchA[2], 10) - 1, parseInt(matchA[3], 10)).getTime();
					const timeB = new Date(parseInt(matchB[1], 10), parseInt(matchB[2], 10) - 1, parseInt(matchB[3], 10)).getTime();
					return timeA - timeB;
				}
			}

			// CASE C: Pure Mathematical Currency / Numerical & Fraction Sorting
			if (assignedDataType === "number") {
				const parsedA = parseNumericOrFraction(checkA);
				const parsedB = parseNumericOrFraction(checkB);
				const numA = isNaN(parsedA) ? 0 : parsedA;
				const numB = isNaN(parsedB) ? 0 : parsedB;
				return numA - numB;
			}

			// CASE D: Exact Column-Matched Text Sort Rules (Numbers -> Case-Insensitive English/ASCII -> Chinese Stroke)
			const lenA = checkA.length; const lenB = checkB.length; const maxLen = Math.max(lenA, lenB);
			function getCharTier(ch) {
				if (!ch) return 0; const code = ch.charCodeAt(0);
				if (code >= 0 && code <= 127) return 1; if (code >= 0x4E00 && code <= 0x9FFF) return 2; return 3;
			}
			let resolvedDiff = null;
			for (let i = 0; i < maxLen; i++) {
				const charA = checkA[i] || ""; const charB = checkB[i] || "";
				if (charA === "" && charB !== "") { resolvedDiff = -1; break; }
				if (charA !== "" && charB === "") { resolvedDiff = 1; break; }
				const tierA = getCharTier(charA); const tierB = getCharTier(charB);
				if (tierA !== tierB) { resolvedDiff = tierA - tierB; break; }
				if (tierA === 1) {
					const codeA = charA.toLowerCase().charCodeAt(0);
					const codeB = charB.toLowerCase().charCodeAt(0);
					if (codeA !== codeB) { resolvedDiff = codeA - codeB; break; }
				}
				if (tierA === 2) {
				const suffixA = checkA.substring(i); const suffixB = checkB.substring(i);
				const zhStrokeCollator = new Intl.Collator('zh-CN-u-co-stroke', { sensitivity: 'base' });
				resolvedDiff = zhStrokeCollator.compare(suffixA, suffixB); break;
				}
			}
			if (resolvedDiff !== null) return resolvedDiff;
        });

        // Redirect safely onto rendering layers
        window.renderTargetedSlicerLayoutGroup(rows, tagsWithAvailability, filterConfig, customTextColor, activeSet, optionsDeck, currentAttr);
    });
    // 🚀 INJECT THIS CALL AT THE END OF THE LOOP:
    window.synchronizeMirrorChipsViewport();
};
// HYBRID CONDITIONAL UI SLICER ENGINE - PART C (Fully Dynamic Badge Counters Engine)
//++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
window.renderTargetedSlicerLayoutGroup = function(rows, tagsWithAvailability, filterConfig, customTextColor, activeSet, optionsDeck, currentAttr) {
	const isTabEnabledForThisSlicer = filterConfig && filterConfig.useTab === true;

	// Shared click + Shift+Click range selection handler (accessible to both Module A & Module B)
	const handleSlicerButtonClick = (e, clickedValue, visibleItemsList) => {
		window.activeSlicerKey = currentAttr;
		window.manualSelections = window.manualSelections || {};
		window.upgradedNormalFilters = window.upgradedNormalFilters || new Set();
		window.userExplicitlyClearedDefaults = window.userExplicitlyClearedDefaults || new Set();
		window.lastClickedSlicerTag = window.lastClickedSlicerTag || {};

		if (!window.manualSelections[currentAttr]) window.manualSelections[currentAttr] = new Set();

		const currentMode = window.booleanLogicalModes[currentAttr] || "ONLY";
		const anchorValue = window.lastClickedSlicerTag[currentAttr];

		// Shift + Click range selection (active in OR / AND modes when an anchor button exists)
		if (e && e.shiftKey && currentMode !== "ONLY" && anchorValue !== undefined) {
			const startIdx = visibleItemsList.findIndex(item => item.value === anchorValue);
			const endIdx = visibleItemsList.findIndex(item => item.value === clickedValue);

			if (startIdx !== -1 && endIdx !== -1) {
				const minIdx = Math.min(startIdx, endIdx);
				const maxIdx = Math.max(startIdx, endIdx);

				for (let i = minIdx; i <= maxIdx; i++) {
					const rangeItem = visibleItemsList.at(i);
					if (!rangeItem || (!rangeItem.available && !activeSet.has(rangeItem.value))) continue;
					const rangeSig = `${currentAttr}:${rangeItem.value}`;
					window.upgradedNormalFilters.add(rangeSig);
					activeSet.add(rangeItem.value);
					window.manualSelections[currentAttr].add(rangeItem.value);
				}
				window.lastClickedSlicerTag[currentAttr] = clickedValue;
				window.applyCombinedFilter();
				return;
			}
		}

		// Standard single-button toggle click
		const signatureKey = `${currentAttr}:${clickedValue}`;
		window.upgradedNormalFilters.add(signatureKey);

		if (activeSet.has(clickedValue)) {
			activeSet.delete(clickedValue);
			window.manualSelections[currentAttr].delete(clickedValue);
			window.upgradedNormalFilters.delete(signatureKey);
		} else {
			if (currentMode === "ONLY") {
				activeSet.clear();
				window.manualSelections[currentAttr].clear();
			}
			activeSet.add(clickedValue);
			window.manualSelections[currentAttr].add(clickedValue);
		}
		window.lastClickedSlicerTag[currentAttr] = clickedValue;
		window.applyCombinedFilter();
	};

	// Mobile Long-Press (~400ms) helper to trigger Shift+Click range selection on touch devices
	const attachMobileRangeSelect = (btnEl, clickedValue, visibleItemsList) => {
		let pressTimer = null;
		let didLongPress = false;

		btnEl.addEventListener("touchstart", () => {
			didLongPress = false;
			pressTimer = setTimeout(() => {
				didLongPress = true;
				handleSlicerButtonClick({ shiftKey: true }, clickedValue, visibleItemsList);
				if (navigator.vibrate) navigator.vibrate(30);
			}, 400);
		}, { passive: true });

		const cancelPress = () => {
			if (pressTimer) {
				clearTimeout(pressTimer);
				pressTimer = null;
			}
		};

		btnEl.addEventListener("touchmove", cancelPress, { passive: true });
		btnEl.addEventListener("touchend", (ev) => {
			cancelPress();
			if (didLongPress && ev.cancelable) {
				ev.preventDefault();
			}
		});
	};

    if (isTabEnabledForThisSlicer) {
        // MODULE A: THE DYNAMIC TAB DECK RENDERER (Filters out empty tabs with dynamic badges)
        const alphaGroupsMap = {};
        const tabAvailabilityTracker = {};
        const tabDynamicLiveCountMap = {}; // 🎯 Tracks ONLY available, clickable options per letter
        let totalLiveAvailableOptionsInDrawer = 0; // 🎯 Tracks total available options across ALL letters

        tagsWithAvailability.forEach(tagObj => {
            const displayChar = tagObj.value.trim().charAt(0).toUpperCase();
            const targetTabKey = /[A-Z]/.test(displayChar) ? displayChar : '#';
            
            if (!alphaGroupsMap[targetTabKey]) {
                alphaGroupsMap[targetTabKey] = [];
                tabAvailabilityTracker[targetTabKey] = false;
                tabDynamicLiveCountMap[targetTabKey] = 0; // Initialize counter
            }
            alphaGroupsMap[targetTabKey].push(tagObj);
            
            // 🧠 🎯 DYNAMIC COUNT ENGINE: Only count options that match current cross-filters!
            if (tagObj.available) {
                tabAvailabilityTracker[targetTabKey] = true;
                tabDynamicLiveCountMap[targetTabKey]++; // Increment letter badge count dynamically
                totalLiveAvailableOptionsInDrawer++; // Increment global master drawer count
            }
        });

        const tabDeckWrapper = document.createElement('div');
        tabDeckWrapper.className = 'slicer-alphabet-tab-deck';
        
        // Filter out empty letter groups, keeping only active matching ones
        const sortedActiveTabKeys = Object.keys(alphaGroupsMap)
            .filter(key => tabAvailabilityTracker[key] === true)
            .sort((a, b) => {
                if (a === '#') return 1; if (b === '#') return -1; 
                return a.localeCompare(b);
            });

        // Append the "All" navigation master key to the end of the active tabs array
        if (sortedActiveTabKeys.length > 0) {
            sortedActiveTabKeys.push('All');
            tabAvailabilityTracker['All'] = true; // Always selectable
        }

        if (!window.activeSlicerTabStates) window.activeSlicerTabStates = {};
        
        let targetCurrentTab = window.activeSlicerTabStates[currentAttr];
        
        // Sequential Chronological Fallback Engine
        const getNextClosestAvailableTabKey = () => {
            if (tabAvailabilityTracker['A']) return 'A';
            const nextValidLetterKey = sortedActiveTabKeys.find(key => key !== 'All');
            return nextValidLetterKey || (sortedActiveTabKeys.includes('All') ? 'All' : '');
        };

        // Handle initial page load state mapping configuration rules
        if (!targetCurrentTab) {
            targetCurrentTab = getNextClosestAvailableTabKey();
            window.activeSlicerTabStates[currentAttr] = targetCurrentTab;
        }
        
        // Handle cross-filtering context shifts when choices disappear dynamically
        if (!sortedActiveTabKeys.includes(targetCurrentTab) || !tabAvailabilityTracker[targetCurrentTab]) {
            targetCurrentTab = getNextClosestAvailableTabKey();
            window.activeSlicerTabStates[currentAttr] = targetCurrentTab;
        }

        // Draw Tab Navigation Elements (A-Z strings + "All" token button)
        sortedActiveTabKeys.forEach(tabCharKey => {
            const tabBtn = document.createElement('button');
            tabBtn.type = 'button';
            tabBtn.className = 'slicer-alpha-tab-btn' + (targetCurrentTab === tabCharKey ? ' active-tab' : '');
            
            // 🧠 🎯 INJECT DYNAMIC BADGE NUMBERS
            if (tabCharKey === 'All') {
                // Shows how many total options are clickable inside this drawer right now
                tabBtn.innerHTML = `All <span class="tab-badge-count">(${totalLiveAvailableOptionsInDrawer})</span>`;
            } else {
                // Shows how many options under this specific letter match your active filters right now
                tabBtn.innerHTML = `${tabCharKey} <span class="tab-badge-count">(${tabDynamicLiveCountMap[tabCharKey]})</span>`;
            }
            
            tabBtn.onclick = (e) => {
                e.stopPropagation(); 
                window.activeSlicerTabStates[currentAttr] = tabCharKey; 
                window.updateAllSlicerButtonsUI(rows);
            };
            tabDeckWrapper.appendChild(tabBtn);
        });
        
        if (sortedActiveTabKeys.length > 1) {
            optionsDeck.appendChild(tabDeckWrapper);
        }

        const buttonsContainerNode = document.createElement('div');
        buttonsContainerNode.className = 'slicer-tabbed-buttons-grid';
        
        // Draw either single letter arrays or merge everything for "All"
        let activeTabGroupItems = [];
        if (targetCurrentTab === 'All') {
            activeTabGroupItems = tagsWithAvailability;
        } else {
            activeTabGroupItems = alphaGroupsMap[targetCurrentTab] || [];
        }

	activeTabGroupItems.forEach(tagObj => {
		const btn = document.createElement('button');
		btn.type = 'button';
		btn.className = 'filter-item-btn' + (activeSet.has(tagObj.value) ? ' active' : (!tagObj.available ? ' disabled-tag' : ''));
		btn.textContent = tagObj.value;

		if (customTextColor && !activeSet.has(tagObj.value) && tagObj.available) {
			btn.style.setProperty('color', customTextColor, 'important');
			btn.style.setProperty('border-color', customTextColor, 'important');
		}

		btn.onclick = (e) => handleSlicerButtonClick(e, tagObj.value, activeTabGroupItems);
		attachMobileRangeSelect(btn, tagObj.value, activeTabGroupItems);
		buttonsContainerNode.appendChild(btn);
	});
	optionsDeck.appendChild(buttonsContainerNode);

	} else {
		// MODULE B: ORIGINAL FLAT CHIP DECK
		tagsWithAvailability.forEach(tagObj => {
			const btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'filter-item-btn' + (activeSet.has(tagObj.value) ? ' active' : (!tagObj.available ? ' disabled-tag' : ''));
			btn.textContent = tagObj.value;

			if (customTextColor && !activeSet.has(tagObj.value) && tagObj.available) {
				btn.style.setProperty('color', customTextColor, 'important');
				btn.style.setProperty('border-color', customTextColor, 'important');
			}

			btn.onclick = (e) => handleSlicerButtonClick(e, tagObj.value, tagsWithAvailability);
			attachMobileRangeSelect(btn, tagObj.value, tagsWithAvailability);
			optionsDeck.appendChild(btn);
		});
	}
};
//++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// =============================================================
// GLOBAL BULLETPROOF SLICERS ACCORDION EXPANSION ENGINE 🎯
// =============================================================
window.toggleAllSlicerDrawersGlobal = function() {
    const globalBtn = document.getElementById("globalSlicersToggleBtn");
    if (!globalBtn) return;

    // Check if we should expand or collapse (true if button currently says "Expand all")
    const shouldExpandAll = !globalBtn.classList.contains("collapse-active-state");

    (window.activeFiltersSchema || []).forEach(config => {
        const cleanKey = String(config.jsonKey || "").replace('data-', '').replace('-', '').trim();
        
        // 1. Synchronize the state tracks globally across arrays [INDEX: 0.1.222]
        window.slicerExpandedStates[cleanKey] = shouldExpandAll;

        // 2. Query target layout container components inside the document tree [INDEX: 0.1.222]
        const optionsDeck = document.getElementById(`options-deck-${cleanKey}`);
        const rowEl = document.querySelector(`.filter-row[data-attr="${cleanKey}"]`);
        
        if (optionsDeck && rowEl) {
            const arrowBtn = rowEl.querySelector('.row-dropdown-expand-btn');
            
            // 3. Force toggle display visibilities smoothly across standard and tabbed elements [INDEX: 0.1.222]
            if (shouldExpandAll) {
                optionsDeck.classList.remove('hidden-drawer-state');
                if (arrowBtn) arrowBtn.innerHTML = '&#8722;'; // Horizontal Minus sign [INDEX: 0.1.222]
            } else {
                optionsDeck.classList.add('hidden-drawer-state');
                if (arrowBtn) arrowBtn.innerHTML = '&#43;'; // Plus sign [INDEX: 0.1.222]
            }
        }
    });

    // 4. Toggle the Master Toggle Label State visually [INDEX: 0.1.222]
    if (shouldExpandAll) {
        // globalBtn.textContent = "Collapse all", ;(25B3=&#9651)
        globalBtn.textContent = "\u{2796}";
        globalBtn.classList.add("collapse-active-state");
    } else {
        // globalBtn.textContent = "Expand all", ;(25BD=&#9661)
        globalBtn.textContent = "\u{2795}";
        globalBtn.classList.remove("collapse-active-state");
    }
};
// =============================================================
// 🎯 STATE SYNCHRONIZATION MASTER ENGINE
// Tracks individual row drawer counts to update the global toggle text dynamically
// =============================================================
window.syncGlobalAccordionButtonLabelState = function() {
    const globalBtn = document.getElementById("globalSlicersToggleBtn");
    if (!globalBtn) return;

    const filterSchema = window.activeFiltersSchema || [];
    if (filterSchema.length === 0) return;

    let expandedDrawersCount = 0;

    // Loop through all active filters to verify their live background expansion states [INDEX: 0.1.221]
    filterSchema.forEach(config => {
        const cleanKey = String(config.jsonKey || "").replace('data-', '').replace('-', '').trim();
        if (window.slicerExpandedStates[cleanKey] === true) {
            expandedDrawersCount++;
        }
    });

    // 🧠 AUTOMATIC SWITCH LOGIC TRANSITION PATHS [INDEX: 0.1.222]
    if (expandedDrawersCount === filterSchema.length) {
        // Condition A: Every single row is open -> Toggle master text to collapse
        // globalBtn.textContent = "Collapse all";
        globalBtn.textContent = "\u{2796}";
        globalBtn.classList.add("collapse-active-state");
    } else if (expandedDrawersCount === 0) {
        // Condition B: Every single row is closed -> Toggle master text to expand
        // globalBtn.textContent = "Expand all";
        globalBtn.textContent = "\u{2795}";
        globalBtn.classList.remove("collapse-active-state");
    } else {
        // Condition C: A partial mix of open/closed panels -> Keep it as a safe "Expand all" pass
        // globalBtn.textContent = "Expand all";
        globalBtn.textContent = "\u{2795}";
        globalBtn.classList.remove("collapse-active-state");
    }
};
/**
 * 🌟 DYNAMIC CHIPS REPLACEMENT ORCHESTRATOR
 * Collects selected chips from hidden rows and projects them into the global mirror container.
 */
window.synchronizeMirrorChipsViewport = function() {
    const mirrorDeck = document.getElementById("globalMirrorChipsDeck");
    const mirrorWrapper = document.getElementById("mirrorChipsWrapper");
    const slicerPanel = document.querySelector(".filter-dashboard-panel");
    
    if (!mirrorDeck || !mirrorWrapper || !slicerPanel) return;
    
    // Check if the slicer control panel is currently hidden
    const isSlicerAreaHidden = slicerPanel.classList.contains("collapsed-state");
    
    // Clear out any old cloned mirror chips from the previous render frame
    mirrorWrapper.innerHTML = "";
    
    let totalActiveSelectionsCount = 0;
    const activeFiltersRegistry = window.selectedFilters || {};
    
    // Loop through all category configuration keys to extract active filter strings
    Object.keys(activeFiltersRegistry).forEach(categoryKey => {
        const activeSet = activeFiltersRegistry[categoryKey];
        if (!activeSet || activeSet.size === 0) return;
        
        // Locate the matching display configurations profile from your global schema
        const filterConfig = (window.activeFiltersSchema || []).find(f => 
            String(f.jsonKey || "").replace(/data-|-/g, '').trim() === categoryKey
        );
        const categoryLabelTitle = filterConfig?.title || categoryKey;
        
        activeSet.forEach(chosenValue => {
            totalActiveSelectionsCount++;
            
            // Only generate mirror chips if the slicer panel is collapsed [INDEX: 0.1.308]
            if (isSlicerAreaHidden) {
                const mirrorChip = document.createElement("button");
                mirrorChip.type = "button";
                
				// 🎯 Replace verbatim with:
				const currentCategoryMode = window.booleanLogicalModes[categoryKey] || "OR";
				const logicColorClass = `chip-logic-${currentCategoryMode.toLowerCase()}-state`;
                
                mirrorChip.className = `active-selected-chip mirror-projected-chip ${logicColorClass}`;
                mirrorChip.innerHTML = `
                    <span class="chip-filter-prefix-label">${categoryLabelTitle}:</span>
                    <span class="chip-filter-value-text">${chosenValue}</span>
                    <span class="chip-delete-x-trigger">&times;</span>
                `; 
                mirrorChip.onclick = (e) => {
                    e.stopPropagation();
                    activeSet.delete(chosenValue);
                    window.applyCombinedFilter();
                };
                
                mirrorWrapper.appendChild(mirrorChip);
            }
        });
    });
    
    // 🎯 THE DIRECT REFIX: Enforce a strict binary layout block drop 🌟
    if (isSlicerAreaHidden && totalActiveSelectionsCount > 0) {
        // Only consume vertical real estate space if slicer panel is hidden AND has chips
        mirrorDeck.style.setProperty("display", "flex", "important");
    } else {
        // Completely destroy layout footprints when empty, preserving the clean 3-container structure
        mirrorDeck.style.setProperty("display", "none", "important");
    }
};
function parseNumericOrFraction(rawText) {
	const cleaned = String(rawText || "").replace(/,/g, "").trim();
	
	// Match fractions like "1/5", "1/100", "1/4000", or mixed numbers like "1 1/2"
	const mixedMatch = cleaned.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
	if (mixedMatch) {
		const whole = parseFloat(mixedMatch[1]);
		const num = parseFloat(mixedMatch[2]);
		const den = parseFloat(mixedMatch[3]);
		if (den !== 0) return whole < 0 ? whole - (num / den) : whole + (num / den);
	}
	
	const fracMatch = cleaned.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
	if (fracMatch) {
		const num = parseFloat(fracMatch[1]);
		const den = parseFloat(fracMatch[2]);
		if (den !== 0) return num / den;
	}
	
	// Fallback for regular numbers (strips units like "s", "sec", "mm", "$")
	const numOnly = cleaned.replace(/[^\d.-]/g, "");
	return numOnly !== "" ? parseFloat(numOnly) : NaN;
}
