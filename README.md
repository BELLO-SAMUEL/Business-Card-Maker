# 💳 Business Card Maker

A modern, dark-themed web app that lets you design and download a professional business card in seconds. No backend and no sign-up. Just fill in your details and download.

🔗 **Live demo:** https://BELLO-SAMUEL.github.io/Business-Card-Maker/

## ✨ Features

- Live card preview that updates as you type
- Upload your own profile photo
- 5 theme colours: Green, Gold, Purple, Black and Silver
- 3 layout styles: photo left, text only, and centred
- Auto-generated QR code linked to your website
- One-click download as a high-resolution PNG (3150 × 1800 px)
- Fully responsive: works on phones, tablets and desktops

## 🚀 How to use

1. Open the app (live demo link above, or open `index.html`).
2. Enter your **Full Name, Job Title, Company, Phone, Email and Website**.
3. Tap **Change Photo** and choose your picture.
4. Pick a **Theme Colour** and a **Layout Style**.
5. Check the live preview of your card.
6. Tap **Download Business Card** to save the PNG.

## 💻 Run locally

```bash
git clone https://github.com/BELLO-SAMUEL/Business-Card-Maker.git
cd Business-Card-Maker
```

Then open `index.html` in your browser. An internet connection is needed to load the icons and the QR-code library.

## 🎨 Customise the colours

Open `style.css` and edit the variables at the top (`:root`):

```css
--accent: #00e676;   /* main colour */
--accent2: #00d1ff;  /* secondary colour */
```

To change the download colours too, edit the matching theme in the `THEMES` object in `script.js`.

## 🛠️ Built with

HTML5 · CSS3 · JavaScript · Font Awesome · QRCode.js

## 📁 Project structure

```
Business-Card-Maker/
├── index.html   # page structure
├── style.css    # design and themes
├── script.js    # live preview, QR code and download
└── README.md
```

## 👤 Author

**Bello Samuel Adeiza** (Sammy-DevX)
Ethical Hacker · Software Engineer · Cyber Security Analyst
GitHub: [@BELLO-SAMUEL](https://github.com/BELLO-SAMUEL)

## 📄 License

Free to use and modify. Credit is appreciated.
