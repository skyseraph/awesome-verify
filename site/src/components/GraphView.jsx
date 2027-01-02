// The graph pages carry the heavy layout coordinates, so they load on demand. This module is the
// lazy-loading boundary.
import GraphPage from "./GraphPage.jsx";

export default function GraphView({ lang, graph, focusId }) {
  return (
    <div className="container page-body">
      <GraphPage lang={lang} graph={graph} focusId={focusId} />
    </div>
  );
}
