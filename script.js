const API_KEY = 'YlboECOgAHSORQlYTJ9dlDvSmbnatEG7E6o8gtEC';
const BASE_URL = 'https://api.nasa.gov/planetary/apod';

let favorites = JSON.parse(localStorage.getItem('nasa_favs')) || [];
let currentPhoto = null;

// DOM Elements
const fetchBtn = document.getElementById('fetch-btn');
const dateInput = document.getElementById('date-input');
const favBtn = document.getElementById('fav-btn');
const favList = document.getElementById('fav-list');
const apodContainer = document.getElementById('apod-display'); // The div holding the image

// 1. NAVIGATION LOGIC
const showView = function(id) {
    ['search-section', 'loading-section', 'results-section'].forEach(function(sectionId) {
        document.getElementById(sectionId).classList.add('hidden');
    });
    document.getElementById(id).classList.remove('hidden');
};

// 2. FETCH DATA
const getSpacePhoto = function() {
    const date = dateInput.value;
    if (!date) return alert("Please select a date");

    showView('loading-section');

    fetch(`${BASE_URL}?api_key=${API_KEY}&date=${date}`)
        .then(function(res) { return res.json(); })
        .then(function(data) {
            currentPhoto = data;
            renderAPOD(data);
            showView('results-section');
        })
        .catch(function(err) {
            alert("Error connecting to NASA.");
            showView('search-section');
        });
};

// 3. RENDER APOD (Handles Image vs Video & HD View)
const renderAPOD = function(data) {
    const apodImage = document.getElementById('apod-image');
    const apodTitle = document.getElementById('apod-title');
    
    // Requirement: Handle Image vs Video
    if (data.media_type === 'image') {
        apodImage.src = data.url;
        apodImage.classList.remove('hidden');

        // Requirement: Clicking image shows HD version
        apodImage.addEventListener('click', function() {
            window.open(data.hdurl, '_blank');
        });

    } else {
        apodImage.classList.add('hidden');
    }

    apodTitle.textContent = data.title;
    document.getElementById('apod-date').textContent = data.date;
    document.getElementById('apod-explanation').textContent = data.explanation;
};

// 4. FAVORITES LOGIC 
const updateFavoritesUI = function() {
    favList.innerHTML = favorites.length === 0 ? '<p class="text-gray-500">No favorites yet.</p>' : '';
    
    favorites.forEach(function(item, index) {
        const card = document.createElement('div');
        card.className = "bg-[#111827] p-4 rounded-2xl border border-gray-800";
        
        card.innerHTML = `
            <img src="${item.url}" class="w-full h-32 object-cover rounded-xl mb-4" alt="${item.title}">
            <h3 class="font-bold text-sm truncate">${item.title}</h3>
            <button data-index="${index}" class="delete-btn text-red-500 text-xs mt-2 hover:underline">Delete</button>
        `;

        favList.appendChild(card);
    });

    localStorage.setItem('nasa_favs', JSON.stringify(favorites));
};

// 5. EVENT LISTENERS 
fetchBtn.addEventListener('click', getSpacePhoto);

favBtn.addEventListener('click', function() {
    if (favorites.some(function(f) { return f.date === currentPhoto.date; })) 
        return alert("Already saved!");

    favorites.push(currentPhoto);
    updateFavoritesUI();

    favBtn.textContent = "✅ Saved!";

    
});

// Event Delegation for Delete
favList.addEventListener('click', function(e) {
    if (e.target.classList.contains('delete-btn')) {
        const index = e.target.getAttribute('data-index');
        favorites.splice(index, 1);
        updateFavoritesUI();
    }
});

// Home Reset
document.getElementById('nav-home').addEventListener('click', function() {
    showView('search-section');
});

document.getElementById('nav-logo').addEventListener('click', function() {
    showView('search-section');
});

// Initial Load
updateFavoritesUI();