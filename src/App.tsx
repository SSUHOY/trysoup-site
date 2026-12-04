import { useEffect, useMemo } from 'react'
import type { MouseEvent } from 'react'
import { useSiteData } from './hooks/useSiteData.ts'
import { homeHref, useHashRoute } from './hooks/useHashRoute.ts'
import { useTheme } from './hooks/useTheme.ts'
import { ThemeToggle } from './components/ThemeToggle.tsx'
import { SafeLink } from './components/SafeLink.tsx'
import { SafeText } from './components/SafeText.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { ProjectPage } from './pages/ProjectPage.tsx'

export default function App() {
  const siteData = useSiteData()
  const route = useHashRoute()
  const { theme, toggleTheme } = useTheme()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route])

  useEffect(() => {
    if (siteData.status === 'ready' && siteData.data.company.name) {
      document.title = siteData.data.company.name
    }
  }, [siteData])

  const company = useMemo(() => 
    siteData.status === 'ready' ? siteData.data.company : null,
    [siteData.status, siteData.data]
  )
  
  const emailHref = useMemo(() => 
    company?.email ? `mailto:${company.email}` : null,
    [company?.email]
  )

  const skipToContent = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    document.getElementById('main')?.focus()
  }

  return (
    <div className="app">
      <a className="skip-link" href="#main" onClick={skipToContent}>
        Skip to content
      </a>

      <header className="site-header">
        <div className="site-header__inner">
          <a className="site-header__brand" href={homeHref} dir="auto">
            {company?.name || 'Projects'}
          </a>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </header>

      <main className="site-main" id="main" tabIndex={-1}>
        {siteData.status === 'loading' ? <p className="state-message">Loading…</p> : null}

        {siteData.status === 'error' ? (
          <p className="state-message state-message--error">Could not load the project data.</p>
        ) : null}

        {siteData.status === 'ready' ? (
          route.name === 'project' ? (
            <ProjectPage data={siteData.data} id={route.id} />
          ) : (
            <HomePage data={siteData.data} />
          )
        ) : null}
      </main>

      {company ? (
        <footer className="site-footer">
          <div className="site-footer__inner">
            <SafeText as="span" className="site-footer__name" text={company.name} />
            {emailHref || company.links.length > 0 ? (
              <ul className="link-list site-footer__links">
                {emailHref ? (
                  <li className="link-list__item">
                    <SafeLink
                      className="chip chip--link"
                      url={emailHref}
                      label={company.email ?? ''}
                      kind="email"
                    />
                  </li>
                ) : null}
                {company.links.map((link, index) => (
                  <li className="link-list__item" key={`${link.url ?? link.label}-${index}`}>
                    <SafeLink className="chip chip--link" url={link.url} label={link.label} kind={link.kind} />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </footer>
      ) : null}
    </div>
  )
}