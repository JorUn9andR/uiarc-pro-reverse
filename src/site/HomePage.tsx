import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Layout } from "../site/Layout";
import { blocks, components, items } from "../site/catalog";
import styles from "../site/site.module.css";

export function HomePage() {
  return (
    <Layout>
      <div className={styles.home}>
        <div className={styles.homeInner}>
          <span className={styles.homeKicker}>
            <span className={styles.dot} aria-hidden="true" />
            {components.length} components · {blocks.length} blocks · {items.length} items
          </span>
          <h1 className={styles.homeTitle}>
            Every component
            <br />
            in one library.
          </h1>
          <p className={styles.homeLede}>
            {items.length} items in one visual language: components, blocks and special components, each
            with source, a live preview and documentation. Copy the file, keep the behaviour.
          </p>
          <div className={styles.homeActions}>
            <Link to="/components/emoji-picker" className={styles.primaryBtn}>
              Browse components
            </Link>
            <Link to="/docs/introduction" className={styles.ghostBtn}>
              Read the docs
              <ArrowRight width={15} height={15} strokeWidth={1.75} />
            </Link>
          </div>

          <div className={styles.homeGrid}>
            {components.slice(0, 12).map((item) => (
              <Link key={item.slug} to={`/components/${item.slug}`} className={styles.homeCard}>
                <span className={styles.homeCardTitle}>
                  {item.title}
                  <span className={styles.homeCardTag} style={{ marginLeft: "auto" }}>
                    {item.kind === "block" ? "Block" : "Component"}
                  </span>
                </span>
                <span className={styles.homeCardBody}>{item.description || "Component"}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
