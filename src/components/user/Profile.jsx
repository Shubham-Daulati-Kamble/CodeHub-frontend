// // import React, { useEffect, useState } from 'react'
// // import { useNavigate } from 'react-router-dom'
// // import axios from 'axios'
// // import Navbar from '../Navbar'
// // import HeatMapProfile from './HeatMap'
// // import { useAuth } from '../../authContext'

// // const LocationIcon = () => (
// //   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
// //     <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
// //   </svg>
// // )

// // const LinkIcon = () => (
// //   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
// //     <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
// //     <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
// //   </svg>
// // )

// // const PeopleIcon = () => (
// //   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
// //     <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
// //     <circle cx="9" cy="7" r="4"/>
// //     <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
// //     <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
// //   </svg>
// // )

// // const RepoIcon = () => (
// //   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
// //     <path d="M3 3h18v18H3z" strokeLinejoin="round"/>
// //     <path d="M3 9h18M9 21V9"/>
// //   </svg>
// // )

// // const StarIcon = () => (
// //   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
// //     <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
// //   </svg>
// // )

// // const LogoutIcon = () => (
// //   <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
// //     <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
// //     <polyline points="16 17 21 12 16 7"/>
// //     <line x1="21" y1="12" x2="9" y2="12"/>
// //   </svg>
// // )

// // const tabs = [
// //   { id: 'overview', label: 'Overview', icon: <RepoIcon /> },
// //   { id: 'repositories', label: 'Repositories', icon: <RepoIcon /> },
// //   { id: 'stars', label: 'Stars', icon: <StarIcon /> },
// // ]

// // const Profile = () => {
// //   const navigate = useNavigate()
// //   const { setCurrentUser } = useAuth()
// //   const [userDetails, setUserDetails] = useState({ username: 'username', email: '' })
// //   const [activeTab, setActiveTab] = useState('overview')
// //   const [repos, setRepos] = useState([])
// //   const [loading, setLoading] = useState(true)

// //   useEffect(() => {
// //     const userId = localStorage.getItem('userId')
// //     if (!userId) return
// //     const fetchAll = async () => {
// //       try {
// //         const [user, repoRes] = await Promise.all([
// //           axios.get(`http://localhost:3002/userProfile/${userId}`),
// //           fetch(`http://localhost:3002/repo/user/${userId}`).then(r => r.json()),
// //         ])
// //         setUserDetails(user.data)
// //         setRepos(repoRes.repositories || [])
// //       } catch (err) {
// //         console.error(err)
// //       } finally {
// //         setLoading(false)
// //       }
// //     }
// //     fetchAll()
// //   }, [])

// //   const handleLogout = () => {
// //     localStorage.removeItem('token')
// //     localStorage.removeItem('userId')
// //     setCurrentUser(null)
// //     window.location.href = '/auth'
// //   }

// //   const avatarLetter = (userDetails.username || 'U')[0].toUpperCase()

// //   return (
// //     <>
// //       <Navbar />

// //       {/* Tab Bar */}
// //       <div style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>
// //         <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px', display: 'flex', gap: '4px' }}>
// //           {tabs.map(tab => (
// //             <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
// //               display: 'flex', alignItems: 'center', gap: '6px',
// //               padding: '12px 16px', background: 'transparent', border: 'none',
// //               borderBottom: `2px solid ${activeTab === tab.id ? 'var(--accent)' : 'transparent'}`,
// //               color: activeTab === tab.id ? 'var(--text)' : 'var(--text-2)',
// //               fontSize: '14px', fontWeight: activeTab === tab.id ? 600 : 400,
// //               cursor: 'pointer', transition: 'color 0.15s',
// //             }}>
// //               {tab.icon} {tab.label}
// //               {tab.id === 'repositories' && repos.length > 0 && (
// //                 <span style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: '20px', padding: '0 7px', fontSize: '11px', color: 'var(--text-3)' }}>
// //                   {repos.length}
// //                 </span>
// //               )}
// //             </button>
// //           ))}
// //         </div>
// //       </div>

// //       <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 24px', display: 'grid', gridTemplateColumns: '260px 1fr', gap: '40px' }}>

// //         {/* Left — User Card */}
// //         <div>
// //           {/* Avatar */}
// //           <div style={{
// //             width: '100%', aspectRatio: '1', borderRadius: '50%', maxWidth: '240px',
// //             background: 'linear-gradient(135deg, #1a3a5c, var(--accent), var(--purple))',
// //             display: 'flex', alignItems: 'center', justifyContent: 'center',
// //             fontSize: '72px', fontWeight: 900, fontFamily: 'var(--font-mono)',
// //             color: '#fff', border: '4px solid var(--border)',
// //             marginBottom: '16px', userSelect: 'none',
// //           }}>
// //             {avatarLetter}
// //           </div>

