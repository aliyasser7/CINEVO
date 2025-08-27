const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const searchResults = document.getElementById('searchResults');

const OMDB_API_KEY = 'cf1581ab';
const OMDB_BASE_URL = 'https://www.omdbapi.com/';

searchInput.addEventListener('input', handleSearchInput);
searchBtn.addEventListener('click', performSearch);
searchInput.addEventListener('keypress', handleKeyPress);

function handleSearchInput(event) {
    const query = event.target.value.trim();
    if (query.length === 0) {
        searchResults.innerHTML = "";
    } else if (query.length >= 2) {
        searchBtn.style.opacity = '1';
    }
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        performSearch();
    }
}

async function performSearch() {
    const query = searchInput.value.trim();
    if (query.length === 0) return;
    showLoadingState();
    try {
        const results = await fetchMoviesFromOMDb(query);
        if (results && results.length > 0) {
            showOMDbResults(query, results);
        } else {
            showNoResults(query);
        }
    } catch (error) {
        console.error('Error fetching movies:', error);
        showErrorMessage();
    }
}

function showLoadingState() {
    searchResults.innerHTML = `
        <div class="loading">
            <div class="loading-spinner"></div>
            <p>Searching for movies...</p>
        </div>
    `;
}

async function fetchMoviesFromOMDb(query) {
    const searchUrl = `${OMDB_BASE_URL}?apikey=${OMDB_API_KEY}&s=${encodeURIComponent(query)}&type=movie`;
    const response = await fetch(searchUrl);
    const data = await response.json();
    if (data.Response === 'True' && data.Search) {
        return data.Search;
    } else {
        return [];
    }
}

function showOMDbResults(query, movies) {
    const resultsHTML = movies.map(movie => `
        <div class="movie-result" style="
            padding: 1rem;
            border-bottom: 1px solid #eee;
            display: flex;
            justify-content: space-between;
            align-items: center;
            cursor: pointer;
            transition: background-color 0.2s ease;
        " onmouseover="this.style.backgroundColor='#f8f9fa'" onmouseout="this.style.backgroundColor='transparent'" onclick="showMovieDetails('${movie.imdbID}')">
            <div style="flex: 1;">
                <h4 style="margin-bottom: 0.5rem; color: #333;">${movie.Title}</h4>
                <p style="color: #666; margin: 0;">${movie.Year} • ${movie.Type}</p>
                ${movie.Poster !== 'N/A' ? `<img src="${movie.Poster}" alt="${movie.Title}" style="width: 50px; height: 75px; object-fit: cover; border-radius: 8px; margin-top: 0.5rem;">` : ''}
            </div>
            <div style="
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 0.5rem 1rem;
                border-radius: 20px;
                font-weight: 600;
                font-size: 0.9rem;
                margin-left: 1rem;
            ">
                ${movie.Year}
            </div>
        </div>
    `).join('');
    
    searchResults.innerHTML = `
        <div>
            <h3 style="margin-bottom: 1.5rem; color: #333;">Search Results for "${query}"</h3>
            <p style="color: #666; margin-bottom: 1rem;">Found ${movies.length} movies</p>
            ${resultsHTML}
            <div style="
                text-align: center;
                margin-top: 2rem;
                padding: 1rem;
                background: #f8f9fa;
                border-radius: 10px;
                color: #666;
            ">
                <p>🎬 Powered by OMDb API</p>
            </div>
        </div>
    `;
}

function showNoResults(query) {
    searchResults.innerHTML = `
        <div class="no-results">
            <div style="text-align: center; padding: 2rem;">
                <div style="font-size: 3rem; margin-bottom: 1rem;">🔍</div>
                <h3 style="color: #333; margin-bottom: 0.5rem;">No movies found</h3>
                <p style="color: #666;">No movies found for "${query}". Try a different search term.</p>
            </div>
        </div>
    `;
}

function showErrorMessage() {
    searchResults.innerHTML = `
        <div class="error-message">
            <div class="error-icon">⚠️</div>
            <h3>Something went wrong</h3>
            <p>Unable to fetch movie results. Please check your internet connection and try again.</p>
            <p style="font-size: 0.9rem; margin-top: 1rem; color: #999;">
                Note: Make sure you have a valid OMDb API key configured.
            </p>
        </div>
    `;
}

