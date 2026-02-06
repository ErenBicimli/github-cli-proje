import * as fs from 'fs';
import * as path from 'path';

const CACHE_KLASORU = path.join(__dirname, '../.cache');
const CACHE_SURESI_DK = 5;

interface GithubEvent {
    type: string;
    repo: { name: string };
    created_at: string;
}

function klasorKontrol() {
    if (!fs.existsSync(CACHE_KLASORU)) {
        fs.mkdirSync(CACHE_KLASORU);
    }
}

async function apiIstegiYap(url: string) {
    const cevap = await fetch(url);

    const kalanHak = cevap.headers.get('x-ratelimit-remaining');
    const sifirlanmaZamani = cevap.headers.get('x-ratelimit-reset');

    console.log(` API Kalan Hak: ${kalanHak}`);

    if (cevap.status === 403 && kalanHak === '0' && sifirlanmaZamani) {
        const tarih = new Date(parseInt(sifirlanmaZamani) * 1000);
        const saatFormat = tarih.toLocaleTimeString('tr-TR');
        
        throw new Error(` API kullanım limitiniz doldu! Limit şu saatte sıfırlanacak: ${saatFormat}`);
    }

    if (!cevap.ok) {
        if (cevap.status === 404) return null;
        throw new Error(`API Hatası: ${cevap.status}`);
    }

    return cevap.json();
}

async function veriyiGetir(kullaniciAdi: string): Promise<GithubEvent[] | null> {
    klasorKontrol();
    const dosyaYolu = path.join(CACHE_KLASORU, `${kullaniciAdi}.json`);

    if (fs.existsSync(dosyaYolu)) {
        const dosyaBilgisi = fs.statSync(dosyaYolu);
        const gecenSureDk = (Date.now() - dosyaBilgisi.mtimeMs) / (1000 * 60);

        if (gecenSureDk < CACHE_SURESI_DK) {
            console.log(` Önbellek kullanılıyor (${gecenSureDk.toFixed(1)} dk eski).`);
            const dosyaIcerigi = fs.readFileSync(dosyaYolu, 'utf-8');
            return JSON.parse(dosyaIcerigi);
        } else {
            console.log(` Önbellek süresi dolmuş. Yenileniyor...`);
        }
    }

    console.log(` GitHub'a bağlanılıyor: ${kullaniciAdi}...`);
    const url = `https://api.github.com/users/${kullaniciAdi}/events`;
    
    try {
        const veriler = await apiIstegiYap(url);
        
        if (!veriler) return null;

        fs.writeFileSync(dosyaYolu, JSON.stringify(veriler));
        return veriler as GithubEvent[];

    } catch (hata: any) {
        if (hata.message.includes("limitiniz doldu")) {
            console.error("\n " + hata.message);
            return null;
        }
        console.error(" Bağlantı hatası:", hata.message);
        return null;
    }
}

async function baslat() {
    const kullaniciAdi = process.argv[2];

    if (!kullaniciAdi) {
        console.error(" Kullanıcı adı girmedin! Örn: npx ts-node kaynak/index.ts google");
        return;
    }

    const veriler = await veriyiGetir(kullaniciAdi);

    if (veriler && veriler.length > 0) {
        console.log(`\n ${kullaniciAdi} Son Etkinlikler:`);
        console.log("------------------------------------------------");
        veriler.slice(0, 5).forEach(olay => {
            console.log(`- ${olay.type.padEnd(20)} -> ${olay.repo.name}`);
        });
    } else if (veriler) {
        console.log("Kullanıcının etkinliği yok.");
    }
}

baslat();