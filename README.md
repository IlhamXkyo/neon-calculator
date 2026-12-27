# Neon Calculator

Kalkulator dasar dan ilmiah berbasis HTML, CSS, dan JavaScript murni dengan parser ekspresi matematika aman (tanpa `eval` maupun `new Function`) dan riwayat `localStorage`.

Live demo: https://ilhamxkyo.github.io/neon-calculator/

![Neon Calculator Preview](assets/preview.webp)

## Quickstart

```bash
git clone https://github.com/IlhamXkyo/neon-calculator.git
cd neon-calculator
python -m http.server 8000
```

Buka `http://localhost:8000` di browser modern. Untuk verifikasi sintaks dan unit test parser matematika (Node.js 20+):

```bash
npm run check
npm test
```

## Fitur

- Aritmatika dasar dengan prioritas operator, tanda kurung, pangkat (`^` / `xʸ`), dan modulo (`%`).
- Fungsi ilmiah: trigonometri (`sin`, `cos`, `tan`, invers) dalam mode `Deg`, `Rad`, `Grad`, `log`, `ln`, akar kuadrat, kuadrat/kubik, faktorial, nilai absolut, dan kebalikan.
- Memori (`MS`, `MR`, `MC`, `M+`) dan riwayat hingga 20 entri yang disimpan di `localStorage` dengan guard `try/catch`.
- Parser ekspresi recursive-descent di `js/mathParser.js` yang menolak karakter non-matematika, titik desimal ganda, pembagian nol, dan tanda kurung tidak seimbang.
- Input keyboard (`0`-`9`, `.`, `+`, `-`, `*`, `/`, `(`, `)`, `^`, `%`, `Enter`/`=`, `Escape`/`c`, `Backspace`).

## Batasan

- Fungsi ilmiah (`sin`, `cos`, `sqrt`, dll.) beroperasi pada nilai tunggal yang sedang tampil, bukan disisipkan sebagai sub-ekspresi.
- Font Google (`Inter`) dimuat dari CDN jika online.

## Lisensi

MIT. Lihat [LICENSE](LICENSE).
