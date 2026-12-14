import {Link,useParams} from "react-router-dom";
import {categories} from "../data/categories";
import {threads} from "../data/threads";

export default function Category(){
  const {slug}=useParams();
  const current=categories.find(c=>c.slug===slug)||categories[2];
  return <section className="category-page">
    <div className="category-heading"><h1>{current.title}</h1><Link className="primary-btn" to="#new-thread">Начать тред</Link></div>
    <div className="thread-list">{threads.map(thread=><article className="thread" key={thread.title}>
      <h2>{thread.title}</h2><div className="thread-body"><img src={thread.image} alt=""/>
        <div className="thread-content"><p>{thread.text.split("\n").map((line,i)=><span key={i}>{line}<br/></span>)}</p>
          <Link to="#answers">Ответы +{thread.answers}</Link>
        </div>
      </div>
    </article>)}</div>
  </section>
}