import {useState, type ReactNode} from 'react';
import {Link, useSearchParams} from 'react-router';
import {ArrowUpRight, ArrowRight, Heart, Menu, X, Search, ChevronLeft, ChevronRight, Plus, ExternalLink} from 'lucide-react';
import {launchProducts, type LaunchProduct} from '~/data/launchCatalog';
import {FavoritesProvider, useFavorites} from '~/lib/favorites';

export function LaunchLayout({children}: {children: ReactNode}) {
  return <FavoritesProvider><StoreChrome>{children}</StoreChrome></FavoritesProvider>;
}

function StoreChrome({children}: {children: ReactNode}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const {items} = useFavorites();
  const count = items.filter((item) => launchProducts.some((product) => product.handle === item.handle)).length;
  return <div className="launch-store">
    <div className="launch-announcement"><span>A NEW CHAPTER OF PLAY</span><span>India / INR</span></div>
    <header className="launch-header">
      <Link to="/" className="launch-logo" aria-label="NexGen Toys home">NEXGEN<span>TOYS</span><i /></Link>
      <nav aria-label="Main navigation" className={menuOpen ? 'launch-nav is-open' : 'launch-nav'}>
        <Link to="/#collection" onClick={() => setMenuOpen(false)}>The collection</Link>
        <Link to="/products/f1-remote-control-car" onClick={() => setMenuOpen(false)}>RC racing</Link>
        <Link to="/products/neon-blade-x1" onClick={() => setMenuOpen(false)}>Anime & cosplay</Link>
      </nav>
      <div className="launch-header-actions">
        <Link to="/?saved=1#collection" className="launch-icon" title="Saved products" aria-label={`Saved products (${count})`}><Heart size={20}/>{count > 0 && <sup>{count}</sup>}</Link>
        <button className="launch-icon launch-menu-toggle" title={menuOpen ? 'Close menu' : 'Open menu'} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={22}/> : <Menu size={22}/>}</button>
      </div>
    </header>
    <main id="main-content" tabIndex={-1}>{children}</main>
    <footer className="launch-footer">
      <div><Link to="/" className="launch-logo">NEXGEN<span>TOYS</span><i /></Link><p>Less scrolling. More playing.</p></div>
      <div><span className="launch-eyebrow">THE COLLECTION</span>{launchProducts.map((product) => <Link key={product.handle} to={`/products/${product.handle}`}>{product.title}<ArrowUpRight size={16}/></Link>)}</div>
      <div><span className="launch-eyebrow">A NEW CHAPTER</span><p>Our new store is on its way.<br/>Explore the collection. Find your next obsession.</p></div>
      <div className="launch-footer-bottom"><span>&copy; {new Date().getFullYear()} NexGen Toys</span><span>India &middot; INR</span></div>
    </footer>
  </div>;
}

function SaveProduct({product}: {product: LaunchProduct}) {
  const {isFavorite, toggle} = useFavorites();
  const saved = isFavorite(product.handle);
  return <button className={`launch-icon launch-save ${saved ? 'is-saved' : ''}`} title={saved ? 'Remove from saved' : 'Save product'} aria-label={`${saved ? 'Unsave' : 'Save'} ${product.title}`} aria-pressed={saved} onClick={() => toggle({handle: product.handle, title: product.title, image: product.images[0].src, priceINR: 0})}><Heart size={20} fill={saved ? 'currentColor' : 'none'}/></button>;
}

