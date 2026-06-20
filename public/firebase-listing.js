import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDiHbDRcmrbfZbKigGnt5mNheaFOdbiyv0",
  authDomain: "atasam-emlak-a489f.firebaseapp.com",
  projectId: "atasam-emlak-a489f",
  messagingSenderId: "275389878167",
  appId: "1:275389878167:web:5f28a91d4831d0e2807ed2",
  measurementId: "G-F0TFKGBSRF"
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

function getIlanTuru() {
    const activeBtn = document.querySelector('.type-btn.active-sell');
    return activeBtn ? 'Satılık' : 'Kiralık';
}

const compressImage = (file, maxWidth = 800, maxHeight = 800) => {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                let width = img.width;
                let height = img.height;
                if (width > height) {
                    if (width > maxWidth) { height = Math.round((height * maxWidth) / width); width = maxWidth; }
                } else {
                    if (height > maxHeight) { width = Math.round((width * maxHeight) / height); height = maxHeight; }
                }
                const canvas = document.createElement('canvas');
                canvas.width = width; canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', 0.5));
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
};

onAuthStateChanged(auth, (user) => {
    const form = document.getElementById('createListingForm');
    if (!form) return;

    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        if (!user) {
            window.showToast('İlan oluşturmak için giriş yapmanız gerekiyor.', 'error');
            setTimeout(() => window.location.href = 'login.html', 1500);
            return;
        }

        const submitBtn = document.querySelector('.btn-submit');
        const uploadedFiles = window._uploadedFiles || [];

        if (uploadedFiles.length === 0) {
            if(window.showToast) window.showToast('Uyarı: İlana hiç fotoğraf eklemediniz, örnek resim kullanılacak.', 'info');
        }

        if (submitBtn) { submitBtn.disabled = true; submitBtn.innerText = 'Fotoğraflar İşleniyor...'; }

        try {
            const fotografUrlListesi = [];
            const maxPhotos = Math.min(uploadedFiles.length, 4);
            
            for (let i = 0; i < maxPhotos; i++) {
                const base64Img = await compressImage(uploadedFiles[i]);
                fotografUrlListesi.push(base64Img);
            }

            if (uploadedFiles.length > 4) {
                if(window.showToast) window.showToast('Optimizasyon: Sadece ilk 4 fotoğraf eklendi.', 'info');
            }

            if (submitBtn) { submitBtn.innerText = 'İlan Kaydediliyor...'; }

            const ilanData = {
                userId: user.uid,
                userName: user.displayName || user.email.split('@')[0],
                userEmail: user.email,
                ilanTuru: getIlanTuru(),
                baslik: document.getElementById('ilanBasligi')?.value?.trim() || '',
                mulkTipi: document.getElementById('propertyType')?.value || '',
                fiyat: Number(document.getElementById('fiyat')?.value) || 0,
                brutAlan: Number(document.getElementById('brutAlan')?.value) || 0,
                netAlan: Number(document.getElementById('netAlan')?.value) || 0,
                odaSayisi: document.getElementById('odaSayisi')?.value || '',
                banyoSayisi: document.getElementById('banyoSayisi')?.value || '',
                imarDurumu: document.getElementById('imarDurumu')?.value || '',
                adaNumarasi: document.getElementById('adaNumarasi')?.value || '',
                parselNumarasi: document.getElementById('parselNumarasi')?.value || '',
                sehir: document.getElementById('sehir')?.value || '',
                ilce: document.getElementById('ilce')?.value?.trim() || '',
                adresDetay: document.getElementById('adresDetay')?.value?.trim() || '',
                aciklama: document.getElementById('aciklama')?.value?.trim() || '',
                fotografSayisi: fotografUrlListesi.length,
                fotograflar: fotografUrlListesi,
                aktif: true,
                olusturulmaTarihi: serverTimestamp()
            };

            const docRef = await addDoc(collection(db, 'ilanlar'), ilanData);
            console.log('Firestore ID:', docRef.id);
            window.showToast('İlanınız başarıyla yayınlandı!', 'success');
            setTimeout(() => window.location.href = 'index.html', 1500);

        } catch (error) {
            console.error('Kayıt veya yükleme hatası:', error.code, '| Mesaj:', error.message);
            window.showToast('Hata: ' + (error.code || error.message), 'error');
            if (submitBtn) { submitBtn.disabled = false; submitBtn.innerText = 'İlanı Yayınla'; }
        }
    });
});
