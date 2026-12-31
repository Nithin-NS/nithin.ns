<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { startPixelSweep } from './pixelSweep.js'

const menuOpen = ref(false)
const sending = ref(false)
const formMessage = ref('')
const formState = ref('')
const form = ref({ name: '', email: '', projectType: '', message: '', website: '' })
const pixelCanvas = ref(null)
const portraitImage = ref(null)
const activeProject = ref(null)
const readyProject = ref(null)
const toolkits = [
  { name: 'Vue.js', image: '/toolkits/vue.webp' },
  { name: 'Laravel', image: '/toolkits/laravel.webp' },
  { name: 'WordPress', image: '/toolkits/wordpress.webp' },
  { name: 'Nuxt', image: '/toolkits/nuxt.webp' },
  { name: 'Node.js', image: '/toolkits/node.webp' },
  { name: 'WooCommerce', image: '/toolkits/woocommerce.webp' },
  { name: 'Tailwind CSS', image: '/toolkits/tailwind.webp' },
]
const projectTypes = [
  'WordPress website',
  'Custom web application',
  'Vue / Nuxt application',
  'WooCommerce store',
  'Website redesign',
  'Maintenance & optimization',
  'Other',
]
let stopPixelSweep = () => {}

const projects = [
  { title: 'FileKit', type: 'Browser-local file tools', description: 'Fast, private tools for converting and compressing files directly in the browser.', contribution: 'Nuxt 4 · Vue 3 · TypeScript · Tailwind CSS 4', image: '/works/filekit/FileKit-Showcase.webp', video: '/works/filekit/FileKit-Matched-Gradient.mp4', alt: 'Preview of the FileKit browser-local file tools interface', url: 'https://filekit-lime.vercel.app/' },
  { title: 'Cleffex', type: 'Corporate website', description: 'WordPress development and ongoing maintenance for an AI solutions company.', contribution: 'WordPress development · Maintenance', image: '/works/cleffex/Cleffex-Showcase.webp', video: '/works/cleffex/Cleffex-Matched-Gradient.mp4', alt: 'Preview of the Cleffex website', url: 'https://www.cleffex.com' },
  { title: 'Danisense', type: 'Commerce & product experience', description: 'A product focused WooCommerce build using Elementor Pro and custom plugins.', contribution: 'WooCommerce · Elementor Pro · Custom plugins', image: '/works/danisense/Danisense-Showcase.webp', video: '/works/danisense/Danisense-Updated-Margins.mp4', alt: 'Preview of the Danisense website', url: 'https://danisense.com' },
  { title: 'Broadcom', type: 'Business website', description: 'A responsive website for a technical solutions business in Abu Dhabi.', contribution: 'Responsive website', image: '/works/broadcome/Broadcom-UAE-Clean-Showcase.webp', video: '/works/broadcome/Broadcom-UAE-Clean-Walkthrough.mp4', alt: 'Preview of the Broadcom Technical Concepts website', url: 'https://www.broadcomuae.com' },
  { title: 'Bridge Global', type: 'Careers portal', description: 'A custom WordPress theme for a careers experience built around clear job discovery.', contribution: 'Custom WordPress theme', image: '/works/bridge-careers/Bridge-Careers-Showcase.webp', video: '/works/bridge-careers/Bridge-Careers-Zoom-Walkthrough.mp4', alt: 'Preview of the Bridge Global careers website', url: 'https://careers.bridge-global.com' },
  { title: 'Ekipa', type: 'Consultancy website', description: 'WordPress development for an agile and AI consultancy website.', contribution: 'WordPress development', image: '/works/ekipa/Ekipa-Showcase.webp', video: '/works/ekipa/Ekipa-Zoom-Walkthrough.mp4', alt: 'Preview of the Ekipa consultancy website', url: 'https://ekipa.co/' },
]

function showProjectVideo(title) {
  if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return
  readyProject.value = null
  activeProject.value = title
}

function hideProjectVideo() {
  activeProject.value = null
  readyProject.value = null
}

const skillGroups = [
  { name: 'Frontend', items: 'Vue.js / Nuxt.js / Tailwind CSS' },
  { name: 'Backend', items: 'Laravel / Node.js / MySQL' },
  { name: 'CMS & commerce', items: 'WordPress / WooCommerce / Elementor Pro' },
  { name: 'Custom builds', items: 'Theme development / Plugin development / Integrations' },
]

