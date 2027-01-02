// The list and the detail page it opens travel together: the list stays mounted under a detail
// page, so its filters survive the round trip. This module is the lazy-loading boundary.
import CatalogPage from "./CatalogPage.jsx";
import DetailPage from "./DetailPage.jsx";

export default function CatalogView({ tab, lang, search, detail }) {
  const onDetail = Boolean(detail);
  return (
    <div className="container page-body">
      <div hidden={onDetail}>
        {/* The key remounts the list when the tab moves to the other collection: a filter chosen
            in one list has no option in the other, and the list would fail while reading it. */}
        <CatalogPage key={tab} collection={tab} lang={lang} search={onDetail ? "" : search} />
      </div>
      {detail && <DetailPage collection={detail.collection} id={detail.id} lang={lang} />}
    </div>
  );
}
