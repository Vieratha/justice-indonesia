import { useState } from 'react'
import { loadGame, newGame, saveGame, type GameState } from './state/save'

export default function App() {
  const [game, setGame] = useState<GameState | null>(null)
  const [name, setName] = useState('')
  const existing = loadGame()

  if (game) {
    return (
      <main className="min-h-screen p-8">
        <div className="mx-auto max-w-2xl rounded bg-paper p-8 text-charcoal shadow-lg">
          <p className="text-sm uppercase tracking-widest text-gold">Kejaksaan Negeri Adikara</p>
          <h1 className="mt-2 font-serif text-3xl">Selamat datang, Jaksa {game.playerName}</h1>
          <p className="mt-4">Chapter {game.chapter}. Disimpan terakhir: {new Date(game.savedAt).toLocaleString('id-ID')}</p>
          <div className="mt-6 flex gap-3">
            <button className="rounded bg-navy px-4 py-2 text-paper" onClick={() => setGame(saveGame(game))}>Simpan</button>
            <button className="rounded border border-navy px-4 py-2" onClick={() => setGame(null)}>Menu Utama</button>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 p-8">
      <h1 className="font-serif text-5xl tracking-wide text-beige">JUSTICE: <span className="text-gold">INDONESIA</span></h1>
      <form
        className="flex flex-col gap-3 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim()) return
          if (existing && !confirm(`Timpa simpanan ${existing.playerName}?`)) return
          setGame(saveGame(newGame(name.trim())))
        }}
      >
        <label className="sr-only" htmlFor="player-name">Nama jaksa</label>
        <input
          id="player-name"
          className="rounded bg-paper px-4 py-2 text-charcoal"
          placeholder="Nama jaksa"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button className="rounded bg-gold px-4 py-2 text-navy" type="submit">Permainan Baru</button>
      </form>
      {existing && (
        <button className="rounded border border-beige px-4 py-2" onClick={() => setGame(existing)}>
          Lanjutkan ({existing.playerName}, Chapter {existing.chapter})
        </button>
      )}
    </main>
  )
}
