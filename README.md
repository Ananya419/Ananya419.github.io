# Ananya Shahi · AI Lab portfolio

A single-page portfolio in plain HTML, CSS and JavaScript. There's nothing to install or build.

## Run it
Double-click `index.html`, or use the VS Code **Live Server** extension for auto-reload while editing.

## Files
| File | What's in it |
|---|---|
| `index.html` | All page content: hero, about, journey, projects, dashboard, skills, contact |
| `css/style.css` | Dark "lab" theme, plus the light **recruiter mode** theme (`body.recruiter`) |
| `js/main.js` | Neural-network background, typed tagline, MRI slider, occupancy simulation, dashboard, mode toggle |
| `js/assistant.js` | "Ask my portfolio" chatbot. Edit the `KNOWLEDGE` list to change its answers |
| `assets/Ananya_Shahi_Resume.pdf` | Resume linked from the hero button |

## Things to update
- **Project links:** each "View code ↗" currently points to your GitHub profile. Replace it with each project's repo URL (search `index.html` for `github.com/Ananya419`).
- **Resume PDF:** replace `assets/Ananya_Shahi_Resume.pdf` with the version that shows the Gemini Ambassador role as completed (4 Nov 2026).
- **Dashboard data:** the fund figures in `js/main.js` are sample data, and the page labels them that way. Keep that label if you change them.

## Share a recruiter-friendly link
Add `?view=recruiter` to the URL to open the clean one-page view directly, e.g.
`https://ananya419.github.io/?view=recruiter`

## Live site
Published on GitHub Pages from the `main` branch of `Ananya419.github.io`:
- Home (AI Lab): https://ananya419.github.io
- 3D room: https://ananya419.github.io/room/
- Inside the Network: https://ananya419.github.io/world/
- Demos: https://ananya419.github.io/demos/

To update the site, commit and push to `main`. GitHub rebuilds it in about a minute.

## About the chatbot
The assistant runs entirely in the browser and answers from your resume, so it needs no API key. To make it a real Gemini-powered chatbot, call the Gemini API from a small server-side function (for example a Netlify or Vercel function) that holds the API key. Never put the key in these files: anyone visiting the site could read it.