// //           <h1 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '2px' }}>{userDetails.username}</h1>
// //           <p style={{ color: 'var(--text-3)', fontSize: '16px', marginBottom: '16px' }}>{userDetails.username?.toLowerCase()}</p>

// //           <button style={{
// //             width: '100%', padding: '8px', background: 'var(--surface)',
// //             border: '1px solid var(--border)', borderRadius: 'var(--radius)',
// //             color: 'var(--text)', fontSize: '13px', fontWeight: 500, cursor: 'pointer',
// //             marginBottom: '16px', transition: 'border-color 0.2s',
// //           }}
// //             onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-hover)'}
// //             onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
// //           >
// //             Edit profile
// //           </button>

// //           {/* Followers */}
// //           <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: 'var(--text-2)', marginBottom: '16px' }}>
// //             <span><strong style={{ color: 'var(--text)' }}>12</strong> followers</span>
// //             <span><strong style={{ color: 'var(--text)' }}>5</strong> following</span>
// //           </div>

// //           <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: 'var(--text-2)' }}>
// //             <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><LocationIcon /> Mumbai, India</div>
// //             <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><LinkIcon /> {userDetails.email}</div>
// //             <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><PeopleIcon /> Member since 2024</div>
// //           </div>

// //           {/* Logout */}
// //           <button onClick={handleLogout} style={{
// //             marginTop: '28px', width: '100%', padding: '8px',
// //             display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
// //             background: 'rgba(248,81,73,0.1)', border: '1px solid rgba(248,81,73,0.3)',
// //             color: 'var(--red)', borderRadius: 'var(--radius)',
// //             fontSize: '13px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
// //           }}
// //             onMouseEnter={e => { e.currentTarget.style.background = 'rgba(248,81,73,0.18)'; }}
// //             onMouseLeave={e => { e.currentTarget.style.background = 'rgba(248,81,73,0.1)'; }}
// //           >
// //             <LogoutIcon /> Sign out
// //           </button>
// //         </div>

// //         {/* Right — Content */}
// //         <div>
// //           {activeTab === 'overview' && (
// //             <>
// //               <HeatMapProfile />
// //               <div style={{ marginTop: '24px' }}>
// //                 <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '16px' }}>
// //                   Pinned Repositories
// //                 </h3>
// //                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
// //                   {loading ? (
// //                     Array.from({ length: 4 }).map((_, i) => (
// //                       <div key={i} style={{ height: '100px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }} />
// //                     ))
// //                   ) : repos.slice(0, 4).map(repo => (
// //                     <div key={repo._id} style={{
// //                       background: 'var(--surface)', border: '1px solid var(--border)',
// //                       borderRadius: 'var(--radius)', padding: '16px',
// //                       transition: 'border-color 0.2s',
// //                     }}
// //                       onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-hover)'}
// //                       onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
// //                     >
// //                       <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
// //                         <span style={{ color: 'var(--accent)' }}><RepoIcon /></span>
// //                         <span style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '13px' }}>{repo.name}</span>
// //                       </div>
// //                       <p style={{ fontSize: '12px', color: 'var(--text-2)', lineHeight: 1.5, minHeight: '32px' }}>
// //                         {repo.description || 'No description provided.'}
// //                       </p>
// //                     </div>
// //                   ))}
// //                   {!loading && repos.length === 0 && (
// //                     <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', border: '1px dashed var(--border)', borderRadius: 'var(--radius)', color: 'var(--text-2)', fontSize: '14px' }}>
// //                       No repositories yet. <span style={{ color: 'var(--accent)', cursor: 'pointer' }} onClick={() => navigate('/')}>Create one →</span>
// //                     </div>
// //                   )}
// //                 </div>
// //               </div>
// //             </>
// //           )}

// //           {activeTab === 'repositories' && (
// //             <div>
// //               <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
// //                 {loading ? (
// //                   Array.from({ length: 3 }).map((_, i) => (
// //                     <div key={i} style={{ height: '80px', background: 'var(--surface)', borderBottom: '1px solid var(--border)' }} />
// //                   ))
// //                 ) : repos.length === 0 ? (
// //                   <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text-2)', fontSize: '14px' }}>
// //                     No repositories yet.
// //                   </div>
// //                 ) : repos.map((repo, idx) => (
// //                   <div key={repo._id} style={{
// //                     padding: '20px 24px',
// //                     background: idx % 2 === 0 ? 'var(--surface)' : 'var(--bg-2)',
// //                     borderBottom: '1px solid var(--border)',
// //                   }}>
// //                     <p style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '15px', marginBottom: '4px' }}>{repo.name}</p>
// //                     <p style={{ color: 'var(--text-2)', fontSize: '13px' }}>{repo.description || 'No description'}</p>
// //                   </div>
// //                 ))}
// //               </div>
// //             </div>
// //           )}

