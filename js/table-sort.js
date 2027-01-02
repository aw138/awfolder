// 🎯 LOGICAL SPLIT 2: CHRONOLOGICAL COLUMN SORTING & ZEBRA-STRIPING UTILITIES
window.recalculateZebraStriping = function() { 
    const activeRows = window.getRuntimeRows(); 
    let visibleIndex = 0; 
    activeRows.forEach(row => { 
        if (row.style.display !== "none") row.classList.toggle("visible-even-row", (visibleIndex++) % 2 === 1); 
        else row.classList.remove("visible-even-row"); 
    }); 
};

function executeSort(columnIndex, ascending) {
	const tbody = document.getElementById("tableBody");
	const activeRows = window.getRuntimeRows();
	const layoutSchema = window.activeColumnsWidthsSchema || [];
	if (!tbody) return;

	// 🎯 THE REALIGNMENT HOOK: Your JSON array includes an entry for "checkbox" at index 0.
	// To map perfectly to your data columns, columnIndex must match index directly without subtracting 1.
	const schemaConfig = layoutSchema[columnIndex] || {};
	const assignedDataType = schemaConfig.dataType ? schemaConfig.dataType.toLowerCase() : "string";

	// ATTACHED MODULE ENGINE COLLATORS (Lexicographical Dictionary Sort) [INDEX: 0.1.112]
    const enCollator = new Intl.Collator('en-US', { sensitivity: 'base' });
    const zhStrokeCollator = new Intl.Collator('zh-CN-u-co-stroke', { sensitivity: 'base' });

    // Check first character to determine type [INDEX: 0.1.112]
    function isChinese(str) {
        if (!str) return false;
        return /[\u4e00-\u9fff]/.test(str.charAt(0));
    }

// CORRECTED: Pure Text ASCII-First + Chinese Stroke Suffix Engine 🎯
function compareValues(a, b) {
    if (a === "" && b !== "") return 1;
    if (a !== "" && b === "") return -1;
    if (a === "" && b === "") return 0;

    const lenA = a.length;
    const lenB = b.length;
    const maxLen = Math.max(lenA, lenB);

    // Helper to evaluate script priority tier per character
    function getCharTier(ch) {
        if (!ch) return 0; // Empty string buffer fallback
        const code = ch.charCodeAt(0);
        // ASCII range covering numbers, English letters, spaces, and punctuation codes
        if (code >= 0 && code <= 127) return 1; 
        // Chinese characters range
        if (code >= 0x4E00 && code <= 0x9FFF) return 2;
        return 3; // Alternate international symbols
    }

    // 1. Loop character-by-character from left to right to respect exact ASCII sequence alignment
    for (let i = 0; i < maxLen; i++) {
        const charA = a[i] || "";
        const charB = b[i] || "";

        // If one string ends early, the shorter string comes first
        if (charA === "" && charB !== "") return -1;
        if (charA !== "" && charB === "") return 1;

        const tierA = getCharTier(charA);
        const tierB = getCharTier(charB);

        // If characters belong to different categories (e.g. ASCII vs Chinese)
        if (tierA !== tierB) {
            return tierA - tierB; // Tier 1 (ASCII) always comes before Tier 2 (Chinese)
        }

        // If both characters are in the ASCII block, sort strictly by their literal code values
        if (tierA === 1) {
            const codeA = charA.charCodeAt(0);
            const codeB = charB.charCodeAt(0);
            if (codeA !== codeB) {
                return codeA - codeB; // Strict text ASCII order (space ' ' is 32, which is less than any letter/number)
            }
        }

        // If we hit Chinese characters at this index, both strings share an identical ASCII prefix
        // We isolate the remaining Chinese suffixes and sort the rest of the string by strokes
        if (tierA === 2) {
            const suffixA = a.substring(i);
            const suffixB = b.substring(i);
            const zhStrokeCollator = new Intl.Collator('zh-CN-u-co-stroke', { sensitivity: 'base' });
            return zhStrokeCollator.compare(suffixA, suffixB);
        }
    }

    return 0; // Strings are perfectly identical
}

    // Determine sorting direction multiplier strictly based on the active tab state [INDEX: 0.1.113]
    // 1 for Ascending, -1 for Descending [INDEX: 0.1.113]
    const direction = ascending ? 1 : -1;

    activeRows.sort((rowA, rowB) => {
        const valA = rowA.getElementsByTagName("td")[columnIndex].textContent.trim();
        const valB = rowB.getElementsByTagName("td")[columnIndex].textContent.trim();

        // SPECIAL CASE OVERRIDE: Explicit Date Timeline Sorting 📅
        if (assignedDataType === "date" || columnIndex === 1) {
            const matchA = valA.match(/(\d{4})\/(\d{1,2})\/(\d{1,2})/);
            const matchB = valB.match(/(\d{4})\/(\d{1,2})\/(\d{1,2})/);
            if (matchA && matchB) {
                const timeA = new Date(parseInt(matchA[1], 10), parseInt(matchA[2], 10) - 1, parseInt(matchA[3], 10)).getTime();
                const timeB = new Date(parseInt(matchB[1], 10), parseInt(matchB[2], 10) - 1, parseInt(matchB[3], 10)).getTime();
                return ascending ? timeA - timeB : timeB - timeA;
            }
        }

		// SPECIAL CASE OVERRIDE: Explicit Pure Numeric & Fraction Sorting 🔢
		if (assignedDataType === "number") {
			const parsedA = parseNumericOrFraction(valA);
			const parsedB = parseNumericOrFraction(valB);
			const cleanNumA = isNaN(parsedA) ? 0 : parsedA;
			const cleanNumB = isNaN(parsedB) ? 0 : parsedB;
			return ascending ? cleanNumA - cleanNumB : cleanNumB - cleanNumA;
		}

        // 🎯 THE DIRECT FIX: Apply core evaluation multiplied by directional vector [INDEX: 0.1.113]
        return compareValues(valA, valB) * direction;
    });

    // Re-insert rows into the live table DOM container layout tree fragment [INDEX: 0.1.113]
    const fragment = document.createDocumentFragment();
    activeRows.forEach(row => fragment.appendChild(row));
    tbody.appendChild(fragment);
    window.recalculateZebraStriping();
}

