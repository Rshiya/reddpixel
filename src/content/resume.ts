// Reviewed transcription of the employer PDF. check-oracle pins it to the supplied file.
export const CV_URL = '/cv/arash-mohammadi.pdf'
export const CV_FILENAME = 'Arash-Mohammadi-Frontend-Developer.pdf'

export const EXPERIENCES = [
  { title: 'Web Developer & 3D Artist', duration: 'Feb 2020 – Present', role: 'ReddPixel · Freelance. Online stores and interactive portfolios with React, Three.js, Blender and Maya.' },
  { title: 'IT Network Technician', duration: 'Jun 2022 – Dec 2022', role: 'Green Cloud, Alborz · Cabling, MikroTik, rack maintenance and radio tower troubleshooting.' },
  { title: 'Technical Sales Representative', duration: 'Mar 2018 – Oct 2020', role: 'Hadaf Gostar, Tehran · Business hardware sales, PC assembly and Windows installation.' },
]

export const LANGUAGES = [
  { name: 'PERSIAN', level: 'Native', percent: 100 },
  { name: 'ENGLISH', level: 'C1 (self-assessed)', percent: 83 },
  { name: 'GERMAN', level: 'A2 (self-assessed)', percent: 33 },
]

export const RESUME = {
  name: 'Arash Mohammadi',
  title: 'Frontend Developer / React & Interactive 3D',
  location: 'Based in Iran. Open to relocation across Germany. Work visa required.',
  hiringEmail: 'rshiyamdg@gmail.com',
  github: 'https://github.com/Rshiya',
  experience: EXPERIENCES,
  languages: LANGUAGES.map(({ name, level }) => ({ name, level })),
  education: 'Bachelor’s degree in Computer Engineering – Information Technology (IT), Ghiasedin Jamshid Kashani University, Iran, July 2022.',
  certifications: ['Foundational C# with Microsoft', 'Responsive Web Design (freeCodeCamp)'],
  skills: 'React, TypeScript, Next.js, Three.js, GSAP, WordPress, JavaScript, HTML, CSS, Tailwind CSS, Zustand, Git, Vite, Cloudflare, nopCommerce, React Three Fiber, WebGL, GLSL, Blender, Maya, Adobe Photoshop, Adobe Illustrator. AI-assisted development and prompt engineering with Codex for debugging, refactoring and testing.',
  clientWebsites: {
    BarghClick: 'Interactive Next.js showroom with WebGL lighting shaders and on-demand rendering.',
    'Architecture portfolio (3D Architect)': 'React Three Fiber and GSAP bookshelf with desktop page turns and mobile gallery swipes.',
  },
  clientDemos: {
    AlphaTradeZone: 'Responsive React landing page for a Telegram trading community with plan comparisons and expandable FAQs.',
    'VFX artist portfolio': 'Bilingual gallery with particle hover previews. Eco mode reduces particles from 76,000 to 28,000.',
    'Abi Mobile': 'Next.js and TypeScript store with search, cart and simulated checkout.',
  },
}