// //           {activeTab === 'stars' && (
// //             <div style={{ textAlign: 'center', padding: '80px', color: 'var(--text-2)', fontSize: '14px' }}>
// //               <div style={{ fontSize: '48px', marginBottom: '16px' }}>⭐</div>
// //               <p>No starred repositories yet.</p>
// //             </div>
// //           )}
// //         </div>
// //       </div>
// //     </>
// //   )
// // }

// // export default Profile

// import React, { useEffect, useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import axios from "axios";
// import "./profile.css";
// import Navbar from "../Navbar";
// import { UnderlineNav } from "@primer/react";
// import { BookIcon, RepoIcon } from "@primer/octicons-react";
// import HeatMapProfile from "./HeatMap";
// import { useAuth } from "../../authContext";

// const Profile = () => {
//   const navigate = useNavigate();
//   const [userDetails, setUserDetails] = useState({ username: "username" });
//   const { setCurrentUser } = useAuth();

//   useEffect(() => {
//     const fetchUserDetails = async () => {
//       const userId = localStorage.getItem("userId");

//       if (userId) {
//         try {
//           const response = await axios.get(
//             `http://localhost:3002/userProfile/${userId}`
//           );
//           setUserDetails(response.data);
//         } catch (err) {
//           console.error("Cannot fetch user details: ", err);
//         }
//       }
//     };
//     fetchUserDetails();
//   }, []);

//   return (
//     <>
//       <Navbar />
//       <UnderlineNav aria-label="Repository">
//         <UnderlineNav.Item
//           aria-current="page"
//           icon={BookIcon}
//           sx={{
//             backgroundColor: "transparent",
//             color: "white",
//             "&:hover": {
//               textDecoration: "underline",
//               color: "white",
//             },
//           }}
//         >
//           Overview
//         </UnderlineNav.Item>

//         <UnderlineNav.Item
//           onClick={() => navigate("/repo")}
//           icon={RepoIcon}
//           sx={{
//             backgroundColor: "transparent",
//             color: "whitesmoke",
//             "&:hover": {
//               textDecoration: "underline",
//               color: "white",
//             },
//           }}
//         >
//           Starred Repositories
//         </UnderlineNav.Item>
//       </UnderlineNav>

//       <button
//         onClick={() => {
//           localStorage.removeItem("token");
//           localStorage.removeItem("userId");
//           setCurrentUser(null);

//           window.location.href = "/auth";
//         }}
//         style={{ position: "fixed", bottom: "50px", right: "50px" }}
//         id="logout"
//       >
//         Logout
//       </button>

//       <div className="profile-page-wrapper">
//         <div className="user-profile-section">
//           <div className="profile-image"></div>

//           <div className="name">
//             <h3>{userDetails.username}</h3>
//           </div>

//           <button className="follow-btn">Follow</button>

//           <div className="follower">
//             <p>10 Follower</p>
//             <p>3 Following</p>
//           </div>
//         </div>

//         <div className="heat-map-section">
//           <HeatMapProfile />
//         </div>
//       </div>
//     </>
//   );
// };

// export default Profile;




import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import Navbar from '../Navbar'
import HeatMapProfile from './HeatMap'
import { useAuth } from '../../authContext'

const EditIcon = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
const RepoIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3h18v18H3z" strokeLinejoin="round"/><path d="M3 9h18M9 21V9"/></svg>
const FollowIcon = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
const StarIcon = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
const LogoutIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
const GlobeIcon = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>

const tabs = ['Overview', 'Repositories', 'Stars']

const langColors = { JavaScript:'#f1e05a', TypeScript:'#3178c6', Python:'#3572A5', HTML:'#e34c26', CSS:'#563d7c', Go:'#00ADD8' }
const getLang = (name = '') => Object.keys(langColors)[name.length % Object.keys(langColors).length]

