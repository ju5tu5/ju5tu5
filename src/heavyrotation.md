---
title: Heavy rotation
date: 2026-11-10
tags: article
---

# Music in heavy rotation

{% if heavyRotation.albums.size > 0 -%}
  <p>My most played albums on Apple Music over the {{ heavyRotation.period }}.</p>
  {%- for album in heavyRotation.albums %}
    <section>
      <h3><cite>{{ album.title | escape }}</cite> <span>by {{ album.artist | escape }}</span></h3>
      {%- if album.image != "" %}
        <img src="{{ album.image | escape }}" alt="Album artwork of {{ album.title | escape }} by {{ album.artist | escape }}" width="300" height="300" loading="lazy">
      {%- endif %}
    </section>
  {%- endfor %}
{%- else -%}
  <p>Nothing to show right now, have a look at <a href="https://www.last.fm/user/ju5tu5nl">my Last.fm profile</a> instead.</p>
{%- endif %}

<style>
  main > article {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: subgrid;
    
    &> h2 {
      grid-column: 1 / -1;
    }
    
    &> p {
      grid-column: 1 / -1;
    }
  }
  
  section {
    grid-column: span 12;
    @media (min-width: 30rem) {
      grid-column: span 6;
    }
    @media (min-width: 45rem) {
      grid-column: span 4;
    }
    @media (min-width: 60rem) {
      grid-column: span 3;
    }
    @media (min-width: 75rem) {
      grid-column: span 2;
    }

    display: grid;
    grid-template-areas: "stack";
    overflow: hidden;

    & * {
      margin: 0;
      grid-area: stack;
    }

    h3 {
      position: relative;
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
        font-size: .8em;
        font-weight: normal;
        font-style: italic;
      }
    }
    img {
      width: 100%; 
      height: 100%;
      aspect-ratio: 1;
      object-fit: cover;
    }
  }

</style>