// 🎯 REPLACE YOUR ENTIRE window.bindSortingTriggers BLOCK VERBATIM WITH:
window.bindSortingTriggers = function() {
    // Look up headers directly from the active DOM tree layout
    const sortableHeaders = document.querySelectorAll("#dataTable th.sortable");
    
    sortableHeaders.forEach((th) => {
        th.onclick = null; // Flush old handlers to prevent memory leaks
        
        th.onclick = function(e) {
            // Intercept clicks on nested Stat buttons so they don't trigger column sorting
            if (e.target.classList.contains("header-column-stat-trigger-btn")) return;
            
            // 🎯 FIXED TRACKING CALCULATOR: Find index within ALL table header columns
            const totalHeadersArray = Array.from(document.querySelectorAll("#dataTable th"));
            const absoluteColumnIndex = totalHeadersArray.indexOf(th);
            
            if (absoluteColumnIndex === -1) return;

            let isAscending = true;
            const caretSpan = th.querySelector(".sort-icon-trigger");
            
            if (caretSpan && caretSpan.classList.contains("asc")) {
                isAscending = false;
            }
            
            // Execute the sorting process using the accurate global column index
            if (typeof window.executeSort === "function") {
                window.executeSort(absoluteColumnIndex, isAscending);
            }
            
            // Synchronize the look of the sorting carets (arrows) across columns
            document.querySelectorAll(".sort-icon-trigger").forEach(c => c.classList.remove("asc", "desc"));
            if (caretSpan) {
                caretSpan.classList.add(isAscending ? "asc" : "desc");
            }
        };
    });
};

// FIXED MASTER RESET ENGINE: Clears active chips while keeping your AND/OR states locked! 🎯 [INDEX: 0.1.143]
// FIXED MASTER RESET ENGINE: Clears active chips while keeping your AND/OR states locked!
document.getElementById("clearAllFiltersBtn")?.addEventListener("click", () => {
    // 1. Reset standard UI checkbox toggles and strip out active button background highlights 🎯
    const showCheckedOnlyToggle = document.getElementById("showCheckedOnlyToggle");
    if (showCheckedOnlyToggle) {
        showCheckedOnlyToggle.checked = false;

        // Traverses up to the button container to strip off the active blue color highlight immediately
        const outerToggleBoxElement = showCheckedOnlyToggle.closest(".manual-check-filter-box");
        if (outerToggleBoxElement) {
            outerToggleBoxElement.classList.remove("active-toggle-state");
        }
    }

    // 1b. Reset Favorites ("★ only") filter state and strip its active highlight
    if (window.showFavouritesOnlyActive) {
        window.showFavouritesOnlyActive = false;
        document.querySelectorAll(".fav-toggle-action-trigger").forEach(btn => {
            btn.classList.remove("fav-filter-active-state");
        });
    }

    // 🚀 NEW THE FIX: Explicitly flush out and reset text search components
    const searchInput = document.getElementById("tableSearch");
    const clearSearchBtn = document.getElementById("clearSearchBtn");
    if (searchInput) searchInput.value = "";
    if (clearSearchBtn) {
        clearSearchBtn.style.display = "none";
        clearSearchBtn.innerHTML = "&times;";
        clearSearchBtn.dataset.stateMode = "clear-trigger";
    }
    window.lastExecutedSearchQuery = ""; // Unlock search state 🔓

	window.manualSelections = {};
	window.upgradedNormalFilters = new Set();
	window.userExplicitlyClearedDefaults = new Set();

    // 3. Clear all dynamic cross-filter Slicer Sets completely
    if (window.selectedFilters) {
        Object.keys(window.selectedFilters).forEach(attrKey => {
            window.selectedFilters[attrKey] = new Set();
        });
    }

    // 4. Clean up pending raw table row visibility constraints
    window.getRuntimeRows().forEach(row => {
        row.style.display = "";
        row.classList.remove("is-unchecked-pending");
        row.classList.remove("is-unfav-pending");
    });

    // 5. Force the Cross-Filter Render Pipeline to re-evaluate and rebuild visual chips
    window.applyCombinedFilter();

    // 6. Instantly repaint and synchronize visual active class selections on all slicer deck elements
    if (typeof window.updateAllSlicerButtonsUI === "function") {
        window.updateAllSlicerButtonsUI(window.getRuntimeRows());
    }
});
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
