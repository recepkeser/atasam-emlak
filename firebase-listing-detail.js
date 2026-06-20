import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDiHbDRcmrbfZbKigGnt5mNheaFOdbiyv0",
  authDomain: "atasam-emlak-a489f.firebaseapp.com",
  projectId: "atasam-emlak-a489f",
  measurementId: "G-F0TFKGBSRF"
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const db = getFirestore(app);

// URL'den ID'yi al
const urlParams = new URLSearchParams(window.location.search);
const ilanId = urlParams.get('id');

function formatFiyat(fiyat) {
    return Number(fiyat).toLocaleString('tr-TR') + ' ₺';
}

function formatDate(timestamp) {
    if(!timestamp) return 'Tarih Yok';
    const date = timestamp.toDate();
    return date.toLocaleDateString('tr-TR');
}

async function loadDetail() {
    const container = document.getElementById('detailContainer');
    
    if (!ilanId) {
        container.innerHTML = '<p style="text-align:center; color:#ff4d4d; margin-top:5rem;">Geçersiz bağlantı. İlan ID bulunamadı.</p>';
        return;
    }

    try {
        const docRef = doc(db, 'ilanlar', ilanId);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
            container.innerHTML = '<p style="text-align:center; color:#ff4d4d; margin-top:5rem;">Bu ilan silinmiş veya yayından kaldırılmış olabilir.</p>';
            return;
        }

        const data = docSnap.data();
        
        // Fotoğraf Galerisi (Slider) Hazırlığı
        let fotolarHtml = '';
        
        if (data.fotograflar && data.fotograflar.length > 0) {
            let imagesHtml = '';
            let indicatorsHtml = '';
            
            data.fotograflar.forEach((foto, idx) => {
                const activeClass = idx === 0 ? 'active' : '';
                imagesHtml += `<img src="${foto}" class="slider-image ${activeClass}" id="slide-${idx}" alt="İlan Fotoğrafı ${idx+1}">`;
                indicatorsHtml += `<div class="indicator-num ${activeClass}" onclick="goToSlide(${idx})">${idx + 1}</div>`;
            });

            fotolarHtml = `
                <div class="slider-wrapper">
                    ${imagesHtml}
                    ${data.fotograflar.length > 1 ? `
                        <div class="slide-counter"><span id="currentSlideNum">1</span> / ${data.fotograflar.length}</div>
                        <button class="slider-btn slider-prev" onclick="changeSlide(-1)"><i class='bx bx-chevron-left'></i></button>
                        <button class="slider-btn slider-next" onclick="changeSlide(1)"><i class='bx bx-chevron-right'></i></button>
                        <div class="slider-indicators">
                            ${indicatorsHtml}
                        </div>
                    ` : ''}
                </div>
            `;
            
            // Slider JS Fonksiyonları
            window.currentSlide = 0;
            window.totalSlides = data.fotograflar.length;
            
            window.changeSlide = function(direction) {
                let newSlide = window.currentSlide + direction;
                if (newSlide >= window.totalSlides) newSlide = 0;
                if (newSlide < 0) newSlide = window.totalSlides - 1;
                window.goToSlide(newSlide);
            };

            window.goToSlide = function(index) {
                // Resimleri güncelle
                document.querySelectorAll('.slider-image').forEach((img, i) => {
                    if (i === index) img.classList.add('active');
                    else img.classList.remove('active');
                });
                
                // Numaralı butonları (indicators) güncelle
                document.querySelectorAll('.indicator-num').forEach((ind, i) => {
                    if (i === index) ind.classList.add('active');
                    else ind.classList.remove('active');
                });
                
                // Sayacı güncelle
                const counter = document.getElementById('currentSlideNum');
                if (counter) counter.innerText = index + 1;
                
                window.currentSlide = index;
            };

        } else {
            // Örnek fotoğraf
            fotolarHtml = `<img src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" style="width:100%; height:100%; object-fit:cover;" alt="Örnek Fotoğraf">`;
        }

        // Dinamik Özellikler (Arsa mı, Ev mi?)
        let ozelliklerHtml = '';
        if (data.mulkTipi === 'arsa') {
            ozelliklerHtml = `
                <div class="feature-item"><span class="feature-label">Mülk Tipi</span><span class="feature-value">Arsa</span></div>
                <div class="feature-item"><span class="feature-label">Brüt Alan</span><span class="feature-value">${data.brutAlan || '-'} m²</span></div>
                <div class="feature-item"><span class="feature-label">İmar Durumu</span><span class="feature-value">${data.imarDurumu || '-'}</span></div>
                <div class="feature-item"><span class="feature-label">Ada No</span><span class="feature-value">${data.adaNumarasi || '-'}</span></div>
                <div class="feature-item"><span class="feature-label">Parsel No</span><span class="feature-value">${data.parselNumarasi || '-'}</span></div>
            `;
        } else {
            ozelliklerHtml = `
                <div class="feature-item"><span class="feature-label">Mülk Tipi</span><span class="feature-value" style="text-transform: capitalize;">${data.mulkTipi || '-'}</span></div>
                <div class="feature-item"><span class="feature-label">Oda Sayısı</span><span class="feature-value">${data.odaSayisi || '-'}</span></div>
                <div class="feature-item"><span class="feature-label">Banyo</span><span class="feature-value">${data.banyoSayisi || '-'}</span></div>
                <div class="feature-item"><span class="feature-label">Brüt Alan</span><span class="feature-value">${data.brutAlan || '-'} m²</span></div>
                <div class="feature-item"><span class="feature-label">Net Alan</span><span class="feature-value">${data.netAlan || '-'} m²</span></div>
            `;
        }

        // HTML'i Ekrana Bas
        container.innerHTML = `
            <div class="detail-header" style="animation: slideUp 0.6s ease forwards;">
                <span class="tag ${data.ilanTuru === 'Satılık' ? 'tag-sell' : 'tag-rent'}" style="position:relative; top:0; left:0; display:inline-block; margin-bottom:1rem;">${data.ilanTuru || 'Satılık'}</span>
                <h1 style="font-size: 2.5rem; margin-bottom: 0.5rem;">${data.baslik || 'Başlıksız İlan'}</h1>
                <p class="location" style="font-size: 1.1rem;"><i class='bx bx-map'></i> ${data.adresDetay ? data.adresDetay + ', ' : ''}${data.ilce || ''}, ${data.sehir || ''}</p>
            </div>

            <div class="detail-grid">
                <!-- Sol Kısım -->
                <div class="detail-main" style="animation: slideUp 0.6s ease forwards; animation-delay: 0.2s; opacity: 0;">
                    <div class="main-photo-container">
                        ${fotolarHtml}
                    </div>

                    <div class="detail-card glass">
                        <h3><i class='bx bx-list-ul'></i> Özellikler</h3>
                        <div class="features-grid">
                            ${ozelliklerHtml}
                        </div>
                    </div>

                    <div class="detail-card glass">
                        <h3><i class='bx bx-text'></i> İlan Açıklaması</h3>
                        <div class="description-text">${data.aciklama || 'Açıklama girilmemiş.'}</div>
                    </div>
                </div>

                <!-- Sağ Kısım -->
                <div class="detail-sidebar" style="animation: slideUp 0.6s ease forwards; animation-delay: 0.4s; opacity: 0;">
                    <div class="sidebar-box glass">
                        <div class="sidebar-price">${formatFiyat(data.fiyat)}</div>
                        <div class="sidebar-title">${data.ilanTuru === 'Kiralık' ? '/ ay' : ''}</div>
                        
                        <a href="mailto:${data.userEmail}" class="btn-primary" style="display:flex; justify-content:center; gap:0.5rem; text-decoration:none;">
                            <i class='bx bx-envelope'></i> E-posta Gönder
                        </a>
                        <a href="#" class="btn-outline glass" style="display:flex; justify-content:center; margin-top:1rem; padding:1rem; gap:0.5rem; text-decoration:none; width: 100%;">
                            <i class='bx bx-phone-call'></i> Numara Göster
                        </a>

                        <div class="owner-info">
                            <img src="https://ui-avatars.com/api/?name=${data.userName}&background=00f0ff&color=000" class="owner-avatar" alt="Satıcı">
                            <div>
                                <h4 style="margin-bottom:0.2rem;">${data.userName}</h4>
                                <p style="color:var(--text-muted); font-size:0.85rem;">İlan Sahibi</p>
                            </div>
                            <p style="color:var(--text-muted); font-size:0.8rem; margin-top: 1rem;">İlan Tarihi: ${formatDate(data.olusturulmaTarihi)}</p>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Galeri Fonksiyonunu Window Objesisine Ekle
        window.changeMainImage = function(src, thumbElement) {
            document.getElementById('mainImage').src = src;
            document.querySelectorAll('.thumb-img').forEach(t => t.classList.remove('active'));
            thumbElement.classList.add('active');
        };

    } catch (err) {
        console.error("Detay yükleme hatası:", err);
        container.innerHTML = `<p style="text-align:center; color:#ff4d4d; margin-top:5rem;">Hata: ${err.message}</p>`;
    }
}

// Yüklemeyi başlat
loadDetail();
