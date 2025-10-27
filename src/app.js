// Import module yang dibutuhkan
const path = require('path')
const express = require('express')
const hbs = require('hbs')
const geocode = require('./utils/geocode')
const forecast = require('./utils/prediksiCuaca')
const request = require('postman-request')

// Inisialisasi express
const app = express()

// Mendefinisikan jalur/path untuk konfigurasi Express
const direktoriPublic = path.join(__dirname, '../public')
const direktoriViews = path.join(__dirname, '../templates/views')
const direktoriPartials = path.join(__dirname, '../templates/partials')

// Setup handlebars engine dan lokasi folder views
app.set('view engine', 'hbs')
app.set('views', direktoriViews)
hbs.registerPartials(direktoriPartials)

// Helper untuk handlebars
hbs.registerHelper('eq', function (a, b) {
  return a === b;
});

// Setup direktori statis
app.use(express.static(direktoriPublic))

// Halaman utama
app.get('', (req, res) => {
    res.render('index', {
        judul: 'Aplikasi Cek Cuaca',
        nama: 'Bunga Aprillia'
    })
})

// Halaman tentang
app.get('/tentang', (req, res) => {
    res.render('tentang', {
        judul: 'Tentang Saya',
        nama: 'Bunga Aprillia'
    })
})

// Halaman bantuan
app.get('/bantuan', (req, res) => {
    res.render('bantuan', {
        judul: 'Bantuan',
        nama: 'Bunga Aprillia'
    })
})

app.get('/berita', (req, res) => {
  const apiKey = 'f2415cea71176bcb412afa295922b027';
  const keyword = req.query.keyword || 'terkini';
  const category = req.query.category || '';
  
  // URL MediaStack TANPA countries=id
  let url = `http://api.mediastack.com/v1/news?access_key=${apiKey}&limit=10`;
  
  // Tambahkan keyword jika ada
  if (keyword && keyword !== 'terkini') {
    url += `&keywords=${keyword}`;
  }
  
  // Tambahkan kategori jika dipilih
  if (category) {
    url += `&categories=${category}`;
  }

  console.log('🔍 Memanggil API MediaStack:', url);

  request({ url, json: true }, (error, response, body) => {
    if (error) {
      console.log('❌ Error koneksi:', error);
      return renderWithDummyData(res, keyword, category);
    }

    if (body.error) {
      console.log('❌ Error API:', body.error);
      return renderWithDummyData(res, keyword, category);
    }

    const data = body.data;
    console.log('📊 Response dari API:', data ? data.length : 0, 'artikel');
    
    if (!data || data.length === 0) {
      console.log('⚠️  Data kosong dari API, menggunakan data dummy');
      return renderWithDummyData(res, keyword, category);
    }

    // Format data dari API MediaStack
    const articles = data.map(article => {
      let formattedDate = '-';
      if (article.published_at) {
        try {
          const date = new Date(article.published_at);
          formattedDate = date.toLocaleString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });
        } catch (e) {
          console.log('Error formatting date:', article.published_at);
          formattedDate = article.published_at;
        }
      }

      return {
        title: article.title || 'Judul tidak tersedia',
        description: article.description || 'Deskripsi tidak tersedia',
        url: article.url || '#',
        image: article.image || '/img/noimage.png',
        source: article.source || 'Sumber tidak diketahui',
        published: formattedDate
      };
    });

    console.log('✅ Berhasil memuat', articles.length, 'berita dari API');

    res.render('berita', {
      judul: 'Berita',
      nama: 'Bunga Aprillia',
      keyword: keyword,
      category: category,
      articles: articles
    });
  });
});

// Fungsi untuk data dummy fallback
function renderWithDummyData(res, keyword, category) {
  const articles = [
    {
      title: "Berita Terkini - " + new Date().toLocaleDateString('id-ID'),
      description: "Ini adalah berita contoh. API MediaStack mungkin sedang tidak tersedia.",
      url: "#",
      source: "Sistem",
      published: new Date().toLocaleString('id-ID')
    },
    {
      title: "Tips Menggunakan Aplikasi Berita",
      description: "Gunakan form pencarian di atas untuk mencari berita berdasarkan kata kunci tertentu.",
      url: "#",
      source: "Panduan", 
      published: new Date().toLocaleString('id-ID')
    }
  ];

  res.render('berita', {
    judul: 'Berita',
    nama: 'Bunga Aprillia',
    keyword: keyword,
    category: category,
    articles: articles
  });
}

// API untuk info cuaca
app.get('/infocuaca', (req, res) => {
    if (!req.query.address) {
        return res.send({
            error: 'Kamu harus memasukan lokasi yang ingin dicari'
        })
    }

    geocode(req.query.address, (error, { latitude, longitude, location } = {}) => {
        if (error) {
            return res.send({ error })
        }

        forecast(latitude, longitude, (error, dataPrediksi) => {
            if (error) {
                return res.send({ error })
            }

            res.send({
                prediksiCuaca: dataPrediksi,
                lokasi: location,
                address: req.query.address
            })
        })
    })
})

// Handle 404 pages
app.get('/bantuan/*', (req, res) => {
    res.render('404', {
        judul: '404',
        nama: 'Bunga Aprillia',
        pesanKesalahan: 'Artikel yang dicari tidak ditemukan.'
    })
})

app.get('*', (req, res) => {
    res.render('404', {
        judul: '404',
        nama: 'Bunga Aprillia',
        pesanKesalahan: 'Halaman tidak ditemukan.'
    })
})

// Jalankan server
app.listen(5000, () => {
    console.log('Server berjalan pada port 5000.')
})