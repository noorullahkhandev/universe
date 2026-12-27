import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader';
import SectionTitle from '../components/common/SectionTitle';
import FilterTabs from '../components/common/FilterTabs';
import DetailModal from '../components/common/DetailModal';
import EmptyState from '../components/common/EmptyState';
import NewsCard from '../components/cards/NewsCard';
import LiveNewsCard from '../components/cards/LiveNewsCard';
import ImageWithFallback from '../components/common/ImageWithFallback';
import SaveControls from '../components/common/SaveControls';
import Discussion from '../components/common/Discussion';
import ApodFeature from '../components/news/ApodFeature';
import { useCatalog } from '../context/CatalogContext';
import { apiRequest } from '../lib/api';
import { newsCategories } from '../data/news';
import { media } from '../data/media';

export default function News() {
  const news = useCatalog('news');
  const [category, setCategory] = useState('All');
  const [mode, setMode] = useState('Editorial');
  const [live, setLive] = useState([]);
  const [liveError, setLiveError] = useState('');
  const [loading, setLoading] = useState(false);
  const [retry, setRetry] = useState(0);
  const [params, setParams] = useSearchParams();
  const article = news.find((item) => item.id === params.get('article'));
  const categories = [...new Set([...newsCategories, ...news.map((item) => item.category).filter(Boolean)])];
  const visible = category === 'All' ? news : news.filter((item) => item.category === category);

  useEffect(() => {
    if (mode !== 'Live') return undefined;
    const controller = new AbortController();
    setLoading(true); setLiveError('');
    apiRequest('/news/live?limit=9', { signal: controller.signal })
      .then(({ items }) => { if (!controller.signal.aborted) setLive(items); })
      .catch((issue) => { if (!controller.signal.aborted) setLiveError(issue.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [mode, retry]);

  return <>
    <PageHeader eyebrow="THE COSMIC JOURNAL" title="Space stories." description="Thoughtful astronomy explainers and current dispatches from the frontier." image={media.telescope} imagePosition="58% center" breadcrumb="Space News" />
    <section className="section-space"><div className="container">
      <SectionTitle eyebrow="STORIES TO EXPLORE" title="The latest from UNIVERSE" description="Choose curated learning stories or browse current headlines from independent space-news sources." />
      <div className="news-mode-switch" role="group" aria-label="News source"><button type="button" className={mode === 'Editorial' ? 'active' : ''} aria-pressed={mode === 'Editorial'} onClick={() => setMode('Editorial')}>UNIVERSE editorial</button><button type="button" className={mode === 'Live' ? 'active' : ''} aria-pressed={mode === 'Live'} onClick={() => setMode('Live')}>Live dispatches <span className="live-dot" /></button></div>
      {mode === 'Editorial' ? <><div className="catalog-toolbar"><FilterTabs items={categories} value={category} onChange={setCategory} label="Filter news stories by category" /><span>{visible.length} STOR{visible.length === 1 ? 'Y' : 'IES'}</span></div>{visible.length ? <div className="news-grid news-page-grid">{visible.map((item) => <NewsCard key={item.id} article={item} />)}</div> : <EmptyState title="No stories in this category" description="Try another topic to find a story." />}<p className="sample-note">The editorial collection is curated in UNIVERSE and managed through the admin studio.</p></> : <>{loading && <p className="live-loading" role="status">Receiving the latest space stories...</p>}{liveError && <EmptyState title="Live feed unavailable" description={liveError} action={<button type="button" className="button button-primary" onClick={() => setRetry((count) => count + 1)}>Try again</button>} />}{!loading && !liveError && (live.length ? <div className="news-grid news-page-grid">{live.map((item) => <LiveNewsCard key={item.id} article={item} />)}</div> : <EmptyState title="No live stories right now" description="Check back soon for new headlines." />)}<p className="sample-note">Current headlines via the Spaceflight News API. Open an article to read it at its original source.</p></>}
    </div></section>
    <ApodFeature />
    <DetailModal open={Boolean(article)} onClose={() => setParams({}, { replace: true })} title={article?.title || 'Story'}>{article && <><div className="modal-image"><ImageWithFallback src={article.image} fallbackSrc={media.galaxy} alt={article.title} /></div><div className="modal-content"><span className="eyebrow"><span className="eyebrow-line" /> {article.category.toUpperCase()} / {new Date(`${article.date}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span><h2>{article.title}</h2><p>{article.description}</p><div className="modal-callout"><strong>THE STORY</strong><p>{article.body}</p></div><SaveControls type="news" slug={article.id} /><Discussion type="news" slug={article.id} /></div></>}</DetailModal>
  </>;
}