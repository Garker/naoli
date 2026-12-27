export const sec = (ms: number) => (ms / 1000).toFixed(2) + ' 秒'
export const msText = (n: number | null) => (n === null ? '—' : Math.round(n) + ' 毫秒')
export const percent = (n: number) => Number(n.toFixed(1)) + '%'
export const dateText = (date: number) =>
  new Date(date).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
export const mmss = (sec: number) =>
  [Math.floor(sec / 60), sec % 60].map((v) => String(v).padStart(2, '0')).join(':')
