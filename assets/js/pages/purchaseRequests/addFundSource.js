const fundSourceTemplate = document.getElementById('fundSourceTemplate')?.content;
const fundSourceLists = document.getElementById('fundSourceLists');
const addFundSourceButton = document.getElementById('addFundSourceButton');

// Swap the trailing _N on an id / for / name. "fundsChargeToModal" has no
// trailing _N, so anything not index-suffixed is left alone.
const withIndex = (str, i) => str.replace(/_\d+$/, `_${i}`);

function reindex(entry, i) {
    entry.querySelectorAll('[id]').forEach(el => el.id = withIndex(el.id, i));
    entry.querySelectorAll('label[for]').forEach(l => l.htmlFor = withIndex(l.htmlFor, i));
    entry.querySelectorAll('[name]').forEach(el => el.name = withIndex(el.name, i));
    entry.querySelector(':scope > .row').dataset.id = i;   // data-id + id="charging_N"
}

// Run after every add/remove so indexes stay 0,1,2... with no gaps
function renumber() {
    fundSourceLists.querySelectorAll('.fundSource-entry')
        .forEach((entry, i) => reindex(entry, i));
}

function createFundSourceEntry(data = {}) {
    const clone = document.importNode(fundSourceTemplate, true);
    const entry = clone.querySelector('.fundSource-entry');

    fundSourceLists.appendChild(entry);
    renumber();                                   // assign real index first

    // Grab element references once. Listeners hold the elements themselves,
    // so later renumbering never breaks them.
    const currentBtn      = entry.querySelector('[id^="current_"]');
    const continuingBtn   = entry.querySelector('[id^="continuing_"]');
    const trustFundsBtn   = entry.querySelector('[id^="trustfunds_"]');
    const chargedFunds    = entry.querySelector('[id^="chargedFunds_"]');
    const chargedAmount   = entry.querySelector('[id^="chargedAmount_"]');
    const removeBtn       = entry.querySelector('.form-group-minus button');
    const fundsGroup      = chargedFunds.closest('.form-group-default');
    const amountGroup     = chargedAmount.closest('.form-group-default');

    const toggleFundSource = () => {
        const isTrust = trustFundsBtn.checked;
        chargedFunds.readOnly  = !isTrust;
        chargedAmount.readOnly = !isTrust;        // original never re-locked this
        fundsGroup.classList.toggle('readonly', !isTrust);
        amountGroup.classList.toggle('readonly', !isTrust);
        chargedFunds.placeholder = isTrust ? 'Enter Trust Fund Allocation' : '';
    };

    [currentBtn, continuingBtn, trustFundsBtn]
        .forEach(btn => btn.addEventListener('change', toggleFundSource));

    removeBtn.addEventListener('click', (e) => {
        e.preventDefault();                       // <button> would submit the form
        entry.remove();
        if (!fundSourceLists.children.length) createFundSourceEntry();
        else renumber();
    });

    // Prefill: keys are the base names, e.g. {funds_source, chargedFunds, chargedAmount}
    if (data.funds_source) {
        entry.querySelectorAll('[name^="funds_source_"]')
             .forEach(r => r.checked = (r.value === data.funds_source));
    }
    if (data.chargedFunds  != null) chargedFunds.value  = data.chargedFunds;
    if (data.chargedAmount != null) chargedAmount.value = data.chargedAmount;

    toggleFundSource();
    return entry;
}

if (fundSourceLists.children.length === 0) createFundSourceEntry();
addFundSourceButton?.addEventListener('click', () => createFundSourceEntry());

window.prefillResponsible = (arr) => {
    if (!Array.isArray(arr) || !arr.length) return;
    fundSourceLists.innerHTML = '';
    arr.forEach(p => createFundSourceEntry(p));
};

// ── Shared modal: remember WHICH entry opened it ─────────────────────────
const fundsModal = document.getElementById('fundsChargeToModal');
let activeEntry = null;

fundsModal?.addEventListener('show.bs.modal', (e) => {
    // relatedTarget is the radio that triggered the modal
    activeEntry = e.relatedTarget?.closest('.fundSource-entry') ?? null;
});

// Call this from your modal's "select" handler
window.applyAllocation = (label, amount) => {
    if (!activeEntry) return;
    activeEntry.querySelector('[id^="chargedFunds_"]').value  = label;
    activeEntry.querySelector('[id^="chargedAmount_"]').value = amount;
};