const experience = [
  { role: 'Senior Software Programmer', company: 'Bridge Global', years: '2021–2026', url: 'https://www.bridge-global.com' },
  { role: 'Laravel Developer', company: 'ChargeMOD', years: '2021', url: 'https://chargemod.com/' },
  { role: 'Graphic Web Designer', company: 'Ellar Graphics', years: '2018–2021' },
  { role: 'PHP Developer', company: 'BTC LLC (Broadcom)', years: '2016–2018', url: 'https://www.broadcomuae.com/' },
  { role: 'Graphic Web Designer', company: 'Ellar Graphics', years: '2015–2016' },
]

function closeMenu() { menuOpen.value = false }
function onKeydown(event) { if (event.key === 'Escape') closeMenu() }
onMounted(async () => {
  window.addEventListener('keydown', onKeydown)
  const image = portraitImage.value
  if (image) {
    try { await image.decode() } catch { /* Keep the static portrait if loading fails. */ }
    if (pixelCanvas.value && image.isConnected && image.naturalWidth) stopPixelSweep = startPixelSweep(pixelCanvas.value, image)
  }
})
onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  stopPixelSweep()
})

async function submitForm() {
  if (sending.value) return
  sending.value = true
  formMessage.value = ''
  formState.value = ''
  try {
    const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form.value) })
    const data = await response.json().catch(() => { throw new Error('The contact service is unavailable in this preview. Please email me directly.') })
    if (!response.ok || !data.ok) throw new Error(data.error || 'The message could not be sent.')
    formState.value = data.receiptSent === false ? 'warning' : 'success'
    formMessage.value = data.receiptSent === false
      ? 'Your message reached my inbox. I could not send a confirmation email, but you do not need to resend your message.'
      : 'Thanks — your message has been sent. A confirmation email is on its way.'
    form.value = { name: '', email: '', projectType: '', message: '', website: '' }
  } catch (error) {
    formState.value = 'error'
    formMessage.value = error.message || 'The message could not be sent.'
  } finally { sending.value = false }
}
</script>

