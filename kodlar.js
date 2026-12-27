// ============================================================
// Kod Görüntüleyici
// Sitedeki gerçek dosyaları okuyup gösterir; böylece burada gördüğün kod
// her zaman çalışan kodla aynıdır (ayrıca kopyalanmış bir sürüm tutulmaz).
// Not: Dosya okuma (fetch) siteyi bir sunucudan (ör. GitHub Pages) açınca çalışır.
// Dosyayı çift tıklayıp doğrudan açarsan tarayıcı buna izin vermez.
// ============================================================

const GITHUB_URL = 'https://github.com/mustafa-portfolio';

const PROJECTS = {
    hava: {
        label: 'Hava Durumu',
        demo: 'havadurumu.html',
        text: 'Open-Meteo API ile canlı hava durumu, şehir arama önerileri ve 5 günlük tahmin.',
        files: [
            { name: 'havadurumu.html', path: 'havadurumu.html' },
            { name: 'weather.js', path: 'weather.js' }
        ]
    },
    todo: {
        label: 'Yapılacaklar',
        demo: 'gorevler.html',
        text: 'Görev ekleme, tamamlama, silme, filtreleme ve tarayıcıda saklama (localStorage).',
        files: [
            { name: 'gorevler.html', path: 'gorevler.html' },
            { name: 'todo.js', path: 'todo.js' }
        ]
    },
    pomodoro: {
        label: 'Vibe Pomodoro',
        demo: 'https://mustafa-portfolio.github.io/vibe-pomodoro/',
        text: 'Pomodoro zamanlayıcı, Web Audio API ses sentezi ve LocalStorage odak takipçisi.',
        files: [
            { name: 'README.md', path: 'https://raw.githubusercontent.com/mustafa-portfolio/vibe-pomodoro/main/README.md' }
        ]
    },
    site: {
        label: 'Bu Site',
        demo: 'index.html',
        text: 'Gece modu, mobil menü ve iletişim formu içeren çok sayfalı kişisel site.',
        files: [
            { name: 'index.html', path: 'index.html' },
            { name: 'style.css', path: 'style.css' },
            { name: 'script.js', path: 'script.js' }
        ]
    }
};

const projectButtons = document.getElementById('project-buttons');
const tabsEl = document.getElementById('code-tabs');
const codeEl = document.getElementById('code-content');
const copyBtn = document.getElementById('copy-btn');
const descEl = document.getElementById('project-desc');
const demoLink = document.getElementById('demo-link');
const noteEl = document.getElementById('code-note');

let currentProject = 'hava';
let selection = 0;
let currentText = '';
const cache = {};

// Proje seçme butonlarını oluştur
Object.entries(PROJECTS).forEach(([key, p]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = p.label;
    b.dataset.key = key;
    b.addEventListener('click', () => selectProject(key));
    projectButtons.appendChild(b);
});

function selectProject(key) {
    currentProject = key;
    history.replaceState(null, '', `#${key}`);

    const p = PROJECTS[key];
    descEl.textContent = p.text;
    demoLink.href = p.demo;

    projectButtons.querySelectorAll('button').forEach((b) =>
        b.setAttribute('aria-pressed', String(b.dataset.key === key))
    );

    // Dosya sekmelerini yeniden oluştur
    tabsEl.innerHTML = '';
    p.files.forEach((f, i) => {
        const t = document.createElement('button');
        t.type = 'button';
        t.className = 'tab-btn';
        t.setAttribute('role', 'tab');
        t.id = 'source-tab-' + i;
        t.setAttribute('aria-controls', 'source-panel');
        t.textContent = f.name;
        t.addEventListener('click', () => selectFile(i));
        tabsEl.appendChild(t);
    });

    selectFile(0);
}

tabsEl.addEventListener('keydown', (event) => {
    const tabs = [...tabsEl.children];
    const index = tabs.indexOf(event.target);
    const next = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
    }[event.key];
    if (!Number.isInteger(next)) return;
    event.preventDefault();
    tabs[next].focus();
    selectFile(next);
});

async function selectFile(i) {
    const request = ++selection;
    currentText = '';
    copyBtn.disabled = true;
    copyBtn.textContent = 'Kodu kopyala';
    codeEl.parentElement.scrollTo(0, 0);
    tabsEl.querySelectorAll('.tab-btn').forEach((t, idx) => {
        t.tabIndex = idx === i ? 0 : -1;
        t.setAttribute('aria-selected', String(idx === i));
        if (idx === i) document.getElementById('source-panel').setAttribute('aria-labelledby', t.id);
    });

    const file = PROJECTS[currentProject].files[i];
    noteEl.textContent = '';
    codeEl.textContent = 'Yükleniyor...';

    try {
        if (!cache[file.path]) {
            const res = await fetch(file.path);
            if (!res.ok) throw new Error('Dosya okunamadı');
            cache[file.path] = await res.text();
        }
        if (request !== selection) return;
        copyBtn.disabled = false;
        currentText = cache[file.path];
        codeEl.textContent = currentText;
        noteEl.textContent = `${file.name} · ${currentText.split('\n').length} satır`;
    } catch (err) {
        if (request !== selection) return;
        currentText = '';
        codeEl.textContent = '// Dosya okunamadı.';
        noteEl.innerHTML = '';
        noteEl.append(
            'Kodları burada görmek için siteyi GitHub Pages gibi bir sunucudan aç. ',
            Object.assign(document.createElement('a'), {
                href: GITHUB_URL, target: '_blank', rel: 'noopener', textContent: 'Ya da GitHub profilime göz at.'
            })
        );
    }
}

// Kopyala butonu
copyBtn.addEventListener('click', async () => {
    if (!currentText) return;
    try {
        await navigator.clipboard.writeText(currentText);
        copyBtn.textContent = 'Kopyalandı';
        if (window.showToast) window.showToast('Kaynak kod panoya kopyalandı!', 'success', 2000);
    } catch (e) {
        copyBtn.textContent = 'Kopyalanamadı';
        if (window.showToast) window.showToast('Kopyalama başarısız oldu.', 'warning');
    }
    setTimeout(() => { copyBtn.textContent = 'Kodu kopyala'; }, 2000);
});

// Adres çubuğundaki #todo gibi bir değerle doğrudan proje açılabilsin
const fromHash = location.hash.replace('#', '');
selectProject(Object.hasOwn(PROJECTS, fromHash) ? fromHash : 'hava');
