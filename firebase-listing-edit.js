import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, doc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDiHbDRcmrbfZbKigGnt5mNheaFOdbiyv0",
  authDomain: "atasam-emlak-a489f.firebaseapp.com",
  projectId: "atasam-emlak-a489f",
  storageBucket: "atasam-emlak-a489f.firebasestorage.app",
  messagingSenderId: "275389878167",
  appId: "1:275389878167:web:5f28a91d4831d0e2807ed2",
  measurementId: "G-F0TFKGBSRF"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const db = getFirestore(app);

// URL'den ilan ID'sini al
const urlParams = new URLSearchParams(window.location.search);
const ilanId = urlParams.get('id');

let existingIlanTuru = 'Satılık'; // Varsayılan

if (!ilanId) {
    alert("Geçersiz İlan ID'si!");
    window.location.href = "index.html";
}

document.addEventListener('DOMContentLoaded', () => {
    onAuthStateChanged(auth, async (user) => {
        if (!user) {
            // Kullanıcı giriş yapmamışsa
            alert("İlan düzenlemek için giriş yapmalısınız.");
            window.location.href = "login.html";
            return;
        }

        try {
            // İlan verisini çek
            const docRef = doc(db, 'ilanlar', ilanId);
            const docSnap = await getDoc(docRef);

            if (!docSnap.exists()) {
                alert("İlan bulunamadı!");
                window.location.href = "index.html";
                return;
            }

            const data = docSnap.data();

            // Güvenlik: Sadece ilanı oluşturan kişi düzenleyebilir
            if (data.userId !== user.uid) {
                alert("Bu ilanı düzenleme yetkiniz yok!");
                window.location.href = "index.html";
                return;
            }

            // Form alanlarını doldur
            existingIlanTuru = data.ilanTuru || 'Satılık';
            if (existingIlanTuru === 'Satılık') {
                const sBtn = document.querySelector('.type-btn.active-sell');
                if(sBtn) sBtn.click();
            } else {
                const rBtn = document.querySelectorAll('.type-btn')[1];
                if(rBtn) rBtn.click();
            }

            const setVal = (id, val) => {
                const el = document.getElementById(id);
                if(el) el.value = val || '';
            };

            setVal('ilanBasligi', data.baslik);
            setVal('propertyType', data.mulkTipi);
            
            // Özellik gruplarını ayarla
            const propEl = document.getElementById('propertyType');
            if(propEl) propEl.dispatchEvent(new Event('change'));

            setVal('fiyat', data.fiyat);
            setVal('brutAlan', data.brutAlan);
            setVal('netAlan', data.netAlan);
            
            if (data.mulkTipi === 'arsa') {
                setVal('imarDurumu', data.imarDurumu);
                setVal('adaNumarasi', data.ada);
                setVal('parselNumarasi', data.parsel);
            } else {
                setVal('odaSayisi', data.odaSayisi);
                setVal('banyoSayisi', data.banyoSayisi);
            }

            setVal('sehir', data.sehir);
            setVal('ilce', data.ilce);
            setVal('adresDetay', data.adresDetay);
            setVal('aciklama', data.aciklama);

            // Eski Fotoğrafları Göster
            const existingPreview = document.getElementById('existingImagePreview');
            const existingTitle = document.getElementById('existingPhotosTitle');
            if (data.fotograflar && data.fotograflar.length > 0) {
                existingTitle.style.display = 'block';
                data.fotograflar.forEach(fotoUrl => {
                    const div = document.createElement('div');
                    div.className = 'preview-item';
                    div.innerHTML = `<img src="${fotoUrl}" alt="Mevcut Fotoğraf">`;
                    existingPreview.appendChild(div);
                });
            }

            // Form Submit İşlemi
            const form = document.getElementById('editListingForm');
            const submitBtn = document.querySelector('.btn-submit');

            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                // İlan türünü butonların class'larından anla
                const ilanTuruBtn = document.querySelector('.type-btn.active-sell');
                const ilanTuru = ilanTuruBtn ? 'Satılık' : 'Kiralık';

                // Yüklenen yeni fotoğrafları al
                const uploadedFiles = window._uploadedFiles || [];

                submitBtn.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> Güncelleniyor...";
                submitBtn.disabled = true;

                try {
                    let newData = {
                        ilanTuru: ilanTuru,
                        baslik: document.getElementById('ilanBasligi').value,
                        mulkTipi: document.getElementById('propertyType').value,
                        fiyat: Number(document.getElementById('fiyat').value),
                        brutAlan: Number(document.getElementById('brutAlan').value),
                        netAlan: Number(document.getElementById('netAlan').value),
                        sehir: document.getElementById('sehir').value,
                        ilce: document.getElementById('ilce').value,
                        adresDetay: document.getElementById('adresDetay').value,
                        aciklama: document.getElementById('aciklama').value,
                        guncellenmeTarihi: new Date().toISOString()
                    };

                    // Mülk tipine göre değişken alanlar
                    if (newData.mulkTipi === 'arsa') {
                        newData.imarDurumu = document.getElementById('imarDurumu').value;
                        newData.ada = document.getElementById('adaNumarasi').value;
                        newData.parsel = document.getElementById('parselNumarasi').value;
                        // Ev verilerini temizle (eğer önceden ev olup sonra arsaya çevrildiyse)
                        newData.odaSayisi = null;
                        newData.banyoSayisi = null;
                    } else {
                        newData.odaSayisi = document.getElementById('odaSayisi').value;
                        newData.banyoSayisi = document.getElementById('banyoSayisi').value;
                        newData.imarDurumu = null;
                        newData.ada = null;
                        newData.parsel = null;
                    }

                    // Yeni Fotoğraflar varsa, eski fotografları ez (sıkıştır ve ekle)
                    if (uploadedFiles.length > 0) {
                        submitBtn.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> Yeni Fotoğraflar İşleniyor...";
                        const base64Photos = [];
                        
                        for (let file of uploadedFiles) {
                            const compressedBase64 = await compressImage(file);
                            base64Photos.push(compressedBase64);
                        }
                        
                        newData.fotograflar = base64Photos;
                    }

                    // Güncelle
                    await updateDoc(docRef, newData);

                    if(window.showToast) {
                        window.showToast("İlanınız başarıyla güncellendi!", "success");
                    } else {
                        alert("İlan başarıyla güncellendi!");
                    }

                    setTimeout(() => {
                        window.location.href = `ilan-detay.html?id=${ilanId}`;
                    }, 2000);

                } catch (error) {
                    console.error("Güncelleme hatası: ", error);
                    if(window.showToast) {
                        window.showToast("Hata: " + error.message, "error");
                    } else {
                        alert("Hata oluştu!");
                    }
                    submitBtn.innerHTML = "<i class='bx bx-save'></i> Değişiklikleri Kaydet";
                    submitBtn.disabled = false;
                }
            });

        } catch (error) {
            console.error("İlan verisi çekilirken hata: ", error);
            alert("İlan verisi yüklenemedi.");
        }
    });
});

// HTML Canvas ile görseli sıkıştırıp Base64'e çeviren mucize fonksiyon
function compressImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        
        reader.onload = function(event) {
            const img = new Image();
            img.src = event.target.result;
            
            img.onload = function() {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 1200; 
                const MAX_HEIGHT = 900; 
                let width = img.width;
                let height = img.height;

                // Orantılı Küçültme
                if (width > height) {
                    if (width > MAX_WIDTH) {
                        height *= MAX_WIDTH / width;
                        width = MAX_WIDTH;
                    }
                } else {
                    if (height > MAX_HEIGHT) {
                        width *= MAX_HEIGHT / height;
                        height = MAX_HEIGHT;
                    }
                }

                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                // JPEG olarak %70 kalite ile sıkıştırıp Base64 yapıyoruz
                const base64 = canvas.toDataURL('image/jpeg', 0.7);
                resolve(base64);
            };
            
            img.onerror = function(error) {
                reject(error);
            };
        };
        
        reader.onerror = function(error) {
            reject(error);
        };
    });
}
