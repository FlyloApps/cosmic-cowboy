import { defineConfig, fontProviders } from 'astro/config'

export default defineConfig({
  devToolbar: { enabled: false },
  // Astro fetches these two fonts when it builds and serves them from the site itself, so a
  // page never calls Google. It also sizes the stand-in font to match, so the words do not
  // jump when the real font arrives. Each one becomes the CSS variable named here.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Caprasimo',
      cssVariable: '--display',
      weights: [400],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Cooper Black', 'Georgia', 'serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Atkinson Hyperlegible Next',
      cssVariable: '--text',
      // One file that covers every weight from regular to bold.
      weights: ['400 700'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Verdana', 'sans-serif'],
    },
  ],
})
