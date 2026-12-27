import { Link } from 'react-router-dom'
import { ChevronRight, Grid3x3, CaseSensitive } from 'lucide-react'
import { games, type Training } from '@/types'
import { dateText, percent, sec } from '@/utils/format'
import { score } from '@/services/records'
export function Records({
  records,
  filtered = false,
}: {
  records: Training[]
  filtered?: boolean
}) {
  return (
    <div className="panel records">
      {!records.length ? (
        <div className="empty">
          <img src={import.meta.env.BASE_URL + 'empty.svg'} width="80" alt="" />
          <div>
            <strong>{filtered ? '没有匹配的记录' : '还没有训练记录'}</strong>
            <p>{filtered ? '试试其他筛选条件' : '完成首次训练后，记录会显示在这里'}</p>
          </div>
        </div>
      ) : (
        records.map((r) => {
          const isGrid = r.game === 'schulte'
          const Icon = isGrid ? Grid3x3 : CaseSensitive
          return (
            <Link to={'/record/' + r.id} className="record" key={r.id}>
              <span className={'record-icon ' + r.game}>
                <Icon />
              </span>
              <div>
                <strong>{games[r.game]}</strong>
                <p>
                  {r.mode}模式 · {r.level}
                  {r.game === 'stroop' ? ' · ' + (r.seconds ? r.seconds + ' 秒' : '自由训练') : ''}
                </p>
              </div>
              <div className="ml-auto text-right">
                <strong>{isGrid ? sec(r.duration) : percent(score(r))}</strong>
                <p>{dateText(r.date)}</p>
              </div>
              <ChevronRight className="text-muted-foreground" size={17} />
            </Link>
          )
        })
      )}
    </div>
  )
}
