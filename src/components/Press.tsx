import { washingtonPost } from '../data/press';

export const Press: React.FC = () => (
  <section id="press" className="stop" data-stop="excel" aria-labelledby="press-title">
    <article className="panel">
      <h2 id="press-title">Competitive Excel</h2>
      <p className="lead">
        Yes, it is an esport. I made the semifinals of the Microsoft Excel Collegiate Challenge in Las Vegas, and The
        Washington Post wrote about it.
      </p>
      <blockquote className="headline" cite={washingtonPost.url}>
        {washingtonPost.headline}
        <footer>The Washington Post, 2026</footer>
      </blockquote>
      <a className="button" href={washingtonPost.url} target="_blank" rel="noopener noreferrer">
        Read the story
      </a>
    </article>
  </section>
);
