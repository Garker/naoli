import { Link } from 'react-router-dom'
import { ArrowRight, ChevronRight, Flame, Timer, Target, CalendarDays } from 'lucide-react'
import { useState, useEffect } from 'react'
import { games } from '@/types'
import { useTraining } from '@/stores/useTraining'
import { activity } from '@/services/records'
import { Records } from '@/components/Records'
import { Button } from '@/components/ui/button'
const cards = [
  { id: 'stroop', skills: ['抑制控制', '反应速度'], desc: '辨别文字与颜色，抵抗直觉干扰。' },
  { id: 'schulte', skills: ['专注力', '视觉搜索'], desc: '按顺序寻找数字，锻炼视觉专注力。' },
] as const
export function Home() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(id)
  }, [])
  const records = useTraining((s) => s.records)
  const { today, total, streak } = activity(records, now)
  const stats = [
    { name: '今日训练', value: today, unit: '次', Icon: Target },
    {
      name: '累计时长',
      value: total < 60000 && total ? Math.round(total / 1000) : Math.floor(total / 60000),
      unit: total < 60000 && total ? '秒' : '分钟',
      Icon: Timer,
    },
    { name: '连续训练', value: streak, unit: '天', Icon: Flame },
  ]
  return (
    <>
      <section className="hero">
        <img className="runner" src={import.meta.env.BASE_URL + 'runner.svg'} alt="" />
        <div className="hero-info">
          <p className="date">
            <CalendarDays size={16} />
            {now.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })}
            <span>{now.toLocaleDateString('zh-CN', { weekday: 'long' })}</span>
          </p>
          <h1>今天也来动动脑吧！</h1>
          <div className="stats">
            {stats.map(({ name, Icon, value, unit }) => (
              <div key={name} className="stat">
                <span className="stat-icon">
                  <Icon size={23} strokeWidth={2.2} />
                </span>
                <div>
                  <p>{name}</p>
                  <strong>{value}</strong>
                  {unit}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <div className="section-title">
        <h2>选择训练</h2>
      </div>
      <div className="cards">
        {cards.map(({ id, skills, desc }) => (
          <article className={'game-card ' + id} key={id}>
            <img className="game-art" alt="" src={import.meta.env.BASE_URL + id + '.svg'} />
            <h3>{games[id]}</h3>
            <p className="description">{desc}</p>
            <div className="tags">
              {skills.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
            <Button asChild className="start">
              <Link to={'/train/' + id} aria-label={'开始训练 · ' + games[id]}>
                开始训练
                <ArrowRight />
              </Link>
            </Button>
          </article>
        ))}
      </div>
      <div className="section-title">
        <h2>最近训练</h2>
        <Link to="/history">
          全部记录
          <ChevronRight size={16} />
        </Link>
      </div>
      <Records records={records.slice(0, 3)} />
    </>
  )
}
