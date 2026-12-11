---
title: Heavy rotation
date: 2026-11-10
tags: article
---

# Music in heavy rotation

{% if heavyRotation.albums.size > 0 -%}
  <p>My most played albums on Apple Music over the {{ heavyRotation.period }}.</p>
  <section class="heavyrotation">
  {%- for album in heavyRotation.albums %}
      <article>
        <h3><cite>{{ album.title | escape }}</cite> <span>by {{ album.artist | escape }}</span></h3>
        {%- if album.image != "" %}
          <img src="{{ album.image | escape }}" alt="Album artwork of {{ album.title | escape }} by {{ album.artist | escape }}" width="300" height="300" loading="lazy">
        {%- endif %}
      </article>
  {%- endfor %}
  </section>
{%- else -%}
  <p>Nothing to show right now, have a look at <a href="https://www.last.fm/user/ju5tu5nl">my Last.fm profile</a> instead.</p>
{%- endif %}

<style>
  main > article {
    grid-column: 1 / -1;
    justify-self: stretch;
  }

  section.heavyrotation {
    --fads-colls: 1;
    display: grid;
    grid-template-columns: repeat(var(--fads-colls), 1fr);
    gap: var(--gap);

    /* 15 albums fill 1, 3 or 5 columns without leftovers */
    @media (min-width: 30rem) {
      --fads-colls: 3;
    }
    @media (min-width: 60rem) {
      --fads-colls: 5;
    }

    article {
      display: grid;
      grid-template-areas: 'stack';
      margin: 0;
      aspect-ratio: 1;
      background: var(--light);
      overflow: hidden;

      > * {
        grid-area: stack;
        margin: 0;
      }
    }

    h3 {
      position: relative;
      z-index: 1;
      align-self: start;
      padding: calc(var(--gap) / 2) calc(var(--gap) / 2) calc(var(--gap) * 2);
      background: linear-gradient(
        hsl(from var(--color-background) h s l / 0.8),
        hsl(from var(--color-background) h s l / 0.4) 60%,
        transparent
      );
      font-size: 1rem;
      line-height: 1.25;
      text-shadow:
        -1px 1px 1px var(--color-background),
        0 0 0.2em var(--color-background),
        0 0 0.4em var(--color-background),
        0 0 0.6em var(--color-background);

      cite {
        display: block;
        font-style: normal;
      }

      span {
        display: block;
        margin: 0;
        font-size: 0.8em;
        font-weight: normal;
        font-style: italic;
      }
    }

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
</style>