export function LaunchHome() {
  const [params, setParams] = useSearchParams();
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const {isFavorite} = useFavorites();
  const savedOnly = params.get('saved') === '1';
  const products = launchProducts.filter((product) => (category === 'All' || product.category === category) && (!savedOnly || isFavorite(product.handle)) && `${product.title} ${product.category}`.toLowerCase().includes(query.toLowerCase()));
  return <>
    <section className="launch-hero">
      <img className="launch-hero-image" src="/products/launch/f1-red.png" alt="Red F1-style remote-control race car with controller" fetchPriority="high" width="1536" height="1024"/>
      <div className="launch-hero-copy"><span className="launch-eyebrow"><span className="launch-dot"/> THE NEXT CHAPTER STARTS HERE</span><h1>NEXGEN<br/><span>TOYS.</span></h1><p>For the things you see once.<br/>And can&apos;t stop thinking about.</p><Link className="launch-button" to="/products/f1-remote-control-car">Meet the F1 racer <ArrowUpRight size={20}/></Link></div>
      <div className="launch-hero-caption"><span>01 / RC COLLECTION</span><span>Small scale. Big race-day energy.</span><Link to="#collection" aria-label="Explore the collection"><ArrowRight size={22}/></Link></div>
      <span className="launch-hero-side">BUILT FOR YOUR NEXT OBSESSION</span>
    </section>
    <div className="launch-strip"><span>OFF THE FEED.</span><Plus/><span>INTO YOUR WORLD.</span><Plus/><span>THAT&apos;S NEXGEN.</span><Plus/></div>
    <section id="collection" className="launch-collection launch-container">
      <div className="launch-section-heading"><div><span className="launch-eyebrow">THE NEXGEN EDIT / 01</span><h2>Not your usual<br/>toy collection.</h2></div><p>For race-day people. Anime people.<br/>And just-one-more-for-the-shelf people.</p></div>
      <div className="launch-filter-bar"><div className="launch-filters" role="group" aria-label="Product category">{['All', 'RC racing', 'Anime & cosplay'].map((filter) => <button key={filter} aria-pressed={category === filter} className={category === filter ? 'active' : ''} onClick={() => setCategory(filter)}>{filter}</button>)}<button aria-pressed={savedOnly} className={savedOnly ? 'active' : ''} onClick={() => setParams(savedOnly ? {} : {saved: '1'}, {preventScrollReset: true})}><Heart size={14}/>Saved</button></div><label className="launch-search"><Search size={18}/><input type="search" aria-label="Search collection" placeholder="Find your next obsession" value={query} onChange={(event) => setQuery(event.target.value)}/></label></div>
      <div className="launch-product-grid">{products.map((product, index) => <article className="launch-product-card" key={product.handle}><div className={`launch-product-image ${product.handle === 'neon-blade-x1' ? 'blade-image' : ''}`}><Link to={`/products/${product.handle}`}><img src={product.images[0].src} alt={product.images[0].label} loading="lazy" width="1000" height="1000"/></Link><span className="launch-product-tag">{product.category}</span><SaveProduct product={product}/></div><Link className="launch-product-title" to={`/products/${product.handle}`}><div><span className="launch-eyebrow">NEXGEN / 0{index + 1}</span><h3>{product.title}</h3><p>{product.kicker}</p></div><ArrowUpRight size={27}/></Link><span className="launch-product-availability">{product.marketplace ? 'Available on Flipkart' : 'Coming to the new store'}</span></article>)}</div>
      {!products.length && <div className="launch-empty"><Heart size={28}/><h3>{savedOnly ? 'Your next obsession is still out there.' : 'No matching products.'}</h3><button className="launch-button" onClick={() => {setQuery(''); setCategory('All'); setParams({}, {preventScrollReset: true});}}>Explore all products <ArrowRight size={18}/></button></div>}
    </section>
    <section className="launch-blade-feature"><div className="launch-container launch-blade-inner"><img src="/products/launch/neon-blade.jpg" alt="Neon Blade X1 illuminated cosplay katana" width="1000" height="1330" loading="lazy"/><div><span className="launch-eyebrow">THE AFTER-DARK EDIT</span><h2>NEON.<br/>BLADE.<br/><span>ENERGY.</span></h2><p>Your next cosplay look has a main character.<br/>Meet the NEON-BLADE X1.</p><Link to="/products/neon-blade-x1" className="launch-button launch-button-light">Enter the neon world <ArrowUpRight size={20}/></Link></div></div></section>
    <section className="launch-manifesto launch-container"><span className="launch-eyebrow">WHY NEXGEN EXISTS</span><h2>Growing up is mandatory.<br/><span>Growing boring isn&apos;t.</span></h2><p>We&apos;re here for the race cars on your desk, the anime in your room, and the things that make an ordinary day a little less ordinary.</p><Link to="#collection">Find your kind of play <ArrowUpRight size={18}/></Link></section>
  </>;
}

