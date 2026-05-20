import React, { useEffect } from 'react'
import { useNavigate, useRoutes } from 'react-router-dom'
import Dashboard   from './components/dashboard/Dashboard'
import Profile     from './components/user/Profile'
import Login       from './components/auth/Login'
import Signup      from './components/auth/Signup'
import Landing     from './pages/Landing'
import RepoDetail  from './pages/RepoDetail'
import { useAuth } from './authContext'

const ProjectRoutes = () => {
  const { currentUser, setCurrentUser } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const uid = localStorage.getItem('userId')
    if (uid && !currentUser) setCurrentUser(uid)
    const pub = ['/', '/auth', '/signup']
    if (!uid && !pub.includes(window.location.pathname)) navigate('/auth')
    if (uid && window.location.pathname === '/auth') navigate('/dashboard')
  }, [currentUser, navigate, setCurrentUser])

  return useRoutes([
    { path: '/',           element: <Landing /> },
    { path: '/dashboard',  element: <Dashboard /> },
    { path: '/auth',       element: <Login /> },
    { path: '/signup',     element: <Signup /> },
    { path: '/profile',    element: <Profile /> },
    { path: '/repo/:id',   element: <RepoDetail /> },
  ])
}

export default ProjectRoutes

