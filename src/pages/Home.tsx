import { useState } from "react";
import LeftPanel from "../components/LeftPanel";
import RightPanel from "../components/RightPanel";
import type { DisplayedResults } from "../types/Mortgage";

const Home = () => {
  const [results, setResults] = useState<DisplayedResults | null>(null);

  return (
    <div className="card">
      <LeftPanel setResults={setResults} />
      <RightPanel results={results} />
    </div>
  );
};

export default Home;
