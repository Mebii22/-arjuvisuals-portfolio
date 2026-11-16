import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import SEO from "../components/SEO";
import InteractiveGallery from "../components/InteractiveGallery";
import DoodleField from "../components/DoodleField";
import { projectService } from "../services/projectService";

export default function Portfolio() {
  const [params] = useSearchParams();
  const startType = params.get("type") || "all";
  const startCat = params.get("cat") || "All";
  // Immediately hydrate from cached published projects so first visit never renders an empty void
  const [projects, setProjects] = useState(() => projectService.getCached());
  const [loading, setLoading] = useState(() => !projects || projects.length === 0);
  const [error, setError] = useState("");

  const fetchProjects = () => {
    if (!projects || projects.length === 0) setLoading(true);
    setError("");
    return projectService
      .list()
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setProjects(list);
        }
      })
      .catch((err) => {
        if (!projects || projects.length === 0) {
          setError("Could not load the gallery. Please check your connection and try again.");
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let on = true;
    projectService
      .list()
      .then((list) => {
        if (on && Array.isArray(list) && list.length > 0) {
          setProjects(list);
        }
      })
      .catch(() => {
        if (on && (!projects || projects.length === 0)) {
          setError("Could not load the gallery. Please check your connection and try again.");
        }
      })
      .finally(() => {
        if (on) setLoading(false);
      });
    return () => {
      on = false;
    };
  }, []);

  return (
    <>
      <SEO
        title="Works"
        description="Explore commercial photography and cinematography projects by Arjun Murali — ArjuVisuals.co, Thrissur, Kerala."
      />
      <section className="page-b">
        <DoodleField variant="page" />
        <div className="container">
          <p className="kicker" style={{ color: "var(--cyprus)" }}>
            02 — Portfolio
          </p>
          <h1 className="display">
            ALL <span className="mark">WORKS</span>
          </h1>
          <p className="intro">
            Explore commercial photography and cinematography. Filter by type or discipline.
          </p>
        </div>
      </section>
      <section className="section" style={{ paddingTop: "1rem" }}>
        <div className="container">
          <p className="form-note" style={{ marginBottom: "1.6rem" }}>
            Visual works by Arjun Murali. Original frames and cinematic reels.
          </p>
          {loading && <div className="skeleton" style={{ height: 360 }} />}
          {error && (
            <div className="empty-state" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
              <p>{error}</p>
              <button
                type="button"
                className="btn btn-cyprus"
                onClick={fetchProjects}
                style={{ fontSize: "0.85rem", padding: "0.6rem 1.4rem" }}
              >
                Retry loading
              </button>
            </div>
          )}
          {!loading && !error && (
            <InteractiveGallery
              projects={projects}
              heading={false}
              initialType={startType}
              initialFilter={startCat}
              showTypeSelector={true}
            />
          )}
        </div>
      </section>
    </>
  );
}
