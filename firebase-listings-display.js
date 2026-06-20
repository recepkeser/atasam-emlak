import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, collection, getDocs, deleteDoc, doc, query, orderBy } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDiHbDRcmrbfZbKigGnt5mNheaFOdbiyv0",
  authDomain: "atasam-emlak-a489f.firebaseapp.com",
  projectId: "atasam-emlak-a489f",
  storageBucket: "atasam-emlak-a489f.firebasestorage.app",
  messagingSenderId: "275389878167",
  appId: "1:275389878167:web:5f28a91d4831d0e2807ed2",
  measurementId: "G-F0TFKGBSRF"
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

function formatFiyat(fiyat) {
    return Number(fiyat).toLocaleString('tr-TR') + ' ₺';
}

function buildCard(ilan, ilanId, currentUserId) {
    const isOwner = currentUserId && ilan.userId === currentUserId;
    const tagClass = ilan.ilanTuru === 'Satılık' ? 'tag-sell' : 'tag-rent';
    
    // Yüklenen fotoğrafların ilkini al, yoksa örnek fotoğraf göster
    const imgUrl = (ilan.fotograflar && ilan.fotograflar.length > 0) 
                   ? ilan.fotograflar[0] 
                   : 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';

    const ownerButtons = isOwner ? `
        <div class="owner-actions-glass">
            <button class="btn-owner-edit" data-id="${ilanId}" title="İlanı Düzenle"><i class='bx bx-edit'></i></button>
            <button class="btn-owner-delete" data-id="${ilanId}" title="İlanı Sil"><i class='bx bx-trash'></i></button>
        </div>` : '';

    return `
        <div class="property-card glass" style="animation: slideUp 0.6s ease forwards;" data-ilan-id="${ilanId}">
            <div class="card-img">
                <span class="tag ${tagClass}">${ilan.ilanTuru || 'Satılık'}</span>
                ${ownerButtons}
                <img src="${imgUrl}" alt="${ilan.baslik || 'İlan'}">
                <button class="btn-fav"><i class='bx bx-heart'></i></button>
            </div>
            <div class="card-content">
                <h3 class="price">${formatFiyat(ilan.fiyat)}</h3>
                <h4 class="title">${ilan.baslik || 'Başlıksız İlan'}</h4>
                <p class="location"><i class='bx bx-map'></i> ${ilan.ilce || ''}, ${ilan.sehir || ''}</p>
                <div class="features">
                    ${ilan.odaSayisi ? `<span><i class='bx bx-bed'></i> ${ilan.odaSayisi}</span>` : ''}
                    ${ilan.banyoSayisi ? `<span><i class='bx bx-bath'></i> ${ilan.banyoSayisi} Banyo</span>` : ''}
                    ${ilan.brutAlan ? `<span><i class='bx bx-area'></i> ${ilan.brutAlan} m²</span>` : ''}
                </div>
            </div>
        </div>`;
}

async function loadListings(currentUserId) {
    const grid = document.getElementById('ilanlar-grid');
    if (!grid) return;

    try {
        const q = query(collection(db, 'ilanlar'), orderBy('olusturulmaTarihi', 'desc'));
        const snapshot = await getDocs(q);

        if (snapshot.empty) {
            grid.innerHTML = '<p style="color:var(--text-muted); text-align:center; grid-column:1/-1;">Henüz ilan bulunmuyor.</p>';
            return;
        }

        let html = '';
        snapshot.forEach(docSnap => {
            html += buildCard(docSnap.data(), docSnap.id, currentUserId);
        });
        grid.innerHTML = html;

        // Silme butonları
        grid.querySelectorAll('.btn-owner-delete').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const ilanId = btn.dataset.id;
                if (!confirm('Bu ilanı silmek istediğinizden emin misiniz?')) return;
                try {
                    await deleteDoc(doc(db, 'ilanlar', ilanId));
                    btn.closest('.property-card').remove();
                    if (window.showToast) window.showToast('İlan silindi.', 'success');
                } catch (err) {
                    if (window.showToast) window.showToast('Silinemedi: ' + err.message, 'error');
                }
            });
        });

        // Düzenle butonları
        grid.querySelectorAll('.btn-owner-edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                window.location.href = `ilan-duzenle.html?id=${btn.dataset.id}`;
            });
        });

        // Kart tıklama (Detay sayfasına git)
        grid.querySelectorAll('.property-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if(e.target.closest('.btn-fav')) return; // Fav butonuna basıldıysa gitme
                window.location.href = `ilan-detay.html?id=${card.dataset.ilanId}`;
            });
        });

    } catch (err) {
        console.error('İlanlar yüklenemedi:', err);
        grid.innerHTML = '<p style="color:#ff4d4d; text-align:center; grid-column:1/-1;">İlanlar yüklenirken hata oluştu.</p>';
    }
}

// Auth durumunu bekle, sonra ilanları yükle
onAuthStateChanged(auth, (user) => {
    loadListings(user ? user.uid : null);
});
