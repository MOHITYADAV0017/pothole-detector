import { MotionConfig } from 'framer-motion'
import { useRoutes, type RouteObject } from 'react-router-dom'
import CustomCursor from './components/CustomCursor'
import Layout from './components/Layout'
import Analytics from './pages/Analytics'
import Detect from './pages/Detect'
import Home from './pages/Home'
import Map from './pages/Map'
import NotFound from './pages/NotFound'
import Report from './pages/Report'
import { useAppReducedMotion } from './store/useMotionStore'

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'detect', element: <Detect /> },
      { path: 'map', element: <Map /> },
      { path: 'analytics', element: <Analytics /> },
      { path: 'report', element: <Report /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]

export default function App() {
  const element = useRoutes(routes)
  const reducedMotion = useAppReducedMotion()

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'never'}>
      {element}
      <CustomCursor />
    </MotionConfig>
  )
}
