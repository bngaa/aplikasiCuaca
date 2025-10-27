console.log('Memuat berita dari API...');

fetch('/api/berita')
  .then(response => response.json())
  .then(data => {
    const newsList = document.getElementById('news-list');
    newsList.innerHTML = '';

    if (data.error) {
      newsList.innerHTML = `<p>${data.error}</p>`;
      return;
    }

    data.forEach(article => {
      const item = document.createElement('div');
      item.classList.add('news-item');
      item.innerHTML = `
        <h2>${article.title}</h2>
        <p>${article.description || 'Tidak ada deskripsi.'}</p>
        <a href="${article.url}" target="_blank">Baca Selengkapnya →</a>
        <hr>
      `;
      newsList.appendChild(item);
    });
  })
  .catch(err => {
    document.getElementById('news-list').innerHTML = `<p>Gagal memuat berita 😢</p>`;
    console.error(err);
  });
