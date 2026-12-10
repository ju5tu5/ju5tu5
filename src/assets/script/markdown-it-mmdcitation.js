// Process MultiMarkdown citations
//
//   definition:  [#Foucault, 1978]: Foucault, M. (1978). The History of ...
//   reference:   [#Foucault, 1978]          -> (Foucault, 1978)
//   with locator [p11][#Foucault, 1978]     -> (Foucault, 1978, p11)
//
// Only cited works end up in the bibliography, sorted alphabetically by label.
//
'use strict'

const HTML_REPLACEMENTS = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
}

/* MARK: Helpers
 */

/**
 * Escape `&`, `<`, `>` and `"` so arbitrary citation text (labels, locators)
 * can be inlined into HTML attributes and text content safely.
 *
 * @param {string} str - Raw text to escape.
 * @returns {string} The escaped text.
 */
function escapeHtml(str) {
  return /[&<>"]/.test(str)
    ? str.replace(/[&<>"]/g, (ch) => HTML_REPLACEMENTS[ch])
    : str
}

/**
 * Turn a citation label like `'Torres, É.P. 2026'` into `'torres-e-p-2026'`
 * so it can be used in an id attribute and stays readable in the url bar.
 *
 * @param {string} label - The citation label as written in the markdown source.
 * @returns {string} A lowercase, hyphen-separated, ASCII-only slug.
 */
function slugify(label) {
  return label
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * Build a single markdown-it token.
 *
 * @param {import('markdown-it/lib/token').default} TokenCtor - The `state.Token` constructor from the active markdown-it instance.
 * @param {string} type - The token type, e.g. `'citation_open'`.
 * @param {number} nesting - `1` to open, `-1` to close, `0` for a self-closing token.
 * @param {object} [meta] - Optional `meta` payload to attach to the token.
 * @returns {import('markdown-it/lib/token').default} The new token.
 */
function makeToken(TokenCtor, type, nesting, meta) {
  const token = new TokenCtor(type, '', nesting)
  if (meta) token.meta = meta
  return token
}

/**
 * Split a document's tokens into the body (with citation definitions
 * removed) and a lookup of each definition's own content tokens, keyed by
 * `:label`. Mirrors what markdown-it-footnote's `footnote_tail` does with
 * `footnote_reference_open`/`close`, but as a pure function: it leaves the
 * input `tokens` array untouched and returns new data instead of mutating
 * `state.tokens` in place.
 *
 * @param {import('markdown-it/lib/token').default[]} tokens - The full document token stream, including citation definitions.
 * @returns {{body: import('markdown-it/lib/token').default[], refTokens: Object<string, import('markdown-it/lib/token').default[]>}} The tokens with definitions lifted out, and each definition's tokens by `:label`.
 */
function splitOutCitationDefinitions(tokens) {
  const refTokens = {}
  let current = null
  let currentLabel = null

  const body = tokens.filter((tok) => {
    if (tok.type === 'citation_reference_open') {
      current = []
      currentLabel = tok.meta.label
      return false
    }
    if (tok.type === 'citation_reference_close') {
      // prepend ':' to avoid conflict with Object.prototype members
      refTokens[`:${currentLabel}`] = current
      current = null
      return false
    }
    if (current) {
      current.push(tok)
      return false
    }
    return true
  })

  return { body, refTokens }
}

/**
 * The works that were actually cited, alphabetically by label.
 *
 * @param {{label: string, count: number}[]} list - `state.env.citations.list`, indexed by citation id.
 * @returns {{label: string, count: number, id: number}[]} The same entries, each tagged with its id and sorted by label.
 */
function sortedCitationEntries(list) {
  return list
    .map((item, id) => ({ ...item, id }))
    .sort((a, b) => a.label.localeCompare(b.label))
}

/* MARK: Tokens
 */

/**
 * Build the token sequence for one bibliography entry: its opening `citation_open`,
 * the definition's own content tokens (if any), one `citation_anchor` backref per
 * in-text occurrence, and the closing `citation_close`. The backrefs are kept inside
 * the entry's last paragraph, matching markdown-it-footnote's layout.
 *
 * @param {import('markdown-it/lib/token').default} TokenCtor - The `state.Token` constructor from the active markdown-it instance.
 * @param {{label: string, count: number, id: number}} entry - The bibliography entry to render.
 * @param {import('markdown-it/lib/token').default[]} [defTokens] - The citation definition's own content tokens, if one was written.
 * @returns {import('markdown-it/lib/token').default[]} The tokens for this entry, including its open/close pair.
 */
function buildBibliographyEntryTokens(TokenCtor, entry, defTokens) {
  const tokens = [
    makeToken(TokenCtor, 'citation_open', 1, {
      id: entry.id,
      label: entry.label,
    }),
    ...(defTokens ?? []),
  ]

  // keep the backrefs inside the last paragraph of the entry
  const lastParagraph =
    tokens[tokens.length - 1].type === 'paragraph_close' ? tokens.pop() : null

  const occurrences = entry.count > 0 ? entry.count : 1
  for (let j = 0; j < occurrences; j++) {
    tokens.push(
      makeToken(TokenCtor, 'citation_anchor', 0, {
        id: entry.id,
        subId: j,
        label: entry.label,
      }),
    )
  }

  if (lastParagraph) tokens.push(lastParagraph)
  tokens.push(makeToken(TokenCtor, 'citation_close', -1))

  return tokens
}

/**
 * Build the full bibliography token sequence: the `citation_block_open` wrapper,
 * every cited entry (sorted alphabetically), and the closing `citation_block_close`.
 *
 * @param {import('markdown-it/lib/token').default} TokenCtor - The `state.Token` constructor from the active markdown-it instance.
 * @param {{label: string, count: number}[]} list - `state.env.citations.list`, indexed by citation id.
 * @param {Object<string, import('markdown-it/lib/token').default[]>} refTokens - Each definition's content tokens, by `:label`, as returned by {@link splitOutCitationDefinitions}.
 * @returns {import('markdown-it/lib/token').default[]} The tokens to append to the document.
 */
function buildBibliographyTokens(TokenCtor, list, refTokens) {
  const entries = sortedCitationEntries(list)

  return [
    makeToken(TokenCtor, 'citation_block_open', 1),
    ...entries.flatMap((entry) =>
      buildBibliographyEntryTokens(
        TokenCtor,
        entry,
        refTokens[`:${entry.label}`],
      ),
    ),
    makeToken(TokenCtor, 'citation_block_close', -1),
  ]
}

/* MARK: Plugin
 */

/**
 * markdown-it plugin that adds MultiMarkdown-style citations:
 * `[#Label]` references and `[#Label]: ...` definitions, with an optional
 * `[locator][#Label]` form for page/section references. Cited works are
 * collected and rendered as a bibliography at the end of the document,
 * mirroring how markdown-it-footnote collects footnotes.
 *
 * @param {import('markdown-it')} md - The markdown-it instance to extend.
 * @returns {void}
 */
export default function mmdcitation_plugin(md) {
  const parseLinkLabel = md.helpers.parseLinkLabel
  const isSpace = md.utils.isSpace

  // Pass render functions
  md.renderer.rules.citation_ref = render_citation_ref
  md.renderer.rules.citation_block_open = render_citation_block_open
  md.renderer.rules.citation_block_close = render_citation_block_close
  md.renderer.rules.citation_open = render_citation_open
  md.renderer.rules.citation_close = render_citation_close
  md.renderer.rules.citation_anchor = render_citation_anchor

  // helpers (only used in other rules, no tokens are attached to those)
  md.renderer.rules.citation_caption = render_citation_caption
  md.renderer.rules.citation_anchor_name = render_citation_anchor_name

  /**
   * Block rule: parse a citation definition, e.g. `[#Foucault, 1978]: ...`.
   * Registers the label in `state.env.citations.refs` and tokenizes the
   * definition body (which may span multiple indented lines) between a
   * `citation_reference_open`/`citation_reference_close` token pair, the
   * same way markdown-it-footnote handles `[^label]: ...` definitions.
   *
   * @param {import('markdown-it/lib/rules_block/state_block').default} state - Block parser state.
   * @param {number} startLine - Index of the line to try parsing as a definition.
   * @param {number} endLine - Index of the last line available to the parser.
   * @param {boolean} silent - When true, only validate the match without emitting tokens.
   * @returns {boolean} Whether a citation definition was found at `startLine`.
   */
  function citation_def(state, startLine, endLine, silent) {
    const start = state.bMarks[startLine] + state.tShift[startLine]
    const max = state.eMarks[startLine]

    if (start + 4 > max /* [#x]: */) return false
    if (state.src.charCodeAt(start) !== 0x5b /* [ */) return false
    if (state.src.charCodeAt(start + 1) !== 0x23 /* # */) return false

    let pos
    for (pos = start + 2; pos < max; pos++) {
      if (state.src.charCodeAt(pos) === 0x5d /* ] */) {
        break
      }
    }

    if (pos === start + 2) return false // no empty citation labels
    if (pos + 1 >= max || state.src.charCodeAt(++pos) !== 0x3a /* : */)
      return false
    if (silent) return true
    pos++

    if (!state.env.citations) state.env.citations = {}
    if (!state.env.citations.refs) state.env.citations.refs = {}

    const label = state.src.slice(start + 2, pos - 2)
    state.env.citations.refs[`:${label}`] = -1

    const token_citation_reference_open = makeToken(
      state.Token,
      'citation_reference_open',
      1,
      { label },
    )
    token_citation_reference_open.level = state.level++
    state.tokens.push(token_citation_reference_open)

    const oldBMark = state.bMarks[startLine]
    const oldTShift = state.tShift[startLine]
    const oldSCount = state.sCount[startLine]
    const oldParentType = state.parentType

    const posAfterColon = pos
    const initial =
      state.sCount[startLine] +
      pos -
      (state.bMarks[startLine] + state.tShift[startLine])
    let offset = initial

    while (pos < max) {
      const ch = state.src.charCodeAt(pos)

      if (isSpace(ch)) {
        if (ch === 0x09) {
          offset += 4 - (offset % 4)
        } else {
          offset++
        }
      } else {
        break
      }

      pos++
    }

    state.tShift[startLine] = pos - posAfterColon
    state.sCount[startLine] = offset - initial
    state.bMarks[startLine] = posAfterColon
    state.blkIndent += 4
    state.parentType = 'citation'

    if (state.sCount[startLine] < state.blkIndent) {
      state.sCount[startLine] += state.blkIndent
    }

    state.md.block.tokenize(state, startLine, endLine, true)

    state.parentType = oldParentType
    state.blkIndent -= 4
    state.tShift[startLine] = oldTShift
    state.sCount[startLine] = oldSCount
    state.bMarks[startLine] = oldBMark

    const token_citation_reference_close = makeToken(
      state.Token,
      'citation_reference_close',
      -1,
    )
    token_citation_reference_close.level = --state.level
    state.tokens.push(token_citation_reference_close)

    return true
  }

  /**
   * Inline rule: parse a citation reference, either bare (`[#Label]`) or
   * with a locator (`[locator][#Label]`). Only matches labels that were
   * already registered by {@link citation_def}; unknown labels are left
   * untouched so they fall through to other inline rules (e.g. links).
   * Pushes a `citation_ref` token carrying the citation's id, per-label
   * occurrence count (`subId`), label and locator.
   *
   * @param {import('markdown-it/lib/rules_inline/state_inline').default} state - Inline parser state.
   * @param {boolean} silent - When true, only validate the match without emitting a token.
   * @returns {boolean} Whether a citation reference was found at `state.pos`.
   */
  function citation_ref(state, silent) {
    const max = state.posMax
    const start = state.pos

    // should be at least 4 chars - "[#x]"
    if (start + 3 > max) return false

    if (!state.env.citations || !state.env.citations.refs) return false
    if (state.src.charCodeAt(start) !== 0x5b /* [ */) return false

    let locator = ''
    let hashPos = start + 1

    if (state.src.charCodeAt(hashPos) !== 0x23 /* # */) {
      // not a bare reference, so try the "[locator][#label]" form
      const locatorEnd = parseLinkLabel(state, start)

      if (locatorEnd < 0) return false
      if (state.src.charCodeAt(locatorEnd + 1) !== 0x5b /* [ */) return false
      if (state.src.charCodeAt(locatorEnd + 2) !== 0x23 /* # */) return false

      locator = state.src.slice(start + 1, locatorEnd)
      hashPos = locatorEnd + 2
    }

    let pos

    for (pos = hashPos + 1; pos < max; pos++) {
      if (state.src.charCodeAt(pos) === 0x0a) return false
      if (state.src.charCodeAt(pos) === 0x5d /* ] */) {
        break
      }
    }

    if (pos === hashPos + 1) return false // no empty citation labels
    if (pos >= max) return false

    const label = state.src.slice(hashPos + 1, pos)
    if (typeof state.env.citations.refs[`:${label}`] === 'undefined')
      return false

    if (!silent) {
      if (!state.env.citations.list) state.env.citations.list = []

      let citationId

      if (state.env.citations.refs[`:${label}`] < 0) {
        citationId = state.env.citations.list.length
        state.env.citations.list[citationId] = { label, count: 0 }
        state.env.citations.refs[`:${label}`] = citationId
      } else {
        citationId = state.env.citations.refs[`:${label}`]
      }

      const citationSubId = state.env.citations.list[citationId].count
      state.env.citations.list[citationId].count++

      const token = state.push('citation_ref', '', 0)
      token.meta = { id: citationId, subId: citationSubId, label, locator }
    }

    state.pos = pos + 1
    state.posMax = max
    return true
  }

  /**
   * Core rule: run once after inline parsing to assemble the bibliography.
   * Delegates to the pure helpers above - {@link splitOutCitationDefinitions}
   * to lift the raw definitions out of the document body, and
   * {@link buildBibliographyTokens} to build the replacement token
   * sequence - so this rule itself does nothing but read `state` once and
   * write it back once.
   *
   * @param {import('markdown-it/lib/rules_core/state_core').default} state - Core parser state.
   * @returns {void}
   */
  function citation_tail(state) {
    if (!state.env.citations) return

    const { body, refTokens } = splitOutCitationDefinitions(state.tokens)

    if (!state.env.citations.list) {
      state.tokens = body
      return
    }

    state.tokens = body.concat(
      buildBibliographyTokens(state.Token, state.env.citations.list, refTokens),
    )
  }

  md.block.ruler.before('reference', 'citation_def', citation_def, {
    alt: ['paragraph', 'reference'],
  })
  // before 'link', otherwise [locator][#label] is tried as a reference link
  md.inline.ruler.before('link', 'citation_ref', citation_ref)
  try {
    // keep the bibliography below the footnotes
    md.core.ruler.after('footnote_tail', 'citation_tail', citation_tail)
  } catch {
    md.core.ruler.after('inline', 'citation_tail', citation_tail)
  }
}

/* MARK: Renderers
 */

/**
 * Render a `citation_ref` token as an inline `(Author, Year[, locator])`
 * reference linking to its bibliography entry.
 *
 * @param {import('markdown-it/lib/token').default[]} tokens - The full inline token array.
 * @param {number} idx - Index of the `citation_ref` token to render.
 * @param {import('markdown-it/lib/renderer').RenderRuleOptions} options - Current markdown-it options.
 * @param {object} env - The render environment, shared with the parser (may carry `docId`).
 * @param {import('markdown-it/lib/renderer').default} slf - The renderer instance (used to call other citation rules).
 * @returns {string} The rendered HTML for this reference.
 */
function render_citation_ref(tokens, idx, options, env, slf) {
  const id = slf.rules.citation_anchor_name(tokens, idx, options, env, slf)
  const caption = slf.rules.citation_caption(tokens, idx, options, env, slf)
  const locator = tokens[idx].meta.locator
  let refid = id

  if (tokens[idx].meta.subId > 0) refid += `:${tokens[idx].meta.subId}`

  return (
    `<span class="citation-ref">(<a href="#cite${id}" id="citeref${refid}">${caption}</a>` +
    (locator ? `, ${escapeHtml(locator)}` : '') +
    ')</span>'
  )
}

/**
 * Helper rule (not attached to any token type): derive the anchor slug used
 * for both a reference's `id`/`href` and its bibliography entry's `id`,
 * optionally namespaced by `env.docId` so citations stay unique when
 * multiple documents are rendered into the same page.
 *
 * @param {import('markdown-it/lib/token').default[]} tokens - The full token array.
 * @param {number} idx - Index of the token whose `meta.label`/`meta.id` to use.
 * @param {import('markdown-it/lib/renderer').RenderRuleOptions} options - Current markdown-it options (unused).
 * @param {object} env - The render environment (may carry `docId`).
 * @returns {string} The anchor slug, e.g. `-foucault-1978` or `-my-doc-3`.
 */
function render_citation_anchor_name(tokens, idx, options, env /*, slf */) {
  const meta = tokens[idx].meta
  const name = slugify(meta.label) || Number(meta.id + 1).toString()
  let prefix = '-'

  if (typeof env.docId === 'string') prefix = `-${env.docId}-`

  return prefix + name
}

/**
 * Helper rule (not attached to any token type): the human-readable label
 * shown for a citation, both inline and in the bibliography heading.
 *
 * @param {import('markdown-it/lib/token').default[]} tokens - The full token array.
 * @param {number} idx - Index of the token whose `meta.label` to use.
 * @returns {string} The escaped citation label, e.g. `Foucault, 1978`.
 */
function render_citation_caption(tokens, idx /*, options, env, slf */) {
  return escapeHtml(tokens[idx].meta.label)
}

/**
 * Render the opening of the bibliography section: a separating `<hr>`
 * followed by `<section class="citations"><ul class="citations-list">`.
 *
 * @param {import('markdown-it/lib/token').default[]} tokens - The full token array (unused).
 * @param {number} idx - Index of the `citation_block_open` token (unused).
 * @param {import('markdown-it/lib/renderer').RenderRuleOptions} options - Current markdown-it options, used for `xhtmlOut`.
 * @returns {string} The opening HTML for the bibliography.
 */
function render_citation_block_open(tokens, idx, options) {
  return (
    (options.xhtmlOut
      ? '<hr class="citations-sep" />\n'
      : '<hr class="citations-sep">\n') +
    '<section class="citations">\n<ul class="citations-list">\n'
  )
}

/**
 * Render the closing of the bibliography section.
 *
 * @returns {string} The closing `</ul></section>` HTML.
 */
function render_citation_block_close() {
  return '</ul>\n</section>\n'
}

/**
 * Render the opening `<li>` of a single bibliography entry, carrying the
 * anchor id that in-text references link back to.
 *
 * @param {import('markdown-it/lib/token').default[]} tokens - The full token array.
 * @param {number} idx - Index of the `citation_open` token to render.
 * @param {import('markdown-it/lib/renderer').RenderRuleOptions} options - Current markdown-it options (unused).
 * @param {object} env - The render environment (may carry `docId`).
 * @param {import('markdown-it/lib/renderer').default} slf - The renderer instance (used to call other citation rules).
 * @returns {string} The opening `<li id="cite...">` HTML.
 */
function render_citation_open(tokens, idx, options, env, slf) {
  const id = slf.rules.citation_anchor_name(tokens, idx, options, env, slf)
  return `<li id="cite${id}" class="citation-item">`
}

/**
 * Render the closing `</li>` of a bibliography entry.
 *
 * @returns {string} The closing `</li>` HTML.
 */
function render_citation_close() {
  return '</li>\n'
}

/**
 * Render one "back to reference" link (↩) appended to a bibliography
 * entry. One is emitted per in-text occurrence of that citation, so a
 * work cited three times gets three backlinks, each pointing at its own
 * `subId`-suffixed reference anchor.
 *
 * @param {import('markdown-it/lib/token').default[]} tokens - The full token array.
 * @param {number} idx - Index of the `citation_anchor` token to render.
 * @param {import('markdown-it/lib/renderer').RenderRuleOptions} options - Current markdown-it options (unused).
 * @param {object} env - The render environment (may carry `docId`).
 * @param {import('markdown-it/lib/renderer').default} slf - The renderer instance (used to call other citation rules).
 * @returns {string} The rendered backref anchor HTML.
 */
function render_citation_anchor(tokens, idx, options, env, slf) {
  let id = slf.rules.citation_anchor_name(tokens, idx, options, env, slf)
  if (tokens[idx].meta.subId > 0) id += `:${tokens[idx].meta.subId}`
  return ` <a href="#citeref${id}" class="citation-backref">↩︎</a>`
}