async function fetchMovieDetails(imdbID) {
    const detailUrl = `${OMDB_BASE_URL}?apikey=${OMDB_API_KEY}&i=${imdbID}&plot=full`;
    const response = await fetch(detailUrl);
    const data = await response.json();
    if (data.Response === 'True') {
        return data;
    } else {
        throw new Error('Failed to fetch movie details');
    }
}

async function showMovieDetails(imdbID) {
    try {
        showMovieDetailsModal('', true);
        const movie = await fetchMovieDetails(imdbID);
        showMovieDetailsModal(movie, false);
    } catch (error) {
        console.error('Error fetching movie details:', error);
        showMovieDetailsModal(null, false, true);
    }
}

function showMovieDetailsModal(movie, isLoading = false, isError = false) {
    let modalHTML = '';
    if (isLoading) {
        modalHTML = `
            <div class="modal-content">
                <div class="loading">
                    <div class="loading-spinner"></div>
                    <p>Loading movie details...</p>
                </div>
            </div>
        `;
    } else if (isError) {
        modalHTML = `
            <div class="modal-content">
                <div class="error-message">
                    <div class="error-icon">⚠️</div>
                    <h3>Error Loading Details</h3>
                    <p>Unable to load movie details. Please try again.</p>
                </div>
            </div>
        `;
    } else {
        const ratings = movie.Ratings ? movie.Ratings.map(rating => 
            `<div class="rating-item">
                <span class="rating-source">${rating.Source}</span>
                <span class="rating-value">${rating.Value}</span>
            </div>`
        ).join('') : '<p>No ratings available</p>';
        
        modalHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>${movie.Title}</h2>
                    <button class="close-btn" onclick="closeMovieDetailsModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="movie-details-grid">
                        <div class="movie-poster">
                            ${movie.Poster !== 'N/A' ? 
                                `<img src="${movie.Poster}" alt="${movie.Title}" style="width: 100%; max-width: 300px; border-radius: 12px; box-shadow: 0 8px 32px rgba(0,0,0,0.1);">` : 
                                '<div class="no-poster">No Poster Available</div>'
                            }
                        </div>
                        <div class="movie-info">
                            <div class="info-section">
                                <h3>Basic Information</h3>
                                <p><strong>Year:</strong> ${movie.Year}</p>
                                <p><strong>Rated:</strong> ${movie.Rated}</p>
                                <p><strong>Runtime:</strong> ${movie.Runtime}</p>
                                <p><strong>Genre:</strong> ${movie.Genre}</p>
                                <p><strong>Director:</strong> ${movie.Director}</p>
                                <p><strong>Cast:</strong> ${movie.Actors}</p>
                            </div>
                            <div class="info-section">
                                <h3>Plot</h3>
                                <p>${movie.Plot}</p>
                            </div>
                            <div class="info-section">
                                <h3>Ratings</h3>
                                <div class="ratings-container">
                                    ${ratings}
                                </div>
                            </div>
                            <div class="info-section">
                                <h3>Additional Details</h3>
                                <p><strong>Language:</strong> ${movie.Language}</p>
                                <p><strong>Country:</strong> ${movie.Country}</p>
                                <p><strong>Awards:</strong> ${movie.Awards !== 'N/A' ? movie.Awards : 'None listed'}</p>
                                <p><strong>Box Office:</strong> ${movie.BoxOffice !== 'N/A' ? movie.BoxOffice : 'Not available'}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    let modal = document.getElementById('movieDetailsModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'movieDetailsModal';
        modal.className = 'modal';
        modal.onclick = function(e) {
            if (e.target === modal) {
                closeMovieDetailsModal();
            }
        };
        document.body.appendChild(modal);
    }
    
    modal.innerHTML = modalHTML;
    modal.style.display = 'flex';
}

function closeMovieDetailsModal() {
    const modal = document.getElementById('movieDetailsModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

window.addEventListener('load', () => {
    searchInput.focus();
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closeMovieDetailsModal();
    }
});

searchInput.addEventListener('focus', () => {
    searchInput.style.transform = 'scale(1.02)';
});

searchInput.addEventListener('blur', () => {
    searchInput.style.transform = 'scale(1)';
});

searchBtn.addEventListener('mouseenter', () => {
    searchBtn.style.transform = 'translateY(-50%) scale(1.05)';
});

searchBtn.addEventListener('mouseleave', () => {
    searchBtn.style.transform = 'translateY(-50%) scale(1)';
});