<template>
  <div id="top" class="site-shell">
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header">
      <div class="container header-inner">
        <a class="brand" href="#top" aria-label="Nithin N S, back to top" @click="closeMenu"><span class="brand-mark">&lt;N /&gt;</span><span class="brand-name">Nithin.N.S</span></a>
        <nav class="desktop-nav" aria-label="Main navigation"><a href="#about"><span aria-hidden="true">//</span> about</a><a href="#work"><span aria-hidden="true">//</span> work</a><a href="#stack"><span aria-hidden="true">//</span> stack</a><a href="#contact"><span aria-hidden="true">//</span> contact</a></nav>
        <a class="header-contact" href="mailto:nithin.sivan.1990@gmail.com">Let's connect <span aria-hidden="true">↗</span></a>
        <button class="menu-toggle" type="button" :aria-expanded="menuOpen" aria-controls="mobile-nav" :aria-label="menuOpen ? 'Close menu' : 'Open menu'" @click="menuOpen = !menuOpen"><span></span><span></span></button>
      </div>
      <nav v-if="menuOpen" id="mobile-nav" class="mobile-nav" aria-label="Mobile navigation"><a href="#about" @click="closeMenu"><span aria-hidden="true">//</span> about</a><a href="#work" @click="closeMenu"><span aria-hidden="true">//</span> work</a><a href="#stack" @click="closeMenu"><span aria-hidden="true">//</span> stack</a><a href="#contact" @click="closeMenu"><span aria-hidden="true">//</span> contact</a></nav>
    </header>

    <main id="main">
      <section class="hero" aria-labelledby="hero-title">
        <div class="hero-grid container">
          <div class="hero-copy">
            <p class="command-line hero-enter hero-enter-1"><span class="prompt-sign">$</span> who am i<span class="command-caret" aria-hidden="true">_</span></p>
            <h1 id="hero-title" class="hero-enter hero-enter-2">Nithin<span class="hero-period">.</span>N<span class="hero-period">.</span>S</h1>
            <div class="role-line hero-enter hero-enter-3"><span class="prompt-sign">&gt;</span> <span class="typed-role">full-stack web developer</span><span class="role-caret" aria-hidden="true"></span></div>
            <p class="hero-description hero-enter hero-enter-4">I build thoughtful websites, web apps, and commerce experiences. From Laravel backends to Vue interfaces and custom WordPress builds, I turn complex requirements into useful digital products.</p>
            <div class="hero-actions hero-enter hero-enter-5"><a class="primary-button" href="#work">Explore my work <span aria-hidden="true">↗</span></a><a class="secondary-link" href="#contact">Get in touch <span aria-hidden="true">→</span></a></div>
          </div>
          <div class="portrait-scene hero-enter hero-enter-3">
            <div class="portrait-window"><div class="window-bar"><span class="window-dots" aria-hidden="true"><i></i><i></i><i></i></span><span>nithin_profile.webp</span><span class="window-bar-end">×</span></div><div class="portrait-frame"><img ref="portraitImage" src="/images/nithin-pixel.webp" alt="Pixel art portrait of Nithin N S" width="1000" height="1000" fetchpriority="high" /><canvas ref="pixelCanvas" class="pixel-sweep" aria-hidden="true"></canvas><div class="portrait-scan" aria-hidden="true"></div></div><div class="portrait-meta"><span><span class="online-dot" aria-hidden="true"></span> developer.exe running</span><span>10+ years // web</span></div></div>
            <div class="floating-code" aria-hidden="true"><span>const developer = {</span><span>&nbsp;&nbsp;name: 'Nithin',</span><span>&nbsp;&nbsp;focus: 'the web'</span><span>}</span></div>
          </div>
        </div>
        <div class="container hero-status"><span class="status-copy">BASED ON EXPERIENCE, BUILT FOR WHAT'S NEXT</span><div class="toolkit-carousel" aria-label="Tools I work with"><div class="toolkit-track"><div v-for="copy in 2" :key="copy" class="toolkit-group" :aria-hidden="copy === 2"><div v-for="tool in toolkits" :key="tool.name" class="toolkit-item"><img :src="tool.image" alt="" width="96" height="96" /><span>{{ tool.name }}</span></div></div></div></div><span class="status-scroll">SCROLL TO EXPLORE <span aria-hidden="true">↓</span></span></div>
      </section>

      <section id="about" class="about-section section-space" aria-labelledby="about-title">
        <div class="container">
          <div class="about-layout">
            <div class="section-intro"><span class="section-path">~/about</span><h2 id="about-title">Building for the web<br /><em>for over a decade.</em></h2></div>
            <div class="about-text">
              <p>I’m Nithin, a full-stack web developer with 10+ years of experience across product interfaces, content platforms, and online stores.</p>
              <p>My work spans modern JavaScript applications and the WordPress ecosystem. I enjoy the parts of a project where good engineering and clear design meet.</p>
              <a class="inline-link" href="mailto:nithin.sivan.1990@gmail.com">Let's build something together <span aria-hidden="true">↗</span></a>
              <div class="profile-links">
                <a class="cv-link" href="/Nithin-NS-CV.pdf" download="Nithin-NS-CV.pdf" type="application/pdf">Download CV <span aria-hidden="true">↓</span></a>
                <a href="https://www.fiverr.com/s/YLeb54l" target="_blank" rel="noopener noreferrer">Fiverr <span aria-hidden="true">↗</span></a>
                <a href="https://www.upwork.com/freelancers/nithinn10" target="_blank" rel="noopener noreferrer">Upwork <span aria-hidden="true">↗</span></a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="experience" class="experience-section section-space" aria-labelledby="experience-title">
        <div class="container stack-layout experience-layout">
          <div class="experience-copy"><span class="section-path">~/experience</span><h2 id="experience-title">Professional<br /><em>experience.</em></h2></div>
          <ol class="experience-list stack-list">
            <li v-for="(job, index) in experience" :key="`${job.company}-${job.years}`" class="experience-row stack-row">
              <span class="stack-number" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
              <div class="experience-details">
                <h3>{{ job.role }}</h3>
                <div class="experience-meta">
                  <a v-if="job.url" :href="job.url" target="_blank" rel="noopener noreferrer">{{ job.company }} <span aria-hidden="true">↗</span></a>
                  <span v-else>{{ job.company }}</span>
                  <span class="experience-years">{{ job.years }}</span>
                </div>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section id="work" class="work-section section-space" aria-labelledby="work-title">
        <div class="container">
          <div class="section-heading"><div><span class="section-path">~/projects</span><h2 id="work-title">Personal &amp; client<br /><em>projects.</em></h2></div><p>A selection of websites and applications I’ve developed and supported.</p></div>
          <div class="project-grid">
            <article v-for="(project, index) in projects" :key="project.title" class="project-card" @mouseenter="showProjectVideo(project.title)" @mouseleave="hideProjectVideo">
              <div class="project-preview">
                <img :src="project.image" :alt="project.alt" width="640" height="480" loading="lazy" decoding="async" />
                <video v-if="activeProject === project.title" :src="project.video" :class="{ 'is-ready': readyProject === project.title }" autoplay muted loop playsinline preload="none" aria-hidden="true" @playing="readyProject = project.title"></video>
              </div>
              <div class="project-info"><div class="project-heading"><div><span class="project-index">{{ String(index + 1).padStart(2, '0') }} / {{ project.type }}</span><h3>{{ project.title }}</h3></div><a :href="project.url" target="_blank" rel="noopener noreferrer" :aria-label="`Visit ${project.title} website (opens in a new tab)`" class="project-arrow">↗</a></div><p>{{ project.description }}</p><div class="project-contribution">{{ project.contribution }}</div></div>
            </article>
          </div>
        </div>
      </section>

      <section id="stack" class="stack-section section-space" aria-labelledby="stack-title"><div class="container stack-layout"><div class="stack-copy"><span class="section-path">~/toolkit</span><h2 id="stack-title">The tools behind<br /><em>the work.</em></h2><p>Flexible across the stack, with deep experience in custom WordPress development and modern web applications.</p><div class="stack-command"><span class="prompt-sign">$</span> skills --list<span class="command-caret" aria-hidden="true">_</span></div></div><div class="stack-list"><div v-for="(group, index) in skillGroups" :key="group.name" class="stack-row"><span class="stack-number">{{ String(index + 1).padStart(2, '0') }}</span><div><h3>{{ group.name }}</h3><p>{{ group.items }}</p></div><span class="stack-plus" aria-hidden="true">+</span></div></div></div></section>

      <section id="contact" class="contact-section section-space" aria-labelledby="contact-title"><div class="container contact-layout"><div class="contact-copy"><span class="section-path">~/contact</span><h2 id="contact-title">Have something<br /><em>in mind?</em></h2><p>Tell me what you’re building. Your message goes directly to my inbox.</p><a class="email-link" href="mailto:nithin.sivan.1990@gmail.com">nithin.sivan.1990@gmail.com <span aria-hidden="true">↗</span></a></div><div class="contact-terminal"><div class="window-bar"><span class="window-dots" aria-hidden="true"><i></i><i></i><i></i></span><span>new_message.sh</span><span class="window-bar-end">×</span></div><form class="contact-form" @submit.prevent="submitForm"><p class="form-command"><span class="prompt-sign">$</span> send --to nithin</p><div class="field-grid"><label>Your name <input v-model="form.name" name="name" type="text" autocomplete="name" placeholder="Your name" minlength="2" maxlength="100" required /></label><label>Email address <input v-model="form.email" name="email" type="email" autocomplete="email" placeholder="you@example.com" maxlength="254" required /></label></div><label class="project-type-label">Project type <select v-model="form.projectType" name="projectType" required><option value="" disabled>Select a project type</option><option v-for="type in projectTypes" :key="type" :value="type">{{ type }}</option></select></label><label>Your message <textarea v-model="form.message" name="message" placeholder="Tell me a little about your project..." rows="5" minlength="10" maxlength="5000" required></textarea></label><label class="honeypot" aria-hidden="true">Website <input v-model="form.website" name="website" type="text" tabindex="-1" autocomplete="off" /></label><div class="form-bottom"><span>DIRECT TO MY INBOX</span><button class="primary-button" type="submit" :disabled="sending">{{ sending ? 'Sending…' : 'Send message' }} <span aria-hidden="true">↗</span></button></div><p v-if="formMessage" class="form-feedback" :class="formState" role="status">{{ formMessage }} <a v-if="formState === 'error'" href="mailto:nithin.sivan.1990@gmail.com">Email me directly ↗</a></p></form></div></div></section>
    </main>

    <footer class="site-footer"><div class="container footer-inner"><a class="footer-brand" href="#top">&lt;N /&gt; Nithin.N.S</a><span>© {{ new Date().getFullYear() }} NITHIN.N.S</span><a href="#top">Back to top ↑</a></div></footer>
  </div>
</template>
