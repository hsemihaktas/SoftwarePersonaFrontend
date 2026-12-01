import { validateBoard } from "./validateBoard";
// JSON dışa / içe aktarma yardımcıları

export function exportBoard(board) {
  const json = JSON.stringify(board, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `jobtrack-yedek-${new Date().toISOString().split('T')[0]}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function importBoard(file) {
  return new Promise((resolve, reject) => {
    if (file.size > 5 * 1024 * 1024) { reject("Dosya 5 MB sınırını aşıyor."); return; }
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const board = JSON.parse(e.target.result)
        validateBoard(board)
        resolve(board)
      } catch (err) {
        reject(err.message)
      }
    }
    reader.onerror = () => reject("Dosya okunamadı.")
    reader.readAsText(file)
  })
}
