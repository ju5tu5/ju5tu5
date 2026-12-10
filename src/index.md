---
title: Entrance
eleventyExcludeFromCollections: true
---

<article>

Hi 🖖,

You have reached the digital garden of <span lang="nl">Justus Sturkenboom</span>, Philosophy/ Computer Science Lecturer at the #AUAS in the [Frontend Design & Development (FDND) Associate degree](https://fdnd.nl), the [Communication & Multimedia Design Bachelors degree](https://cmd-amsterdam.nl) and the [<span lang="nl">Denkerslab</span> applied philosophy minor](https://denkerslab.nl) programme... and i do some sketchnoting for fun.

## This website is supposed to be a digital garden...

...but i'm a lousy gardener spending all my time on other projects on [GitHub](https://github.com/ju5tu5/) and since recent times [Codeberg](https://codeberg.org/ju5tu5/). Maybe this is exactly what it means to cultivate a digital garden, always pruning, never finished. I'm proud to be a part of the [Digitaal Tuintje webring](https://digitaaltuintje.nl).

Although my garden is pretty small, it has been rebuilt a couple of times and of course i'm still not satisfied. I started out using static HTML and CSS, which was very satisfactory but missed some scripting features. I enjoy static but a solid build process and some syntactic sugar would be nice, so i went with [sveltekit](https://svelte.dev/docs/kit/introduction) afterwards. This tickled my framework fascination but deemed to be a total overkill for my small garden, like using a [Fendt 1100 Vario MT](https://www.fendt.com/int/agricultural-machinery/tractors/fendt-1100-vario-mt) in my 5,5x12m back yard, and above all it generated ugly code. So now i'm rebuilding using [11ty](https://www.11ty.dev/) as a static site generator...

I'd like to take some time to explain what a digital garden is... so you can expect that here in a while...

I've got a few things going so you can check out how to work with me on the [man page](/man) and change the whole layout as you see fit using my [diwhy?](/diwhy) experiment. I actually started <a href="/the-web-you-want/">writing</a> small essays and wonder if i'll keep doing this.

</article>

<!-- Hidden for christmas message
<canvas aria-label="Generative artwork: a cluster of vines slowly growing upward. Refresh or click for a new composition.">
    Your browser does not support canvas. Please imagine vines creeping up the page.
</canvas>
<script src="./assets/script/vines.js" defer></script>
-->

<!-- Happy Holidays -->
<svg viewBox="0, 0, 303, 403" id="holidays" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- Polka -->
    <pattern id="polka" width="6" height="6" patternUnits="userSpaceOnUse">
      <g fill="var(--color-highlight)">
        <circle cx="0" cy="0" r=".6"/>
        <circle cx="3" cy="3" r=".6"/>
        <circle cx="6" cy="0" r=".6"/>
        <circle cx="0" cy="6" r=".6"/>
        <circle cx="6" cy="6" r=".6"/>
      </g>
    </pattern>
    <!-- Horizontal dashes -->
    <pattern id="dash-horizontal" width="3" height="3" patternUnits="userSpaceOnUse">
      <rect width="3" height="1" style="fill: var(--color-highlight)"/>
    </pattern>
    <!-- Oblique dashes -->
    <pattern id="dash-oblique" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(225)">
      <rect width="1" height="3" style="fill: var(--color-highlight)"/>
    </pattern>
    <pattern id="dash-oblique-big" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(225)">
      <rect width="1" height="24" style="fill: var(--color-highlight)"/>
    </pattern>
    <pattern id="dash-oblique-alt" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="1" height="3" style="fill: var(--color-highlight)"/>
    </pattern>
    <!-- Vertical dashes -->
    <pattern id="dash-vertical" width="3" height="3" patternUnits="userSpaceOnUse">
      <rect width="1" height="3" style="fill: var(--color-highlight)"/>
    </pattern>
  </defs>

  <!-- Left Upper  -->
  <rect x="1.5" y="1.5" width="100" height="50" fill="var(--color-background)" />
  <rect x="1.5" y="1.5" width="100" height="50" fill="url(#dash-vertical)" />

  <!-- Background Mountains -->
  <polygon points="1.5,100 75,25 126.5,75 1.5,200" fill="var(--color-background)" />
  <line x1="50" y1="51.5" x2="103" y2="51.5" />
  <line x1="50" y1="51.5" x2="100" y2="100" />
  <line x1="30" y1="70" x2="70" y2="70" />

  <!-- Curvy Polka Rectangle -->
  <rect x="1.5" y="100" width="150" rx="50" ry="50" height="140" fill="url(#polka)"/>

  <!-- Sidebar -->
  <rect x="151.5" y="150" width="150" height="150" rx="50" ry="50" fill="url(#dash-vertical)"/>
  <rect x="200" y="50" width="101.5" height="150" fill="var(--color-background)"/>

  <!-- Oblique Bar top and bottom -->
  <polygon points="200,123 200,173 301.5,70 301.5,0 200,100" fill="var(--color-background)"/>
  <polygon points="200,280 301.5,178.5 301.5,200 200,300"  fill="var(--color-background)"/>

  <!-- Sidebar Polka Triangle -->
  <polygon points="200,200 280,200 200,280"  fill="var(--color-background)"/>
  <polygon points="200,200 280,200 200,280"  fill="url(#polka)"/>

  <!-- Two Patterned Roundrects -->
  <rect x="1.5" y="250" width="198.5" height="100"  rx="50" ry="50" fill="url(#dash-oblique-big)" />
  <rect x="1.5" y="350" width="200" height="100"  rx="50" ry="50" fill="url(#polka)" />

  <!-- Two Dashed Triangles -->
  <polygon points="200,300 200,350 150,350" fill="var(--color-background)"/>
  <polygon points="200,300 200,350 150,350" fill="url(#dash-oblique-alt)"/>
  <polygon points="250,350 250,401.5 200,401.5" fill="url(#dash-horizontal)" stroke-miterlimit="1"/>

  <!-- Lozenge -->
  <polygon points="150,350 301.5,350 250,350 200,401.5 100,401.5" fill="var(--color-background)"/>

  <!-- Gift -->
  <line x1="250" y1="401.5" x2="301.5" y2="350"/>
  <line x1="250" y1="350" x2="301.5" y2="401.5"/>
  <line x1="276" y1="350" x2="276" y2="401.5"/>
  <line x1="250" y1="375" x2="301" y2="375"/>
  <path d="M 280 360 Q 285 350, 275 350 T 265 342, 275 350" fill="transparent"/>
  <path d="M 270 360 Q 265 350, 275 350 T 285 342, 275 350" fill="transparent"/>

  <!-- Foreground Mountain -->
  <polygon points="1.5,200 200,1.5 250,50 200,50 200,300 1.5,300" fill="var(--color-background)"/>

  <!-- Tree -->
  <g class="tree">
    <line x1="140" y1="149" x2="140" y2="300" />
    <line x1="140" y1="150" x2="120" y2="170"/>
    <line x1="140" y1="150" x2="160" y2="170"/>
    <line x1="140" y1="160" x2="118" y2="180"/>
    <line x1="140" y1="160" x2="162" y2="180"/>
    <line x1="140" y1="170" x2="116" y2="190"/>
    <line x1="140" y1="170" x2="164" y2="190"/>
    <line x1="140" y1="180" x2="114" y2="200"/>
    <line x1="140" y1="180" x2="166" y2="200"/>
    <line x1="140" y1="190" x2="112" y2="210"/>
    <line x1="140" y1="190" x2="168" y2="210"/>
    <line x1="140" y1="200" x2="110" y2="220"/>
    <line x1="140" y1="200" x2="170" y2="220"/>
    <line x1="140" y1="210" x2="108" y2="230"/>
    <line x1="140" y1="210" x2="172" y2="230"/>
    <line x1="140" y1="220" x2="106" y2="240"/>
    <line x1="140" y1="220" x2="174" y2="240"/>
    <line x1="140" y1="230" x2="104" y2="250"/>
    <line x1="140" y1="230" x2="176" y2="250"/>
    <line x1="140" y1="240" x2="102" y2="260"/>
    <line x1="140" y1="240" x2="178" y2="260"/>
    <line x1="140" y1="250" x2="100" y2="270"/>
    <line x1="140" y1="250" x2="180" y2="270"/>
    <line x1="140" y1="260" x2="98" y2="280"/>
    <line x1="140" y1="260" x2="182" y2="280"/>
    <line x1="140" y1="270" x2="96" y2="290"/>
    <line x1="140" y1="270" x2="184" y2="290"/>
  </g>

  <!-- Text -->
  <text x="20" y="262" id="happyholidays">
    <tspan>Happy</tspan>
  </text>
  <text x="20" y="280" id="happyholidays">
    <tspan>Holidays</tspan>
  </text>

  <!-- Bulbs LTR -->
  <line x1="40" y1="160" x2="40" y2="200"/>
  <circle cx="40" cy="200" r="5" fill="var(--color-background)"/>

  <line x1="70" y1="130" x2="70" y2="170"/>
  <circle cx="70" cy="170" r="5" fill="var(--color-background)"/>

  <line x1="140" y1="0" x2="140" y2="30"/>
  <circle cx="140" cy="30" r="5" fill="var(--color-background)"/>

  <line x1="170" y1="0" x2="170" y2="60"/>
  <circle cx="170" cy="60" r="5" fill="var(--color-background)"/>

  <line x1="240" y1="100" x2="240" y2="170"/>
  <circle cx="240" cy="170" r="5" fill="var(--color-background)"/>

  <line x1="260" y1="100" x2="260" y2="140"/>
  <circle cx="260" cy="140" r="5" fill="var(--color-background)"/>

  <!-- Sun -->
  <circle cx="250" cy="53" r="50" fill="var(--color-background)" />
  <circle cx="250" cy="53" r="50" fill="url(#polka)" mask="url(#ring-cut)"/>
  <circle cx="250" cy="53" r="35" fill="var(--color-background)" />
  <circle cx="250" cy="53" r="35" fill="url(#dash-oblique)" />

  <!-- Frame -->
  <rect x="1.5" y="1.5" width="300" height="400" fill="transparent"/>
</svg>

<style>
  #holidays {
    & > * {
      stroke: var(--color-highlight);
      stroke-width: 3;
    }
    #polka, 
    #dash-horizontal,
    #dash-oblique,
    #dash-oblique-alt,
    #dash-vertical,
    #happyholidays {
      stroke-width: 0;
    }
    #happyholidays {
      font-weight: bold;
      fill: var(--color-highlight);
    }
  }

  @media (min-width: 30rem) {
    main {
      place-items: end;
    }
    article {
      grid-column: 7 / -1;
    }
    #holidays {
      grid-column: 1 / 7;
      grid-row: 1;
    }
  }
</style>
