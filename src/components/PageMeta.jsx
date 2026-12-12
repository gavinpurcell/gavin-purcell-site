import { useLayoutEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { films } from '../content/films';
import { getPost, plainExcerpt } from '../content/posts';

const ORIGIN = 'https://gavinpurcell.com';

const pages = {
  '/': {
    title: 'Gavin Purcell | Creative Technologist and AI Speaker',
    description: 'Gavin Purcell is an Emmy-winning former Tonight Show showrunner, creative technologist and AI For Humans co-host. Book an AI workshop or keynote for your team.',
  },
  '/about': {
    title: 'About Gavin Purcell',
    description: 'How I went from running The Tonight Show Starring Jimmy Fallon to being interviewed by an AI host I helped create.',
    image: '/gavin-photo-og.jpg',
    type: 'profile',
  },
  '/work': {
    title: 'AI projects and case studies by Gavin Purcell',
    description: 'How I made the Imogen Ashby documentaries, The Singing Cowboy Heads, King of the Prompts, Fig & Moss, The Fishbowl and AndThen.',
  },
  '/speaking': {
    title: 'Gavin Purcell | AI keynote speaker for media and entertainment',
    description: 'Talks about AI and creative work from the Emmy-winning former Tonight Show showrunner and co-host of AI For Humans. Explore topics and ask about availability.',
    image: '/gavin-photo-og.jpg',
  },
  '/blog': {
    title: 'Writing by Gavin Purcell | AI For Humans',
    description: 'Gavin Purcell’s weekly AI For Humans newsletter, including how he made three documentaries with an AI host and got four cowboy heads to sing.',
  },
  '/contact': {
    title: 'Contact Gavin Purcell',
    description: 'Get in touch about AI workshops, advisory work, keynotes, interviews or a project for your creative team.',
  },
  '/privacy': {
    title: 'Privacy policy | Gavin Purcell',
    description: 'How gavinpurcell.com handles contact requests, analytics, embedded video and personal information.',
  },
};

// Route-specific cards for both the build and client-side navigation.
export default function PageMeta() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, '') || '/';
  const post = path.startsWith('/blog/') ? getPost(path.slice('/blog/'.length)) : null;
  const film = films.find((entry) => path === `/${entry.slug}`);
  const card = post
    ? { title: post.title, description: plainExcerpt(post) || post.title, image: post.featuredImage, type: 'article' }
    : film
      ? { ...film, type: 'video.other' }
      : pages[path];

  const alternate = card ? `${path === '/' ? '' : path}/index.md` : null;
  // Helmet keys alternates by href, which can retain an earlier link when a
  // lazy route suspends. Reuse the page's single Markdown link on commit.
  useLayoutEffect(() => {
    if (!alternate) return;
    const link = document.head.querySelector('link[rel="alternate"][type="text/markdown"]')
      || document.createElement('link');
    link.rel = 'alternate';
    link.type = 'text/markdown';
    link.href = alternate;
    link.title = 'This page as Markdown';
    if (!link.isConnected) document.head.appendChild(link);
    return () => link.remove();
  }, [alternate]);
  if (!card) return null;

  const url = ORIGIN + path;
  const image = new URL(card.image || '/og-signal.jpg', ORIGIN).href;
  return (
    <Helmet>
      {path === '/' && <meta name="description" content={card.description} />}
      <meta property="og:type" content={card.type || 'website'} />
      <meta property="og:site_name" content="Gavin Purcell" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={card.title} />
      <meta property="og:description" content={card.description} />
      <meta property="og:image" content={image} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@gavinpurcell" />
      <meta name="twitter:creator" content="@gavinpurcell" />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:title" content={card.title} />
      <meta name="twitter:description" content={card.description} />
      <meta name="twitter:image" content={image} />
    </Helmet>
  );
}
