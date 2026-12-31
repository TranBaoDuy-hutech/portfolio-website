# Tran Bao Duy — Developer Portfolio

A personal, bilingual portfolio website introducing **Tran Bao Duy**, an Information Technology Engineer specializing in Software Engineering and Full-Stack Development.

The website presents professional experience, technical skills, selected projects, certificates, and contact information in the **Aurora Minimal** theme.

## Overview

- Responsive portfolio for desktop, tablet, and mobile screens.
- English and Vietnamese language switch.
- Two projected 3D text orbits surround the portrait. Drag horizontally to rotate them or tap the sphere to send ripples across the water. The Aurora theme is defined in `aurora.css` and the credential gallery in `aurora.js`.
- Technology logos are bundled locally from [Devicon v2.16.0](https://github.com/devicons/devicon/tree/v2.16.0) under the [MIT license](images/tech/LICENSE). The API icon is custom.
- About, Experience, Projects, Skills, Certificates, and Contact sections.
- The Projects section displays four featured projects and can expand to show four more. Each case study explains the challenge, implementation, technology and outcome.
- The featured gallery supports swiping, arrow keys and 2× zoom. Captions distinguish screenshots from illustrations.
- Featured cards use device frames while the gallery displays the original artwork.
- Dark mode is the default. The sun/moon switch saves the selected theme in the browser.
- The skills filter starts on Backend and includes an All option for the full list.
- Downloadable CV in PDF format.
- Scroll progress indicator and subtle hover / motion effects.
- Copy-email shortcut when the browser supports the Clipboard API.
- Animations respect the system reduced-motion preference.

## Technology Stack

| Area | Technologies |
| --- | --- |
| Structure | HTML5 |
| Styling | CSS3 |
| Interactivity | Vanilla JavaScript |
| Responsive layout | Local CSS Grid and Flexbox |
| Scroll animations | Intersection Observer and CSS |
| Typography | Google Fonts — Inter |

The project is a static website. It does not require a backend, database, package manager, or build step to run.

## Project Structure

```text
portfolio/
├── index.html              # Main portfolio page and page content
├── styles.css              # Main styles
├── immersive.css           # Glass sphere and responsive scene
├── immersive.js            # Orbit projection, drag and water simulation
├── aurora.css              # Aurora theme and responsive layout
├── aurora.js               # Credential gallery and section labels
├── language.css            # Language-switch related styles
├── language.js             # English / Vietnamese language handling
├── premium.js              # Scroll progress and copy-email interactions
├── TRANBAODUY_DEV_CV.pdf   # Downloadable CV
├── images/
│   ├── duy-360.webp        # Small portrait
│   ├── duy-720.webp        # High-resolution portrait
│   ├── social-preview.jpg  # Social sharing image
│   └── ...                 # Icons, original portraits and project covers
└── README.md
```

## Run Locally

No installation is required.

### Option 1 — Visual Studio Code Live Server

1. Open the project folder in Visual Studio Code.
2. Install the **Live Server** extension if it is not already installed.
3. Right-click `index.html`.
4. Select **Open with Live Server**.

### Option 2 — Python HTTP server

If Python is installed, open a terminal in the project directory and run:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

You can also open `index.html` directly in a browser. Running a local HTTP server is recommended for a more consistent browser environment.

## Customization

### Update portfolio content

Edit the relevant sections in `index.html`:

- Hero introduction and professional title.
- About Me.
- Work Experience.
- Technical Skills.
- Projects.
- Certificates.
- Contact details.

Keep the existing section IDs and important class names when changing the markup because the styles and scripts use these selectors.

### Update language content

Edit `language.js` to update Vietnamese translations and language-switch behavior.

The selected language is stored in the browser's `localStorage` under `portfolio-language`.

### Update appearance

Edit `styles.css` for the base layout and `aurora.css` for the Aurora theme. Edit `language.css` for language-toggle styling.

### Update profile image and CV

- Update the SVG clip path `portrait-outline` in `index.html`, both 3:4 WebP portraits and the 1200 × 630 social preview when changing the profile photo. When changing the public URL, update the canonical and Open Graph URLs in `index.html`.
- Replace `TRANBAODUY_DEV_CV.pdf` to update the downloadable CV. Keep the filename or update the corresponding link in `index.html`.

### Additional interactions

`premium.js` contains the reading-progress indicator and the optional copy-email button. The copy-email shortcut is added only when a mail link exists and the browser exposes the Clipboard API in a secure context.

## External Dependencies

The page requests [Inter from Google Fonts](https://fonts.google.com/specimen/Inter) and uses a system font when offline. The local HTML, CSS, JavaScript, images, and CV remain in this repository.

## Deployment

This is a static website and can be hosted on any static web hosting service.

For GitHub Pages:

1. Push the project to a GitHub repository.
2. Open the repository's **Settings → Pages**.
3. Select the deployment branch and the root folder.
4. Save the settings and wait for GitHub Pages to publish the site.

Make sure `index.html`, the CSS and JavaScript files, the `images/` directory, and the CV PDF are included in the published source.

## Notes

- Preserve the existing content and links when updating the visual design.
- Keep asset paths relative to the project root so the site works when deployed under a repository subpath.
- Test the English and Vietnamese modes and check the layout at mobile and desktop widths after making changes.

---

Designed and developed by **Tran Bao Duy**.
