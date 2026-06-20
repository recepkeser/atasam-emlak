// Navbar Scroll Effect
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Scroll Reveal Animasyonu (fade-in-up)
document.addEventListener("DOMContentLoaded", () => {
    const fadeElements = document.querySelectorAll('.fade-in-up');

    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Sadece bir kere animasyon oynasın
            }
        });
    }, observerOptions);

    fadeElements.forEach(el => {
        observer.observe(el);
    });

    // Mobil Menü Tıklama Simülasyonu
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    if(mobileBtn) {
        mobileBtn.addEventListener('click', () => {
            alert('Mobil menü açılacak! (Şimdilik görsel amaçlıdır)');
        });
    }

    // Favori butonları için kalp efekti
    const favBtns = document.querySelectorAll('.btn-fav');
    favBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation(); // Kart tıklamasını engelle
            const icon = this.querySelector('i');
            if(icon.classList.contains('bx-heart')) {
                icon.classList.remove('bx-heart');
                icon.classList.add('bxs-heart'); // Dolu kalp
                icon.style.color = 'var(--accent-secondary)';
            } else {
                icon.classList.remove('bxs-heart');
                icon.classList.add('bx-heart'); // Boş kalp
                icon.style.color = '#fff';
            }
        });
    });
});

// Global Input Validations
document.addEventListener('input', function(e) {
    const target = e.target;
    
    if (target.type === 'number') {
        target.value = target.value.replace(/[^0-9]/g, '');
    }
    
    if (target.id === 'sehir' || target.id === 'ilce' || target.id === 'profName') {
        target.value = target.value.replace(/[0-9]/g, '');
    }

    if (target.type === 'tel') {
        let val = target.value.replace(/[^0-9]/g, '');
        if (val.startsWith('90')) {
            val = val.substring(2);
        } else if (val.startsWith('0')) {
            val = val.substring(1);
        }
        target.value = '+90 ' + val;
    }
});

// Telefon Bayrak Ekleme
document.addEventListener('DOMContentLoaded', () => {
    const telInputs = document.querySelectorAll('input[type="tel"]');
    telInputs.forEach(input => {
        const flagImg = document.createElement('img');
        flagImg.src = 'https://upload.wikimedia.org/wikipedia/commons/b/b4/Flag_of_Turkey.svg';
        flagImg.className = 'tr-flag-icon';
        flagImg.style.marginRight = '8px';
        input.parentNode.insertBefore(flagImg, input);
        if (!input.value) input.value = '+90 ';
    });
});