export function LaunchProductPage({product}: {product: LaunchProduct}) {
  const [selected, setSelected] = useState(0);
  const blade = product.handle === 'neon-blade-x1';
  const image = product.images[selected];
  return <div className={`launch-pdp ${blade ? 'launch-pdp-blade' : ''}`}>
    <div className="launch-container"><nav className="launch-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/#collection">Collection</Link><span>/</span><span>{product.title}</span></nav>
    <section className="launch-pdp-top"><div><div className="launch-gallery"><img src={image.src} alt={image.label} width="1000" height="1000" fetchPriority="high"/><SaveProduct product={product}/><div className="launch-gallery-controls"><button className="launch-icon" aria-label="Previous image" title="Previous image" onClick={() => setSelected((selected + product.images.length - 1) % product.images.length)}><ChevronLeft size={20}/></button><span aria-live="polite">{selected + 1} / {product.images.length}</span><button className="launch-icon" aria-label="Next image" title="Next image" onClick={() => setSelected((selected + 1) % product.images.length)}><ChevronRight size={20}/></button></div></div><div className="launch-thumbnails">{product.images.map((thumbnail, index) => <button key={thumbnail.src} aria-label={`View ${thumbnail.label}`} aria-pressed={selected === index} onClick={() => setSelected(index)}><img src={thumbnail.src} alt="" width="80" height="80"/></button>)}</div></div>
    <div className="launch-pdp-info"><span className="launch-eyebrow">NEXGEN / {product.category}</span><h1>{product.title}</h1><h2>{product.kicker}</h2><p>{product.description}</p><div className="launch-purchase" id="purchase"><span className="launch-eyebrow">{product.marketplace ? 'AVAILABLE ON FLIPKART' : 'THE NEXT DROP'}</span><p>{product.marketplace ? 'See the current price, availability and delivery options on our Flipkart listing.' : 'Pricing and availability will be announced when our new store opens.'}</p>{product.marketplace ? <a className="launch-button" href={product.marketplace} target="_blank" rel="noopener noreferrer">Shop on Flipkart <ExternalLink size={18}/></a> : <button className="launch-button" disabled>Coming soon</button>}<small>Direct checkout is not open yet.</small></div><div className="launch-product-details"><details open><summary>Product details <Plus size={18}/></summary><dl>{product.specs.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></details><details><summary>Delivery & returns <Plus size={18}/></summary><p>{product.marketplace ? 'Flipkart shows delivery estimates for your postcode and the return policy for your order. Check those details before purchasing.' : 'Delivery options and the return policy will be published before direct orders open.'}</p></details><details><summary>Before you play <Plus size={18}/></summary><p>{blade ? 'This is a light-up toy and cosplay prop, not protective equipment. Follow the supplied age rating, charging instructions and safety guidance. Avoid contact with people, animals and fragile objects.' : 'Follow the age rating and battery instructions on the product packaging. Use in a clear, suitable play area.'}</p></details></div></div></section></div>
    <section className="launch-product-story"><div className="launch-container"><span className="launch-eyebrow">UP CLOSE / {product.title}</span><h2>{blade ? 'A little less ordinary.\nA lot more electric.' : 'Bring race day\nhome.'}</h2><div className="launch-feature-grid">{product.features.map((feature, index) => <div key={feature.title}><span className="launch-feature-number">0{index + 1}</span><h3>{feature.title}</h3><p>{feature.text}</p></div>)}</div></div></section>
    <section className="launch-next launch-container"><span className="launch-eyebrow">KEEP EXPLORING</span>{launchProducts.filter((other) => other.handle !== product.handle).map((other) => <Link key={other.handle} to={`/products/${other.handle}`}><img src={other.images[0].src} alt={other.images[0].label} width="120" height="100" loading="lazy"/><div><span>{other.category}</span><h3>{other.title}</h3></div><ArrowUpRight size={28}/></Link>)}</section>
    <div className="launch-mobile-purchase"><span>{product.title}</span>{product.marketplace ? <a href={product.marketplace} target="_blank" rel="noopener noreferrer">Shop on Flipkart <ExternalLink size={16}/></a> : <span>Coming soon</span>}</div>
  </div>;
}