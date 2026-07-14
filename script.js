document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('searchBtn').addEventListener('click', handleSearchClick);
});

const OMDB_API_URL = 'https://www.omdbapi.com/';
const OMDB_API_KEY = 'bb4bce83';

async function searchOmdbByTitle(title) {
    const results = [];
    let page = 1;
    let totalPages = 1;

    while (results.length < 10 && page <= totalPages) {
        const params = new URLSearchParams({ apikey: OMDB_API_KEY, s: title, page: String(page) });
        const response = await fetch(`${OMDB_API_URL}?${params}`);
        const data = await response.json();
        if (data.Response === 'False') {
            if (page === 1) throw new Error(data.Error || 'Не знайдено');
            break;
        }
        if (data.Search) {
            results.push(...data.Search);
        }
        totalPages = Math.ceil(Number(data.totalResults || 0) / 10) || 1;
        page += 1;
    }

    return results.slice(0, 10);
}

async function fetchMovieDetails(imdbId) {
    const params = new URLSearchParams({ apikey: OMDB_API_KEY, i: imdbId, plot: 'full' });
    const response = await fetch(`${OMDB_API_URL}?${params}`);
    const data = await response.json();
    if (data.Response === 'False') throw new Error(data.Error || 'Не знайдено деталі');
    return data;
}

async function handleSearchClick() {
    const title = document.getElementById('mainSearch').value.trim();
    const season = document.getElementById('seasonInput').value;
    const episode = document.getElementById('episodeInput').value;
    const resultGrid = document.getElementById('searchResult');
    const poster = document.getElementById('moviePoster');
    const titleSection = document.getElementById('titleSection');
    const plotSection = document.getElementById('plotSection');
    const actorsSection = document.getElementById('actorsSection');
    const resultsSection = document.getElementById('resultsSection');

    clearResult();

    if (!title) {
        titleSection.textContent = 'Введіть назву фільму.';
        resultGrid.classList.remove('hidden');
        return;
    }

    titleSection.textContent = 'Завантаження...';
    resultGrid.classList.remove('hidden');
    resultsSection.textContent = 'Пошук схожих фільмів...';

    try {
        const movies = await searchOmdbByTitle(title);
        if (movies.length === 0) {
            throw new Error('Не знайдено схожих.');
        }

        const first = await fetchMovieDetails(movies[0].imdbID);
        poster.src = first.Poster !== 'N/A' ? first.Poster : '';
        poster.alt = first.Title || title;
        titleSection.textContent = `${first.Title || title}${first.Year ? ` (${first.Year})` : ''}`;
        plotSection.textContent = first.Plot && first.Plot !== 'N/A' ? first.Plot : 'Сюжет немає.';
        actorsSection.textContent = first.Actors && first.Actors !== 'N/A' ? first.Actors : 'Актори немає.';

        resultsSection.innerHTML = '<strong>Схожі фільми:</strong>';
        const list = document.createElement('ol');
        list.style.paddingLeft = '20px';
        movies.forEach(movie => {
            const item = document.createElement('li');
            item.textContent = `${movie.Title} (${movie.Year || 'n/a'})`;
            list.appendChild(item);
        });
        resultsSection.appendChild(list);
    } catch (error) {
        clearResult();
        titleSection.textContent = `Помилкка: ${error.message}`;
        resultGrid.classList.remove('hidden');
    }
}

function sanitizeNumber(value) {
    const number = Number(value);
    if (!Number.isInteger(number) || number < 1) return undefined;
    if (number > 100) return 100;
    return number;
}

function clearResult() {
    const resultGrid = document.getElementById('searchResult');
    resultGrid.classList.add('hidden');
    document.getElementById('moviePoster').src = '';
    document.getElementById('moviePoster').alt = 'Постер фільму';
    document.getElementById('titleSection').textContent = '';
    document.getElementById('plotSection').textContent = '';
    document.getElementById('actorsSection').textContent = '';
    document.getElementById('resultsSection').textContent = '';
}

