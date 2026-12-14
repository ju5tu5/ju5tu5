// Imports the albums in heavy rotation from the local Music app (macOS only).
// Run with `npm run import:music` (monthly), then commit
// src/_data/heavyRotation.json, src/assets/fads/ and scripts/music-snapshot.json.
//
// Music only keeps an all-time play count per track, not a play history.
// So every run saves a snapshot of all play counts, and the next run ranks
// albums by how much their play count went up since that snapshot.
//
// Without an earlier snapshot (the first run) the ranking is estimated:
// albums with tracks played in the last 30 days (or 90 days when that yields
// too few albums), ranked by the all-time plays of those tracks.

import { execFileSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const LIMIT = 16
const DAY = 864e5
// A snapshot younger than this is replaced on a re-run, not used as baseline
const MIN_BASELINE_DAYS = 7
const WINDOWS = [30, 90]
const DATA_FILE = 'src/_data/heavyRotation.json'
const SNAPSHOT_FILE = 'scripts/music-snapshot.json'
const IMAGE_DIR = 'src/assets/fads'
const IMAGE_URL = '/assets/fads'

// All tracks that were ever played, as parallel arrays of properties (JXA)
const TRACKS_JXA = `
function run() {
  const t = Application('Music').libraryPlaylists[0].tracks
    .whose({ playedCount: { _greaterThan: 0 } })
  return JSON.stringify({
    id: t.persistentID(),
    album: t.album(),
    albumArtist: t.albumArtist(),
    artist: t.artist(),
    playedDate: t.playedDate(),
    playedCount: t.playedCount(),
  })
}`

// Writes the raw artwork data of one track to a file (AppleScript)
const ARTWORK_APPLESCRIPT = `
on run argv
  set pid to item 1 of argv
  set outPath to item 2 of argv
  tell application "Music"
    set t to first track of library playlist 1 whose persistent ID is pid
    if (count of artworks of t) is 0 then return "none"
    set d to raw data of artwork 1 of t
  end tell
  set fh to open for access (POSIX file outPath) with write permission
  set eof fh to 0
  write d to fh
  close access fh
  return "ok"
end run`

const osascript = (options, script, args = []) =>
  execFileSync('osascript', [...options, '-', ...args], {
    input: script,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  }).trim()

const slugify = (text) =>
  text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/æ/g, 'ae')
    .replace(/œ/g, 'oe')
    .replace(/ø/g, 'o')
    .replace(/ð/g, 'd')
    .replace(/þ/g, 'th')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const days = (ms) => Math.round(ms / DAY)

function readTracks() {
  const raw = JSON.parse(osascript(['-l', 'JavaScript'], TRACKS_JXA))
  return raw.id.map((id, i) => ({
    id,
    album: raw.album[i],
    artist: raw.albumArtist[i] || raw.artist[i],
    playedAt: raw.playedDate[i] ? new Date(raw.playedDate[i]).getTime() : 0,
    playedCount: raw.playedCount[i],
  }))
}

// Sums a score per album and returns the albums with the highest scores
function rank(tracks, score) {
  const albums = new Map()
  for (const track of tracks) {
    const points = score(track)
    if (!track.album || points <= 0) continue
    const key = `${track.artist}|${track.album}`.toLowerCase()
    const album = albums.get(key) ?? {
      key,
      title: track.album,
      artist: track.artist,
      score: 0,
      trackId: track.id,
    }
    album.score += points
    albums.set(key, album)
  }
  return [...albums.values()].sort((a, b) => b.score - a.score)
}

function estimate(tracks, now) {
  for (const windowDays of WINDOWS) {
    const since = now - windowDays * DAY
    const albums = rank(tracks, (t) =>
      t.playedAt >= since ? t.playedCount : 0,
    )
    if (albums.length >= LIMIT || windowDays === WINDOWS.at(-1)) {
      return { albums, period: `last ${windowDays} days` }
    }
  }
}

function exportArtwork(album, index, tmp) {
  const name = `${slugify(`${album.artist} ${album.title}`) || `album-${index + 1}`}.jpg`
  const rawPath = join(tmp, `${index}.raw`)
  try {
    if (osascript([], ARTWORK_APPLESCRIPT, [album.trackId, rawPath]) !== 'ok')
      return ''
    execFileSync(
      'sips',
      [
        '-s',
        'format',
        'jpeg',
        '-Z',
        '600',
        rawPath,
        '--out',
        join(IMAGE_DIR, name),
      ],
      {
        stdio: 'ignore',
      },
    )
    return `${IMAGE_URL}/${name}`
  } catch (err) {
    console.warn(
      `  no artwork for ${album.title}: ${err.message.split('\n')[0]}`,
    )
    return ''
  }
}

// --- Read library and snapshots ---------------------------------------------

const now = Date.now()
console.log('Reading play counts from Music…')
const tracks = readTracks()
const snapshot = {
  date: new Date(now).toISOString(),
  counts: Object.fromEntries(tracks.map((t) => [t.id, t.playedCount])),
}

// The file keeps the last two snapshots: [older, newer]
const saved = existsSync(SNAPSHOT_FILE)
  ? JSON.parse(readFileSync(SNAPSHOT_FILE, 'utf8'))
  : []
const [older, newer] = saved.length === 2 ? saved : [undefined, saved[0]]
let baseline, keep
if (newer && now - Date.parse(newer.date) >= MIN_BASELINE_DAYS * DAY) {
  baseline = newer
  keep = newer
} else {
  // Re-run shortly after the last import: compare against the snapshot before it
  baseline = older
  keep = older
}

// --- Rank ---------------------------------------------------------------------

let albums, period
if (baseline) {
  const since = Date.parse(baseline.date)
  console.log(
    `Counting plays since ${baseline.date.slice(0, 10)} (${days(now - since)} days)…`,
  )
  albums = rank(tracks, (t) => t.playedCount - (baseline.counts[t.id] ?? 0))
  period = `last ${days(now - since)} days`
  if (albums.length < LIMIT) {
    // Not enough albums played since the snapshot: top up with the estimate
    const seen = new Set(albums.map((a) => a.key))
    albums.push(...estimate(tracks, now).albums.filter((a) => !seen.has(a.key)))
  }
} else {
  console.log('No earlier snapshot, estimating from recently played tracks…')
  ;({ albums, period } = estimate(tracks, now))
}
albums = albums.slice(0, LIMIT)

// --- Write artwork, data and snapshot -------------------------------------

rmSync(IMAGE_DIR, { recursive: true, force: true })
mkdirSync(IMAGE_DIR, { recursive: true })
const tmp = mkdtempSync(join(tmpdir(), 'fads-'))

const result = {
  period,
  updated: new Date(now).toISOString().slice(0, 10),
  albums: albums.map((album, i) => {
    const image = exportArtwork(album, i, tmp)
    console.log(
      `${String(i + 1).padStart(2)}. ${album.title} by ${album.artist} (${album.score})`,
    )
    return { title: album.title, artist: album.artist, image }
  }),
}
rmSync(tmp, { recursive: true, force: true })

writeFileSync(DATA_FILE, JSON.stringify(result, null, 2) + '\n')
writeFileSync(
  SNAPSHOT_FILE,
  JSON.stringify(keep ? [keep, snapshot] : [snapshot]) + '\n',
)
console.log(
  `\nWrote ${result.albums.length} albums (${period}) to ${DATA_FILE}`,
)
console.log(`Saved play counts of ${tracks.length} tracks to ${SNAPSHOT_FILE}`)
