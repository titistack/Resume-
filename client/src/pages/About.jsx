import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';
import SectionHead from '../components/SectionHead.jsx';
import { Icon } from '../components/icons.jsx';

const VALUES = [
  {
    title: 'Soft forms first',
    body: 'Rounded edges, deeper seats and lower profiles. Comfort is a shape before it is a feeling, so every drawing starts with the body in mind.',
  },
  {
    title: 'Honest materials',
    body: 'Italian bouclé, washed European linen, solid oak, hand-thrown stoneware. We never use a material that pretends to be something else.',
  },
  {
    title: 'Made to be repaired',
    body: 'Removable covers, replaceable legs, and workshops we can call. A piece should be able to outlive a trend by a decade or two.',
  },
];

export default function About() {
  useDocumentTitle('About');

  return (
    <div className="container">
      <div className="page-head">
        <div className="page-head__inner">
          <div style={{ maxWidth: '46rem' }}>
            <div className="breadcrumbs">
              <Link to="/">Home</Link>
              <span>/</span>
              <span>About</span>
            </div>
            <h1 className="display" style={{ fontSize: 'clamp(2.2rem, 4.6vw, 4rem)' }}>
              A small studio
              <br />
              for modern interiors
            </h1>
          </div>
          <p className="lede" style={{ maxWidth: '34ch' }}>
            AURA was founded in Copenhagen in 2018 with a simple brief: fewer pieces, better made, in colours
            that stay calm.
          </p>
        </div>
      </div>

      <section className="about-split">
        <div className="about-split__media">
          <img src="/images/lifestyle/scandi-sunlit.jpg" alt="Sunlight falling across a Scandinavian living room" />
        </div>
        <div className="stack-16">
          <span className="eyebrow">Our story</span>
          <h2 className="h2">Furniture drawn from rooms, not catalogues</h2>
          <p className="lede">
            We began as an interiors practice, furnishing apartments where every centimetre counted. That work
            taught us what a chair has to do: hold a conversation, fit a corner, survive a family. So when we
            started designing our own collection, we drew the rooms first and the products second.
          </p>
          <p className="lede">
            Today we work with three family-run workshops in Portugal, Denmark and Lithuania. Collections stay
            deliberately short — twelve pieces at a time — so each design can be refined rather than replaced.
          </p>
          <div className="about-stats">
            <div>
              <strong>2018</strong>
              <span>Studio founded</span>
            </div>
            <div>
              <strong>3</strong>
              <span>Partner workshops</span>
            </div>
            <div>
              <strong>2 yrs</strong>
              <span>Frame warranty</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <SectionHead
          eyebrow="What we believe"
          title="Three quiet principles"
          description="They decide everything — from the depth of a seat to the weight of a vase."
        />
        <div className="about-values">
          {VALUES.map((value) => (
            <div className="value-card" key={value.title}>
              <Icon.Leaf />
              <strong>{value.title}</strong>
              <p>{value.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section section--tight">
        <div className="promo">
          <div className="promo__copy">
            <span className="eyebrow">Visit us</span>
            <h2 className="display" style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.8rem)' }}>
              See the pieces in person
            </h2>
            <p className="lede">
              Our showroom in Copenhagen is open by appointment, Tuesday to Saturday. Bring your floor plan and
              we will help you place the room.
            </p>
            <Link to="/contact" className="btn btn--primary">
              Book a visit <Icon.ArrowRight />
            </Link>
          </div>
          <div className="promo__media">
            <img src="/images/lifestyle/editorial-living.jpg" alt="The AURA showroom interior" loading="lazy" />
          </div>
        </div>
      </section>
    </div>
  );
}
