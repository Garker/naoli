import { lazy, Suspense, useEffect, useLayoutEffect } from 'react'
import { Route, Routes, Navigate, useLocation } from 'react-router-dom'
import { Home } from '@/pages/Home'
import { Layout } from '@/layouts/Layout'
import { useTraining, useStorageError } from '@/stores/useTraining'
const History = lazy(() => import('@/pages/History'))
const Settings = lazy(() => import('@/pages/Settings'))
const Train = lazy(() => import('@/pages/Train'))
const Result = lazy(() => import('@/pages/Result'))
export function App() {
  const theme = useTraining((s) => s.prefs.theme)
  const error = useStorageError()
  const location = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])
  useLayoutEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)')
    const apply = () =>
      document.documentElement.classList.toggle(
        'dark',
        theme === '暗色' || (theme === '跟随系统' && media.matches),
      )
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])
  return (
    <>
      {error && (
        <p role="alert" className="bg-red-100 p-3 text-center text-red-900">
          本地存储不可用或空间不足，请导出记录以免数据丢失。
        </p>
      )}
      <Suspense
        fallback={
          <p role="status" className="p-12 text-center">
            正在加载…
          </p>
        }
      >
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="history" element={<History />} />
            <Route path="settings" element={<Settings />} />
            <Route path="record/:id" element={<Result />} />
          </Route>
          <Route path="train/:game" element={<Train />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  )
}
