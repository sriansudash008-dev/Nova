const destinations = [
    { name: "Konark Sun Temple", desc: "13th-century chariot wonder." },
    { name: "Jagannath Puri", desc: "Spiritual heart of Odisha." },
    { name: "Chilika Lake", desc: "Asia's largest lagoon." },
    { name: "Dhauli Stupa", desc: "Peace pagoda, Buddhist site." },
    { name: "Lingaraj Temple", desc: "Ancient temple architecture." },
    { name: "Similipal Park", desc: "Tiger reserve & wildlife." },
    { name: "Daringbadi", desc: "The Kashmir of Odisha." },
    { name: "Hirakud Dam", desc: "World's longest earthen dam." },
    { name: "Gopalpur Beach", desc: "Serene coastal beauty." },
    { name: "Raghurajpur", desc: "Traditional craft village." },
    { name: "Deomali Hills", desc: "Highest peak in Odisha." }
];

const packages = [
    { name: "Heritage Vacation", duration: "5 Days / 4 Nights", price: "₹24,999", details: "Visit Konark, Puri & Bhubaneswar. Includes Buffet Breakfast, Lunch & Dinner." },
    { name: "Couple's Getaway", duration: "4 Days / 3 Nights", price: "₹32,500", details: "Romantic stay at Gopalpur. Includes Candlelit Dinner, Breakfast & Private Boat." },
    { name: "Family Adventure", duration: "6 Days / 5 Nights", price: "₹45,000", details: "Similipal Safari, Tribal village visit. Includes all meals & SUV transport." },
    { name: "Wildlife Expedition", duration: "4 Days / 3 Nights", price: "₹28,000", details: "Bhitarkanika Mangroves & Crocodile spotting. Includes forest stay." },
    { name: "Hill Station Retreat", duration: "3 Days / 2 Nights", price: "₹19,000", details: "Daringbadi pine forests & waterfalls. Includes local transport." }
];

// Load Destinations
const destGrid = document.getElementById('dest-grid');
destinations.forEach((d, i) => {
    const cls = i < 3 ? '' : 'hidden';
    destGrid.innerHTML += `<div class="card dest-item ${cls}"><h3>${d.name}</h3><p>${d.desc}</p></div>`;
});

// Load Packages
const pkgGrid = document.getElementById('package-grid');
packages.forEach((p, i) => {
    const cls = i < 3 ? '' : 'hidden';
    pkgGrid.innerHTML += `
        <div class="card pkg-item ${cls}">
            <h3>${p.name}</h3>
            <p><strong>Duration:</strong> ${p.duration}</p>
            <p><strong>Cost:</strong> ${p.price}</p>
            <button class="btn-secondary" style="color:var(--ocean); border: 1px solid var(--ocean); margin-left:0; width:100%" 
            onclick="showModal('${p.name.replace(/'/g, "\\'")}', '${p.details.replace(/'/g, "\\'")}')">About Package</button>
            <button class="btn-primary" style="width:100%; margin-top:10px" onclick="alert('Enquiry for ${p.name.replace(/'/g, "\\'")} sent!')">Book Now</button>
        </div>`;
});

// Toggle Logic
const toggle = (btnId, className, btnLabel) => {
    const btn = document.getElementById(btnId);
    const items = document.querySelectorAll(`.${className}`);
    const isShowing = btn.innerText.includes('Less');
    
    items.forEach((el, index) => {
        if (index >= 3) {
            isShowing ? el.classList.add('hidden') : el.classList.remove('hidden');
        }
    });
    btn.innerText = isShowing ? `View More ${btnLabel}` : `Show Less ${btnLabel}`;
};

document.getElementById('toggleDest').onclick = () => toggle('toggleDest', 'dest-item', 'Destinations');
document.getElementById('togglePkg').onclick = () => toggle('togglePkg', 'pkg-item', 'Packages');

// Modal Logic
const modal = document.getElementById('pkgModal');
function showModal(title, details) {
    document.getElementById('modalTitle').innerText = title;
    document.getElementById('modalBody').innerHTML = `<p>${details}</p>`;
    modal.style.display = 'block';
}

// Close Modal when clicking the X
document.querySelector('.close').onclick = () => modal.style.display = 'none';

// Close Modal when clicking outside the box
window.onclick = (event) => { if (event.target == modal) modal.style.display = 'none'; }

document.getElementById('enquiryForm').addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Thank you! Your enquiry has been received.');
});