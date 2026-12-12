import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { track } from '@vercel/analytics';
import { Helmet } from 'react-helmet-async';
import { formatDate, getPost, loadPostBody, plainExcerpt, posts } from '../content/posts';
import { relatedWork } from '../content/related';
import DitherPlate from './signal/DitherPlate';
import './signal/signal.css';
import './Page.css';
import './BlogPost.css';

function countProjectClick(event) {
  const href = event.target.closest('a')?.getAttribute('href') || '';
  if (/^\/(?:work|the-last-invention|do-i-feel-anything|what-do-you-want-to-be|vhs-prompt-recipe)(?:#|$)/.test(href)) {
    track('Article to project');
  }
}

function BlogPost() {
  const { slug } = useParams();
  const post = getPost(slug);
  // The first visit already contains the complete article. Read it once,
  // before React attaches, and request chunks only for subsequent stories.
  const [loaded, setLoaded] = useState(() => {
    const article = document.querySelector('article[data-post-slug]');
    const html = article?.dataset.postSlug === slug
      ? article.querySelector('.blog-post-content')?.innerHTML : '';
    return { slug, html: html || '', failed: false };
  });
  const body = loaded.slug === slug ? loaded : { html: '', failed: false };
  const [projectUrl, projectTitle] = relatedWork(slug);

  useEffect(() => {
    if (!post || body.html || body.failed) return undefined;
    let cancelled = false;
    loadPostBody(slug)
      .then((html) => !cancelled && setLoaded({ slug, html, failed: false }))
      .catch(() => !cancelled && setLoaded({ slug, html: '', failed: true }));
    return () => { cancelled = true; };
  }, [slug, post, body.html, body.failed]);

  const description = post ? (plainExcerpt(post) || post.title).substring(0, 155) : '';
  const [active, setActive] = useState(false);
  // The neighbours in time: the next newer post and the two before it.
  const at = posts.findIndex((p) => p.slug === slug);
  const more = at < 0 ? [] : [posts[at - 1], posts[at + 1], posts[at + 2]].filter(Boolean);

  if (!post) {
    return (
      <main id="main" className="page">
        <Helmet>
          <title>Post Not Found - Gavin Purcell</title>
          <meta name="robots" content="noindex" />
        </Helmet>
        <h1 className="page-title">Not here</h1>
        <p className="page-lede">There is no post at this address.</p>
        <Link to="/blog" className="page-cta">All writing</Link>
      </main>
    );
  }

  return (
    <>
      <Helmet>
        <title>{post.title} - Gavin Purcell</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={`https://gavinpurcell.com/blog/${post.slug}`} />
        <meta property="article:published_time" content={post.date} />
        <meta property="article:modified_time" content={post.modified} />
        <meta property="article:author" content={post.author.name} />

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            "headline": post.title,
            "description": description,
            "image": post.featuredImage
              ? (post.featuredImage.startsWith('/') ? `https://gavinpurcell.com${post.featuredImage}` : post.featuredImage)
              : "https://gavinpurcell.com/gavinpurcellheadshot.jpeg",
            "datePublished": post.date,
            "dateModified": post.modified,
            "author": {
              "@type": "Person",
              "@id": "https://gavinpurcell.com/#person",
              "name": post.author.name,
              "url": "https://gavinpurcell.com"
            },
            "publisher": {
              "@type": "Person",
              "@id": "https://gavinpurcell.com/#person",
              "name": "Gavin Purcell",
              "url": "https://gavinpurcell.com",
              "logo": {
                "@type": "ImageObject",
                "url": "https://gavinpurcell.com/gavin-photo-og.jpg"
              }
            },
            "mainEntityOfPage": {
              "@type": "WebPage",
              "@id": `https://gavinpurcell.com/blog/${post.slug}`
            },
            "keywords": post.tags.map(tag => tag.name).join(', ')
          })}
        </script>
      </Helmet>

      <article id="main" className="page post" data-post-slug={slug}>
        <header className="post-head">
          <p className="post-meta">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            {post.tags.slice(0, 4).map((tag) => (
              <span key={tag.id}>{tag.name}</span>
            ))}
          </p>
          <h1 className="post-title">{post.title}</h1>
        </header>

        {post.featuredImage && (
          <div
            className="post-plate"
            onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(true)}
            onPointerLeave={() => setActive(false)}
          >
            <DitherPlate priority image={post.featuredImage} alt={post.title} aspect="3 / 2" gamma={1} active={active} />
          </div>
        )}

        <div className="post-layout" onClickCapture={countProjectClick}>
          <aside className="post-aside">
            <p>
              By <Link to="/about">{post.author.name}</Link>, from the{' '}
              <a href="https://aiforhumans.beehiiv.com/" target="_blank" rel="noopener noreferrer">
                AI For Humans newsletter
              </a>
              .
            </p>
            <Link to="/blog">All writing</Link>
          </aside>
          <div>
            {body.failed ? (
              <p role="alert">The article couldn’t load. <a href={'/blog/' + slug}>Try again</a></p>
            ) : (
              <div className="blog-post-content" aria-busy={!body.html}
                dangerouslySetInnerHTML={{ __html: body.html }} />
            )}
            <aside className="related-work">
              <h2>From my work</h2>
              <p><Link to={projectUrl}>{projectTitle}</Link></p>
              <p className="post-invite"><Link to="/contact">Talk to me about your project</Link></p>
            </aside>
          </div>
        </div>

        {more.length > 0 && (
          <nav className="post-more" aria-label="More writing">
            <h2>Keep reading</h2>
            <ul>
              {more.map((p) => (
                <li key={p.slug}>
                  <Link to={`/blog/${p.slug}`}>
                    <time dateTime={p.date}>{formatDate(p.date, 'short')}</time>
                    <span>{p.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </article>
    </>
  );
}

export default BlogPost;
