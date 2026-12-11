import prettier from 'prettier'
import rssPlugin from '@11ty/eleventy-plugin-rss'
import footnote_plugin from 'markdown-it-footnote'
import mmdcitation_plugin from './src/assets/script/markdown-it-mmdcitation.js'

export default async function (config) {
  config.addPassthroughCopy('./src/assets')
  config.addWatchTarget('./src/assets')

  config.setInputDirectory('src')
  config.setIncludesDirectory('includes')
  config.setOutputDirectory('build')
  config.setTemplateFormats(['html', 'njk', 'md'])

  config.amendLibrary('md', (mdLib) => mdLib.use(footnote_plugin))
  config.amendLibrary('md', (mdLib) => mdLib.use(mmdcitation_plugin))
  config.amendLibrary('md', (mdLib) => mdLib.use(offsetHeadings))

  config.addTransform('prettier', (content, outputPath) =>
    outputPath.endsWith('.html')
      ? prettier.format(content, { parser: 'html' })
      : content,
  )

  config.addCollection('menu', (collection) =>
    collection.getFilteredByGlob(['*/*.md', '*/*.html']),
  )

  config.addShortcode('year', () => `${new Date().getFullYear()}`)
  config.addGlobalData('layout', 'base.njk')

  config.addPlugin(rssPlugin)
}

/**
 * Offset heading levels by 1 so we can normally use # title in our markdown files
 * @param {*} md, the MarkdownIt object, passed automagically in 11ty
 * @param {*} offset (optional) the levels offset we want, normally one
 */
function offsetHeadings(md, offset = 1) {
  md.core.ruler.push('offset_headings', (state) => {
    for (const token of state.tokens) {
      if (token.type === 'heading_open' || token.type === 'heading_close') {
        const currentLevel = Number(token.tag.slice(1))
        const nextLevel = Math.min(6, Math.max(1, currentLevel + offset))
        token.tag = `h${nextLevel}`
      }
    }
  })
}