const Profile = () => {
  const navigate               = useNavigate()
  const [user, setUser]        = useState({ username: '—', email: '—', repositories: [] })
  const [repos, setRepos]      = useState([])
  const [activeTab, setTab]    = useState('Overview')
  const [editing, setEditing]  = useState(false)
  const [editEmail, setEditEmail] = useState('')
  const [saving, setSaving]    = useState(false)
  const { setCurrentUser }     = useAuth()

  useEffect(() => {
    const fetchData = async () => {
      const userId = localStorage.getItem('userId')
      if (!userId) return
      try {
        const [userRes, repoRes] = await Promise.all([
          axios.get(`http://localhost:3002/userProfile/${userId}`),
          fetch(`http://localhost:3002/repo/user/${userId}`).then(r => r.json()),
        ])
        setUser(userRes.data)
        setEditEmail(userRes.data.email || '')
        setRepos(repoRes.repositories || [])
      } catch (err) { console.error(err) }
    }
    fetchData()
  }, [])

  const handleSave = async () => {
    const userId = localStorage.getItem('userId')
    try {
      setSaving(true)
      await axios.put(`http://localhost:3002/updateProfile/${userId}`, { email: editEmail })
      setUser(p => ({ ...p, email: editEmail }))
      setEditing(false)
    } catch (err) { console.error(err) }
    finally { setSaving(false) }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('userId')
    setCurrentUser(null)
    navigate('/auth')
  }

  const initials = user.username?.slice(0, 2).toUpperCase() || 'U'

  return (
    <>
      <Navbar />
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 20px' }}>

        {/* Tab bar */}
        <div style={{ display: 'flex', gap: '2px', borderBottom: '1px solid var(--border)', marginBottom: '32px' }}>
          {tabs.map(tab => (
            <button key={tab} onClick={() => setTab(tab)} style={{
              padding: '8px 16px', background: 'none', border: 'none',
              borderBottom: `2px solid ${activeTab === tab ? 'var(--orange)' : 'transparent'}`,
              color: activeTab === tab ? 'var(--text)' : 'var(--text-2)',
              fontSize: '13px', fontWeight: activeTab === tab ? 600 : 400,
              cursor: 'pointer', transition: 'all 0.15s',
              fontFamily: 'var(--font-mono)', marginBottom: '-1px',
            }}>
              {tab}
            </button>
          ))}
          <div style={{ flex: 1 }} />
          <button onClick={handleLogout} style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '6px 12px', background: 'none',
            border: '1px solid rgba(248,81,73,0.3)', borderRadius: 'var(--radius)',
            color: 'var(--red)', fontSize: '12px', cursor: 'pointer',
            fontFamily: 'var(--font-mono)', marginBottom: '8px',
            transition: 'all 0.2s',
          }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(248,81,73,0.08)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'none'; }}
          >
            <LogoutIcon /> Sign out
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '32px' }}>

          {/* ── Left: User card ── */}
          <aside className="fade-up">
            {/* Avatar */}
            <div style={{
              width: '100%', aspectRatio: '1', maxWidth: '200px', margin: '0 auto 20px',
              borderRadius: '50%', background: 'linear-gradient(135deg, var(--green-dim), #0d4a2a)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '48px', fontWeight: 700, color: 'var(--green)',
              fontFamily: 'var(--font-mono)', border: '3px solid var(--border)',
              boxShadow: '0 0 30px rgba(57,211,83,0.1)',
            }}>{initials}</div>

            {/* Name */}
            <h1 style={{ fontSize: '20px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text)', marginBottom: '4px' }}>
              {user.username}
            </h1>
            <p style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '16px', fontFamily: 'var(--font-mono)' }}>
              @{user.username?.toLowerCase()}
            </p>

            {/* Follow button */}
            <button style={{
              width: '100%', padding: '8px', marginBottom: '16px',
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', color: 'var(--text)',
              fontSize: '13px', fontWeight: 500, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
              transition: 'border-color 0.2s', fontFamily: 'var(--font-mono)',
            }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-hover)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
            ><FollowIcon /> Follow</button>

            {/* Stats row */}
            <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', fontSize: '12px', color: 'var(--text-2)', fontFamily: 'var(--font-mono)' }}>
              <span><strong style={{ color: 'var(--text)' }}>10</strong> followers</span>
              <span><strong style={{ color: 'var(--text)' }}>3</strong> following</span>
            </div>

            <div style={{ width: '100%', height: '1px', background: 'var(--border)', marginBottom: '20px' }} />

            {/* Details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[
                { icon: <GlobeIcon />, text: user.email || 'no email set' },
                { icon: <RepoIcon />, text: `${repos.length} public repos` },
                { icon: <StarIcon />, text: '18 stars earned' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-2)' }}>
                  <span style={{ color: 'var(--text-3)', flexShrink: 0 }}>{item.icon}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.text}</span>
                </div>
              ))}
            </div>

            <div style={{ width: '100%', height: '1px', background: 'var(--border)', margin: '20px 0' }} />

            {/* Edit profile */}
            {!editing ? (
              <button onClick={() => setEditing(true)} style={{
                width: '100%', padding: '7px', background: 'var(--surface)',
                border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                color: 'var(--text-2)', fontSize: '12px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                fontFamily: 'var(--font-mono)', transition: 'border-color 0.2s',
              }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-hover)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
              ><EditIcon /> Edit profile</button>
            ) : (
              <div>
                <label style={{ fontSize: '11px', color: 'var(--text-3)', fontFamily: 'var(--font-mono)', display: 'block', marginBottom: '6px' }}>Email</label>
                <input
                  value={editEmail} onChange={e => setEditEmail(e.target.value)}
                  style={{
                    width: '100%', padding: '7px 10px', background: 'var(--bg-3)',
                    border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                    color: 'var(--text)', fontSize: '12px', outline: 'none',
                    fontFamily: 'var(--font-mono)', marginBottom: '8px',
                  }}
                  onFocus={e => e.target.style.borderColor = 'rgba(57,211,83,0.4)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button onClick={handleSave} disabled={saving} style={{
                    flex: 1, padding: '7px', background: 'var(--green-dim)', color: '#fff',
                    border: '1px solid rgba(57,211,83,0.3)', borderRadius: 'var(--radius)',
                    fontSize: '12px', cursor: 'pointer', fontFamily: 'var(--font-mono)',
                  }}>{saving ? 'Saving...' : 'Save'}</button>
                  <button onClick={() => setEditing(false)} style={{
                    flex: 1, padding: '7px', background: 'transparent',
                    border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                    color: 'var(--text-2)', fontSize: '12px', cursor: 'pointer', fontFamily: 'var(--font-mono)',
                  }}>Cancel</button>
                </div>
              </div>
            )}
          </aside>

          {/* ── Right: Content ── */}
          <main className="fade-up-1">
            {activeTab === 'Overview' && (
              <>
                <HeatMapProfile />
                <div style={{ marginTop: '24px' }}>
                  <h3 style={{ fontSize: '14px', fontWeight: 600, fontFamily: 'var(--font-mono)', marginBottom: '14px', color: 'var(--text-2)' }}>
                    Pinned repositories
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    {repos.slice(0, 4).map(repo => (
                      <RepoCard key={repo._id} repo={repo} />
                    ))}
                  </div>
                </div>
              </>
            )}

            {activeTab === 'Repositories' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <p style={{ fontSize: '12px', color: 'var(--text-3)', fontFamily: 'var(--font-mono)', marginBottom: '8px' }}>
                  {repos.length} repositor{repos.length === 1 ? 'y' : 'ies'}
                </p>
                {repos.map(repo => <RepoCard key={repo._id} repo={repo} wide />)}
              </div>
            )}

            {activeTab === 'Stars' && (
              <div style={{ textAlign: 'center', padding: '60px 20px', border: '1px dashed var(--border)', borderRadius: 'var(--radius-xl)' }}>
                <div style={{ fontSize: '32px', marginBottom: '12px' }}>⭐</div>
                <p style={{ color: 'var(--text-2)', fontSize: '13px', fontFamily: 'var(--font-mono)' }}>No starred repositories yet</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </>
  )
}

const RepoCard = ({ repo, wide }) => {
  const lang = getLang(repo.name)
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)', padding: '16px',
      transition: 'border-color 0.15s',
    }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-hover)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
        <span style={{ color: 'var(--blue)' }}><RepoIcon /></span>
        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '13px', color: 'var(--blue)' }}>{repo.name}</span>
        <span style={{
          fontSize: '10px', padding: '1px 6px', borderRadius: '20px',
          border: '1px solid var(--border)', color: 'var(--text-3)',
          fontFamily: 'var(--font-mono)', marginLeft: 'auto',
        }}>{repo.visibility ? 'Public' : 'Private'}</span>
      </div>
      {repo.description && (
        <p style={{ fontSize: '12px', color: 'var(--text-2)', lineHeight: 1.5, marginBottom: '10px' }}>{repo.description}</p>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '11px', color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: langColors[lang], display: 'inline-block' }} />
          {lang}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><StarIcon /> {((repo.name?.charCodeAt(0) || 10) % 40) + 1}</span>
      </div>
    </div>
  )
}

export default Profile
